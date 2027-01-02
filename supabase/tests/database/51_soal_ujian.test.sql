-- Soal ujian rahasia (spec 2026-12-31 soal-ujian-rahasia): hak akses, pemilihan soal, waktu, ringkasan hasil, sesi_ujian tertutup,
-- unduh data. Soal di sini karangan; isi bank asli di basis data lokal disingkirkan dulu (dibatalkan lagi oleh rollback).
begin;
select plan(26);

delete from soal_ujian;
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000f1', 'f1@tes.local');
insert into soal_ujian (kode, modul, pelajaran, tingkat, isi, aktif)
select format('U-%s-%s', m, u), m, format('pelajaran-%s', m), 'dasar', '{}', not (m = 3 and u > 2)
from generate_series(1, 3) m, generate_series(1, 6) u;

create function uid() returns uuid language sql as $$ select '00000000-0000-0000-0000-0000000000f1'::uuid $$;
create function sid(p int) returns uuid language sql as $$ select ('00000000-0000-0000-0051-' || lpad(p::text, 12, '0'))::uuid $$;
create function mulai(p_id int, p_modul int[], p_jumlah int) returns void language sql as $$
  select mulai_sesi_ujian(uid(), sid(p_id), 'ujian', 'kuis', '[]', null, 'ujian-kuis', null, p_modul, p_jumlah)
$$;
create function kode_sesi(p int) returns setof text language sql as $$ select s ->> 'kode' from sesi_ujian u, jsonb_array_elements(u.soal) s where u.id = sid(p) $$;
create function kirim(p int) returns void language sql as $$ select kirim_sesi_ujian(uid(), sid(p), '{}') $$;
-- Dikirim lalu dimundurkan sehari, supaya jeda harian tidak menghalangi uji berikutnya.
create function tutup(p int) returns void language sql as $$
  select kirim(p); update sesi_ujian set mulai_pada = mulai_pada - interval '1 day' where id = sid(p)
$$;

-- Pemilihan
select mulai(1, array[1], 5);
select is((select count(distinct k)::int from kode_sesi(1) k where k like 'U-1-%'), 5, 'satu modul: 5 soal berbeda dari modul itu');
select is((select batas_pada from sesi_ujian where id = sid(1)), now() + interval '5 minutes', '60 detik per soal');
select ok((select rahasia from sesi_ujian where id = sid(1)), 'sesi ditandai rahasia');
select lives_ok($$select mulai(1, array[1], 5)$$, 'mulai ulang idempoten');
select is((select count(*)::int from kode_sesi(1)), 5, 'soal tidak dipilih ulang');
select tutup(1);
select mulai(2, array[1], 5);
select is((select count(*)::int from kode_sesi(2) k where k not in (select kode_sesi(1))), 1, 'soal yang belum pernah keluar ikut terpilih');
select tutup(2);
select mulai(3, array[1, 2, 3], 10);
select results_eq($$select count(*)::int from kode_sesi(3) k group by split_part(k, '-', 2) order by 1 desc$$, array[4, 4, 2], 'campuran serata mungkin, modul yang kurang ditambal');
select is((select count(*)::int from kode_sesi(3) k where k in ('U-3-3', 'U-3-4', 'U-3-5', 'U-3-6')), 0, 'soal nonaktif tidak dipilih');
select tutup(3);
select throws_ok($$select mulai(4, array[3], 5)$$, 'PT409', 'SOAL_BELUM_CUKUP', 'soal kurang');
select throws_ok($$select mulai(4, array[1], 7)$$, 'PT400', 'BENTUK_TIDAK_SAH', 'jumlah tidak sah');

-- Ringkasan hasil, tanpa hasil per soal
select mulai(5, array[1, 2], 5);
select tutup(5);
update sesi_ujian set hasil = (select jsonb_object_agg(k, jsonb_build_object('benarSemua', k like 'U-1-%')) from kode_sesi(5) k) where id = sid(5);
select is(keadaan_sesi_ujian(uid(), sid(5)) #>> '{sesi,hasil}', null, 'hasil per soal tidak dibalas');
select is(keadaan_sesi_ujian(uid(), sid(5)) #> '{sesi,ringkasanHasil}',
  jsonb_build_object('benar', (select count(*) from kode_sesi(5) k where k like 'U-1-%'), 'total', 5, 'pelajaranUlang', '["pelajaran-2"]'::jsonb),
  'ringkasan: jumlah benar dan pelajaran yang diulang');

-- Jeda sehari
select mulai(6, array[1], 5);
select throws_ok($$select mulai(7, array[1], 5)$$, 'PT409', 'SESI_MASIH_BERJALAN', 'sesi terbuka tidak disebut baru besok');
select kirim(6);
select throws_ok($$select mulai(7, array[1], 5)$$, 'PT409', 'BARU_BESOK', 'bab yang sama ditolak di hari yang sama');
select lives_ok($$select mulai(6, array[1], 5)$$, 'kiriman ulang id yang sama tetap diterima');
select lives_ok($$select mulai(8, array[2], 5)$$, 'bab lain tetap terbuka');
select kirim(8);
select lives_ok($$select mulai(9, array[1, 2], 5)$$, 'campuran tetap terbuka');
select kirim(9);
select throws_ok($$select mulai(10, array[1, 2, 3], 10)$$, 'PT409', 'BARU_BESOK', 'campuran dengan pilihan bab lain tetap ditolak');

-- Hari ujian = WIB. Dipakai zona yang sejak 00.00 WIB sudah berganti tanggal, jadi dengan zona profil ujian ini akan lolos.
create function awal_hari_wib() returns timestamptz language sql stable as $$
  select date_trunc('day', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta'
$$;
insert into profil (user_id, nama_tampilan, zona_waktu)
select uid(), 'Uji', coalesce((select name from pg_timezone_names
  where (awal_hari_wib() at time zone name)::date <> (now() at time zone name)::date order by name limit 1), 'Asia/Jakarta')
on conflict (user_id) do update set zona_waktu = excluded.zona_waktu;
update sesi_ujian set mulai_pada = awal_hari_wib() where id = sid(6);
select throws_ok($$select mulai(11, array[1], 5)$$, 'PT409', 'BARU_BESOK', 'mengganti zona waktu profil tidak memajukan hari');
update sesi_ujian set mulai_pada = awal_hari_wib() - interval '1 second' where id = sid(6);
select lives_ok($$select mulai(11, array[1], 5)$$, 'terbuka lagi sejak 00.00 WIB');

-- Hak akses dan unduh data
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000f1", "role": "authenticated"}';
select throws_ok($$select * from soal_ujian$$, '42501', null, 'soal_ujian tertutup');
select throws_ok($$select * from sesi_ujian$$, '42501', null, 'sesi_ujian tidak dibaca langsung');
select throws_ok($$select mulai_sesi_ujian('00000000-0000-0000-0000-0000000000f1', gen_random_uuid(), 'ujian', 'kuis', '[]')$$, '42501', null, 'execute tertutup');
select is((select count(*)::int from jsonb_array_elements(unduh_data_saya() -> 'sesi_ujian') s where s ? 'hasil'), 0, 'unduh data tanpa hasil per soal');
select ok((select bool_and(s ? 'jumlah_benar') from jsonb_array_elements(unduh_data_saya() -> 'sesi_ujian') s), 'diganti jumlah benar');
set local role anon;
select throws_ok($$select * from soal_ujian$$, '42501', null, 'anon juga tertutup');
reset role;

select * from finish();
rollback;
