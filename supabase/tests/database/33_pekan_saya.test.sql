-- Layar Peringkat K1: peringkat pekan ini dan pekan lalu, jumlah peserta, XP dan asalnya, hari belajar pekan ini.
-- Peserta hanya yang berbaris profil dan memilih ikut (sama dengan papan). Rincian asal berjumlah sama dengan XP.
-- Waktu acuan: Rabu 2026-09-30 10:00 WIB; pekan ini mulai Senin 09-28, pekan lalu 09-21.
begin;
select plan(9);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a1@tes.local'), ('00000000-0000-0000-0000-0000000000a2', 'a2@tes.local'),
  ('00000000-0000-0000-0000-0000000000a3', 'a3@tes.local'), ('00000000-0000-0000-0000-0000000000a4', 'a4@tes.local');
insert into profil (user_id, nama_tampilan, ikut_papan_peringkat) values
  ('00000000-0000-0000-0000-0000000000a1', 'Satu', true),
  ('00000000-0000-0000-0000-0000000000a2', 'Dua', true),
  ('00000000-0000-0000-0000-0000000000a3', 'Sembunyi', false);
-- a4 tanpa baris profil: tidak pernah memilih ikut, jadi bukan peserta.

insert into entri_konten (id, jenis, slug) values
  ('10000000-0000-0000-0000-0000000000a1', 'materi', 'm1'), ('10000000-0000-0000-0000-0000000000a2', 'materi', 'm2'),
  ('10000000-0000-0000-0000-0000000000a3', 'soal_hitung', 'H-2'), ('10000000-0000-0000-0000-0000000000a4', 'soal_kuis', 'K-1');
insert into daftar_refs values ('R09-7', 9) on conflict do nothing;
insert into revisi (id, entri_id, isi, dibuat_oleh, status, refs) values
  ('20000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-0000000000a1', '{}', '00000000-0000-0000-0000-0000000000a1', 'disetujui', '{R09-7}'),
  ('20000000-0000-0000-0000-0000000000a2', '10000000-0000-0000-0000-0000000000a2', '{}', '00000000-0000-0000-0000-0000000000a1', 'disetujui', '{R09-7}'),
  ('20000000-0000-0000-0000-0000000000a3', '10000000-0000-0000-0000-0000000000a3', '{"tingkat": "sulit"}', '00000000-0000-0000-0000-0000000000a1', 'disetujui', '{R09-7}'),
  ('20000000-0000-0000-0000-0000000000a4', '10000000-0000-0000-0000-0000000000a4', '{}', '00000000-0000-0000-0000-0000000000a1', 'disetujui', '{R09-7}');
update entri_konten set revisi_terbit_id = ('20000000' || substr(id::text, 9))::uuid, versi_terbit = 1 where id::text like '10000000-0000-0000-0000-0000000000a_';

insert into log_kegiatan (user_id, jenis, slug, benar, terjadi_pada) values
  -- a1 pekan lalu: m1 + 1 hari = 12. Pekan ini: kuis 5, soal sulit 30, pelajaran 10, 3 hari (Sen–Rab) 6 = 51.
  ('00000000-0000-0000-0000-0000000000a1', 'pelajaran', 'm1', null, '2026-09-22 09:00+07'),
  ('00000000-0000-0000-0000-0000000000a1', 'kuis', 'K-1', true, '2026-09-28 09:00+07'),
  ('00000000-0000-0000-0000-0000000000a1', 'soal', 'H-2', true, '2026-09-29 09:00+07'),
  ('00000000-0000-0000-0000-0000000000a1', 'pelajaran', 'm2', null, '2026-09-30 09:00+07'),
  -- a2 pekan lalu: kuis 5 + soal 30 + 2 hari = 39. Pekan ini: m1 + m2 + 1 hari = 22.
  ('00000000-0000-0000-0000-0000000000a2', 'kuis', 'K-1', true, '2026-09-23 09:00+07'),
  ('00000000-0000-0000-0000-0000000000a2', 'soal', 'H-2', true, '2026-09-24 09:00+07'),
  ('00000000-0000-0000-0000-0000000000a2', 'pelajaran', 'm1', null, '2026-09-28 09:00+07'),
  ('00000000-0000-0000-0000-0000000000a2', 'pelajaran', 'm2', null, '2026-09-28 10:00+07'),
  -- a3 dan a4 ber-XP pekan ini tetapi bukan peserta.
  ('00000000-0000-0000-0000-0000000000a3', 'soal', 'H-2', true, '2026-09-29 09:00+07'),
  ('00000000-0000-0000-0000-0000000000a4', 'kuis', 'K-1', true, '2026-09-28 09:00+07');

select is(
  (select row(peringkat, peringkat_pekan_lalu, jumlah_peserta, xp, xp_pekan_lalu)::text
   from pekan_saya_pada('00000000-0000-0000-0000-0000000000a1', '2026-09-30 10:00+07')),
  '(1,2,2,51,12)', 'a1: naik dari 2 ke 1, dua peserta, XP pekan ini dan pekan lalu');
select is(
  (select row(xp_pelajaran, xp_soal, xp_kuis, xp_hari)::text
   from pekan_saya_pada('00000000-0000-0000-0000-0000000000a1', '2026-09-30 10:00+07')),
  '(10,30,5,6)', 'a1: XP dipecah menurut asal');
select ok(
  (select xp = xp_pelajaran + xp_soal + xp_kuis + xp_hari from pekan_saya_pada('00000000-0000-0000-0000-0000000000a1', '2026-09-30 10:00+07')),
  'rincian asal berjumlah sama dengan XP pekan ini');
select is(
  (select hari_belajar from pekan_saya_pada('00000000-0000-0000-0000-0000000000a1', '2026-09-30 10:00+07')),
  '{1,2,3}'::int[], 'a1: belajar Senin, Selasa, Rabu');
select is(
  (select row(peringkat, peringkat_pekan_lalu, xp, xp_pekan_lalu)::text
   from pekan_saya_pada('00000000-0000-0000-0000-0000000000a2', '2026-09-30 10:00+07')),
  '(2,1,22,39)', 'a2: turun dari 1 ke 2');
select is(
  (select row(peringkat, jumlah_peserta, xp)::text
   from pekan_saya_pada('00000000-0000-0000-0000-0000000000a3', '2026-09-30 10:00+07')),
  '(,2,32)', 'tidak ikut papan: tanpa peringkat, XP tetap terbaca');
select is(
  (select xp from papan_peringkat_pada('minggu', 10, '2026-09-30 10:00+07', null) where nama_tampilan = 'Satu'),
  (select xp from pekan_saya_pada('00000000-0000-0000-0000-0000000000a1', '2026-09-30 10:00+07')),
  'XP di hero sama dengan XP di papan');

set local role authenticated;
select throws_ok($$select * from pekan_saya_pada('00000000-0000-0000-0000-0000000000a1', now())$$, '42501', null,
  'fungsi internal tidak bisa dipanggil klien');
select throws_ok($$select * from pekan_saya()$$, '42501', 'belum masuk', 'tanpa sesi ditolak');

select * from finish();
rollback;
