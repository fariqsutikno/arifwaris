-- supabase/migrations/20261231000001_sesi_ujian.sql
-- Ujian latihan dijaga server (spec 2026-12-31): waktu, pelanggaran, dan penangguhan ditentukan di sini, bukan di perangkat.
--   sesi_ujian, pelanggaran_ujian   ditulis HANYA oleh edge function ujian-latihan (service role)
-- Sifat 'tryout' hanya berwaktu; pelanggaran dan penangguhan hanya untuk sifat 'ujian'.
-- Setiap fungsi penulis mengunci baris sesinya (`for update`); sesi yang lewat batas ditutup dulu, tanpa raise, supaya
-- penutupannya tidak ikut dibatalkan.

create table sesi_ujian (
  id uuid primary key,
  user_id uuid not null references auth.users on delete cascade,
  sifat text not null check (sifat in ('tryout', 'ujian')),
  jenis text not null check (jenis in ('hitung', 'kuis')),
  kode_paket text check (length(kode_paket) between 1 and 80),
  modul_terkunci smallint check (modul_terkunci between 1 and 15),
  -- [{kode, idSesiSoal, revisiSoal}] sesuai kontrak edge function.
  soal jsonb not null check (jsonb_typeof(soal) = 'array'),
  jawaban jsonb not null default '{}' check (jsonb_typeof(jawaban) = 'object'),
  mulai_pada timestamptz not null default now(),
  batas_pada timestamptz not null,
  kali_tambah int not null default 0 check (kali_tambah between 0 and 10),
  selesai_pada timestamptz,
  alasan_selesai text check (alasan_selesai in ('dikirim', 'waktu', 'dihentikan')),
  -- Diisi edge function sesudah sesi ditutup; dicatat_pada null = pencatatan ke percobaan/kuis masih harus diulang.
  hasil jsonb,
  dicatat_pada timestamptz,
  check ((selesai_pada is null) = (alasan_selesai is null))
);
create unique index sesi_ujian_satu_terbuka on sesi_ujian (user_id) where selesai_pada is null;
create index sesi_ujian_pengguna_selesai on sesi_ujian (user_id, selesai_pada desc);

create table pelanggaran_ujian (
  sesi_id uuid not null references sesi_ujian on delete cascade,
  id_kejadian uuid not null,
  user_id uuid not null references auth.users on delete cascade,
  jenis text not null check (jenis in ('tab', 'fokus', 'layar')),
  detik numeric not null check (detik >= 0),
  pada timestamptz not null default now(),
  primary key (sesi_id, id_kejadian)
);
create index pelanggaran_ujian_pengguna on pelanggaran_ujian (user_id);

alter table sesi_ujian enable row level security;
alter table pelanggaran_ujian enable row level security;
create policy baca_sendiri on sesi_ujian for select to authenticated using (user_id = auth.uid());
create policy baca_sendiri on pelanggaran_ujian for select to authenticated using (user_id = auth.uid());
revoke all on sesi_ujian, pelanggaran_ujian from anon, authenticated;
grant select on sesi_ujian, pelanggaran_ujian to authenticated;

-- Kelonggaran jaringan sesudah batas waktu.
create function kelonggaran_ujian() returns interval language sql immutable set search_path = public as $$ select interval '15 seconds' $$;

create function tutup_sesi_lewat(p_user uuid) returns void language sql security definer set search_path = public as $$
  update sesi_ujian set selesai_pada = batas_pada, alasan_selesai = 'waktu'
  where user_id = p_user and selesai_pada is null and now() > batas_pada + kelonggaran_ujian()
$$;

-- Penghentian ke-1, 2, 3, 4 dst. dalam 30 hari (dihitung mundur dari penghentian terakhir) = 12 jam, 1, 3, 7 hari. Null = tidak ditangguhkan.
create function penangguhan_ujian(p_user uuid) returns timestamptz language sql stable security definer set search_path = public as $$
  with terakhir as (
    select max(selesai_pada) as pada from sesi_ujian where user_id = p_user and alasan_selesai = 'dihentikan'
  ), sampai as (
    select t.pada + (array[interval '12 hours', interval '1 day', interval '3 days', interval '7 days'])[least(count(*), 4)] as pada
    from terakhir t join sesi_ujian s on s.user_id = p_user and s.alasan_selesai = 'dihentikan' and s.selesai_pada > t.pada - interval '30 days'
    group by t.pada
  )
  select pada from sampai where pada > now()
