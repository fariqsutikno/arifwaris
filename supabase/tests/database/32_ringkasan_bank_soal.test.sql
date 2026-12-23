-- supabase/tests/database/32_ringkasan_bank_soal.test.sql
-- Ringkasan bank soal: hanya admin yang menyegarkan, semua orang membaca, soal kuis tidak ikut terhitung.
begin;
select plan(8);

delete from bank_soal;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'impor@tes.local'),
  ('00000000-0000-0000-0000-0000000000c2', 'penulis@tes.local');
insert into peran_pengguna values
  ('00000000-0000-0000-0000-0000000000c1', 'admin'),
  ('00000000-0000-0000-0000-0000000000c2', 'penulis');

-- 6 hitung dasar (modul 3 x4, modul 3+4 x2), 1 hitung sulit (modul 4), 1 kuis (tidak dihitung).
insert into bank_soal (kode, versi_generator, keluarga, tingkat, modul, label, jumlah_mayit, jumlah_ahli_waris, bentuk) values
  ('R-1', 1, 'biasa', 'dasar', '{3}', '{}', 1, 2, 'hitung'), ('R-2', 1, 'biasa', 'dasar', '{3}', '{}', 1, 2, 'hitung'),
  ('R-3', 1, 'biasa', 'dasar', '{3}', '{}', 1, 2, 'hitung'), ('R-4', 1, 'biasa', 'dasar', '{3}', '{}', 1, 2, 'hitung'),
  ('R-5', 1, 'biasa', 'dasar', '{3,4}', '{}', 1, 2, 'hitung'), ('R-6', 1, 'biasa', 'dasar', '{3,4}', '{}', 1, 2, 'hitung'),
  ('R-7', 1, 'biasa', 'sulit', '{4}', '{}', 1, 2, 'hitung'), ('R-8', 1, 'biasa', 'dasar', '{3}', '{}', 1, 2, 'kuis');

set local role anon;
select throws_ok($$select segarkan_ringkasan_bank()$$, '42501', null, 'anonim tidak bisa menyegarkan');
reset role;

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}';
select throws_ok($$select segarkan_ringkasan_bank()$$, '42501', null, 'penulis tidak bisa menyegarkan');
reset role;

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}';
select lives_ok($$select segarkan_ringkasan_bank()$$, 'admin bisa menyegarkan');
select throws_ok($$insert into bank_soal_ringkasan values ('dasar', 9, 1)$$, '42501', null, 'admin pun tidak menulis tabel langsung');
reset role;

set local role anon;
select is((select jumlah from bank_soal_ringkasan where tingkat = 'dasar' and modul = 0), 6, 'total dasar tanpa soal kuis');
select is((select jumlah from bank_soal_ringkasan where tingkat = 'dasar' and modul = 3), 6, 'modul 3 dasar: semua yang punya modul 3');
select is((select jumlah from bank_soal_ringkasan where tingkat = 'sulit' and modul = 4), 1, 'modul 4 sulit');
select is((select count(*) from bank_soal_ringkasan), 5::bigint, 'lima baris: dua total, tiga per modul');
reset role;

select * from finish();
rollback;
