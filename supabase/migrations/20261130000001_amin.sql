-- supabase/migrations/20261130000001_amin.sql
-- AMIN F1 (spec-amin 6, 9, 10, 11, 14): sumber jawaban (kb_potongan + cari_kb, panduan_fitur, mirip_soal), koin prabayar
-- (saldo_koin, mutasi_koin, isi_jatah, pakai_koin), percakapan (percakapan_amin, pesan_amin), dan perluasan unduh data.
-- Penulis ke tabel AMIN hanya Edge Function `amin` (service role) dan fungsi di bawah; klien hanya membaca/menghapus miliknya.
-- Besar jatah harian dan harga koin TIDAK ada di sini: angkanya konstanta `logika.ts` (ditetapkan F6) dan dikirim sebagai argumen.

create extension if not exists pg_trgm with schema extensions;

-- ===== pemakaian_ai + jenis konten =====
alter table pemakaian_ai drop constraint pemakaian_ai_fitur_check;
alter table pemakaian_ai add constraint pemakaian_ai_fitur_check
  check (fitur in ('rapikan', 'drafKuis', 'saran', 'amin', 'amin_contoh'));

-- Panduan fitur = jawaban "cara pakai aplikasi" untuk AMIN (spec 6.3). Bukan klaim fikih, jadi tidak wajib ref.
alter table entri_konten drop constraint entri_konten_jenis_check;
alter table entri_konten add constraint entri_konten_jenis_check check (jenis in (
  'modul', 'materi', 'soal_kuis', 'soal_hitung', 'tanya_jawab', 'faq', 'kitab', 'syahid',
  'glosarium_ar', 'ahwal', 'teks_edukasi', 'cheatsheet', 'panduan_fitur'));

-- ===== potongan KB (RAG, spec 6.1) =====
-- Diisi `pnpm amin:kb` lewat service role. KB adalah dokumen publik, jadi dibaca siapa saja; tidak ada kebijakan tulis.
create table kb_potongan (
  id text primary key check (char_length(id) between 1 and 200),
  bab text not null,
  judul text not null,
  isi text not null check (char_length(isi) > 0),
  refs text[] not null default '{}',
  -- Potongan bertanda [HNB]/[HNF]/[MLK] tidak boleh dipakai sebagai posisi [SYF] (spec 6.1); SYF = default dan titik temu.
  madzhab text not null default 'SYF' check (madzhab in ('SYF', 'HNB', 'HNF', 'MLK')),
  tsv tsvector generated always as (
    setweight(to_tsvector('simple', judul), 'A') || setweight(to_tsvector('simple', isi), 'B')
  ) stored
);
create index kb_potongan_tsv on kb_potongan using gin (tsv);
create index kb_potongan_refs on kb_potongan using gin (refs);
alter table kb_potongan enable row level security;
create policy baca on kb_potongan for select using (true);
revoke insert, update, delete on kb_potongan from anon, authenticated;

-- Hanya service role (Edge Function amin): potongan [SYF] selalu boleh, madzhab lain hanya bila sama dengan `p_madzhab`.
create function cari_kb(q text, batas int default 5, p_madzhab text default 'SYF')
returns table (id text, bab text, judul text, isi text, refs text[], madzhab text, peringkat real)
language sql stable security invoker set search_path = public as $$
  select p.id, p.bab, p.judul, p.isi, p.refs, p.madzhab, ts_rank(p.tsv, kueri.q)
  from kb_potongan p, (select websearch_to_tsquery('simple', left(coalesce(cari_kb.q, ''), 1000)) as q) kueri
  where p.tsv @@ kueri.q and p.madzhab in ('SYF', cari_kb.p_madzhab)
  order by 7 desc, p.id
  limit greatest(1, least(coalesce(batas, 5), 20))
$$;
revoke execute on function cari_kb(text, int, text) from public, anon, authenticated;

-- ===== kecocokan soal latihan (spec 11) =====
-- Satu baris terbaik; ambang (0,6) ditetapkan pemanggil karena masih disetel dari kumpulan uji. Hanya soal_kuis terbit:
-- soal_hitung tidak punya teks cerita di skemanya (kasus berupa data), jadi pencocokannya dikerjakan di logika F2
-- (`saringCepat`, dari bundel konten). Hanya service role.
create function mirip_soal(p_teks text)
returns table (jenis text, slug text, kemiripan real)
language sql stable security invoker set search_path = public, extensions as $$
  select e.jenis, e.slug,
    similarity(coalesce((select string_agg(x ->> 'teks', '') from jsonb_array_elements(r.isi -> 'pertanyaan') x), ''),
               left(p_teks, 2000))
  from entri_konten e join revisi r on r.id = e.revisi_terbit_id
  where p_teks is not null and e.jenis = 'soal_kuis' and e.dibuang_pada is null
  order by 3 desc, e.slug
  limit 1