$$;

create function kunci_sesi_ujian(p_user uuid, p_id uuid) returns sesi_ujian language plpgsql security definer set search_path = public as $$
declare baris sesi_ujian;
begin
  perform tutup_sesi_lewat(p_user);
  select * into baris from sesi_ujian where id = p_id and user_id = p_user for update;
  if not found then raise exception 'SESI_TIDAK_ADA' using errcode = 'PT404'; end if;
  return baris;
end $$;

create function periksa_kode_jawaban(p_soal jsonb, p_jawaban jsonb) returns void language plpgsql immutable set search_path = public as $$
begin
  if exists (select 1 from jsonb_object_keys(p_jawaban) k where k not in (select s ->> 'kode' from jsonb_array_elements(p_soal) s)) then
    raise exception 'SOAL_BUKAN_DI_SESI' using errcode = 'PT400';
  end if;
end $$;

-- Soal gharqa: keputusan yang sudah tersimpan tidak bisa diganti (termasuk dihapus). Mengembalikan kode yang mencobanya.
create function keputusan_berubah(p_lama jsonb, p_baru jsonb) returns text[] language sql immutable set search_path = public as $$
  select coalesce(array_agg(b.key), '{}') from jsonb_each(p_baru) b
  where p_lama -> b.key -> 'gharqa' ->> 'keputusan' is not null
    and p_lama -> b.key -> 'gharqa' ->> 'keputusan' is distinct from b.value -> 'gharqa' ->> 'keputusan'
$$;

create function mulai_sesi_ujian(
  p_user uuid, p_id uuid, p_sifat text, p_jenis text, p_soal jsonb, p_menit_per_soal int default null, p_kode_paket text default null, p_modul_terkunci int default null
) returns void language plpgsql security definer set search_path = public as $$
declare
  SOAL_HITUNG_MAKS constant int := 10;
  SOAL_KUIS_MAKS constant int := 100;
  DETIK_PER_SOAL_KUIS constant numeric := 36;
  KELIPATAN_DETIK constant int := 30;
  jumlah int := jsonb_array_length(p_soal);
  pemilik uuid;
  sampai timestamptz;
  durasi_detik int;
begin
  perform tutup_sesi_lewat(p_user);
  -- Idempoten per id: kiriman ulang tidak membuat sesi baru, dan tidak terhalang penangguhan.
  select user_id into pemilik from sesi_ujian where id = p_id;
  if found then
    if pemilik <> p_user then raise exception 'ID_BENTROK' using errcode = 'PT409'; end if;
    return;
  end if;
  -- Tryout tetap terbuka saat akun ditangguhkan.
  sampai := case when p_sifat = 'ujian' then penangguhan_ujian(p_user) end;
  if sampai is not null then
    raise exception 'DITANGGUHKAN' using errcode = 'PT403', detail = to_jsonb(sampai) #>> '{}';
  end if;
  if p_jenis = 'hitung' then
    if jumlah not between 1 and SOAL_HITUNG_MAKS or p_menit_per_soal is null or p_menit_per_soal not in (5, 10, 15) then
      raise exception 'BENTUK_TIDAK_SAH' using errcode = 'PT400';
    end if;
    durasi_detik := jumlah * p_menit_per_soal * 60;
  else
    if jumlah not between 1 and SOAL_KUIS_MAKS or p_kode_paket is null then raise exception 'BENTUK_TIDAK_SAH' using errcode = 'PT400'; end if;
    durasi_detik := greatest(KELIPATAN_DETIK, round(jumlah * DETIK_PER_SOAL_KUIS / KELIPATAN_DETIK)::int * KELIPATAN_DETIK);
  end if;
  begin
    insert into sesi_ujian (id, user_id, sifat, jenis, kode_paket, modul_terkunci, soal, batas_pada)
    values (p_id, p_user, p_sifat, p_jenis, p_kode_paket, p_modul_terkunci, p_soal, now() + make_interval(secs => durasi_detik));
  exception when unique_violation then
    -- Balapan: id yang sama dikirim dua kali = berhasil; sesi terbuka lain = ditolak indeks unik.
    if not exists (select 1 from sesi_ujian where id = p_id and user_id = p_user) then
      raise exception 'SESI_MASIH_BERJALAN' using errcode = 'PT409';
    end if;
  end;
