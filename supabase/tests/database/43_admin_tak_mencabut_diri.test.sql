-- supabase/tests/database/43_admin_tak_mencabut_diri.test.sql
-- SEC-021: admin tidak bisa menghapus/menurunkan baris perannya sendiri lewat DML langsung; admin lain boleh mengaturnya.
begin;
select plan(5);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin1@tes.local'),
  ('00000000-0000-0000-0000-0000000000a2', 'admin2@tes.local');
insert into peran_pengguna (user_id, peran) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin'),
  ('00000000-0000-0000-0000-0000000000a2', 'admin');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';
select throws_ok($$delete from peran_pengguna where user_id = '00000000-0000-0000-0000-0000000000a1'$$, '42501', null, 'admin tak bisa menghapus barisnya sendiri');
select throws_ok($$update peran_pengguna set peran = 'penulis' where user_id = '00000000-0000-0000-0000-0000000000a1'$$, '42501', null, 'admin tak bisa menurunkan dirinya sendiri');
select lives_ok($$update peran_pengguna set peran = 'penulis' where user_id = '00000000-0000-0000-0000-0000000000a2'$$, 'admin boleh mengatur admin lain');
select throws_ok($$update peran_pengguna set user_id = '00000000-0000-0000-0000-0000000000a3' where user_id = '00000000-0000-0000-0000-0000000000a1'$$, '42501', null, 'admin tak bisa memindahkan barisnya ke orang lain');
reset role;
-- Klaim JWT admin1 masih terpasang sesudah reset role; kosongkan supaya auth.uid() null seperti service_role.
select set_config('request.jwt.claims', '', true);
select lives_ok($$delete from auth.users where id = '00000000-0000-0000-0000-0000000000a1'$$, 'hapus akun (cascade) tidak terhalang pagar');

select * from finish();
rollback;
