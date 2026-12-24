-- supabase/tests/database/48_jawaban_kuis_berkode.test.sql
-- T098b: data kuis bernomor lama terkonversi ke kode. Isi migrasi diambil dari schema_migrations (dicatat CLI saat diterapkan),
-- jadi yang diuji adalah berkas migrasinya sendiri, dijalankan ulang di atas data lama lalu dibatalkan.
begin;
select plan(9);

create function pg_temp.jalankan_konversi(p_tanpa_kolom boolean) returns void language plpgsql as $$
declare pernyataan text;
begin
  for pernyataan in select unnest(statements) from supabase_migrations.schema_migrations where version = '20261223000002' loop
    continue when p_tanpa_kolom and pernyataan ilike '%alter table jawaban_kuis add column%';
    execute pernyataan;
  end loop;
end $$;

alter table jawaban_kuis drop column kode_pilihan;
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000d1', 'kuis@tes.local');
insert into sesi_kuis (id, user_id, kode_paket, jumlah_soal, mode)
  values ('00000000-0000-0000-0000-0000000000d2', '00000000-0000-0000-0000-0000000000d1', 'uji', 3, 'langsung');
insert into jawaban_kuis (id, user_id, id_sesi, soal_kode, benar, indeks_pilihan, mode)
  select gen_random_uuid(), '00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000d2', kode, true, indeks, 'langsung'
  from (values ('K-1.1-1', 1), ('K-1.1-2', null), ('K-TAK-DIPETAKAN', 1)) as lama(kode, indeks);
insert into progres_latihan (user_id, soal_slug, jenis, jawaban_terakhir, benar, jumlah_coba, diubah_pada)
  select '00000000-0000-0000-0000-0000000000d1', slug, jenis, jawaban, true, 2, '2026-12-01 00:00+00'
  from (values ('K-1.1-1', 'kuis', '2'::jsonb), ('K-1.1-3', 'kuis', '"p2dc7b3aa"'), ('K-TAK-DIPETAKAN', 'kuis', '1'), ('K-1.1-1', 'hitung', '2')) as lama(slug, jenis, jawaban);

select lives_ok('select pg_temp.jalankan_konversi(false)', 'migrasi berjalan di atas data lama');

select is((select kode_pilihan from jawaban_kuis where soal_kode = 'K-1.1-1'), 'p6d5b685b', 'nomor jawaban menjadi kode pilihan');
select is((select count(*)::int from jawaban_kuis where kode_pilihan is null), 2, 'tak dijawab dan soal di luar peta dibiarkan');
select is((select jawaban_terakhir from progres_latihan where soal_slug = 'K-1.1-1' and jenis = 'kuis'), '"p0631a882"'::jsonb,
  'progres kuis ikut terkonversi walau diubah_pada tidak maju');
select is((select diubah_pada from progres_latihan where soal_slug = 'K-1.1-1' and jenis = 'kuis'), '2026-12-01 00:00+00'::timestamptz, 'waktu progres tidak berubah');
select is((select array_agg(jawaban_terakhir order by soal_slug, jenis) from progres_latihan where not (soal_slug = 'K-1.1-1' and jenis = 'kuis')),
  array['2', '"p2dc7b3aa"', '1']::jsonb[], 'soal hitung, jawaban yang sudah berkode, dan soal di luar peta tidak disentuh');

-- Pemicu dipasang kembali: simpanan yang lebih lama tetap ditolak.
update progres_latihan set jumlah_coba = 9, diubah_pada = '2026-11-01 00:00+00' where soal_slug = 'K-1.1-1' and jenis = 'kuis';
select is((select jumlah_coba from progres_latihan where soal_slug = 'K-1.1-1' and jenis = 'kuis'), 2, 'terbaru menang aktif lagi sesudah migrasi');

-- Jawaban sesudah migrasi memuat nomor urutan BARU beserta kodenya; menjalankan ulang konversi tidak boleh menimpanya.
update jawaban_kuis set indeks_pilihan = 0 where soal_kode = 'K-1.1-1';
drop table indeks_lama_kuis;
select lives_ok('select pg_temp.jalankan_konversi(true)', 'konversi bisa dijalankan ulang');
select is((select kode_pilihan from jawaban_kuis where soal_kode = 'K-1.1-1'), 'p6d5b685b', 'kode yang sudah ada tidak ditimpa');

select * from finish();
rollback;
