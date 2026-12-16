-- supabase/migrations/20261217000001_profil_kecakapan.sql
-- Latihan per bab T4 (spec 2026-12-13 bagian 10.1 butir 1, 5, 7, 12): profil pemilik.
--   profil               tambah nama_lengkap, nama_pengguna, peran, institusi, bio, publik (pengguna lama tetap punya julukan dan setelan papan)
--   kecakapan_pengguna   status 0..3 per dimensi; ditulis hanya oleh edge function catat-percobaan (service role)
--   bahan_kecakapan      bahan mentah profilKecakapan per soal (sel pertama yang diisi pelajar, kolom yang dibuka)
--   rekap_profil_saya    rekap_latihan + kecakapan + Minggu ini + rekor pribadi untuk pemilik
--   sekitar_saya         5 baris peringkat pekan ini di sekitar pemanggil
--   nama_pengguna_tersedia
-- `publik` ada tetapi belum dipakai layar mana pun: Jadikan publik + persetujuan (P7) dan profil_publik menunggu T5.

-- Nama pengguna dibatasi huruf kecil, jadi unik tanpa citext. Daftar terlarang = alamat rute aplikasi dan nama yang meniru pengelola.
create function nama_pengguna_terlarang(p_nama text) returns boolean language sql immutable as $$
  select p_nama = any (array['admin', 'arif', 'arifwaris', 'api', 'profil', 'latihan', 'peringkat', 'belajar', 'hitung', 'masuk', 'keluar',
    'pengaturan', 'bantuan', 'kebijakan', 'syarat', 'support', 'root', 'sistem'])
$$;

alter table profil
  add column nama_lengkap text check (nama_lengkap = btrim(nama_lengkap) and char_length(nama_lengkap) between 1 and 60),
  add column nama_pengguna text check (nama_pengguna ~ '^[a-z0-9._]{3,30}$' and not nama_pengguna_terlarang(nama_pengguna)),
  add column peran text check (peran in ('pelajar', 'mahasiswa', 'dosen', 'praktisi_hukum', 'karyawan', 'lainnya')),
  add column institusi text check (char_length(institusi) <= 80),
  add column bio text check (char_length(bio) <= 160),
  add column publik boolean not null default false;
create unique index profil_nama_pengguna on profil (nama_pengguna);

create table kecakapan_pengguna (
  user_id uuid not null references auth.users on delete cascade,
  dimensi text not null check (dimensi in ('kaidah', 'hisab', 'prosedur', 'kelancaran')),
  status smallint not null check (status between 0 and 3),
  jumlah_soal int not null check (jumlah_soal >= 0),
  dihitung_pada timestamptz not null default now(),
  primary key (user_id, dimensi)
);
alter table kecakapan_pengguna enable row level security;
create policy baca_sendiri on kecakapan_pengguna for select to authenticated using (user_id = auth.uid());
revoke all on kecakapan_pengguna from anon, authenticated;
grant select on kecakapan_pengguna to authenticated;

-- Bahan profilKecakapan: satu baris per soal yang selesai. hasil_kolom = penilaian percobaan PERTAMA yang menilai (periksa latihan atau kirim
-- ujian), jadi mengulang sampai benar tidak menghapus kesalahan awal. Kolom yang dibuka lewat buka_kolom ditandai di kolom_dibuka;
-- jawaban_dilihat = lihat_jawaban pada soal itu (seluruh soal tidak dihitung). Predikat dan detik dari hasil_soal (aturan yang sama dengan XP).
create function bahan_kecakapan(p_user uuid)
returns table (soal_id text, tingkat text, predikat text, detik_aktif int, selesai_pada timestamptz, hasil_kolom jsonb, kolom_dibuka text[], jawaban_dilihat boolean)
language sql stable set search_path = public as $$
  select h.soal_id, h.tingkat, h.predikat, h.detik_aktif, h.selesai_pada,
    (select p.hasil_kolom from percobaan_soal p
      where p.user_id = p_user and p.soal_id = h.soal_id and p.hasil_kolom is not null and (p.aksi = 'periksa' and p.mode = 'latihan' or p.aksi = 'kirim' and p.mode = 'ujian')
      order by p.diterima_pada, p.id limit 1),
    coalesce((select array_agg(distinct p.bantuan ->> 'idKolom') from percobaan_soal p
      where p.user_id = p_user and p.soal_id = h.soal_id and p.aksi = 'buka_kolom'), '{}'),
    exists (select 1 from percobaan_soal p where p.user_id = p_user and p.soal_id = h.soal_id and p.aksi = 'lihat_jawaban')
  from hasil_soal(p_user) h
  where h.predikat is not null and h.selesai_pada is not null and h.tingkat is not null
$$;

