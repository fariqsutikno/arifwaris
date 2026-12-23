-- supabase/migrations/20261219000001_lencana.sql
-- Latihan per bab T6 (spec 2026-12-13 bagian 9.2, 10.1 butir 5, 7, 9): lencana tetap.
--   lencana_didapat / kemajuan_lencana  ditulis HANYA oleh edge function catat-percobaan (service role); pemilik baca
--   bahan_lencana(p_user)               bahan evaluasiLencana untuk orkestrator (service role)
--   lencana_pengguna(p_user)            lencana + kemajuan satu pengguna, ikut rekap_profil_saya dan profil_publik
--   porsi_lencana()                     persen pelajar per lencana dan tingkat, boleh anon; klien menyembunyikannya bila pelajar < 50
-- Musim dan Ramadhan (kalender_hijriah, musim_tantangan) = T6b, menunggu P11 dan P13. Ahli Tashih menunggu P12.

create table lencana_didapat (
  user_id uuid not null references auth.users on delete cascade,
  kunci text not null,
  tingkat smallint not null check (tingkat between 1 and 3),
  didapat_pada timestamptz not null default now(),
  primary key (user_id, kunci, tingkat)
);
create index lencana_didapat_kunci on lencana_didapat (kunci, tingkat);
create table kemajuan_lencana (
  user_id uuid not null references auth.users on delete cascade,
  kunci text not null,
  nilai int not null check (nilai >= 0),
  diperbarui timestamptz not null default now(),
  primary key (user_id, kunci)
);
alter table lencana_didapat enable row level security;
alter table kemajuan_lencana enable row level security;
create policy baca_sendiri on lencana_didapat for select to authenticated using (user_id = auth.uid());
create policy baca_sendiri on kemajuan_lencana for select to authenticated using (user_id = auth.uid());
revoke all on lencana_didapat, kemajuan_lencana from anon, authenticated;
grant select on lencana_didapat, kemajuan_lencana to authenticated;

create function bahan_lencana(p_user uuid, p_sekarang timestamptz default now()) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object(
    'zona', coalesce((select p.zona_waktu from profil p where p.user_id = p_user), 'Asia/Jakarta'),
    'hasil', coalesce((select jsonb_agg(jsonb_build_object('soal_id', h.soal_id, 'modul', h.modul, 'tingkat', h.tingkat, 'label', h.label,
        'predikat', h.predikat, 'detik_aktif', h.detik_aktif, 'selesai_pada', h.selesai_pada, 'periksa_pertama_benar', h.periksa_pertama_benar,
        'terakhir_disentuh', h.terakhir_disentuh)) from hasil_soal(p_user) h), '[]'),
    -- Sama dengan kuis_penuh di rekap_profil: sesi kuis satu bab yang semua jawabannya benar.
    'kuis_penuh', (select count(*)::int from sesi_kuis s where s.user_id = p_user and s.selesai is not null and s.modul_terkunci is not null and s.jumlah_soal > 0
        and (select count(*) from jawaban_kuis j where j.id_sesi = s.id and j.benar) = s.jumlah_soal),
    'hari_aktif', coalesce((select jsonb_agg(a.tanggal order by a.tanggal) from hari_aktif(p_user) a), '[]'),
    'streak_terpanjang', coalesce((select st.streak_terpanjang from streak_pada(p_user, p_sekarang) st), 0),
    'capaian', coalesce((select jsonb_agg(jsonb_build_object('modul', c.modul, 'tingkat', c.tingkat)) from capaian_bab c where c.user_id = p_user), '[]'))
$$;

create function lencana_pengguna(p_user uuid) returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object(
    'didapat', coalesce((select jsonb_agg(jsonb_build_object('kunci', l.kunci, 'tingkat', l.tingkat, 'didapat_pada', l.didapat_pada) order by l.didapat_pada, l.kunci, l.tingkat)
        from lencana_didapat l where l.user_id = p_user), '[]'),
    'kemajuan', coalesce((select jsonb_agg(jsonb_build_object('kunci', k.kunci, 'nilai', k.nilai) order by k.kunci)
        from kemajuan_lencana k where k.user_id = p_user), '[]'))
$$;

-- Pelajar = pengguna yang punya minimal satu soal selesai (benar penuh atau jawaban dilihat). Dibulatkan ke bawah.
-- ponytail: hitung ulang tiap panggilan; simpan hasilnya bila tabel percobaan_soal membesar.
create function porsi_lencana() returns jsonb language sql stable security definer set search_path = public as $$
  with pelajar as (select count(distinct p.user_id)::int as jumlah from percobaan_soal p where p.benar_semua or p.aksi = 'lihat_jawaban')
  select jsonb_build_object('pelajar', (select jumlah from pelajar),
    'porsi', coalesce((select jsonb_agg(jsonb_build_object('kunci', d.kunci, 'tingkat', d.tingkat, 'persen', floor(100.0 * d.jumlah / greatest(pl.jumlah, 1))::int) order by d.kunci, d.tingkat)
      from (select l.kunci, l.tingkat, count(*) as jumlah from lencana_didapat l group by l.kunci, l.tingkat) d, pelajar pl), '[]'))
$$;

create or replace function rekap_profil_saya() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  return rekap_profil(auth.uid(), now()) || jsonb_build_object('kolom_tersulit', kolom_tersulit(auth.uid()), 'lencana', lencana_pengguna(auth.uid()));
end $$;

-- Jawaban sama dengan 20261218000001 ditambah kunci 'lencana' (kunci, tingkat, waktu; tanpa user_id).
create or replace function profil_publik(p_nama_pengguna text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  baris record;
  rekap jsonb;
begin
  select p.user_id, p.nama_lengkap, p.nama_pengguna, p.peran, p.institusi, p.bio, p.tampilkan_avatar, au.created_at as bergabung,
    au.raw_user_meta_data ->> 'avatar_url' as avatar
  into baris from profil p join auth.users au on au.id = p.user_id
  where p.publik and p.nama_pengguna = lower(p_nama_pengguna);
  if not found then return null; end if;
  rekap := rekap_profil(baris.user_id, now());
  return jsonb_build_object(
    'nama_lengkap', baris.nama_lengkap, 'nama_pengguna', baris.nama_pengguna, 'peran', baris.peran, 'institusi', baris.institusi, 'bio', baris.bio,
    'foto', case when baris.tampilkan_avatar then baris.avatar end, 'bergabung', baris.bergabung,
    'rekap', jsonb_set(rekap -> 'rekap', '{per_modul}',
      coalesce((select jsonb_agg(m - 'terakhir_pada') from jsonb_array_elements(rekap -> 'rekap' -> 'per_modul') m), '[]')),
    'kecakapan', rekap -> 'kecakapan',
    'rekor_pribadi', rekap -> 'rekor_pribadi',
    'lencana', lencana_pengguna(baris.user_id));
end $$;

-- Unduh data saya (butir 7): tambah lencana_didapat dan kemajuan_lencana. Isi lain sama dengan 20261217000001.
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
    'kemajuan_lencana', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from kemajuan_lencana t where t.user_id = pemanggil)
  );
end $$;

revoke execute on function bahan_lencana(uuid, timestamptz), lencana_pengguna(uuid) from public, anon, authenticated;
grant execute on function bahan_lencana(uuid, timestamptz), lencana_pengguna(uuid) to service_role;
revoke execute on function porsi_lencana() from public;
grant execute on function porsi_lencana() to anon, authenticated;
