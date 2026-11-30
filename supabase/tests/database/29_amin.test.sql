-- supabase/tests/database/29_amin.test.sql
-- AMIN F1: cari_kb, mirip_soal, koin (jatah harian, tidak pernah minus, mutasi cocok saldo), RLS koin dan percakapan,
-- jempol, unduh data, cascade hapus akun, check pemakaian_ai.fitur dan jenis panduan_fitur.
-- Keserentakan nyata (beberapa sesi) tidak bisa diuji di satu transaksi pgTAP yang di-rollback (sesi lain tidak melihat data
-- yang belum di-commit). Itu diuji `pnpm db:tes:serentak` (scripts/uji-serentak-koin.mjs): 10 sesi psql paralel `pakai_koin`
-- atas saldo 5 dan 8 sesi `isi_jatah`. Pengaman di basis data: check `saldo >= 0` + kunci `for update` satu baris.
begin;
select plan(78);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a@tes.local'),
  ('00000000-0000-0000-0000-0000000000a2', 'b@tes.local');

-- ===== cari_kb =====
insert into kb_potongan (id, bab, judul, isi, refs) values
  ('09-4', '09', 'Radd', 'Radd mengembalikan sisa harta kepada ahli waris ashhabul furudh', '{R09-7}'),
  ('09-2', '09', 'Aul', 'Aul menaikkan pokok masalah ketika jumlah bagian melebihi satu', '{R09-4}'),
  ('06-1', '06', 'Hajb', 'Hajb menghalangi ahli waris tertentu karena ahli waris yang lebih dekat', '{R06-1}');
select is((select id from cari_kb('radd sisa harta') limit 1), '09-4', 'cari_kb menemukan potongan yang relevan');
select is((select count(*) from cari_kb('')), 0::bigint, 'kueri kosong = tanpa hasil');
select is((select count(*) from cari_kb('zzzz tidak ada')), 0::bigint, 'kueri tanpa kecocokan = tanpa hasil');
select is((select count(*) from cari_kb('ahli waris', 1)), 1::bigint, 'batas jumlah dihormati');
-- Pertanyaan alami: kata tanya dan penghubung dibuang, sisanya OR (sebelumnya AND semua kata → 0 hasil).
select is((select id from cari_kb('Apa yang dimaksud radd?') limit 1), '09-4', 'pertanyaan alami menemukan potongan radd');
select ok((select count(*) from cari_kb('Berapa bagian ahli waris kalau ada hajb?')) >= 2, 'pertanyaan alami: kata yang cocok sebagian tetap menemukan potongan (OR)');
select is((select id from cari_kb('Kenapa sisa harta dibagikan lagi?') limit 1), '09-4', 'potongan dengan lebih banyak kata cocok diurut lebih atas');
select is((select count(*) from cari_kb('apa yang ada')), 0::bigint, 'hanya kata henti: tanpa galat, tanpa hasil sembarang');
insert into kb_potongan (id, bab, judul, isi, madzhab) values
  ('09-4-hnb', '09', 'Radd menurut Hanbali', 'Radd kepada suami istri menurut pendapat Hanbali', 'HNB');
select is((select count(*) from cari_kb('radd hanbali') where madzhab = 'HNB'), 0::bigint, 'potongan [HNB] tidak keluar untuk madzhab bawaan SYF (kata lain tetap mencari secara OR)');
select is((select count(*) from cari_kb('radd hanbali', 5, 'HNB') where madzhab = 'HNB'), 1::bigint, 'potongan [HNB] keluar bila madzhab kartu HNB');
select is((select count(*) from cari_kb('radd sisa harta', 5, 'HNB') where madzhab = 'SYF'), 1::bigint, 'potongan [SYF] tetap keluar untuk madzhab lain');
select throws_ok($$insert into kb_potongan (id, bab, judul, isi, madzhab) values ('y', '1', 'j', 'i', 'XYZ')$$, '23514', null, 'madzhab di luar empat pilihan ditolak');
select throws_ok($$insert into kb_potongan (id, bab, judul, isi) values ('x', '1', 'j', '')$$, '23514', null, 'potongan kosong ditolak');

-- ===== mirip_soal =====
insert into entri_konten (id, jenis, slug) values
  ('00000000-0000-0000-0000-0000000000b1', 'soal_kuis', 'K-1'),
  ('00000000-0000-0000-0000-0000000000b2', 'soal_kuis', 'K-2');
insert into revisi (id, entri_id, isi, refs, status, dibuat_oleh) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1',
   '{"pertanyaan":[{"jenis":"teks","teks":"Seorang suami wafat meninggalkan istri dan seorang anak laki-laki. Berapa bagian istri?"}]}',
   '{R01-1}', 'disetujui', '00000000-0000-0000-0000-0000000000a2'),
  ('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000b2',
   '{"pertanyaan":[{"jenis":"teks","teks":"Soal yang masih draf tidak boleh dicocokkan."}]}',
   '{R01-1}', 'draf', '00000000-0000-0000-0000-0000000000a2');
