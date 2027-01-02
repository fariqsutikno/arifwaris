-- supabase/tests/database/40_percobaan_soal_bank.test.sql
-- Soal bank dicatat di server tanpa revisi (revisi_soal null): hanya untuk kode yang ada di bank_soal; soal kurasi tetap wajib revisi.
-- hasil_soal mengambil modul/tingkat/label soal itu dari bank_soal.
begin;
select plan(12);

-- Soal yang sudah ada di basis data lokal disingkirkan (dibatalkan lagi oleh rollback).
delete from bank_soal;

insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000b1', 'bank@tes.local');
insert into entri_konten (id, jenis, slug) values ('00000000-0000-0000-0000-0000000000b2', 'soal_hitung', 'B-01');
insert into revisi (id, entri_id, isi, refs, dibuat_oleh) values
  ('00000000-0000-0000-0000-0000000000b3', '00000000-0000-0000-0000-0000000000b2', '{"bab": 4, "tingkat": "dasar"}', '{R01-1}', '00000000-0000-0000-0000-0000000000b1');
insert into bank_soal (kode, versi_generator, keluarga, tingkat, modul, label, jumlah_mayit, jumlah_ahli_waris) values
  ('G1-B-000000000004J180', 1, 'biasa', 'sulit', '{3,4}', '{aul,radd}', 1, 3);

-- Satu percobaan Periksa; p_nomor menentukan id percobaan, p_sesi id sesi soal. Selalu benar penuh.
create function catat_uji(p_nomor int, p_sesi int, p_soal text, p_revisi uuid) returns jsonb language sql as $$
  select catat_percobaan('00000000-0000-0000-0000-0000000000b1', ('00000000-0000-0000-0000-0000000020' || lpad(p_nomor::text, 2, '0'))::uuid,
    ('00000000-0000-0000-0000-0000000030' || lpad(p_sesi::text, 2, '0'))::uuid, p_soal, p_revisi, 'biasa', 'latihan', 'periksa',
    null, null, null, true, null, '{}', null, 45) $$;

select lives_ok($$select catat_uji(1, 1, 'G1-B-000000000004J180', null)$$, 'soal bank tanpa revisi diterima');
select is((select revisi_soal from percobaan_soal where id = '00000000-0000-0000-0000-000000002001'), null, 'revisi_soal tersimpan null');
select is((catat_uji(1, 1, 'G1-B-000000000004J180', null) ->> 'duplikat')::boolean, true, 'kirim ulang id yang sama (revisi null) = duplikat, bukan bentrok');
select throws_ok($$select catat_percobaan('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-000000002001',
    '00000000-0000-0000-0000-000000003001', 'G1-B-000000000004J180', null, 'biasa', 'latihan', 'kirim', null, null, null, true, null, '{}', null, null)$$,
  'PT409', 'ID_BENTROK', 'id yang sama dengan isi berbeda tetap bentrok');

select throws_ok($$select catat_uji(2, 2, 'B-01', null)$$, 'PT400', 'SOAL_BANK_TIDAK_ADA', 'soal kurasi tanpa revisi ditolak');
select throws_ok($$select catat_uji(3, 3, 'G1-B-000000000004J181', null)$$, 'PT400', 'SOAL_BANK_TIDAK_ADA', 'kode bank yang tidak ada di bank_soal ditolak');
select lives_ok($$select catat_uji(4, 4, 'B-01', '00000000-0000-0000-0000-0000000000b3')$$, 'soal kurasi dengan revisi tetap diterima');
select throws_ok($$select catat_uji(5, 5, 'B-01', '00000000-0000-0000-0000-0000000000ff')$$, '23503', null, 'revisi yang tidak ada ditolak oleh FK');

select is((select count(*)::int from percobaan_soal where soal_id in ('B-01', 'G1-B-000000000004J181') and id in
  ('00000000-0000-0000-0000-000000002002', '00000000-0000-0000-0000-000000002003')), 0, 'percobaan yang ditolak tidak tersimpan');

select is((select h.modul from hasil_soal('00000000-0000-0000-0000-0000000000b1') h where h.soal_id = 'G1-B-000000000004J180'),
  '{3,4}'::smallint[], 'hasil_soal: modul soal bank dari bank_soal');
select is((select concat_ws('|', h.tingkat, h.label, h.predikat, h.detik_aktif) from hasil_soal('00000000-0000-0000-0000-0000000000b1') h
    where h.soal_id = 'G1-B-000000000004J180'), 'sulit|{aul,radd}|mandiri|45', 'hasil_soal: tingkat, label, predikat mandiri, waktu aktif');

-- XP server soal bank: bobot dari tingkat di bank_soal ('sulit' = 30), benar penuh mandiri = seluruh bobot.
select is((select sum(xp)::int from xp_soal_baru('00000000-0000-0000-0000-0000000000b1') where soal_id = 'G1-B-000000000004J180'), 30, 'xp_soal_baru: soal bank sulit tanpa revisi = 30 XP');

select * from finish();
rollback;