$$;
revoke execute on function mirip_soal(text) from public, anon, authenticated;

-- ===== koin (spec 9) =====
create table saldo_koin (
  user_id uuid primary key references auth.users on delete cascade,
  saldo int not null default 0 check (saldo >= 0),
  jatah_terakhir date
);
create table mutasi_koin (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  jumlah int not null check (jumlah <> 0),
  jenis text not null check (jenis in ('jatah', 'pakai', 'koreksi')), -- 'beli' ditambah di G8
  pemakaian_id bigint references pemakaian_ai on delete set null,
  pada timestamptz not null default now()
);
create index on mutasi_koin (user_id, pada desc);
alter table saldo_koin enable row level security;
alter table mutasi_koin enable row level security;
create policy baca_sendiri on saldo_koin for select to authenticated using (user_id = auth.uid());
create policy baca_sendiri on mutasi_koin for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on saldo_koin, mutasi_koin from anon, authenticated;

-- Data pribadi: anon tidak punya hak apa pun (bukan hanya ditolak RLS).
revoke all on saldo_koin, mutasi_koin from anon;

-- Naikkan saldo sampai `p_jatah` (tidak menumpuk) sekali per hari WIB. Baris dikunci `for update`, jadi dua panggilan
-- serentak berurutan dan yang kedua melihat jatah_terakhir yang sudah hari ini. Hanya service role.
create function isi_jatah(p_user uuid, p_jatah int) returns int
language plpgsql security definer set search_path = public as $$
declare
  hari_ini constant date := (now() at time zone 'Asia/Jakarta')::date;
  lama int;
  terakhir date;
  baru int;
begin
  if p_user is null or p_jatah is null or p_jatah < 1 then
    raise exception 'user dan jatah (>= 1) wajib' using errcode = 'PT400';
  end if;
  insert into saldo_koin (user_id) values (p_user) on conflict do nothing;
  select saldo, jatah_terakhir into lama, terakhir from saldo_koin where user_id = p_user for update;
  if terakhir is not null and terakhir >= hari_ini then return lama; end if;
  baru := greatest(lama, p_jatah);
  update saldo_koin set saldo = baru, jatah_terakhir = hari_ini where user_id = p_user;
  if baru > lama then
    insert into mutasi_koin (user_id, jumlah, jenis) values (p_user, baru - lama, 'jatah');
  end if;
  return baru;
end $$;

-- Kurangi `p_jumlah` koin; tidak pernah minus (jawaban terakhir boleh menghabiskan sisa). Mengembalikan jumlah yang benar-benar
-- dipotong (untuk pesan_amin.biaya) dan saldo baru. Satu baris dikunci `for update`: pemakaian serentak berurutan, bukan
-- saling menimpa. Hanya service role.
create function pakai_koin(p_user uuid, p_jumlah int, p_pemakaian_id bigint default null)
returns table (dibayar int, saldo int)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare lama int;
begin
  if p_user is null or p_jumlah is null or p_jumlah < 1 then
    raise exception 'user dan jumlah (>= 1) wajib' using errcode = 'PT400';
  end if;
  select s.saldo into lama from saldo_koin s where s.user_id = p_user for update;
  if not found then
    return query select 0, 0;
    return;
  end if;
  dibayar := least(p_jumlah, lama);
  if dibayar > 0 then
    update saldo_koin set saldo = lama - dibayar where user_id = p_user;
    insert into mutasi_koin (user_id, jumlah, jenis, pemakaian_id) values (p_user, -dibayar, 'pakai', p_pemakaian_id);
  end if;
  return query select dibayar, lama - dibayar;
end $$;
-- Uang muka 1 koin diambil sebelum AI dipanggil (Edge Function amin); jawaban 0 koin (gagal, di luar cakupan) mengembalikannya.
-- Tercatat sebagai mutasi 'koreksi'. Hanya service role.
create function kembalikan_koin(p_user uuid, p_jumlah int) returns int
language plpgsql security definer set search_path = public as $$
declare baru int;
begin
  if p_user is null or p_jumlah is null or p_jumlah < 1 then
    raise exception 'user dan jumlah (>= 1) wajib' using errcode = 'PT400';
  end if;
  update saldo_koin set saldo = saldo + p_jumlah where user_id = p_user returning saldo into baru;
  if not found then raise exception 'saldo tidak ada' using errcode = 'PT404'; end if;
  insert into mutasi_koin (user_id, jumlah, jenis) values (p_user, p_jumlah, 'koreksi');
  return baru;
end $$;
revoke execute on function isi_jatah(uuid, int), pakai_koin(uuid, int, bigint), kembalikan_koin(uuid, int) from public, anon, authenticated;

