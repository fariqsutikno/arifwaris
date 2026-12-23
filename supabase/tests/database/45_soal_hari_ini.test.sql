-- supabase/tests/database/45_soal_hari_ini.test.sql
-- soal_hari_ini (spec latihan per bab 4.3, 10.1 butir 7, 11): satu baris per (pengguna, tanggal); RLS pemilik baca saja;
-- tanggal_hari_ini mengikuti zona profil (berganti pukul 00.00 zona itu); pekan_soal_hari_ini menandai hari selesai; unduh data; hapus akun.
begin;
select plan(17);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000f1', 'f1@tes.local'), ('00000000-0000-0000-0000-0000000000f2', 'f2@tes.local');
insert into profil (user_id, nama_tampilan, zona_waktu) values
  ('00000000-0000-0000-0000-0000000000f1', 'Satu', 'Asia/Makassar');
insert into bank_soal (kode, versi_generator, keluarga, tingkat, modul, label, jumlah_mayit, jumlah_ahli_waris) values
  ('G1-biasa-HI1', 1, 'biasa', 'dasar', '{3}', '{}', 1, 3), ('G1-biasa-HI2', 1, 'biasa', 'dasar', '{3}', '{}', 1, 3);

-- ===== tanggal mengikuti zona =====
-- Makassar = UTC+8: 16.30 UTC sudah 00.30 hari berikutnya; Jakarta (bawaan, f2 tanpa profil) = UTC+7: 16.30 UTC masih hari itu.
select is(tanggal_hari_ini('00000000-0000-0000-0000-0000000000f1', timestamptz '2026-12-13 16:30+00'), date '2026-12-14', 'zona profil: lewat tengah malam Makassar sudah esok');
select is(tanggal_hari_ini('00000000-0000-0000-0000-0000000000f1', timestamptz '2026-12-13 15:59+00'), date '2026-12-13', 'sebelum 00.00 zona profil masih hari itu');
select is(tanggal_hari_ini('00000000-0000-0000-0000-0000000000f2', timestamptz '2026-12-13 16:30+00'), date '2026-12-13', 'tanpa profil: bawaan Asia/Jakarta');
select is(tanggal_hari_ini('00000000-0000-0000-0000-0000000000f2', timestamptz '2026-12-13 17:00+00'), date '2026-12-14', 'Jakarta berganti tepat 00.00 WIB (17.00 UTC)');

-- ===== tabel =====
insert into soal_hari_ini (user_id, tanggal, soal_id, alasan) values
  ('00000000-0000-0000-0000-0000000000f1', '2026-12-14', 'G1-biasa-HI1', 'lanjutan'),
  ('00000000-0000-0000-0000-0000000000f1', '2026-12-15', 'G1-biasa-HI2', 'pulihkan_kemarin'),
  ('00000000-0000-0000-0000-0000000000f2', '2026-12-14', 'G1-biasa-HI1', 'lanjutan');
select throws_ok($$insert into soal_hari_ini (user_id, tanggal, soal_id, alasan) values ('00000000-0000-0000-0000-0000000000f1', '2026-12-14', 'G1-biasa-HI2', 'lanjutan')$$, '23505', null, 'satu soal per pengguna per tanggal');
select lives_ok($$insert into soal_hari_ini (user_id, tanggal, soal_id, alasan) values ('00000000-0000-0000-0000-0000000000f1', '2026-12-14', 'G1-biasa-HI2', 'lanjutan') on conflict do nothing$$, 'permintaan bersamaan: yang kedua diam, soal pertama tetap');
select is((select soal_id from soal_hari_ini where user_id = '00000000-0000-0000-0000-0000000000f1' and tanggal = '2026-12-14'), 'G1-biasa-HI1', 'soal sepanjang hari tetap yang pertama');
select throws_ok($$insert into soal_hari_ini (user_id, tanggal, soal_id, alasan) values ('00000000-0000-0000-0000-0000000000f1', '2026-12-16', 'G1-biasa-HI1', 'acak')$$, '23514', null, 'alasan di luar daftar ditolak');

-- ===== pekan =====
-- Senin 2026-12-14 .. Minggu 2026-12-20 (zona Makassar). Soal HI1 selesai Senin 09.00 Makassar (01.00 UTC); HI2 dikerjakan tapi dibuka (predikat dibuka) Selasa → tetap selesai.
insert into percobaan_soal (id, user_id, id_sesi_soal, soal_id, revisi_soal, jenis_soal, mode, aksi, benar_semua, diterima_pada, versi, detik_aktif) values
  ('00000000-0000-0000-0003-000000000001', '00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0004-000000000001', 'G1-biasa-HI1', null, 'biasa', 'latihan', 'periksa', true, '2026-12-14 01:00+00', '{}', 50);
select is((select count(*)::int from pekan_soal_hari_ini('00000000-0000-0000-0000-0000000000f1', timestamptz '2026-12-16 02:00+00')), 7, 'pekan = 7 hari');
select is((select min(tanggal) from pekan_soal_hari_ini('00000000-0000-0000-0000-0000000000f1', timestamptz '2026-12-16 02:00+00')), date '2026-12-14', 'pekan mulai Senin');
select is((select selesai from pekan_soal_hari_ini('00000000-0000-0000-0000-0000000000f1', timestamptz '2026-12-16 02:00+00') where tanggal = '2026-12-14'), true, 'Senin: soalnya selesai pada tanggal itu');
select is((select selesai from pekan_soal_hari_ini('00000000-0000-0000-0000-0000000000f1', timestamptz '2026-12-16 02:00+00') where tanggal = '2026-12-15'), false, 'Selasa: ada soal tapi belum selesai');
select is((select ada from pekan_soal_hari_ini('00000000-0000-0000-0000-0000000000f1', timestamptz '2026-12-16 02:00+00') where tanggal = '2026-12-17'), false, 'hari tanpa baris: tidak ada soal, bukan selesai');

-- ===== RLS =====
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000f1", "role": "authenticated"}';
select is((select count(*)::int from soal_hari_ini), 2, 'pemilik membaca miliknya saja');
select throws_ok($$insert into soal_hari_ini (user_id, tanggal, soal_id, alasan) values ('00000000-0000-0000-0000-0000000000f1', '2026-12-17', 'G1-biasa-HI1', 'lanjutan')$$, '42501', null, 'pengguna tidak bisa menulis');
select is(jsonb_array_length(unduh_data_saya() -> 'soal_hari_ini'), 2, 'unduh data memuat soal_hari_ini milik pemanggil');
reset role;

delete from auth.users where id = '00000000-0000-0000-0000-0000000000f1';
select is((select count(*)::int from soal_hari_ini where user_id = '00000000-0000-0000-0000-0000000000f1'), 0, 'ikut terhapus bersama akun');

select * from finish();
rollback;
