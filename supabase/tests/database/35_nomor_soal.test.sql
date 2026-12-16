-- supabase/tests/database/35_nomor_soal.test.sql
-- Latihan per bab T0 (spec 2026-12-13 2.6, 10.1 butir 3): nomor soal pendek. Vektor emas sama dengan
-- packages/latihan/src/__tests__/nomorSoal.test.ts (urutan 1, 11, 930, 4821, 33554431).
begin;
select plan(20);

insert into entri_konten (id, jenis, slug) values ('00000000-0000-0000-0000-0000000000f1', 'soal_hitung', 'H-01');
insert into bank_soal (kode, versi_generator, keluarga, tingkat, jumlah_mayit, jumlah_ahli_waris) values
  ('G1-biasa-AAA', 1, 'biasa', 'dasar', 1, 3), ('G1-biasa-BBB', 1, 'biasa', 'dasar', 1, 3);

-- Pemberian nomor. Urutan identity tidak ikut rollback, jadi yang diuji nilai relatif.
create temp table awal as select nomor_untuk_soal('G1-biasa-AAA') as urutan;
select is(nomor_untuk_soal('G1-biasa-AAA'), (select urutan from awal), 'soal yang sama mendapat nomor yang sama');
select is(nomor_untuk_soal('H-01'), (select urutan + 1 from awal), 'soal kurasi (entri_konten) ikut; pengulangan tidak menghabiskan urutan');
select is(nomor_untuk_soal('G1-biasa-BBB'), (select urutan + 2 from awal), 'soal baru mendapat urutan berikutnya');
select throws_ok($$select nomor_untuk_soal('G1-tidak-ada')$$, 'PT404', 'SOAL_TIDAK_ADA', 'soal yang tidak ada ditolak');
select is((select count(*)::int from nomor_soal), 3, 'hanya tiga soal bernomor');
delete from nomor_soal;

-- Pencarian balik: vektor emas (urutan diisi langsung)
insert into nomor_soal (urutan, soal_id) overriding system value values
  (1, 'G1-biasa-AAA'), (2, 'H-01'), (11, 'G1-biasa-BBB'), (930, 'X-930'), (4821, 'X-4821'), (33554431, 'X-MAKS');
select is(soal_dari_nomor('3EY-DHD'), 'G1-biasa-AAA', 'urutan 1 = 3EY-DHD');
select is(soal_dari_nomor('6XW-V2T'), 'H-01', 'urutan 2 = 6XW-V2T');
select is(soal_dari_nomor('64E-MVC'), 'G1-biasa-BBB', 'urutan 11 = 64E-MVC');
select is(soal_dari_nomor('RG5-82T'), 'X-930', 'urutan 930 = RG5-82T');
select is(soal_dari_nomor('BDC-J5T'), 'X-4821', 'urutan 4821 = BDC-J5T');
select is(soal_dari_nomor('WH1-JF7'), 'X-MAKS', 'urutan 33554431 = WH1-JF7');

-- Toleransi ketikan dan penolakan
select is(soal_dari_nomor('3eydhd'), 'G1-biasa-AAA', 'huruf kecil dan tanpa tanda hubung');
select is(soal_dari_nomor(' 3EY DHD '), 'G1-biasa-AAA', 'spasi diabaikan');
select is(soal_dari_nomor('3EY-DHT'), null, 'simbol cek salah → null');
select is(soal_dari_nomor('3EY-DH'), null, 'terlalu pendek → null');
select is(soal_dari_nomor('3EU-DHD'), null, 'simbol di luar alfabet → null');
select is(soal_dari_nomor('ZZZ-ZZ0'), null, 'nomor sah yang belum diberikan → null');

-- Hak akses: pemberian nomor hanya lewat edge function (batas laju), pencarian terbuka untuk tamu
select ok(has_function_privilege('anon', 'soal_dari_nomor(text)', 'execute'), 'tamu boleh mencari soal dari nomor');
select ok(not has_function_privilege('authenticated', 'nomor_untuk_soal(text)', 'execute') and has_function_privilege('service_role', 'nomor_untuk_soal(text)', 'execute'),
  'nomor_untuk_soal hanya service_role');
select ok(not has_table_privilege('authenticated', 'nomor_soal', 'select') and (select max_value = 33554431 from pg_sequences where sequencename like 'nomor_soal%'),
  'tabel tertutup dan kapasitas 2^25 - 1');

select * from finish();
rollback;
