-- supabase/tests/database/43_profil_publik.test.sql
-- Latihan per bab T5 (spec 2026-12-13 9.5, 10.1 butir 5, P7): profil_publik, persetujuan sebelum publik, batas laju cek nama.
-- Inti: anon dan pengguna lain tidak membaca kolom privat, tidak membaca profil pribadi, dan tidak bisa membedakan "pribadi" dari "tidak ada".
begin;
select plan(34);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000d1', 'rahasia-d1@tes.local', '{"avatar_url": "https://foto.tes/d1.png"}'),
  ('00000000-0000-0000-0000-0000000000d2', 'rahasia-d2@tes.local', '{}'),
  ('00000000-0000-0000-0000-0000000000d3', 'rahasia-d3@tes.local', '{}');
insert into persetujuan (user_id, jenis, versi, setuju) values ('00000000-0000-0000-0000-0000000000d1', 'profil_publik', 8, true);
-- d1 publik, d2 punya nama tetapi pribadi, d3 publik tanpa foto.
insert into profil (user_id, nama_tampilan, ikut_papan_peringkat, tampilkan_avatar, zona_waktu, nama_lengkap, nama_pengguna, peran, institusi, bio, publik) values
  ('00000000-0000-0000-0000-0000000000d1', 'Julukan Satu', true, true, 'Asia/Makassar', 'Siti Aminah', 'siti.aminah', 'mahasiswa', 'UIN', 'halo', true),
  ('00000000-0000-0000-0000-0000000000d2', 'Julukan Dua', true, true, 'Asia/Jakarta', 'Budi Pribadi', 'budi.pribadi', 'dosen', 'UGM', 'rahasia', false);

-- ===== persetujuan wajib sebelum publik =====
select throws_ok($$insert into profil (user_id, nama_tampilan, nama_pengguna, publik) values ('00000000-0000-0000-0000-0000000000d3', 'Tiga', 'tiga.orang', true)$$,
  'PT403', 'PUBLIK_BELUM_DISETUJUI', 'publik tanpa persetujuan ditolak');
insert into profil (user_id, nama_tampilan, nama_pengguna) values ('00000000-0000-0000-0000-0000000000d3', 'Tiga', 'tiga.orang');
select throws_ok($$update profil set publik = true where user_id = '00000000-0000-0000-0000-0000000000d3'$$, 'PT403', 'PUBLIK_BELUM_DISETUJUI', 'update ke publik tanpa persetujuan ditolak');
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000d3", "role": "authenticated"}';
select lives_ok($$select atur_persetujuan('profil_publik', true, 8)$$, 'persetujuan profil_publik bisa dicatat');
select lives_ok($$update profil set publik = true where user_id = '00000000-0000-0000-0000-0000000000d3'$$, 'sesudah setuju, publik diterima');
select is((select publik from profil where user_id = '00000000-0000-0000-0000-0000000000d3'), true, 'publik tersimpan');
select lives_ok($$select atur_persetujuan('profil_publik', false, 8)$$, 'menarik persetujuan');
select is((select publik from profil where user_id = '00000000-0000-0000-0000-0000000000d3'), false, 'menarik persetujuan mengembalikan profil ke pribadi');
reset role;
update profil set nama_pengguna = null where user_id = '00000000-0000-0000-0000-0000000000d3';
insert into persetujuan (user_id, jenis, versi, setuju) values ('00000000-0000-0000-0000-0000000000d3', 'profil_publik', 8, true);
select throws_ok($$update profil set publik = true where user_id = '00000000-0000-0000-0000-0000000000d3'$$, 'PT403', 'PUBLIK_BELUM_DISETUJUI', 'publik tanpa nama pengguna ditolak');
select throws_ok($$update profil set nama_pengguna = null where user_id = '00000000-0000-0000-0000-0000000000d1'$$, 'PT403', 'PUBLIK_BELUM_DISETUJUI', 'profil publik tidak bisa kehilangan nama pengguna');