-- ===== percakapan (spec 10) =====
create table percakapan_amin (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  halaman text not null check (char_length(halaman) between 1 and 100),
  judul_halaman text not null check (char_length(judul_halaman) between 1 and 300),
  dibuat_pada timestamptz not null default now(),
  diperbarui_pada timestamptz not null default now()
);
create index on percakapan_amin (user_id, diperbarui_pada desc);
create table pesan_amin (
  id uuid primary key default gen_random_uuid(),
  percakapan_id uuid not null references percakapan_amin on delete cascade,
  peran text not null check (peran in ('pengguna', 'amin')),
  isi jsonb not null check (pg_column_size(isi) <= 65536),
  biaya int not null default 0 check (biaya >= 0),
  nilai smallint check (nilai in (-1, 1)),
  -- clock_timestamp (bukan now): dua pesan dalam satu INSERT tetap berurutan (pengguna sebelum AMIN).
  pada timestamptz not null default clock_timestamp()
);
create index on pesan_amin (percakapan_id, pada);
alter table percakapan_amin enable row level security;
alter table pesan_amin enable row level security;
create policy baca_sendiri on percakapan_amin for select to authenticated using (user_id = auth.uid());
create policy hapus_sendiri on percakapan_amin for delete to authenticated using (user_id = auth.uid());
create policy baca_sendiri on pesan_amin for select to authenticated
  using (exists (select 1 from percakapan_amin c where c.id = percakapan_id and c.user_id = auth.uid()));
revoke insert, update, delete on percakapan_amin, pesan_amin from anon;
revoke insert, update on percakapan_amin, pesan_amin from authenticated;
revoke delete on pesan_amin from authenticated; -- pesan hanya hilang bersama percakapannya

revoke all on percakapan_amin, pesan_amin from anon;

-- Pesan baru menggeser percakapan ke atas daftar dan menjadi dasar "lanjut bila < 1 jam".
create function sentuh_percakapan_amin() returns trigger
language plpgsql set search_path = public as $$
begin
  update percakapan_amin set diperbarui_pada = new.pada where id = new.percakapan_id;
  return new;
end $$;
create trigger sentuh after insert on pesan_amin for each row execute function sentuh_percakapan_amin();

-- Jempol: hanya pemilik, hanya pesan AMIN; null = tarik kembali penilaian.
create function nilai_pesan_amin(p_pesan uuid, p_nilai smallint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  update pesan_amin m set nilai = p_nilai
  from percakapan_amin c
  where m.id = p_pesan and c.id = m.percakapan_id and c.user_id = auth.uid() and m.peran = 'amin';
  if not found then raise exception 'pesan tidak ditemukan' using errcode = 'PT404'; end if;
end $$;
revoke execute on function nilai_pesan_amin(uuid, smallint) from public, anon;
grant execute on function nilai_pesan_amin(uuid, smallint) to authenticated;

-- ===== unduh data (PDP-3): tambah tabel AMIN =====
create or replace function unduh_data_saya() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare pemanggil uuid := auth.uid();
begin
  if pemanggil is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  return jsonb_build_object(
    'diunduh_pada', now(),
    'profil', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from profil t where t.user_id = pemanggil),
    'preferensi', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from preferensi t where t.user_id = pemanggil),
    'riwayat_hitung', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from riwayat_hitung t where t.user_id = pemanggil),
    'progres_belajar', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from progres_belajar t where t.user_id = pemanggil),
    'progres_latihan', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from progres_latihan t where t.user_id = pemanggil),
    'log_kegiatan', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from log_kegiatan t where t.user_id = pemanggil),
    'percobaan_soal', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from percobaan_soal t where t.user_id = pemanggil),
    'kasus_dibagikan', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from kasus_dibagikan t where t.pemilik = pemanggil),
    'persetujuan', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from persetujuan t where t.user_id = pemanggil),
    -- Kunci langganan push (rahasia perangkat) sengaja tidak ikut; cukup bukti ada langganan.
    'langganan_push', (select coalesce(jsonb_agg(jsonb_build_object('bahasa', t.bahasa, 'dibuat_pada', t.dibuat_pada)), '[]') from langganan_push t where t.user_id = pemanggil),
    'pemakaian_ai', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from pemakaian_ai t where t.user_id = pemanggil),
    'saldo_koin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from saldo_koin t where t.user_id = pemanggil),
    'mutasi_koin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from mutasi_koin t where t.user_id = pemanggil),
    'percakapan_amin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from percakapan_amin t where t.user_id = pemanggil),
    'pesan_amin', (select coalesce(jsonb_agg(to_jsonb(m)), '[]') from pesan_amin m
                   join percakapan_amin c on c.id = m.percakapan_id where c.user_id = pemanggil)
  );
end $$;
