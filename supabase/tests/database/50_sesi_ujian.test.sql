-- Ujian dijaga server (spec 2026-12-31): tenggat + kelonggaran, idempotensi, tambah menit, pelanggaran ke-5, tangga
-- penangguhan 12 jam/1/3/7 hari, tryout, RLS antar-pengguna, execute tertutup. now() tetap dalam satu transaksi, jadi "waktu lewat"
-- diperagakan dengan memundurkan batas_pada.
begin;
select plan(41);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'e1@tes.local'), ('00000000-0000-0000-0000-0000000000e2', 'e2@tes.local');

create function uid(p text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || p)::uuid $$;
create function sid(p int) returns uuid language sql as $$ select ('00000000-0000-0000-0050-' || lpad(p::text, 12, '0'))::uuid $$;
create function mulai(p_id int, p_user text default 'e1', p_sifat text default 'ujian') returns void language sql as $$
  select mulai_sesi_ujian(uid(p_user), sid(p_id), p_sifat, 'hitung',
    '[{"kode": "A", "idSesiSoal": "x", "revisiSoal": null}, {"kode": "B", "idSesiSoal": "y", "revisiSoal": null}]', 10)
$$;
create function sesi(p int) returns sesi_ujian language sql as $$ select * from sesi_ujian where id = sid(p) $$;
create function langgar(p_id int, p_n int, p_detik numeric default 5) returns void language sql as $$
  select langgar_sesi_ujian(uid('e1'), sid(p_id), sid(1000 + p_n), 'tab', p_detik)
$$;

-- Mulai
select lives_ok($$select mulai(1)$$, 'mulai');
select is((sesi(1)).batas_pada, now() + interval '20 minutes', 'hitung: jumlah soal x menit');
select lives_ok($$select mulai(1)$$, 'mulai ulang id sama idempoten');
select throws_ok($$select mulai(2)$$, 'PT409', 'SESI_MASIH_BERJALAN', 'satu sesi terbuka per akun');
select throws_ok($$select mulai(1, 'e2')$$, 'PT409', 'ID_BENTROK', 'id milik pengguna lain');

-- Simpan
select lives_ok($$select simpan_sesi_ujian(uid('e1'), sid(1), '{"A": {"gharqa": {"keputusan": "ditahan", "harta": []}}}')$$, 'simpan draf');
select lives_ok($$select simpan_sesi_ujian(uid('e1'), sid(1), '{"B": "p00000000"}')$$, 'simpan sebagian');
select is((sesi(1)).jawaban ?& array['A', 'B'], true, 'draf digabung per kode');
select throws_ok($$select simpan_sesi_ujian(uid('e1'), sid(1), '{"A": {"gharqa": {"keputusan": "terakhirMewarisi", "harta": []}}}')$$, 'PT409', 'KEPUTUSAN_TERKUNCI', 'keputusan gharqa tidak bisa diganti');
select throws_ok($$select simpan_sesi_ujian(uid('e1'), sid(1), '{"Z": "p00000000"}')$$, 'PT400', 'SOAL_BUKAN_DI_SESI', 'kode di luar sesi');
select throws_ok($$select simpan_sesi_ujian(uid('e2'), sid(1), '{}')$$, 'PT404', 'SESI_TIDAK_ADA', 'sesi orang lain tidak tersentuh');

-- Tambah menit
select throws_ok($$select tambah_waktu_ujian(uid('e1'), sid(1), 1)$$, 'PT409', 'BELUM_BOLEH_TAMBAH', 'sisa lebih dari 60 detik');
update sesi_ujian set batas_pada = now() + interval '30 seconds' where id = sid(1);
select lives_ok($$select tambah_waktu_ujian(uid('e1'), sid(1), 1); select tambah_waktu_ujian(uid('e1'), sid(1), 1)$$, 'tambah dan pengulangannya');
select is((sesi(1)).batas_pada, now() + interval '90 seconds', 'pengulangan tidak menambah dua kali');
update sesi_ujian set batas_pada = now(), kali_tambah = 10 where id = sid(1);
select throws_ok($$select tambah_waktu_ujian(uid('e1'), sid(1), 11)$$, 'PT409', 'BATAS_TAMBAH', 'maksimal 10 kali');

