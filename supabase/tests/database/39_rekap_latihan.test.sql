-- supabase/tests/database/39_rekap_latihan.test.sql
-- rekap_latihan, rekap_latihan_saya, riwayat_latihan_saya (spec latihan per bab 10.1 butir 5): jumlah per bab dan tingkat, rekor dan
-- rata-rata waktu, hasil per tingkat, hitungan per hari (zona profil, 12 minggu), capaian bab; riwayat bercampur terbaru dulu.
-- Acuan waktu: Minggu 2026-12-13 10:00 WIB. Kuis (jawaban_kuis, sesi_kuis) belum ada sampai T3: bagiannya kosong.
begin;
select plan(19);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000b1', 'b1@tes.local'), ('00000000-0000-0000-0000-0000000000b2', 'b2@tes.local');
insert into entri_konten (id, jenis, slug) values ('00000000-0000-0000-0001-000000000001', 'soal_hitung', 'H-01');
insert into revisi (id, entri_id, isi, refs, dibuat_oleh) values
  ('00000000-0000-0000-0002-000000000001', '00000000-0000-0000-0001-000000000001', '{}', '{R01-1}', '00000000-0000-0000-0000-0000000000b1');
insert into profil (user_id, nama_tampilan) values ('00000000-0000-0000-0000-0000000000b1', 'Satu');

-- 16 soal bank. B1..B7: modul 3 dasar mandiri (detik 10,300,200,100,100,101,100 pada 1..7 Des). B8: modul {3,4} dasar petunjuk.
-- B9: modul 3 menengah dibuka. B10: modul 3 sulit belum selesai (hanya buka). B11: modul 4 dasar mandiri (detik 77) pada 2026-12-12 17:30 UTC
-- (= 13 Des 00:30 WIB). B12: mandiri 2026-09-20 (di luar 12 minggu). B13: mandiri lebih cepat tetapi tanpa detik.
insert into bank_soal (kode, versi_generator, keluarga, tingkat, modul, jumlah_mayit, jumlah_ahli_waris)
select 'B' || n, 1, 'biasa',
  case when n = 9 then 'menengah' when n = 10 then 'sulit' else 'dasar' end,
  case when n = 8 then '{3,4}'::smallint[] when n in (11, 12) then '{4}'::smallint[] else '{3}'::smallint[] end, 1, 3
from generate_series(1, 13) n;

create function periksa(p_soal text, p_waktu timestamptz, p_detik int, p_user text default 'b1') returns void language sql as $$
  insert into percobaan_soal (id, user_id, id_sesi_soal, soal_id, revisi_soal, jenis_soal, mode, aksi, benar_semua, diterima_pada, versi, detik_aktif)
  values (gen_random_uuid(), ('00000000-0000-0000-0000-0000000000' || p_user)::uuid, gen_random_uuid(), p_soal, '00000000-0000-0000-0002-000000000001',
    'biasa', 'latihan', 'periksa', true, p_waktu, '{}', p_detik) $$;
create function aksi(p_soal text, p_aksi text, p_waktu timestamptz) returns void language sql as $$
  insert into percobaan_soal (id, user_id, id_sesi_soal, soal_id, revisi_soal, jenis_soal, mode, aksi, benar_semua, diterima_pada, versi, bantuan)
  values (gen_random_uuid(), '00000000-0000-0000-0000-0000000000b1', gen_random_uuid(), p_soal, '00000000-0000-0000-0002-000000000001',
    'biasa', 'latihan', p_aksi, case when p_aksi = 'buka' then null else false end, p_waktu, '{}',
    case p_aksi when 'petunjuk' then '{"idKolom":"bagian","tingkat":1}'::jsonb end) $$;

select periksa('B1', '2026-12-01 03:00+00', 10); select periksa('B2', '2026-12-02 03:00+00', 300); select periksa('B3', '2026-12-03 03:00+00', 200);
select periksa('B4', '2026-12-04 03:00+00', 100); select periksa('B5', '2026-12-05 03:00+00', 100); select periksa('B6', '2026-12-06 03:00+00', 101);
select periksa('B7', '2026-12-07 03:00+00', 100);
select aksi('B8', 'petunjuk', '2026-12-08 03:00+00'); select periksa('B8', '2026-12-08 03:05+00', 40);
select aksi('B9', 'lihat_jawaban', '2026-12-09 03:00+00');
select aksi('B10', 'buka', '2026-12-10 03:00+00');
select periksa('B11', '2026-12-12 17:30+00', 77);
select periksa('B12', '2026-09-20 03:00+00', 55);
select periksa('B13', '2026-12-11 03:00+00', null);
select periksa('B1', '2026-12-02 03:00+00', 5, 'b2');
insert into capaian_bab (user_id, modul, tingkat) values
  ('00000000-0000-0000-0000-0000000000b1', 3, 1), ('00000000-0000-0000-0000-0000000000b1', 3, 2), ('00000000-0000-0000-0000-0000000000b1', 4, 1);