end $$;

create function simpan_sesi_ujian(p_user uuid, p_id uuid, p_jawaban jsonb) returns void language plpgsql security definer set search_path = public as $$
declare sesi sesi_ujian := kunci_sesi_ujian(p_user, p_id);
begin
  if sesi.selesai_pada is not null then return; end if;
  perform periksa_kode_jawaban(sesi.soal, p_jawaban);
  if cardinality(keputusan_berubah(sesi.jawaban, p_jawaban)) > 0 then raise exception 'KEPUTUSAN_TERKUNCI' using errcode = 'PT409'; end if;
  update sesi_ujian set jawaban = jawaban || p_jawaban where id = p_id;
end $$;

-- Lewat batas + kelonggaran sudah ditutup kunci_sesi_ujian, jadi jawaban kiriman terlambat otomatis diabaikan.
create function kirim_sesi_ujian(p_user uuid, p_id uuid, p_jawaban jsonb) returns void language plpgsql security definer set search_path = public as $$
declare sesi sesi_ujian := kunci_sesi_ujian(p_user, p_id);
begin
  if sesi.selesai_pada is not null then return; end if;
  perform periksa_kode_jawaban(sesi.soal, p_jawaban);
  update sesi_ujian set jawaban = jawaban || (p_jawaban - keputusan_berubah(jawaban, p_jawaban)),
    selesai_pada = least(now(), batas_pada), alasan_selesai = case when now() > batas_pada then 'waktu' else 'dikirim' end
  where id = p_id;
end $$;

create function tambah_waktu_ujian(p_user uuid, p_id uuid, p_urutan int) returns void language plpgsql security definer set search_path = public as $$
declare
  TAMBAH_MAKS constant int := 10;
  TAMBAHAN constant interval := interval '60 seconds';
  SISA_BOLEH_TAMBAH constant interval := interval '60 seconds';
  sesi sesi_ujian := kunci_sesi_ujian(p_user, p_id);
begin
  if sesi.selesai_pada is not null or p_urutan <= sesi.kali_tambah then return; end if;
  if sesi.kali_tambah >= TAMBAH_MAKS then raise exception 'BATAS_TAMBAH' using errcode = 'PT409'; end if;
  if p_urutan <> sesi.kali_tambah + 1 then raise exception 'URUTAN_TIDAK_SAH' using errcode = 'PT409'; end if;
  if sesi.batas_pada - now() > SISA_BOLEH_TAMBAH then raise exception 'BELUM_BOLEH_TAMBAH' using errcode = 'PT409'; end if;
  update sesi_ujian set batas_pada = batas_pada + TAMBAHAN, kali_tambah = kali_tambah + 1 where id = p_id;
end $$;

create function langgar_sesi_ujian(p_user uuid, p_id uuid, p_id_kejadian uuid, p_jenis text, p_detik numeric)
returns void language plpgsql security definer set search_path = public as $$
declare
  DETIK_TOLERANSI constant numeric := 3;
  PELANGGARAN_MENGHENTIKAN constant int := 5;
  sesi sesi_ujian := kunci_sesi_ujian(p_user, p_id);
begin
  if sesi.sifat <> 'ujian' then raise exception 'BUKAN_UJIAN' using errcode = 'PT400'; end if;
  if sesi.selesai_pada is not null or p_detik <= DETIK_TOLERANSI or now() >= sesi.batas_pada then return; end if;
  insert into pelanggaran_ujian (sesi_id, id_kejadian, user_id, jenis, detik) values (p_id, p_id_kejadian, p_user, p_jenis, p_detik)
  on conflict do nothing;
  if (select count(*) from pelanggaran_ujian where sesi_id = p_id) >= PELANGGARAN_MENGHENTIKAN then
    update sesi_ujian set selesai_pada = now(), alasan_selesai = 'dihentikan' where id = p_id;
  end if;
end $$;

