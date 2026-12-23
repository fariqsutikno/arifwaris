-- supabase/tests/database/36_capaian_bab.test.sql
-- capaian_bab (spec 2026-12-13 10.1 butir 7, 8): pemilik membaca miliknya, tidak menulis; unduh data memuatnya; ikut terhapus bersama akun.
begin;
select plan(9);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'c1@tes.local'), ('00000000-0000-0000-0000-0000000000c2', 'c2@tes.local');
insert into capaian_bab (user_id, modul, tingkat) values
  ('00000000-0000-0000-0000-0000000000c1', 3, 1), ('00000000-0000-0000-0000-0000000000c1', 3, 2),
  ('00000000-0000-0000-0000-0000000000c2', 3, 1);

select throws_ok($$insert into capaian_bab (user_id, modul, tingkat) values ('00000000-0000-0000-0000-0000000000c1', 3, 2)$$, '23505', null, 'satu baris per bab dan tingkat');
select throws_ok($$insert into capaian_bab (user_id, modul, tingkat) values ('00000000-0000-0000-0000-0000000000c1', 16, 1)$$, '23514', null, 'modul di luar 1..15 ditolak');
select throws_ok($$insert into capaian_bab (user_id, modul, tingkat) values ('00000000-0000-0000-0000-0000000000c1', 4, 0)$$, '23514', null, 'tingkat 0 tidak disimpan (hanya yang pernah tercapai)');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000c1", "role": "authenticated"}';
select is((select count(*) from capaian_bab), 2::bigint, 'hanya baris sendiri yang terbaca');
select throws_ok($$insert into capaian_bab (user_id, modul, tingkat) values ('00000000-0000-0000-0000-0000000000c1', 4, 1)$$, '42501', null, 'pengguna tidak bisa menulis capaiannya sendiri');
select throws_ok($$delete from capaian_bab$$, '42501', null, 'pengguna tidak bisa menghapus capaian');
select is(jsonb_array_length(unduh_data_saya() -> 'capaian_bab'), 2, 'unduh data memuat capaian_bab milik pemanggil saja');
reset role;

set local role anon;
select throws_ok($$select count(*) from capaian_bab$$, '42501', null, 'tamu tidak bisa membaca');
reset role;

delete from auth.users where id = '00000000-0000-0000-0000-0000000000c1';
select is((select count(*) from capaian_bab where user_id = '00000000-0000-0000-0000-0000000000c1'), 0::bigint, 'capaian ikut terhapus bersama akun');

select * from finish();
rollback;