update entri_konten set revisi_terbit_id = '00000000-0000-0000-0000-0000000000c1' where id = '00000000-0000-0000-0000-0000000000b1';
select is((select slug from mirip_soal('Seorang suami wafat meninggalkan istri dan seorang anak laki-laki. Berapa bagian istri?')), 'K-1',
  'soal yang ditempel cocok dengan soal terbit');
select cmp_ok((select kemiripan from mirip_soal('Seorang suami wafat meninggalkan istri dan seorang anak laki-laki. Berapa bagian istri?')), '>=', 0.6::real,
  'soal identik melewati ambang 0,6');
select cmp_ok((select kemiripan from mirip_soal('Apa itu zakat fitrah dan kapan dibayarkan?')), '<', 0.6::real, 'pertanyaan lain di bawah ambang');
select is((select count(*) from mirip_soal('Soal yang masih draf tidak boleh dicocokkan.') where slug = 'K-2'), 0::bigint, 'draf tidak ikut dicocokkan');
select is((select count(*) from mirip_soal(null)), 0::bigint, 'null = tanpa hasil');
select is((select array_agg(distinct jenis) from mirip_soal('Seorang suami wafat meninggalkan istri')), array['soal_kuis'], 'mirip_soal hanya soal_kuis (soal hitung dicocokkan di logika F2)');

-- ===== check pemakaian_ai.fitur dan jenis panduan_fitur =====
select lives_ok($$insert into pemakaian_ai (user_id, fitur, berhasil, token_masuk, token_keluar) values
  ('00000000-0000-0000-0000-0000000000a1', 'amin', true, 100, 50), ('00000000-0000-0000-0000-0000000000a1', 'amin_contoh', true, 80, 40)$$,
  'fitur amin dan amin_contoh diterima');
select lives_ok($$insert into pemakaian_ai (user_id, fitur, berhasil, token_masuk, token_keluar) values ('00000000-0000-0000-0000-0000000000a1', 'amin_kata_kunci', true, 120, 30)$$,
  'fitur amin_kata_kunci (cadangan pencarian) diterima');
select throws_ok($$insert into pemakaian_ai (user_id, fitur, berhasil) values ('00000000-0000-0000-0000-0000000000a1', 'lain', true)$$,
  '23514', null, 'fitur lain tetap ditolak');
select lives_ok($$insert into entri_konten (jenis, slug) values ('panduan_fitur', 'simpan-kasus')$$, 'jenis panduan_fitur diterima');
select lives_ok($$insert into revisi (entri_id, isi, refs, dibuat_oleh)
  select id, '{"judul":"Simpan kasus"}', '{}', '00000000-0000-0000-0000-0000000000a2' from entri_konten where slug = 'simpan-kasus'$$,
  'panduan_fitur boleh tanpa ref');

-- ===== koin: jatah harian =====
select is(isi_jatah('00000000-0000-0000-0000-0000000000a1', 20), 20, 'jatah pertama mengisi sampai batas');
select is(isi_jatah('00000000-0000-0000-0000-0000000000a1', 20), 20, 'jatah tidak terisi dua kali sehari');
select is((select count(*) from mutasi_koin where user_id = '00000000-0000-0000-0000-0000000000a1' and jenis = 'jatah'), 1::bigint,
  'satu mutasi jatah per hari');
select is((select saldo from pakai_koin('00000000-0000-0000-0000-0000000000a1', 5, (select min(id) from pemakaian_ai))), 15, 'pakai mengurangi saldo');
select is(isi_jatah('00000000-0000-0000-0000-0000000000a1', 20), 15, 'memakai koin tidak membuka jatah lagi hari itu');
update saldo_koin set jatah_terakhir = jatah_terakhir - 1 where user_id = '00000000-0000-0000-0000-0000000000a1';
select is(isi_jatah('00000000-0000-0000-0000-0000000000a1', 20), 20, 'hari berikutnya saldo naik sampai batas, tidak menumpuk (15 + 20 ≠ 35)');
select is((select jumlah from mutasi_koin where user_id = '00000000-0000-0000-0000-0000000000a1' and jenis = 'jatah' order by id desc limit 1), 5,
  'mutasi jatah = selisih yang diisi');
select throws_ok($$select isi_jatah('00000000-0000-0000-0000-0000000000a1', 0)$$, 'PT400', null, 'jatah < 1 ditolak');

