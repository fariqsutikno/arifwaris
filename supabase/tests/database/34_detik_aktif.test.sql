-- supabase/tests/database/34_detik_aktif.test.sql
-- Latihan per bab T0 (spec 2026-12-13 10.1 butir 2): catat_percobaan menyimpan waktu aktif perangkat; batas 0..86400 detik.
begin;
select plan(6);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000d1', 'detik@tes.local');
insert into entri_konten (id, jenis, slug) values ('00000000-0000-0000-0000-0000000000d2', 'soal_hitung', 'D-01');
insert into revisi (id, entri_id, isi, refs, dibuat_oleh) values
  ('00000000-0000-0000-0000-0000000000d3', '00000000-0000-0000-0000-0000000000d2', '{}', '{R01-1}', '00000000-0000-0000-0000-0000000000d1');

create function uji_detik(p_id int, p_detik int) returns jsonb language sql as $$
  select catat_percobaan('00000000-0000-0000-0000-0000000000d1', ('00000000-0000-0000-0000-0000000010' || lpad(p_id::text, 2, '0'))::uuid,
    '00000000-0000-0000-0000-000000002001', 'D-01', '00000000-0000-0000-0000-0000000000d3', 'biasa', 'latihan', 'periksa',
    null, null, null, true, null, '{}', null, p_detik) $$;
create function detik_tersimpan(p_id int) returns int language sql as $$
  select detik_aktif from percobaan_soal where user_id = '00000000-0000-0000-0000-0000000000d1'
    and id = ('00000000-0000-0000-0000-0000000010' || lpad(p_id::text, 2, '0'))::uuid $$;

select lives_ok($$select uji_detik(1, 252)$$, 'percobaan dengan waktu aktif dicatat');
select is(detik_tersimpan(1), 252, 'waktu aktif tersimpan');
select lives_ok($$select uji_detik(2, null)$$, 'tanpa waktu aktif tetap sah');
select is(detik_tersimpan(2), null, 'waktu aktif kosong = null');
select throws_ok($$select uji_detik(3, 86401)$$, '23514', null, 'lewat sehari ditolak oleh check');
select throws_ok($$select uji_detik(4, -1)$$, '23514', null, 'negatif ditolak oleh check');

select * from finish();
rollback;
