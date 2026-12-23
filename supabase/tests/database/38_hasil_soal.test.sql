-- supabase/tests/database/38_hasil_soal.test.sql
-- hasil_soal (spec latihan per bab 2.3, 10.1 butir 5): satu baris per soal per pengguna; modul, tingkat, label dari bank_soal
-- (soal bank) atau revisi + modul_bab_kb (soal kurasi); waktu aktif dari percobaan yang benar. Predikat tiap kasus XP: 37_*.
begin;
select plan(23);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a1@tes.local'), ('00000000-0000-0000-0000-0000000000a2', 'a2@tes.local');
insert into entri_konten (id, jenis, slug) values
  ('00000000-0000-0000-0001-000000000001', 'soal_hitung', 'H-01'), ('00000000-0000-0000-0001-000000000002', 'soal_hitung', 'H-02'),
  ('00000000-0000-0000-0001-000000000003', 'soal_hitung', 'H-03');
insert into revisi (id, entri_id, isi, refs, dibuat_oleh) values
  ('00000000-0000-0000-0002-000000000001', '00000000-0000-0000-0001-000000000001', '{"bab": 4, "tingkat": "menengah"}', '{R01-1}', '00000000-0000-0000-0000-0000000000a1'),
  ('00000000-0000-0000-0002-000000000002', '00000000-0000-0000-0001-000000000002', '{"bab": 99, "tingkat": "dasar"}', '{R01-1}', '00000000-0000-0000-0000-0000000000a1'),
  ('00000000-0000-0000-0002-000000000003', '00000000-0000-0000-0001-000000000003', '{"bab": 1, "tingkat": "dasar"}', '{R01-1}', '00000000-0000-0000-0000-0000000000a1');
insert into bank_soal (kode, versi_generator, keluarga, tingkat, modul, label, jumlah_mayit, jumlah_ahli_waris) values
  ('G1-biasa-AAA', 1, 'biasa', 'sulit', '{3,4}', '{aul:1,radd}', 1, 3);

-- Satu kejadian; menit dihitung dari 2026-11-01 10:00 UTC. Bantuan wajib untuk petunjuk/buka_kolom (check tabel).
create function sisip(p_user text, p_nomor int, p_sesi int, p_soal text, p_revisi int, p_aksi text, p_benar boolean, p_menit int, p_detik int default null) returns void language sql as $$
  insert into percobaan_soal (id, user_id, id_sesi_soal, soal_id, revisi_soal, jenis_soal, mode, aksi, benar_semua, diterima_pada, versi, bantuan, detik_aktif)
  values (('00000000-0000-0000-0003-' || lpad(p_nomor::text, 12, '0'))::uuid, ('00000000-0000-0000-0000-0000000000' || p_user)::uuid,
    ('00000000-0000-0000-0004-' || lpad(p_sesi::text, 12, '0'))::uuid, p_soal, ('00000000-0000-0000-0002-00000000000' || p_revisi)::uuid, 'biasa', 'latihan', p_aksi, p_benar,
    timestamptz '2026-11-01 10:00+00' + p_menit * interval '1 minute', '{}',
    case p_aksi when 'petunjuk' then '{"idKolom":"bagian","tingkat":1}'::jsonb when 'buka_kolom' then '{"idKolom":"bagian"}'::jsonb end, p_detik) $$;
create function kolom(p_soal text, p_kolom text) returns jsonb language sql as $$
  select (to_jsonb(h) -> p_kolom) from hasil_soal('00000000-0000-0000-0000-0000000000a1') h where h.soal_id = p_soal $$;

-- S1 kurasi: bab KB 4 → modul 3, menengah; salah lalu benar (detik 120).
select sisip('a1', 1, 1, 'H-01', 1, 'periksa', false, 1); select sisip('a1', 2, 1, 'H-01', 1, 'periksa', true, 2, 120);
-- S2 bank: Periksa pertama langsung benar (detik 300); metadata dari bank_soal walau revisinya milik soal lain.
select sisip('a1', 3, 2, 'G1-biasa-AAA', 1, 'periksa', true, 10, 300);
-- S3 kurasi dengan bab yang tidak ada di peta: modul kosong; membuka jawaban.
select sisip('a1', 4, 3, 'H-02', 2, 'lihat_jawaban', false, 20);
-- S4 hanya dibuka (aksi buka): belum selesai.
select sisip('a1', 5, 4, 'H-03', 3, 'buka', null, 30);
-- Pengguna lain tidak ikut.
select sisip('a2', 6, 5, 'H-01', 1, 'periksa', true, 40);