-- ===== koin: tidak pernah minus =====
select is(isi_jatah('00000000-0000-0000-0000-0000000000a2', 3), 3, 'pengguna lain mulai dengan 3');
select results_eq($$select dibayar, saldo from pakai_koin('00000000-0000-0000-0000-0000000000a2', 2)$$, $$values (2, 1)$$, 'pemakaian pertama: dibayar 2, sisa 1');
select results_eq($$select dibayar, saldo from pakai_koin('00000000-0000-0000-0000-0000000000a2', 2)$$, $$values (1, 0)$$, 'pemakaian kedua: dibayar hanya 1 (sisa), saldo 0, tidak minus');
select results_eq($$select dibayar, saldo from pakai_koin('00000000-0000-0000-0000-0000000000a2', 2)$$, $$values (0, 0)$$, 'pemakaian saat kosong: dibayar 0');
select throws_ok($$select pakai_koin('00000000-0000-0000-0000-0000000000a2', 0)$$, 'PT400', null, 'pakai 0 koin ditolak');
select is(kembalikan_koin('00000000-0000-0000-0000-0000000000a2', 1), 1, 'uang muka dikembalikan: saldo naik 1');
select is((select count(*)::int from mutasi_koin where user_id = '00000000-0000-0000-0000-0000000000a2' and jenis = 'koreksi' and jumlah = 1), 1, 'pengembalian tercatat sebagai mutasi koreksi');
select throws_ok($$select kembalikan_koin('00000000-0000-0000-0000-0000000000a2', 0)$$, 'PT400', null, 'kembalikan 0 koin ditolak');
select throws_ok($$select kembalikan_koin('00000000-0000-0000-0000-0000000000f9', 1)$$, 'PT404', null, 'pengguna tanpa saldo: tak ada yang dikembalikan');
select is((select count(*) from mutasi_koin where user_id = '00000000-0000-0000-0000-0000000000a2' and jenis = 'pakai'), 2::bigint, 'pakai gagal/kosong tidak membuat mutasi');
select is((select sum(jumlah) from mutasi_koin where user_id = '00000000-0000-0000-0000-0000000000a2'),
  (select saldo::bigint from saldo_koin where user_id = '00000000-0000-0000-0000-0000000000a2'), 'jumlah mutasi = saldo (tanpa mutasi nol)');
select throws_ok($$update saldo_koin set saldo = -1 where user_id = '00000000-0000-0000-0000-0000000000a2'$$, '23514', null, 'saldo minus ditolak constraint');
select results_eq($$select dibayar, saldo from pakai_koin('00000000-0000-0000-0000-0000000000f9', 1)$$, $$values (0, 0)$$, 'pengguna tanpa saldo = 0 tanpa galat');
select throws_ok($$insert into pesan_amin (percakapan_id, peran, isi, biaya) values (gen_random_uuid(), 'amin', '{}', -1)$$, '23514', null, 'biaya negatif ditolak');
select throws_ok($$insert into percakapan_amin (user_id, halaman, judul_halaman) values ('00000000-0000-0000-0000-0000000000a2', repeat('x', 101), 'j')$$, '23514', null, 'halaman terlalu panjang ditolak');

-- ===== percakapan =====
insert into percakapan_amin (id, user_id, halaman, judul_halaman, dibuat_pada, diperbarui_pada) values
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000a1', 'hasil', 'Hasil kasus', now() - interval '1 day', now() - interval '1 day'),
  ('00000000-0000-0000-0000-0000000000d2', '00000000-0000-0000-0000-0000000000a2', 'beranda', 'Beranda', now(), now());
insert into pesan_amin (id, percakapan_id, peran, isi, biaya) values
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000d1', 'pengguna', '{"pertanyaan":"apa itu radd?"}', 0),
  ('00000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-0000000000d1', 'amin', '{"jenis":"jawaban"}', 2),
  ('00000000-0000-0000-0000-0000000000e3', '00000000-0000-0000-0000-0000000000d2', 'amin', '{"jenis":"jawaban"}', 1);
select cmp_ok((select diperbarui_pada from percakapan_amin where id = '00000000-0000-0000-0000-0000000000d1'), '>', now() - interval '1 hour',
  'pesan baru menggeser diperbarui_pada percakapan');