create function rekap() returns jsonb language sql as $$ select rekap_latihan('00000000-0000-0000-0000-0000000000b1', timestamptz '2026-12-13 03:00+00') $$;

-- per_modul
select ok(rekap() -> 'per_modul' @> '[{"modul": 3, "selesai": 10, "mandiri": {"dasar": 8, "menengah": 0, "sulit": 0}, "dicoba": {"dasar": 9, "menengah": 1, "sulit": 0}}]',
  'bab 3: soal selesai apa pun hasilnya; mandiri dan dicoba per tingkat (belum selesai tidak dihitung)');
select ok(rekap() -> 'per_modul' @> '[{"modul": 4, "selesai": 3, "mandiri": {"dasar": 2}}]',
  'soal berlabel dua bab (B8) dihitung di tiap babnya');
select is((select count(*)::int from jsonb_array_elements(rekap() -> 'per_modul') e where (e ->> 'modul')::int = 3 and e ->> 'terakhir_pada' is not null), 1, 'terakhir_pada terisi');
select ok(rekap() -> 'per_modul' @> '[{"modul": 3, "kuis_terbaik": null, "kuis_jumlah": 0}]', 'kuis belum ada (T3): kosong');

-- rekor dan rata-rata
select ok(rekap() -> 'rekor' @> '[{"modul": 3, "tingkat": "dasar", "rekor": 10, "rata": 120, "dari": 5}]', 'rekor terkecil; rata-rata 5 soal terbaru dibulatkan');
select ok(not (rekap() -> 'rekor' @> '[{"modul": 3, "tingkat": "menengah"}]'), 'soal dibuka tidak masuk rekor');
select ok(rekap() -> 'rekor' @> '[{"modul": 4, "tingkat": "dasar", "rekor": 55}]', 'bab 4: B12 (55 detik) dan B11 (77) → rekor 55');

-- per tingkat (soal, bukan bab: B8 sekali saja)
select ok(rekap() -> 'per_tingkat' @> '[{"tingkat": "dasar", "mandiri": 10, "petunjuk": 1, "dibuka": 0}, {"tingkat": "menengah", "mandiri": 0, "petunjuk": 0, "dibuka": 1}]',
  'hasil per tingkat dihitung per soal');

-- per hari
select ok(rekap() -> 'per_hari' @> '[{"tanggal": "2026-12-13", "jumlah": 1}]', 'B11 dihitung pada tanggal zona profil (13 Des WIB, bukan 12 Des UTC)');
select ok(rekap() -> 'per_hari' @> '[{"tanggal": "2026-12-01", "jumlah": 1}]' and not (rekap() -> 'per_hari' @> '[{"tanggal": "2026-09-20"}]'),
  'di luar 12 minggu tidak ikut');
select is((select min((e ->> 'tanggal')::date) from jsonb_array_elements(rekap() -> 'per_hari') e), date '2026-12-01', 'terawal di dalam jendela (mulai Senin 21 Sep) adalah 1 Des');

-- capaian bab: tingkat tertinggi per bab
select is(rekap() -> 'capaian_bab' @> '[{"modul": 3, "tingkat": 2}, {"modul": 4, "tingkat": 1}]' and jsonb_array_length(rekap() -> 'capaian_bab') = 2, true, 'capaian bab = tingkat tertinggi per bab');

-- pengguna tanpa kejadian
select is(rekap_latihan('00000000-0000-0000-0000-0000000000ff', timestamptz '2026-12-13 03:00+00') ->> 'per_modul', '[]', 'pengguna kosong: daftar kosong, bukan galat');

-- riwayat dan pembungkus untuk pengguna masuk
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000b1", "role": "authenticated"}';
select is((select count(*)::int from riwayat_latihan_saya(null, 100)), 13, 'riwayat memuat semua soal milik pemanggil saja (B1 milik b2 tidak ikut)');
select is((select array_agg(soal_id order by waktu desc) from riwayat_latihan_saya(null, 3)), array['B11', 'B13', 'B10'], 'terbaru dulu, dibatasi jumlah');
select is((select array_agg(soal_id order by waktu desc) from riwayat_latihan_saya(
  (select waktu from riwayat_latihan_saya(null, 3) order by waktu limit 1), 2)), array['B9', 'B8'], 'halaman berikutnya mulai sebelum waktu terakhir');
select throws_ok($$select * from riwayat_latihan_saya(null, 101)$$, 'PT400', 'BATAS_TIDAK_SAH', 'batas di luar 1..100 ditolak');
select is(jsonb_array_length(rekap_latihan_saya() -> 'capaian_bab'), 2, 'pembungkus memakai pengguna yang masuk');
select throws_ok($$select rekap_latihan('00000000-0000-0000-0000-0000000000b2', now())$$, '42501', null, 'pengguna tidak bisa membaca rekap orang lain');
reset role;

select * from finish();
rollback;