select is((select count(*)::int from hasil_soal('00000000-0000-0000-0000-0000000000a1')), 4, 'satu baris per soal milik pengguna itu');
select is((select count(*)::int from hasil_soal('00000000-0000-0000-0000-0000000000a2')), 1, 'pengguna lain punya barisnya sendiri');

select is(kolom('H-01', 'predikat'), '"mandiri"'::jsonb, 'S1 predikat: benar setelah satu salah tetap mandiri');
select is(kolom('H-01', 'modul'), '[3]'::jsonb, 'S1 modul dari bab KB 4 lewat modul_bab_kb');
select is(kolom('H-01', 'tingkat'), '"menengah"'::jsonb, 'S1 tingkat dari revisi');
select is(kolom('H-01', 'label'), '[]'::jsonb, 'S1 soal kurasi tanpa label');
select is(kolom('H-01', 'detik_aktif'), '120'::jsonb, 'S1 detik dari percobaan yang benar');
select is((select selesai_pada from hasil_soal('00000000-0000-0000-0000-0000000000a1') where soal_id = 'H-01'), timestamptz '2026-11-01 10:02+00', 'S1 selesai saat benar');
select is(kolom('H-01', 'periksa_pertama_benar'), 'false'::jsonb, 'S1 Periksa pertama salah');
select is(kolom('H-01', 'ada_periksa_salah'), 'true'::jsonb, 'S1 ada Periksa salah');

select is(kolom('G1-biasa-AAA', 'modul'), '[3,4]'::jsonb, 'S2 modul dari bank_soal');
select is(kolom('G1-biasa-AAA', 'tingkat'), '"sulit"'::jsonb, 'S2 tingkat dari bank_soal');
select is(kolom('G1-biasa-AAA', 'label'), '["aul:1","radd"]'::jsonb, 'S2 label dari bank_soal');
select is(kolom('G1-biasa-AAA', 'periksa_pertama_benar'), 'true'::jsonb, 'S2 Periksa pertama langsung benar');
select is(kolom('G1-biasa-AAA', 'ada_periksa_salah'), 'false'::jsonb, 'S2 tidak ada Periksa salah');

select is(kolom('H-02', 'predikat'), '"dibuka"'::jsonb, 'S3 melihat jawaban = dibuka tanpa harus benar');
select is(kolom('H-02', 'modul'), '[]'::jsonb, 'S3 bab KB di luar peta = modul kosong');
select is((select selesai_pada from hasil_soal('00000000-0000-0000-0000-0000000000a1') where soal_id = 'H-02'), timestamptz '2026-11-01 10:20+00', 'S3 selesai saat jawaban dilihat');
select is(kolom('H-02', 'detik_aktif'), 'null'::jsonb, 'S3 tanpa detik');

select is(kolom('H-03', 'predikat'), 'null'::jsonb, 'S4 hanya dibuka = belum selesai');
select is((select selesai_pada from hasil_soal('00000000-0000-0000-0000-0000000000a1') where soal_id = 'H-03'), null, 'S4 tanpa waktu selesai');
select is((select terakhir_disentuh from hasil_soal('00000000-0000-0000-0000-0000000000a1') where soal_id = 'H-03'), timestamptz '2026-11-01 10:30+00', 'S4 terakhir disentuh = saat dibuka');

select ok(not has_function_privilege('authenticated', 'hasil_soal(uuid)', 'execute') and not has_function_privilege('anon', 'hasil_soal(uuid)', 'execute')
  and has_function_privilege('service_role', 'hasil_soal(uuid)', 'execute'), 'hasil_soal hanya service_role (pemanggil lain lewat pembungkus auth.uid())');

select * from finish();
rollback;