-- ===== RLS: pengguna A =====
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';
select is((select array_agg(user_id::text) from saldo_koin), array['00000000-0000-0000-0000-0000000000a1'], 'A hanya melihat saldonya');
select is((select count(*) from mutasi_koin where user_id <> auth.uid()), 0::bigint, 'A tidak melihat mutasi orang lain');
select is((select count(*) from pesan_amin), 2::bigint, 'A hanya melihat pesan percakapannya');
select throws_ok($$update saldo_koin set saldo = 9999$$, '42501', null, 'saldo tidak bisa diubah langsung');
select throws_ok($$insert into percakapan_amin (user_id, halaman, judul_halaman) values (auth.uid(), 'x', 'x')$$, '42501', null, 'percakapan tidak bisa disisipkan langsung');
select throws_ok($$select pakai_koin(auth.uid(), 1)$$, '42501', null, 'klien tidak bisa memanggil pakai_koin');
select throws_ok($$select isi_jatah(auth.uid(), 20)$$, '42501', null, 'klien tidak bisa memanggil isi_jatah');
select throws_ok($$select kembalikan_koin(auth.uid(), 1)$$, '42501', null, 'klien tidak bisa memanggil kembalikan_koin');
select throws_ok($$select * from cari_kb('radd')$$, '42501', null, 'klien tidak bisa memanggil cari_kb');
select throws_ok($$select * from mirip_soal('x')$$, '42501', null, 'klien tidak bisa memanggil mirip_soal');
select lives_ok($$select nilai_pesan_amin('00000000-0000-0000-0000-0000000000e2', 1::smallint)$$, 'A menilai jawabannya');
select is((select nilai from pesan_amin where id = '00000000-0000-0000-0000-0000000000e2'), 1::smallint, 'nilai tersimpan');
select lives_ok($$select nilai_pesan_amin('00000000-0000-0000-0000-0000000000e2', null)$$, 'A menarik penilaian');
select is((select nilai from pesan_amin where id = '00000000-0000-0000-0000-0000000000e2'), null, 'penilaian ditarik = null');
select lives_ok($$select nilai_pesan_amin('00000000-0000-0000-0000-0000000000e2', 1::smallint)$$, 'A menilai lagi');
select throws_ok($$select nilai_pesan_amin('00000000-0000-0000-0000-0000000000e3', 1::smallint)$$, 'PT404', null, 'A tidak bisa menilai pesan orang lain');
select throws_ok($$select nilai_pesan_amin('00000000-0000-0000-0000-0000000000e1', 1::smallint)$$, 'PT404', null, 'pesan pengguna tidak bisa dinilai');
select is(jsonb_array_length(unduh_data_saya() -> 'pesan_amin'), 2, 'unduh memuat pesan milik A saja');
select is(jsonb_array_length(unduh_data_saya() -> 'mutasi_koin'), 3, 'unduh memuat mutasi koin milik A (jatah, pakai, jatah)');
select is(unduh_data_saya() -> 'saldo_koin' -> 0 ->> 'user_id', '00000000-0000-0000-0000-0000000000a1', 'unduh: saldo_koin milik A');
select is(jsonb_array_length(unduh_data_saya() -> 'saldo_koin'), 1, 'unduh: hanya satu saldo (milik A)');
select is(jsonb_array_length(unduh_data_saya() -> 'percakapan_amin'), 1, 'unduh: percakapan A saja');
delete from percakapan_amin where id = '00000000-0000-0000-0000-0000000000d2';
select is((select count(*) from percakapan_amin), 1::bigint, 'A tidak bisa menghapus percakapan B (0 baris terhapus)');
delete from percakapan_amin where id = '00000000-0000-0000-0000-0000000000d1';
select is((select count(*) from percakapan_amin) + (select count(*) from pesan_amin), 0::bigint, 'A menghapus percakapannya: pesan ikut terhapus');

reset role;
select throws_ok($$update pesan_amin set nilai = 5 where id = '00000000-0000-0000-0000-0000000000e3'$$, '23514', null, 'nilai di luar -1/1 ditolak');

-- ===== anon tidak membaca data AMIN =====
set local role anon;
select throws_ok($$select * from saldo_koin$$, '42501', null, 'anon tidak bisa membaca saldo_koin');
select throws_ok($$select * from percakapan_amin$$, '42501', null, 'anon tidak bisa membaca percakapan_amin');
reset role;

-- ===== hapus akun: semua cascade, termasuk lewat FK pemakaian_ai =====
select is((select count(*) from pg_constraint c
  where c.contype = 'f' and c.confrelid = 'auth.users'::regclass and c.confdeltype <> 'c'
    and c.conrelid in ('saldo_koin'::regclass, 'mutasi_koin'::regclass, 'percakapan_amin'::regclass)), 0::bigint,
  'FK tabel AMIN ke auth.users semuanya cascade');
delete from auth.users where id = '00000000-0000-0000-0000-0000000000a1';
select is((select count(*) from saldo_koin where user_id = '00000000-0000-0000-0000-0000000000a1')
        + (select count(*) from mutasi_koin where user_id = '00000000-0000-0000-0000-0000000000a1')
        + (select count(*) from percakapan_amin where user_id = '00000000-0000-0000-0000-0000000000a1')
        + (select count(*) from pesan_amin where percakapan_id = '00000000-0000-0000-0000-0000000000d1'), 0::bigint,
  'hapus akun menghapus koin, mutasi, percakapan, dan pesan');
select is((select count(*) from pesan_amin), 1::bigint, 'data akun lain tidak ikut terhapus');

select * from finish();
rollback;
