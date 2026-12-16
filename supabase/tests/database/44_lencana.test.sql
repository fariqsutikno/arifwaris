-- supabase/tests/database/44_lencana.test.sql
-- Latihan per bab T6 (spec 2026-12-13 9.2, 10.1 butir 5, 7, 9): lencana_didapat, kemajuan_lencana, bahan_lencana, lencana_pengguna, porsi_lencana,
-- lencana di rekap_profil_saya dan profil_publik, unduh data saya, hapus akun.
begin;
select plan(30);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000e1', 'rahasia-e1@tes.local', '{}'),
  ('00000000-0000-0000-0000-0000000000e2', 'rahasia-e2@tes.local', '{}'),
  ('00000000-0000-0000-0000-0000000000e3', 'rahasia-e3@tes.local', '{}');
insert into persetujuan (user_id, jenis, versi, setuju) values ('00000000-0000-0000-0000-0000000000e1', 'profil_publik', 8, true);
insert into profil (user_id, nama_tampilan, zona_waktu, nama_lengkap, nama_pengguna, publik) values
  ('00000000-0000-0000-0000-0000000000e1', 'Satu', 'Asia/Makassar', 'Eka Satu', 'eka.satu', true),
  ('00000000-0000-0000-0000-0000000000e2', 'Dua', 'Asia/Jakarta', 'Eka Dua', 'eka.dua', false);

-- e1: Pembuka I, Tak Putus I dan II; e2: Pembuka I.
insert into lencana_didapat (user_id, kunci, tingkat, didapat_pada) values
  ('00000000-0000-0000-0000-0000000000e1', 'pembuka', 1, '2026-12-01 03:00+00'),
  ('00000000-0000-0000-0000-0000000000e1', 'tak-putus', 1, '2026-12-02 03:00+00'),
  ('00000000-0000-0000-0000-0000000000e1', 'tak-putus', 2, '2026-12-05 03:00+00'),
  ('00000000-0000-0000-0000-0000000000e2', 'pembuka', 1, '2026-12-03 03:00+00');
insert into kemajuan_lencana (user_id, kunci, nilai) values ('00000000-0000-0000-0000-0000000000e1', 'tak-putus', 31), ('00000000-0000-0000-0000-0000000000e1', 'berdikari', 4);
select throws_ok($$insert into lencana_didapat (user_id, kunci, tingkat) values ('00000000-0000-0000-0000-0000000000e1', 'pembuka', 4)$$, '23514', null, 'tingkat lencana 1..3');
select lives_ok($$insert into lencana_didapat (user_id, kunci, tingkat) values ('00000000-0000-0000-0000-0000000000e1', 'pembuka', 1) on conflict do nothing$$, 'penulisan ulang diam (on conflict do nothing)');
select is((select count(*)::int from lencana_didapat where user_id = '00000000-0000-0000-0000-0000000000e1'), 3, 'tidak ada baris ganda');

-- ===== RLS tabel =====
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000e1", "role": "authenticated"}';
select is((select count(*)::int from lencana_didapat), 3, 'pemilik membaca lencananya saja');
select is((select count(*)::int from kemajuan_lencana), 2, 'pemilik membaca kemajuannya saja');
select throws_ok($$insert into lencana_didapat (user_id, kunci, tingkat) values ('00000000-0000-0000-0000-0000000000e1', 'kilat', 1)$$, '42501', null, 'pemilik tidak bisa menulis lencana sendiri');
select throws_ok($$delete from lencana_didapat$$, '42501', null, 'pemilik tidak bisa menghapus lencana');
select throws_ok($$update kemajuan_lencana set nilai = 999$$, '42501', null, 'pemilik tidak bisa mengubah kemajuan');
select throws_ok($$select lencana_pengguna('00000000-0000-0000-0000-0000000000e2')$$, '42501', null, 'lencana_pengguna tidak dapat dipanggil klien');
select throws_ok($$select bahan_lencana('00000000-0000-0000-0000-0000000000e1', now())$$, '42501', null, 'bahan_lencana tidak dapat dipanggil klien');
select is((select jsonb_array_length(rekap_profil_saya() -> 'lencana' -> 'didapat')), 3, 'rekap_profil_saya memuat lencana pemilik');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000e2", "role": "authenticated"}';
select is((select count(*)::int from lencana_didapat), 1, 'pengguna lain hanya melihat milik sendiri');
reset role;

-- ===== lencana_pengguna =====
select is((select lencana_pengguna('00000000-0000-0000-0000-0000000000e1') -> 'didapat' -> 0 ->> 'kunci'), 'pembuka', 'urut didapat: pembuka dulu');
select is((select jsonb_array_length(lencana_pengguna('00000000-0000-0000-0000-0000000000e1') -> 'kemajuan')), 2, 'kemajuan ikut');
select is((select lencana_pengguna('00000000-0000-0000-0000-0000000000e3')), '{"didapat": [], "kemajuan": []}'::jsonb, 'pengguna tanpa lencana: kosong, bukan null');