-- Kirim dalam kelonggaran diterima; ulangan tidak mengubah apa pun
update sesi_ujian set batas_pada = now() - interval '10 seconds' where id = sid(1);
select kirim_sesi_ujian(uid('e1'), sid(1), '{"B": "p11111111", "A": {"gharqa": {"keputusan": "terakhirMewarisi", "harta": []}}}');
select is((sesi(1)).alasan_selesai || ' ' || ((sesi(1)).jawaban ->> 'B') || ' ' || ((sesi(1)).jawaban #>> '{A,gharqa,keputusan}'),
  'waktu p11111111 ditahan', 'dalam kelonggaran: jawaban dipakai, keputusan gharqa tetap');
select is((sesi(1)).selesai_pada, (sesi(1)).batas_pada, 'selesai tidak melewati batas');
select kirim_sesi_ujian(uid('e1'), sid(1), '{"B": "p22222222"}');
select is((sesi(1)).jawaban ->> 'B', 'p11111111', 'kirim ulang tidak menilai lagi');

-- Lewat kelonggaran: jawaban kiriman diabaikan
select mulai(2);
select simpan_sesi_ujian(uid('e1'), sid(2), '{"B": "p00000000"}');
update sesi_ujian set batas_pada = now() - interval '16 seconds' where id = sid(2);
select kirim_sesi_ujian(uid('e1'), sid(2), '{"B": "p22222222"}');
select is((sesi(2)).alasan_selesai || ' ' || ((sesi(2)).jawaban ->> 'B'), 'waktu p00000000', 'lewat kelonggaran: draf terakhir yang dinilai');
select lives_ok($$select mulai(3)$$, 'sesi lewat waktu tidak menghalangi sesi baru');

-- Pelanggaran dan penangguhan pertama (12 jam)
select langgar(3, 1, 3);
select langgar(3, 2);
select langgar(3, 2);
select langgar(3, 3);
select langgar(3, 4);
select langgar(3, 5);
select is((keadaan_sesi_ujian(uid('e1'), sid(3)) #>> '{sesi,pelanggaran}')::int, 4, '3 detik tidak dihitung; kejadian sama sekali saja');
select is((sesi(3)).selesai_pada, null, 'empat pelanggaran belum menghentikan');
select langgar(3, 6);
select is((sesi(3)).alasan_selesai, 'dihentikan', 'pelanggaran ke-5 menghentikan');
select is(penangguhan_ujian(uid('e1')), now() + interval '12 hours', 'penghentian pertama: 12 jam');
select throws_ok($$select mulai(4)$$, 'PT403', 'DITANGGUHKAN', 'tidak bisa mulai ujian saat ditangguhkan');
select lives_ok($$select mulai(3)$$, 'ulangan mulai lama tidak dianggap ujian baru');
select is(penangguhan_ujian(uid('e2')), null, 'pengguna lain tidak ikut');

-- Tryout: tetap bisa dimulai saat ditangguhkan, tanpa pelanggaran
select lives_ok($$select mulai(5, 'e1', 'tryout')$$, 'tryout saat ditangguhkan');
select throws_ok($$select langgar(5, 7)$$, 'PT400', 'BUKAN_UJIAN', 'tryout tidak mencatat pelanggaran');
select is(keadaan_sesi_ujian(uid('e1'), sid(5)) #>> '{sesi,sifat}', 'tryout', 'balasan memuat sifat');
select kirim_sesi_ujian(uid('e1'), sid(5), '{}');

-- Tangga 1, 3, dan 7 hari
create function hentikan_lama(p int, p_lalu interval) returns void language sql as $$
  insert into sesi_ujian (id, user_id, sifat, jenis, soal, batas_pada, selesai_pada, alasan_selesai)
  values (sid(p), uid('e1'), 'ujian', 'hitung', '[]', now() - p_lalu, now() - p_lalu, 'dihentikan')
$$;
select hentikan_lama(10, interval '5 days');
select is(penangguhan_ujian(uid('e1')), now() + interval '1 day', 'kedua dalam 30 hari: 1 hari');
select hentikan_lama(11, interval '6 days');
select is(penangguhan_ujian(uid('e1')), now() + interval '3 days', 'ketiga: 3 hari');
select hentikan_lama(12, interval '7 days');
select hentikan_lama(13, interval '8 days');
select is(penangguhan_ujian(uid('e1')), now() + interval '7 days', 'keempat dan seterusnya: 7 hari');
update sesi_ujian set selesai_pada = now() - interval '40 days' where id in (sid(10), sid(11), sid(12), sid(13));
select is(penangguhan_ujian(uid('e1')), now() + interval '12 hours', 'penghentian di luar 30 hari tidak dihitung');

-- Kuis: durasi 36 dtk/soal dibulatkan ke 30, minimal 30
select mulai_sesi_ujian(uid('e2'), sid(20), 'ujian', 'kuis', '[{"kode": "K-1"}]', null, 'bab-1');
select is((sesi(20)).batas_pada, now() + interval '30 seconds', 'kuis 1 soal: 30 detik');

-- RLS, hak tulis, dan execute
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000e2", "role": "authenticated"}';
select is((select count(*)::int from pelanggaran_ujian), 0, 'pelanggaran orang lain tidak terbaca');
select throws_ok($$select * from sesi_ujian$$, '42501', null, 'sesi_ujian hanya lewat fungsi');
select throws_ok($$update sesi_ujian set batas_pada = now() + interval '1 day'$$, '42501', null, 'pengguna tidak bisa menulis');
select throws_ok($$select keadaan_sesi_ujian('00000000-0000-0000-0000-0000000000e1')$$, '42501', null, 'execute tertutup');
select is(jsonb_array_length(unduh_data_saya() -> 'sesi_ujian'), 1, 'unduh data memuat sesi_ujian');
reset role;

delete from auth.users where id = uid('e1');
select is((select count(*)::int from sesi_ujian where user_id = uid('e1')) + (select count(*)::int from pelanggaran_ujian where user_id = uid('e1')), 0, 'ikut terhapus bersama akun');

select * from finish();
rollback;
