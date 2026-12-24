-- supabase/tests/database/47_terbaru_menang_jam_server.test.sql
-- SEC-039: stempel di masa depan dibatasi ke jam server; simpanan sah sesudahnya tidak lagi ditolak.
begin;
select plan(4);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000c9', 'jam@tes.local');

insert into riwayat_hitung (id, user_id, kasus, judul, disimpan_pada)
  values ('k1', '00000000-0000-0000-0000-0000000000c9', '{}', 'jam maju', now() + interval '1 day');
select ok((select disimpan_pada <= now() + interval '5 minutes' from riwayat_hitung where id = 'k1'), 'stempel masa depan dibatasi saat tambah');

update riwayat_hitung set judul = 'jam benar', disimpan_pada = now() + interval '1 second' where id = 'k1';
select is((select judul from riwayat_hitung where id = 'k1'), 'jam benar', 'simpanan berjam benar sesudahnya diterima');

update riwayat_hitung set judul = 'lebih lama', disimpan_pada = now() - interval '1 hour' where id = 'k1';
select is((select judul from riwayat_hitung where id = 'k1'), 'jam benar', 'yang lebih lama tetap ditolak');

update riwayat_hitung set judul = 'jam maju lagi', disimpan_pada = now() + interval '2 days' where id = 'k1';
select ok((select disimpan_pada <= now() + interval '5 minutes' from riwayat_hitung where id = 'k1'), 'stempel masa depan dibatasi saat ubah');

select * from finish();
rollback;