-- ===== profil_publik memuat lencana, hanya yang publik =====
set local role anon;
select is((select jsonb_array_length(profil_publik('eka.satu') -> 'lencana' -> 'didapat')), 3, 'profil publik memuat lencana');
select is((select array_agg(k order by k) from jsonb_object_keys(profil_publik('eka.satu') -> 'lencana' -> 'didapat' -> 0) k), array['didapat_pada', 'kunci', 'tingkat'],
  'baris lencana = kunci, tingkat, waktu saja (tanpa user_id)');
select is(profil_publik('eka.satu')::text ~ '00000000-0000-0000-0000-0000000000e1', false, 'user_id tidak bocor lewat lencana');
select is(profil_publik('eka.dua'), null, 'profil pribadi tetap null walau punya lencana');
reset role;

-- ===== porsi_lencana (anon boleh) =====
insert into entri_konten (id, jenis, slug) values ('00000000-0000-0000-0001-0000000000c1', 'soal_hitung', 'H-E1');
insert into revisi (id, entri_id, isi, refs, dibuat_oleh) values
  ('00000000-0000-0000-0002-0000000000c1', '00000000-0000-0000-0001-0000000000c1', '{}', '{R01-1}', '00000000-0000-0000-0000-0000000000e3');
insert into bank_soal (kode, versi_generator, keluarga, tingkat, modul, jumlah_mayit, jumlah_ahli_waris) values ('L1', 1, 'biasa', 'dasar', '{3}', 1, 3);
insert into percobaan_soal (id, user_id, id_sesi_soal, soal_id, revisi_soal, jenis_soal, mode, aksi, benar_semua, diterima_pada, versi)
select gen_random_uuid(), u, gen_random_uuid(), 'L1', '00000000-0000-0000-0002-0000000000c1', 'biasa', 'latihan', 'periksa', true, now(), '{}'
from unnest(array['00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-0000000000e3']::uuid[]) u;
set local role anon;
select is((porsi_lencana() ->> 'pelajar')::int, 3, 'pelajar = pengguna yang punya soal selesai');
select is((select (p ->> 'persen')::int from jsonb_array_elements(porsi_lencana() -> 'porsi') p where p ->> 'kunci' = 'pembuka' and (p ->> 'tingkat')::int = 1), 66, 'Pembuka I: 2 dari 3 = 66% (dibulatkan ke bawah)');
select is((select (p ->> 'persen')::int from jsonb_array_elements(porsi_lencana() -> 'porsi') p where p ->> 'kunci' = 'tak-putus' and (p ->> 'tingkat')::int = 2), 33, 'Tak Putus II: 1 dari 3 = 33%');
select is(porsi_lencana()::text ~ '00000000-0000-0000-0000-0000000000e', false, 'porsi tanpa data per orang');
reset role;

-- ===== bahan_lencana =====
insert into capaian_bab (user_id, modul, tingkat) values ('00000000-0000-0000-0000-0000000000e1', 3, 1);
select is((select array_agg(k order by k) from jsonb_object_keys(bahan_lencana('00000000-0000-0000-0000-0000000000e1', now())) k),
  array['capaian', 'hari_aktif', 'hasil', 'kuis_penuh', 'streak_terpanjang', 'zona'], 'bentuk bahan_lencana');
select is((bahan_lencana('00000000-0000-0000-0000-0000000000e1', now()) ->> 'zona'), 'Asia/Makassar', 'zona dari profil');
select is((select jsonb_array_length(bahan_lencana('00000000-0000-0000-0000-0000000000e1', now()) -> 'hasil')), 1, 'hasil soal ikut');

-- ===== unduh data dan hapus akun =====
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000e1", "role": "authenticated"}';
select is((select jsonb_array_length(unduh_data_saya() -> 'lencana_didapat')), 3, 'unduh data memuat lencana_didapat');
select is((select jsonb_array_length(unduh_data_saya() -> 'kemajuan_lencana')), 2, 'unduh data memuat kemajuan_lencana');
reset role;
delete from auth.users where id = '00000000-0000-0000-0000-0000000000e1';
select is((select count(*)::int from lencana_didapat where user_id = '00000000-0000-0000-0000-0000000000e1') + (select count(*)::int from kemajuan_lencana where user_id = '00000000-0000-0000-0000-0000000000e1'), 0, 'hapus akun menghapus lencana dan kemajuan');

select * from finish();
rollback;