-- Minggu ini = 7 hari terakhir termasuk hari ini (zona profil), pembanding 7 hari sebelumnya (spec 9.1 butir 2).
-- USULAN spec 2026-12-13 §9.1: XP memakai pekan kalender (Senin–Minggu) dari pekan_saya_pada karena peristiwa_xp hanya mencatat pekan, bukan hari.
create function rekap_profil(p_user uuid, p_sekarang timestamptz) returns jsonb
language sql stable set search_path = public as $$
  with zona as (select coalesce((select p.zona_waktu from profil p where p.user_id = p_user), 'Asia/Jakarta') as nama),
  hari_ini as (select (p_sekarang at time zone z.nama)::date as tanggal from zona z),
  selesai as (
    select (h.selesai_pada at time zone z.nama)::date as tanggal, h.predikat, h.tingkat, h.detik_aktif, h.modul
    from hasil_soal(p_user) h, zona z where h.predikat is not null and h.selesai_pada is not null
  ), jendela as (
    select
      count(*) filter (where s.tanggal between d.tanggal - 6 and d.tanggal) as soal_ini,
      count(*) filter (where s.tanggal between d.tanggal - 13 and d.tanggal - 7) as soal_lalu,
      count(*) filter (where s.tanggal between d.tanggal - 6 and d.tanggal and s.predikat = 'mandiri') as mandiri_ini,
      count(*) filter (where s.tanggal between d.tanggal - 13 and d.tanggal - 7 and s.predikat = 'mandiri') as mandiri_lalu
    from selesai s, hari_ini d
  ), hari as (
    select coalesce(array_agg(a.tanggal order by a.tanggal), '{}') as ini
    from hari_aktif(p_user) a, hari_ini d where a.tanggal between d.tanggal - 6 and d.tanggal
  ), hari_lalu as (
    select count(*)::int as jumlah from hari_aktif(p_user) a, hari_ini d where a.tanggal between d.tanggal - 13 and d.tanggal - 7
  ), pekan as (select * from pekan_saya_pada(p_user, p_sekarang)),
  tercepat as (
    select s.detik_aktif as detik, s.modul[1] as modul from selesai s
    where s.tingkat = 'sulit' and s.predikat = 'mandiri' and s.detik_aktif is not null order by s.detik_aktif, s.modul[1] limit 1
  ), kuis_penuh as (
    select count(*)::int as jumlah from sesi_kuis s
    where s.user_id = p_user and s.selesai is not null and s.modul_terkunci is not null and s.jumlah_soal > 0
      and (select count(*) from jawaban_kuis j where j.id_sesi = s.id and j.benar) = s.jumlah_soal
  )
  select jsonb_build_object(
    'rekap', rekap_latihan(p_user, p_sekarang),
    'kecakapan', coalesce((select jsonb_agg(jsonb_build_object('dimensi', k.dimensi, 'status', k.status, 'jumlah_soal', k.jumlah_soal) order by k.dimensi)
                           from kecakapan_pengguna k where k.user_id = p_user), '[]'),
    'minggu_ini', jsonb_build_object(
      'soal', j.soal_ini, 'soal_lalu', j.soal_lalu,
      'persen_mandiri', case when j.soal_ini = 0 then null else round(100.0 * j.mandiri_ini / j.soal_ini)::int end,
      'persen_mandiri_lalu', case when j.soal_lalu = 0 then null else round(100.0 * j.mandiri_lalu / j.soal_lalu)::int end,
      'xp', (select pk.xp from pekan pk), 'xp_lalu', (select pk.xp_pekan_lalu from pekan pk),
      'hari', (select to_jsonb(hr.ini) from hari hr), 'hari_lalu', (select hl.jumlah from hari_lalu hl),
      'hari_ini', (select d.tanggal from hari_ini d)),
    'rekor_pribadi', jsonb_build_object(
      'streak_terpanjang', coalesce((select st.streak_terpanjang from streak_pada(p_user, p_sekarang) st), 0),
      'sulit_tercepat', (select jsonb_build_object('detik', t.detik, 'modul', t.modul) from tercepat t),
      'kuis_penuh', (select kp.jumlah from kuis_penuh kp)))
  from jendela j
$$;

create function rekap_profil_saya() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  return rekap_profil(auth.uid(), now());
end $$;

-- Hanya peserta papan yang ber-XP pekan ini punya baris; selain itu hasilnya kosong (layar memilih ajakan ikut atau kosong).
create function sekitar_saya_pada(p_user uuid, p_sekarang timestamptz)
returns table (peringkat int, nama_tampilan text, xp int, saya boolean)
language sql stable set search_path = public as $$
  with papan as (
    select t.peringkat, t.nama_tampilan, t.xp, t.saya, t.urut
    from papan_peringkat_pada('minggu', 1000000, p_sekarang, p_user) with ordinality as t(peringkat, nama_tampilan, avatar, xp, streak, saya, urut)
  )
  select p.peringkat, p.nama_tampilan, p.xp, p.saya from papan p
  where p.urut between (select q.urut from papan q where q.saya) - 2 and (select q.urut from papan q where q.saya) + 2
  order by p.urut
$$;

create function sekitar_saya() returns table (peringkat int, nama_tampilan text, xp int, saya boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  return query select * from sekitar_saya_pada(auth.uid(), now());
end $$;

create function nama_pengguna_tersedia(p_nama text) returns boolean language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  return p_nama ~ '^[a-z0-9._]{3,30}$' and not nama_pengguna_terlarang(p_nama)
    and not exists (select 1 from profil p where p.nama_pengguna = p_nama and p.user_id <> auth.uid());
end $$;

revoke execute on function bahan_kecakapan(uuid), rekap_profil(uuid, timestamptz), sekitar_saya_pada(uuid, timestamptz) from public, anon, authenticated;
grant execute on function bahan_kecakapan(uuid), rekap_profil(uuid, timestamptz) to service_role;
revoke execute on function rekap_profil_saya(), sekitar_saya(), nama_pengguna_tersedia(text) from public, anon;
grant execute on function rekap_profil_saya(), sekitar_saya(), nama_pengguna_tersedia(text) to authenticated;

-- Unduh data saya (butir 7): profil sudah memuat kolom baru (to_jsonb); tambah kecakapan_pengguna. Isi lain sama dengan 20261216000001.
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
    'kecakapan_pengguna', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from kecakapan_pengguna t where t.user_id = pemanggil)
  );
end $$;
