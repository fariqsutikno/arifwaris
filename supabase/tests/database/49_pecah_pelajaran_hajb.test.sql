-- supabase/tests/database/49_pecah_pelajaran_hajb.test.sql
-- T095b: penyelesaian pelajaran hajb lama dihitung untuk kedua pecahannya. Isi migrasi diambil dari schema_migrations, seperti tes 48.
begin;
select plan(7);

create function pg_temp.jalankan_pecahan() returns void language plpgsql as $$
declare pernyataan text;
begin
  for pernyataan in select unnest(statements) from supabase_migrations.schema_migrations where version = '20261223000003' loop
    execute pernyataan;
  end loop;
end $$;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'selesai@tes.local'), ('00000000-0000-0000-0000-0000000000e2', 'belum@tes.local'),
  ('00000000-0000-0000-0000-0000000000e3', 'baru@tes.local');
insert into progres_belajar (user_id, pelajaran_slug, selesai, diubah_pada) values
  ('00000000-0000-0000-0000-0000000000e1', '5-1-hajb', true, '2026-12-01 00:00+00'),
  ('00000000-0000-0000-0000-0000000000e2', '5-1-hajb', false, '2026-12-01 00:00+00'),
  ('00000000-0000-0000-0000-0000000000e3', '5-1-hajb', true, '2026-12-01 00:00+00'),
  ('00000000-0000-0000-0000-0000000000e3', '5-1b-hajb-hirman', false, '2026-12-01 00:00+00');
create temporary view pecahan as select user_id, selesai, diubah_pada from progres_belajar
  where pelajaran_slug = '5-1b-hajb-hirman' and user_id::text like '00000000-0000-0000-0000-0000000000e%';
create temporary table log_sebelum as select count(*) as jumlah from log_kegiatan;

select lives_ok('select pg_temp.jalankan_pecahan()', 'migrasi berjalan di atas data lama');
select is((select selesai from pecahan where user_id = '00000000-0000-0000-0000-0000000000e1'), true, 'yang selesai dianggap menyelesaikan pecahannya');
select is((select diubah_pada from pecahan where user_id = '00000000-0000-0000-0000-0000000000e1'), '2026-12-01 00:00+00'::timestamptz, 'waktu mengikuti penyelesaian lama');
select is((select count(*)::int from pecahan where user_id = '00000000-0000-0000-0000-0000000000e2'), 0, 'yang belum selesai tidak diberi baris');
select is((select selesai from pecahan where user_id = '00000000-0000-0000-0000-0000000000e3'), false, 'penyelesaian versi baru tidak menandai pecahan kedua');

select pg_temp.jalankan_pecahan();
select is((select count(*)::int from pecahan), 2, 'dijalankan ulang tidak menggandakan');
select is((select count(*) from log_kegiatan), (select jumlah from log_sebelum), 'XP tidak bertambah');

select * from finish();
rollback;
