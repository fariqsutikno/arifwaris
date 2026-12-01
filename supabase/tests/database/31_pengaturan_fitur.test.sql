-- supabase/tests/database/31_pengaturan_fitur.test.sql
-- Saklar fitur: mati bawaan, anon bisa baca, hanya admin yang bisa mengubah (dan hanya kolom aktif).
begin;
select plan(8);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'admin@tes.local'),
  ('00000000-0000-0000-0000-0000000000c2', 'biasa@tes.local');
insert into peran_pengguna values ('00000000-0000-0000-0000-0000000000c1', 'admin');

select is((select aktif from pengaturan_fitur where kunci = 'amin'), false, 'amin mati bawaan');

set local role anon;
select is((select aktif from pengaturan_fitur where kunci = 'amin'), false, 'anon bisa membaca saklar');
select throws_ok($$update pengaturan_fitur set aktif = true where kunci = 'amin'$$, '42501', null, 'anon tidak bisa menulis');

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}';
select is((select count(*) from pengaturan_fitur), 1::bigint, 'pengguna biasa bisa membaca');
update pengaturan_fitur set aktif = true where kunci = 'amin';
select is((select aktif from pengaturan_fitur where kunci = 'amin'), false, 'pengguna biasa: update tak mengubah baris (RLS)');
select throws_ok($$insert into pengaturan_fitur (kunci) values ('lain')$$, '42501', null, 'pengguna biasa tidak bisa menambah');

set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}';
update pengaturan_fitur set aktif = true where kunci = 'amin';
select is((select aktif from pengaturan_fitur where kunci = 'amin'), true, 'admin bisa menghidupkan');
select throws_ok($$update pengaturan_fitur set kunci = 'x' where kunci = 'amin'$$, '42501', null, 'admin pun tak bisa mengganti kunci');

select * from finish();
rollback;
