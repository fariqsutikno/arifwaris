-- supabase/tests/database/42_persetujuan_tanpa_duplikat.test.sql
-- SEC-008/SEC-009: pilihan yang sama tidak menambah baris; perubahan pilihan tetap tercatat; authenticated tak bisa TRUNCATE.
begin;
select plan(4);

insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-0000000000e1', 'a@tes.local', '{}');
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000e1", "role": "authenticated"}';

select atur_persetujuan('push', true, 1);
select atur_persetujuan('push', true, 1);
select atur_persetujuan('push', true, 1);
select is((select count(*) from persetujuan where jenis = 'push'), 1::bigint, 'pilihan yang sama tiga kali = satu baris');

reset role;
update persetujuan set pada = pada - interval '1 minute';
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000e1", "role": "authenticated"}';
select atur_persetujuan('push', false, 1);
select is((select count(*) from persetujuan where jenis = 'push'), 2::bigint, 'menarik persetujuan menambah satu baris jejak');
select atur_persetujuan('push', true, 2);
select is((select count(*) from persetujuan where jenis = 'push'), 3::bigint, 'versi baru menambah baris');

select throws_ok($$truncate profil$$, '42501', null, 'authenticated tidak punya TRUNCATE');

select * from finish();
rollback;
