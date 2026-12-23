-- supabase/tests/database/42_profil_kecakapan.test.sql
-- Latihan per bab T4 (spec 2026-12-13 10.1 butir 1, 5, 7, 12): kolom profil baru, kecakapan_pengguna, bahan_kecakapan, rekap_profil,
-- sekitar_saya, nama_pengguna_tersedia, unduh data. Acuan waktu: Rabu 2026-12-16 10:00 WIB (03:00 UTC).
begin;
select plan(37);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'c1@tes.local'), ('00000000-0000-0000-0000-0000000000c2', 'c2@tes.local'),
  ('00000000-0000-0000-0000-0000000000c3', 'c3@tes.local');
insert into entri_konten (id, jenis, slug) values ('00000000-0000-0000-0001-0000000000c1', 'soal_hitung', 'H-C1');
insert into revisi (id, entri_id, isi, refs, dibuat_oleh) values
  ('00000000-0000-0000-0002-0000000000c1', '00000000-0000-0000-0001-0000000000c1', '{}', '{R01-1}', '00000000-0000-0000-0000-0000000000c1');

-- ===== kolom profil =====
insert into profil (user_id, nama_tampilan, ikut_papan_peringkat) values
  ('00000000-0000-0000-0000-0000000000c1', 'Satu', true), ('00000000-0000-0000-0000-0000000000c2', 'Dua', true),
  ('00000000-0000-0000-0000-0000000000c3', 'Tiga', false);
select is((select publik from profil where user_id = '00000000-0000-0000-0000-0000000000c1'), false, 'baris profil lama: publik = false, julukan dan setelan papan utuh');
select is((select count(*)::int from profil where nama_tampilan = 'Satu' and ikut_papan_peringkat and nama_pengguna is null and nama_lengkap is null), 1, 'kolom baru kosong untuk pengguna lama');
update profil set nama_lengkap = 'Siti Aminah', nama_pengguna = 'siti.aminah', peran = 'mahasiswa', institusi = 'UIN', bio = 'halo' where user_id = '00000000-0000-0000-0000-0000000000c1';
select throws_ok($$update profil set nama_pengguna = 'siti.aminah' where user_id = '00000000-0000-0000-0000-0000000000c2'$$, '23505', null, 'nama pengguna unik');
select throws_ok($$update profil set nama_pengguna = 'Siti' where user_id = '00000000-0000-0000-0000-0000000000c2'$$, '23514', null, 'huruf besar ditolak');
select throws_ok($$update profil set nama_pengguna = 'ab' where user_id = '00000000-0000-0000-0000-0000000000c2'$$, '23514', null, 'terlalu pendek ditolak');
select throws_ok($$update profil set nama_pengguna = 'admin' where user_id = '00000000-0000-0000-0000-0000000000c2'$$, '23514', null, 'nama terlarang ditolak');
select throws_ok($$update profil set peran = 'hakim' where user_id = '00000000-0000-0000-0000-0000000000c2'$$, '23514', null, 'peran di luar daftar ditolak');
select throws_ok($$update profil set bio = repeat('x', 161) where user_id = '00000000-0000-0000-0000-0000000000c2'$$, '23514', null, 'bio maksimal 160');

-- ===== kejadian =====
insert into bank_soal (kode, versi_generator, keluarga, tingkat, modul, jumlah_mayit, jumlah_ahli_waris) values
  ('Q1', 1, 'biasa', 'dasar', '{3}', 1, 3), ('Q2', 1, 'biasa', 'menengah', '{3}', 1, 3),
  ('Q3', 1, 'biasa', 'sulit', '{4}', 1, 3), ('Q4', 1, 'biasa', 'sulit', '{4}', 1, 3);
create function catat(p_soal text, p_aksi text, p_waktu timestamptz, p_benar boolean default null, p_hasil jsonb default null,
  p_bantuan jsonb default null, p_detik int default null, p_user text default 'c1') returns void language sql as $$
  insert into percobaan_soal (id, user_id, id_sesi_soal, soal_id, revisi_soal, jenis_soal, mode, aksi, benar_semua, hasil_kolom, bantuan, diterima_pada, versi, detik_aktif)
  values (gen_random_uuid(), ('00000000-0000-0000-0000-0000000000' || p_user)::uuid, gen_random_uuid(), p_soal, '00000000-0000-0000-0002-0000000000c1',
    'biasa', 'latihan', p_aksi, p_benar, p_hasil, p_bantuan, p_waktu, '{}', p_detik) $$;
create function hasil(p_benar boolean) returns jsonb language sql as $$
  select jsonb_build_array(jsonb_build_object('idKolom', 'k1', 'idJudul', 'bagian', 'status', case when p_benar then 'benar' else 'salah' end,
    'sel', jsonb_build_array(jsonb_build_object('idBaris', 'a', 'benar', p_benar, 'benarEcf', p_benar, 'kosong', false)))) $$;

-- Q1: periksa salah dulu, lalu benar (waktu aktif 20 dtk) → mandiri; bahan memakai periksa PERTAMA.
select catat('Q1', 'periksa', '2026-12-12 03:00+00', false, hasil(false));
select catat('Q1', 'periksa', '2026-12-12 03:05+00', true, hasil(true), null, 20);
-- Q2: kolom k2 dibuka, lalu benar → dibuka.
select catat('Q2', 'buka_kolom', '2026-12-12 02:00+00', false, null, '{"idKolom": "k2"}');
select catat('Q2', 'periksa', '2026-12-12 02:05+00', true, hasil(true));
-- Q3: lihat jawaban pada 8 Des (pekan pembanding).
select catat('Q3', 'lihat_jawaban', '2026-12-08 03:00+00', false);
-- Q4: sulit mandiri 90 dtk pada 14 Des.
select catat('Q4', 'periksa', '2026-12-14 03:00+00', true, hasil(true), null, 90);