-- Balasan kontrak edge function. p_id null = sesi terbuka, atau yang terakhir selesai dalam 24 jam.
create function keadaan_sesi_ujian(p_user uuid, p_id uuid default null) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform tutup_sesi_lewat(p_user);
  return jsonb_build_object(
    'sekarang', now(),
    'ditangguhkanSampai', penangguhan_ujian(p_user),
    'sesi', (
      select jsonb_build_object('id', s.id, 'sifat', s.sifat, 'jenis', s.jenis, 'kodePaket', s.kode_paket, 'modulTerkunci', s.modul_terkunci, 'soal', s.soal,
        'jawaban', s.jawaban, 'mulaiPada', s.mulai_pada, 'batasPada', s.batas_pada, 'kaliTambah', s.kali_tambah,
        'pelanggaran', (select count(*) from pelanggaran_ujian p where p.sesi_id = s.id),
        'selesaiPada', s.selesai_pada, 'alasanSelesai', s.alasan_selesai, 'hasil', s.hasil)
      from sesi_ujian s
      where s.user_id = p_user and case when p_id is null then s.selesai_pada is null or s.selesai_pada > now() - interval '24 hours' else s.id = p_id end
      order by s.selesai_pada desc nulls first limit 1
    ));
end $$;

do $$
declare fungsi regprocedure;
begin
  foreach fungsi in array array[
    'kelonggaran_ujian()', 'tutup_sesi_lewat(uuid)', 'penangguhan_ujian(uuid)', 'kunci_sesi_ujian(uuid, uuid)', 'periksa_kode_jawaban(jsonb, jsonb)',
    'keputusan_berubah(jsonb, jsonb)', 'mulai_sesi_ujian(uuid, uuid, text, text, jsonb, int, text, int)', 'simpan_sesi_ujian(uuid, uuid, jsonb)',
    'kirim_sesi_ujian(uuid, uuid, jsonb)', 'tambah_waktu_ujian(uuid, uuid, int)', 'langgar_sesi_ujian(uuid, uuid, uuid, text, numeric)',
    'keadaan_sesi_ujian(uuid, uuid)']::regprocedure[]
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', fungsi);
    execute format('grant execute on function %s to service_role', fungsi);
  end loop;
end $$;

-- Retensi: sesi ujian 1 tahun (pelanggarannya ikut lewat cascade). Isi lain sama dengan 20261221000011.
create or replace function hapus_data_kedaluwarsa() returns void
language sql security definer set search_path = public as $$
  delete from kirim_push where dikirim_pada < now() - interval '90 days';
  delete from pemakaian_ai where pada < now() - interval '1 year';
  delete from pesan_amin where pada < now() - interval '12 months';
  delete from kasus_dibagikan where coalesce(dibuka_pada, diubah_pada) < now() - interval '1 year';
  delete from arsip_persetujuan where diarsipkan_pada < now() - interval '5 years';
  delete from sesi_ujian where mulai_pada < now() - interval '1 year';
$$;

-- Unduh data saya (PDP-3): tambah dua tabel baru. Isi lain sama dengan 20261220000001.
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
    'langganan_push', (select coalesce(jsonb_agg(jsonb_build_object('bahasa', t.bahasa, 'dibuat_pada', t.dibuat_pada)), '[]') from langganan_push t where t.user_id = pemanggil),
    'pemakaian_ai', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from pemakaian_ai t where t.user_id = pemanggil),
    'saldo_koin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from saldo_koin t where t.user_id = pemanggil),
    'mutasi_koin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from mutasi_koin t where t.user_id = pemanggil),
    'percakapan_amin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from percakapan_amin t where t.user_id = pemanggil),
    'pesan_amin', (select coalesce(jsonb_agg(to_jsonb(m)), '[]') from pesan_amin m
                   join percakapan_amin c on c.id = m.percakapan_id where c.user_id = pemanggil),
    'capaian_bab', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from capaian_bab t where t.user_id = pemanggil),
    'sesi_kuis', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from sesi_kuis t where t.user_id = pemanggil),
    'jawaban_kuis', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from jawaban_kuis t where t.user_id = pemanggil),
    'kecakapan_pengguna', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from kecakapan_pengguna t where t.user_id = pemanggil),
    'lencana_didapat', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from lencana_didapat t where t.user_id = pemanggil),
    'kemajuan_lencana', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from kemajuan_lencana t where t.user_id = pemanggil),
    'soal_hari_ini', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from soal_hari_ini t where t.user_id = pemanggil),
    'sesi_ujian', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from sesi_ujian t where t.user_id = pemanggil),
    'pelanggaran_ujian', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from pelanggaran_ujian t where t.user_id = pemanggil)
  );
end $$;