-- ===== anon: profil_publik =====
set local role anon;
select isnt((select profil_publik('siti.aminah')), null, 'anon: profil publik terbaca');
select is((select profil_publik('SITI.Aminah') ->> 'nama_pengguna'), 'siti.aminah', 'pencarian tak peka huruf besar');
select is((select array_agg(k order by k) from jsonb_object_keys(profil_publik('siti.aminah')) k),
  array['bergabung', 'bio', 'foto', 'institusi', 'kecakapan', 'lencana', 'nama_lengkap', 'nama_pengguna', 'peran', 'rekap', 'rekor_pribadi'],
  'kunci jawaban = daftar 9.5 saja (tanpa email, user_id, zona waktu, minggu_ini, tips)');
select is(profil_publik('siti.aminah')::text ~ '(rahasia-d1|00000000-0000-0000-0000-0000000000d1|Asia/Makassar|Julukan Satu|kolom_tersulit|minggu_ini|terakhir_pada)', false,
  'jawaban tidak memuat email, user_id, zona waktu, julukan, tips, Minggu ini, waktu terakhir berlatih');
select is((profil_publik('siti.aminah') ->> 'foto'), 'https://foto.tes/d1.png', 'foto ikut bila tampilkan_avatar');
select is(profil_publik('budi.pribadi'), null, 'profil pribadi: null');
select is(profil_publik('tidak.ada'), null, 'nama tak ada: null');
select is(profil_publik('budi.pribadi'), profil_publik('tidak.ada'), 'pribadi dan tak ada tidak dapat dibedakan');
select is(profil_publik(null), null, 'null aman');

-- ===== anon tidak membaca tabel =====
select throws_ok($$select * from profil$$, '42501', null, 'anon tidak bisa membaca tabel profil');
select throws_ok($$select * from kecakapan_pengguna$$, '42501', null, 'anon tidak bisa membaca kecakapan_pengguna');
select throws_ok($$select * from persetujuan$$, '42501', null, 'anon tidak bisa membaca persetujuan');
select throws_ok($$select rekap_profil('00000000-0000-0000-0000-0000000000d1', now())$$, '42501', null, 'anon tidak bisa memanggil rekap_profil langsung');
select throws_ok($$select nama_pengguna_tersedia('abc')$$, '42501', null, 'anon tidak bisa menguji nama pengguna');
reset role;

-- ===== pengguna lain =====
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000d2", "role": "authenticated"}';
select is((select count(*)::int from profil where user_id <> '00000000-0000-0000-0000-0000000000d2'), 0, 'pengguna lain tidak melihat baris profil orang (publik pun)');
select is((select count(*)::int from profil where nama_pengguna = 'siti.aminah'), 0, 'nama pengguna orang lain tak bisa diselidiki lewat tabel');
select isnt((select profil_publik('siti.aminah')), null, 'pengguna lain membaca profil publik lewat RPC');
select is(profil_publik('budi.pribadi'), null, 'profil pribadi milik sendiri pun null di RPC publik (pratinjau dihitung klien)');
update profil set bio = 'diubah' where user_id = '00000000-0000-0000-0000-0000000000d1';
reset role;
select is((select bio from profil where user_id = '00000000-0000-0000-0000-0000000000d1'), 'halo', 'pengguna lain tidak bisa mengubah profil orang');

-- ===== batas laju cek nama =====
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000d2", "role": "authenticated"}';
select is(nama_pengguna_tersedia('budi.pribadi'), true, 'nama milik sendiri tetap tersedia');
select is(nama_pengguna_tersedia('siti.aminah'), false, 'nama dipakai orang: tidak tersedia');
select is(nama_pengguna_tersedia('admin'), false, 'nama terlarang: tidak tersedia (sama dengan terpakai)');
select lives_ok($$select nama_pengguna_tersedia('coba' || g) from generate_series(1, 27) g$$, '30 pemeriksaan pertama lolos');
select throws_ok($$select nama_pengguna_tersedia('lagi')$$, 'PT429', 'TERLALU_SERING', 'pemeriksaan ke-31 dalam semenit ditolak');
select throws_ok($$select * from cek_nama_pengguna$$, '42501', null, 'tabel batas laju tidak terbaca klien');
reset role;

select * from finish();
rollback;
