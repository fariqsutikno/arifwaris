-- supabase/tests/database/45_persetujuan_versi_dan_arsip.test.sql
-- SEC-008 sisa: p_versi di atas versi terbit ditolak. SEC-023: hapus akun meninggalkan arsip berhash tanpa identitas.
begin;
select plan(6);

insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-0000000000e2', 'b@tes.local', '{}');
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000e2", "role": "authenticated"}';

select throws_ok($$select atur_persetujuan('push', true, 999)$$, '22023', 'versi tak dikenal', 'versi 999 ditolak');
select lives_ok($$select atur_persetujuan('push', true, 8)$$, 'versi terbit diterima');
select is((select count(*) from persetujuan), 1::bigint, 'baris tersimpan');

reset role;
delete from auth.users where id = '00000000-0000-0000-0000-0000000000e2';
select is((select count(*) from persetujuan), 0::bigint, 'persetujuan ikut terhapus');
select is(
  (select count(*) from arsip_persetujuan where jenis = 'push' and versi = 8 and setuju
     and hash_user = encode(sha256(convert_to('00000000-0000-0000-0000-0000000000e2', 'utf8')), 'hex')),
  1::bigint, 'arsip berhash tersisa');
select is((select count(*) from arsip_persetujuan where hash_user like '%0000000000e2%'), 0::bigint, 'arsip tak memuat id mentah');

select * from finish();
rollback;
