-- supabase/tests/database/41_kuis_server.test.sql
-- sesi_kuis dan jawaban_kuis (spec latihan per bab 10.1 butir 4, 6, 7): hanya service role menulis, pemilik membaca; kuis bab
-- (sesi selesai, satu modul terkunci) mengisi kuis_terbaik dan kuis_jumlah di rekap_latihan dan muncul di riwayat_latihan_saya.
begin;
select plan(15);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000d1', 'd1@tes.local'), ('00000000-0000-0000-0000-0000000000d2', 'd2@tes.local');

create function sesi(p_id int, p_user text, p_modul int, p_jumlah int, p_selesai timestamptz, p_benar int, p_dijawab int) returns void language plpgsql as $$
declare id_sesi uuid := ('00000000-0000-0000-0005-' || lpad(p_id::text, 12, '0'))::uuid; n int;
begin
  insert into sesi_kuis (id, user_id, kode_paket, modul_terkunci, jumlah_soal, mode, selesai)
  values (id_sesi, ('00000000-0000-0000-0000-0000000000' || p_user)::uuid, 'bab-4', p_modul, p_jumlah, 'langsung', p_selesai);
  for n in 1..p_dijawab loop
    insert into jawaban_kuis (id, user_id, id_sesi, soal_kode, modul, benar, indeks_pilihan, mode)
    values (gen_random_uuid(), ('00000000-0000-0000-0000-0000000000' || p_user)::uuid, id_sesi, 'K-' || n, case when p_modul is null then '{}'::smallint[] else array[p_modul::smallint] end, n <= p_benar, 0, 'langsung');
  end loop;
end $$;

-- Modul 3: sesi 80% dan 100% (selesai), satu sesi 100% belum selesai, satu campuran (tanpa modul terkunci). Modul 5: satu sesi 3 dari 5 dijawab benar semua = 60%.
select sesi(1, 'd1', 3, 5, '2026-12-14 03:00+00', 4, 5);
select sesi(2, 'd1', 3, 5, '2026-12-15 03:00+00', 5, 5);
select sesi(3, 'd1', 3, 5, null, 5, 5);
select sesi(4, 'd1', null, 5, '2026-12-15 04:00+00', 5, 5);
select sesi(5, 'd1', 5, 5, '2026-12-15 05:00+00', 3, 3);
select sesi(6, 'd2', 3, 5, '2026-12-15 06:00+00', 5, 5);

select is((select (m ->> 'kuis_terbaik')::int from jsonb_array_elements(rekap_latihan('00000000-0000-0000-0000-0000000000d1') -> 'per_modul') m where (m ->> 'modul')::int = 3), 100, 'kuis_terbaik = persen sesi bab tertinggi');
select is((select (m ->> 'kuis_jumlah')::int from jsonb_array_elements(rekap_latihan('00000000-0000-0000-0000-0000000000d1') -> 'per_modul') m where (m ->> 'modul')::int = 3), 2, 'hanya sesi selesai yang dihitung; campuran dan sesi belum selesai tidak');
select is((select (m ->> 'kuis_terbaik')::int from jsonb_array_elements(rekap_latihan('00000000-0000-0000-0000-0000000000d1') -> 'per_modul') m where (m ->> 'modul')::int = 5), 60, 'soal tak dijawab dihitung salah (3 dari 5 = 60)');
select is((select count(*)::int from jsonb_array_elements(rekap_latihan('00000000-0000-0000-0000-0000000000d1') -> 'per_modul')), 2, 'bab yang hanya punya kuis tetap muncul di rekap');
select is((select (m ->> 'kuis_jumlah')::int from jsonb_array_elements(rekap_latihan('00000000-0000-0000-0000-0000000000d2') -> 'per_modul') m where (m ->> 'modul')::int = 3), 1, 'rekap per pengguna');
select is((select jsonb_array_length(rekap_latihan('00000000-0000-0000-0000-0000000000d1') -> 'capaian_bab')), 0, 'rekap tidak menulis capaian (itu tugas edge function)');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000d1", "role": "authenticated"}';
select is((select count(*)::int from sesi_kuis), 5, 'pemilik membaca sesi miliknya saja');
select is((select count(*)::int from jawaban_kuis), 23, 'pemilik membaca jawaban miliknya saja');
select throws_ok($$insert into sesi_kuis (id, user_id, kode_paket, jumlah_soal, mode) values (gen_random_uuid(), '00000000-0000-0000-0000-0000000000d1', 'x', 5, 'langsung')$$, '42501', null, 'pengguna tidak bisa menulis sesi');
select throws_ok($$update jawaban_kuis set benar = true$$, '42501', null, 'pengguna tidak bisa mengubah jawaban');
select is((select array_agg(jenis || ':' || soal_id order by waktu desc) from riwayat_latihan_saya(null, 10)),
  array['kuis:00000000-0000-0000-0005-000000000005', 'kuis:00000000-0000-0000-0005-000000000004', 'kuis:00000000-0000-0000-0005-000000000002', 'kuis:00000000-0000-0000-0005-000000000001'],
  'riwayat memuat sesi kuis selesai, terbaru dulu (sesi belum selesai tidak)');
select is((select persen from riwayat_latihan_saya(null, 10) where soal_id = '00000000-0000-0000-0005-000000000001'), 80, 'persen sesi di riwayat');
select is((select jumlah_soal from riwayat_latihan_saya(null, 10) where soal_id = '00000000-0000-0000-0005-000000000005'), 5, 'jumlah soal sesi di riwayat');
select is(jsonb_array_length(unduh_data_saya() -> 'sesi_kuis'), 5, 'unduh data memuat sesi_kuis milik pemanggil');
reset role;

delete from auth.users where id = '00000000-0000-0000-0000-0000000000d1';
select is((select count(*)::int from jawaban_kuis where user_id = '00000000-0000-0000-0000-0000000000d1'), 0, 'sesi dan jawaban ikut terhapus bersama akun');

select * from finish();
rollback;
