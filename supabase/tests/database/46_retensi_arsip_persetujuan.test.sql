-- supabase/tests/database/46_retensi_arsip_persetujuan.test.sql
-- Arsip bukti persetujuan dihapus setelah 5 tahun sejak diarsipkan; yang lebih muda bertahan.
begin;
select plan(2);

insert into arsip_persetujuan (hash_user, jenis, versi, setuju, pada, diarsipkan_pada) values
  ('lama', 'push', 8, true, now() - interval '7 years', now() - interval '5 years 1 day'),
  ('baru', 'push', 8, true, now() - interval '7 years', now() - interval '4 years 11 months');

select hapus_data_kedaluwarsa();
select is((select count(*) from arsip_persetujuan where hash_user = 'lama'), 0::bigint, 'arsip lebih dari 5 tahun dihapus');
select is((select count(*) from arsip_persetujuan where hash_user = 'baru'), 1::bigint, 'arsip belum 5 tahun bertahan');

select * from finish();
rollback;