select is((select count(*)::int from bahan_kecakapan('00000000-0000-0000-0000-0000000000c1')), 4, 'bahan_kecakapan: satu baris per soal selesai');
select is((select hasil_kolom -> 0 ->> 'status' from bahan_kecakapan('00000000-0000-0000-0000-0000000000c1') where soal_id = 'Q1'), 'salah', 'hasil_kolom = percobaan pertama yang menilai');
select is((select kolom_dibuka from bahan_kecakapan('00000000-0000-0000-0000-0000000000c1') where soal_id = 'Q2'), array['k2'], 'kolom yang dibuka tercatat');
select is((select jawaban_dilihat from bahan_kecakapan('00000000-0000-0000-0000-0000000000c1') where soal_id = 'Q3'), true, 'lihat jawaban menandai seluruh soal');
select is((select jawaban_dilihat from bahan_kecakapan('00000000-0000-0000-0000-0000000000c1') where soal_id = 'Q1'), false, 'soal biasa tidak ditandai');

-- ===== rekap_profil =====
create function profil_c1() returns jsonb language sql as $$ select rekap_profil('00000000-0000-0000-0000-0000000000c1', timestamptz '2026-12-16 03:00+00') $$;
select is((profil_c1() -> 'minggu_ini' ->> 'soal')::int, 3, 'minggu ini: 7 hari terakhir (10–16 Des) = Q1, Q2, Q4');
select is((profil_c1() -> 'minggu_ini' ->> 'soal_lalu')::int, 1, 'pembanding: 3–9 Des = Q3');
select is((profil_c1() -> 'minggu_ini' ->> 'persen_mandiri')::int, 67, 'benar tanpa petunjuk: 2 dari 3');
select is((profil_c1() -> 'minggu_ini' ->> 'persen_mandiri_lalu')::int, 0, 'pekan lalu 0% (dibuka)');
select is(profil_c1() -> 'minggu_ini' -> 'hari', '["2026-12-12", "2026-12-14"]'::jsonb, 'hari berlatih di dalam jendela (zona profil)');
select is((profil_c1() -> 'minggu_ini' ->> 'hari_lalu')::int, 0, 'lihat jawaban saja bukan hari berlatih (BRD-033)');
select is((profil_c1() -> 'rekor_pribadi' -> 'sulit_tercepat' ->> 'detik')::int, 90, 'rekor pribadi: soal sulit tercepat');
select is((profil_c1() -> 'rekor_pribadi' -> 'sulit_tercepat' ->> 'modul')::int, 4, '… beserta babnya');
select is((profil_c1() -> 'rekor_pribadi' ->> 'kuis_penuh')::int, 0, 'belum ada kuis bab 100%');

insert into kecakapan_pengguna (user_id, dimensi, status, jumlah_soal) values ('00000000-0000-0000-0000-0000000000c1', 'kaidah', 2, 5);
select is(profil_c1() -> 'kecakapan', '[{"dimensi": "kaidah", "status": 2, "jumlah_soal": 5}]'::jsonb, 'kecakapan tersimpan ikut rekap');

-- ===== kolom_tersulit (tips kecakapan) =====
select is(kolom_tersulit('00000000-0000-0000-0000-0000000000c1'), 'bagian', 'kolom dengan sel salah terbanyak (percobaan pertama Q1)');
select is(kolom_tersulit('00000000-0000-0000-0000-0000000000c2'), null, 'tanpa kesalahan: null');
select is(kolom_tersulit('00000000-0000-0000-0000-0000000000c3'), null, 'tanpa soal: null');

-- ===== sekitar_saya =====
select catat('Q4', 'periksa', '2026-12-15 03:00+00', true, hasil(true), null, 50, 'c2');
create function sekitar(p_user text) returns table (peringkat int, nama_tampilan text, xp int, saya boolean) language sql as $$
  select * from sekitar_saya_pada(('00000000-0000-0000-0000-0000000000' || p_user)::uuid, timestamptz '2026-12-16 03:00+00') $$;
select is((select count(*)::int from sekitar('c1') where saya), 1, 'sekitar_saya: tepat satu baris milik pemanggil');
select is((select nama_tampilan from sekitar('c1') where saya), 'Satu', '… memakai julukan');
select is((select count(*)::int from sekitar('c3')), 0, 'bukan peserta papan: kosong');

-- ===== pembungkus dan RLS =====
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000c1", "role": "authenticated"}';
select is(nama_pengguna_tersedia('siti.aminah'), true, 'nama milik sendiri tersedia');
select is(nama_pengguna_tersedia('admin'), false, 'nama terlarang tidak tersedia');
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000c2", "role": "authenticated"}';
select is(nama_pengguna_tersedia('siti.aminah'), false, 'nama milik orang lain tidak tersedia');
select throws_ok($$insert into kecakapan_pengguna (user_id, dimensi, status, jumlah_soal) values ('00000000-0000-0000-0000-0000000000c2', 'hisab', 1, 3)$$, '42501', null, 'klien tidak bisa menulis kecakapan');
select is((select count(*)::int from kecakapan_pengguna), 0, 'pengguna lain tidak melihat kecakapan orang');
select throws_ok($$select bahan_kecakapan('00000000-0000-0000-0000-0000000000c1')$$, '42501', null, 'klien tidak bisa memanggil bahan_kecakapan');
select ok(unduh_data_saya() ? 'kecakapan_pengguna', 'unduh data memuat kecakapan_pengguna');
select is(rekap_profil_saya() ->> 'kolom_tersulit', null, 'rekap_profil_saya memuat kolom_tersulit (c2 tanpa kesalahan)');
reset role;

select * from finish();
rollback;
