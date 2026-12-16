-- supabase/tests/database/43_admin_tak_mencabut_diri.test.sql
-- SEC-021: admin tidak bisa menghapus/menurunkan baris perannya sendiri lewat DML langsung; admin lain boleh mengaturnya.
begin;
select plan(4);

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
reset role;
select lives_ok($$delete from auth.users where id = '00000000-0000-0000-0000-0000000000a1'$$, 'hapus akun (cascade) tidak terhalang pagar');

select * from finish();
rollback;
