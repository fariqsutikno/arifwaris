-- supabase/migrations/20261216000001_kuis_server.sql
-- Latihan per bab T3 (spec 2026-12-13 bagian 10.1 butir 4 dan 6, 10.3): kejadian kuis di server.
--   sesi_kuis, jawaban_kuis   ditulis HANYA oleh edge function catat-percobaan (service role), yang menilai benar/salah
--   rekap_latihan             kuis_terbaik dan kuis_jumlah terisi (kuis bab = sesi selesai dengan satu modul terkunci)
--   riwayat_latihan_saya      baris kuis ikut (soal_id = id sesi; jumlah_soal dan persen terisi)
-- Belum diterapkan ke produksi: berkas ini hanya ditulis dan diuji pgTAP (supabase/tests/database/41_kuis_server.test.sql).

create table sesi_kuis (
  id uuid primary key,
  user_id uuid not null references auth.users on delete cascade,
  kode_paket text not null check (length(kode_paket) between 1 and 80),
  -- Tepat satu bab terkunci = kuis bab (dihitung tingkat); kuis campuran null.
  modul_terkunci smallint check (modul_terkunci between 1 and 15),
  jumlah_soal int not null check (jumlah_soal between 1 and 100),
  mode text not null check (mode in ('langsung', 'akhir')),
  dimulai timestamptz not null default now(),
  selesai timestamptz
);
create table jawaban_kuis (
  id uuid primary key,
  user_id uuid not null references auth.users on delete cascade,
  id_sesi uuid not null references sesi_kuis on delete cascade,
  soal_kode text not null check (length(soal_kode) between 1 and 80),
  modul smallint[] not null default '{}',
  benar boolean not null,
  -- null = tidak dijawab (waktu habis).
  indeks_pilihan smallint check (indeks_pilihan between 0 and 9),
  mode text not null check (mode in ('langsung', 'akhir')),
  diterima_pada timestamptz not null default now(),
  -- Jawaban diganti selama sesi (mode ujian): baris yang sama diperbarui, bukan ditambah.
  unique (id_sesi, soal_kode)
);
alter table sesi_kuis enable row level security;
alter table jawaban_kuis enable row level security;
create policy baca_sendiri on sesi_kuis for select to authenticated using (user_id = auth.uid());
create policy baca_sendiri on jawaban_kuis for select to authenticated using (user_id = auth.uid());
revoke all on sesi_kuis, jawaban_kuis from anon, authenticated;
grant select on sesi_kuis, jawaban_kuis to authenticated;
create index jawaban_kuis_pengguna_sesi on jawaban_kuis (user_id, id_sesi);
create index sesi_kuis_pengguna_selesai on sesi_kuis (user_id, selesai);

-- Rekap: sama dengan T0 (20261213000004) kecuali bagian kuis.
create or replace function rekap_latihan(p_user uuid, p_sekarang timestamptz default now()) returns jsonb
language sql stable set search_path = public as $$
  with h as (select * from hasil_soal(p_user)),
  zona as (select coalesce((select p.zona_waktu from profil p where p.user_id = p_user), 'Asia/Jakarta') as nama),
  tiap_modul as (
    select unnest(x.modul) as modul, x.tingkat, x.predikat, x.detik_aktif, x.selesai_pada, x.terakhir_disentuh from h x
  ), hitung_modul as (
    select t.modul, count(*) filter (where t.predikat is not null) as selesai,
      count(*) filter (where t.predikat = 'mandiri' and t.tingkat = 'dasar') as mandiri_dasar,
      count(*) filter (where t.predikat = 'mandiri' and t.tingkat = 'menengah') as mandiri_menengah,
      count(*) filter (where t.predikat = 'mandiri' and t.tingkat = 'sulit') as mandiri_sulit,
      count(*) filter (where t.predikat is not null and t.tingkat = 'dasar') as dicoba_dasar,
      count(*) filter (where t.predikat is not null and t.tingkat = 'menengah') as dicoba_menengah,
      count(*) filter (where t.predikat is not null and t.tingkat = 'sulit') as dicoba_sulit,
      max(t.terakhir_disentuh) as terakhir_pada
    from tiap_modul t group by t.modul
  ), kuis_bab as (
    -- Kuis bab = sesi selesai dengan tepat satu modul terkunci (spec 2.4). Soal tak dijawab dihitung salah: persen = benar / jumlah_soal.
    select s.modul_terkunci as modul, s.selesai,
      floor(100.0 * (select count(*) from jawaban_kuis j where j.id_sesi = s.id and j.benar) / s.jumlah_soal)::int as persen
    from sesi_kuis s where s.user_id = p_user and s.selesai is not null and s.modul_terkunci is not null
  ), kuis_modul as (
    select k.modul, max(k.persen) as terbaik, count(*)::int as jumlah, max(k.selesai) as terakhir_kuis from kuis_bab k group by k.modul
  ), per_modul as (
    select m.modul, coalesce(h.selesai, 0) as selesai,
      coalesce(h.mandiri_dasar, 0) as mandiri_dasar, coalesce(h.mandiri_menengah, 0) as mandiri_menengah, coalesce(h.mandiri_sulit, 0) as mandiri_sulit,
      coalesce(h.dicoba_dasar, 0) as dicoba_dasar, coalesce(h.dicoba_menengah, 0) as dicoba_menengah, coalesce(h.dicoba_sulit, 0) as dicoba_sulit,
      greatest(h.terakhir_pada, k.terakhir_kuis) as terakhir_pada, k.terbaik, coalesce(k.jumlah, 0) as kuis_jumlah
    from (select modul from hitung_modul union select modul from kuis_modul) m
    left join hitung_modul h on h.modul = m.modul left join kuis_modul k on k.modul = m.modul
  ), berwaktu as (
    -- Hanya soal mandiri bertanda waktu; urut terbaru dulu untuk rata-rata 5 terakhir (RATA_RATA_DARI di rekorWaktu.ts).
    select t.modul, t.tingkat, t.detik_aktif, row_number() over (partition by t.modul, t.tingkat order by t.selesai_pada desc) as urut
    from tiap_modul t where t.predikat = 'mandiri' and t.detik_aktif is not null and t.tingkat is not null
  ), rekor as (
    select b.modul, b.tingkat, min(b.detik_aktif) as rekor,
      round(avg(b.detik_aktif) filter (where b.urut <= 5))::int as rata, (count(*) filter (where b.urut <= 5))::int as dari
    from berwaktu b group by b.modul, b.tingkat
  ), per_tingkat as (
    select d.tingkat, count(*) filter (where x.predikat = 'mandiri') as mandiri, count(*) filter (where x.predikat = 'petunjuk') as petunjuk,
      count(*) filter (where x.predikat = 'dibuka') as dibuka
    from unnest(array['dasar', 'menengah', 'sulit']) as d(tingkat) left join h x on x.tingkat = d.tingkat group by d.tingkat
  ), per_hari as (
    -- 12 minggu berakhir minggu ini: mulai Senin 11 minggu sebelum Senin minggu ini (77 hari).
    select (x.selesai_pada at time zone z.nama)::date as tanggal, count(*)::int as jumlah
    from h x, zona z
    where x.selesai_pada is not null
      and (x.selesai_pada at time zone z.nama)::date >= date_trunc('week', p_sekarang at time zone z.nama)::date - 77
    group by 1
  ), capaian as (
    select distinct on (c.modul) c.modul, c.tingkat, c.dicapai_pada from capaian_bab c where c.user_id = p_user order by c.modul, c.tingkat desc
  )
  select jsonb_build_object(
    'per_modul', coalesce((select jsonb_agg(jsonb_build_object(
        'modul', m.modul, 'selesai', m.selesai,
        'mandiri', jsonb_build_object('dasar', m.mandiri_dasar, 'menengah', m.mandiri_menengah, 'sulit', m.mandiri_sulit),
        'dicoba', jsonb_build_object('dasar', m.dicoba_dasar, 'menengah', m.dicoba_menengah, 'sulit', m.dicoba_sulit),
        'kuis_terbaik', m.terbaik, 'kuis_jumlah', m.kuis_jumlah, 'terakhir_pada', m.terakhir_pada) order by m.modul) from per_modul m), '[]'),
    'rekor', coalesce((select jsonb_agg(jsonb_build_object('modul', r.modul, 'tingkat', r.tingkat, 'rekor', r.rekor, 'rata', r.rata, 'dari', r.dari)
        order by r.modul, r.tingkat) from rekor r), '[]'),
    'per_tingkat', coalesce((select jsonb_agg(jsonb_build_object('tingkat', t.tingkat, 'mandiri', t.mandiri, 'petunjuk', t.petunjuk, 'dibuka', t.dibuka)
        order by t.tingkat) from per_tingkat t), '[]'),
    'per_hari', coalesce((select jsonb_agg(jsonb_build_object('tanggal', d.tanggal, 'jumlah', d.jumlah) order by d.tanggal) from per_hari d), '[]'),
    'capaian_bab', coalesce((select jsonb_agg(jsonb_build_object('modul', c.modul, 'tingkat', c.tingkat, 'dicapai_pada', c.dicapai_pada) order by c.modul) from capaian c), '[]')
  )
$$;;


-- Baris kuis ikut Riwayat: tipe keluaran berubah (kolom jumlah_soal, persen), jadi fungsinya dibuat ulang.
drop function riwayat_latihan_saya(timestamptz, int);
create function riwayat_latihan_saya(p_sebelum timestamptz default null, p_batas int default 30)
returns table (jenis text, soal_id text, modul smallint[], tingkat text, predikat text, detik_aktif int, waktu timestamptz, jumlah_soal int, persen int)
language plpgsql stable security definer set search_path = public as $$
declare
  BATAS_MAKS constant int := 100;
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  if p_batas is null or p_batas not between 1 and BATAS_MAKS then raise exception 'BATAS_TIDAK_SAH' using errcode = 'PT400'; end if;
  return query
  select * from (
    select 'hitung'::text as jenis, h.soal_id, h.modul, h.tingkat, h.predikat, h.detik_aktif,
      coalesce(h.selesai_pada, h.terakhir_disentuh) as waktu, null::int as jumlah_soal, null::int as persen
    from hasil_soal(auth.uid()) h
    union all
    select 'kuis'::text, s.id::text, case when s.modul_terkunci is null then '{}'::smallint[] else array[s.modul_terkunci] end, null::text, null::text, null::int,
      s.selesai, s.jumlah_soal,
      floor(100.0 * (select count(*) from jawaban_kuis j where j.id_sesi = s.id and j.benar) / s.jumlah_soal)::int
    from sesi_kuis s where s.user_id = auth.uid() and s.selesai is not null
  ) r
  where p_sebelum is null or r.waktu < p_sebelum
  order by r.waktu desc, r.soal_id
  limit p_batas;
end $$;
revoke execute on function rekap_latihan(uuid, timestamptz) from public, anon, authenticated;
grant execute on function rekap_latihan(uuid, timestamptz) to service_role;
revoke execute on function riwayat_latihan_saya(timestamptz, int) from public, anon;
grant execute on function riwayat_latihan_saya(timestamptz, int) to authenticated;

-- Unduh data saya (PDP-3) wajib memuat tabel pribadi baru (butir 7). Isi lain sama dengan 20261213000003.
create or replace function unduh_data_saya() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare pemanggil uuid := auth.uid();
begin
  if pemanggil is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  return jsonb_build_object(
    'diunduh_pada', now(),
    'profil', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from profil t where t.user_id = pemanggil),
    'preferensi', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from preferensi t where t.user_id = pemanggil),
    'riwayat_hitung', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from riwayat_hitung t where t.user_id = pemanggil),
    'progres_belajar', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from progres_belajar t where t.user_id = pemanggil),
    'progres_latihan', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from progres_latihan t where t.user_id = pemanggil),
    'log_kegiatan', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from log_kegiatan t where t.user_id = pemanggil),
    'percobaan_soal', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from percobaan_soal t where t.user_id = pemanggil),
    'kasus_dibagikan', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from kasus_dibagikan t where t.pemilik = pemanggil),
    'persetujuan', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from persetujuan t where t.user_id = pemanggil),
    -- Kunci langganan push (rahasia perangkat) sengaja tidak ikut; cukup bukti ada langganan.
    'langganan_push', (select coalesce(jsonb_agg(jsonb_build_object('bahasa', t.bahasa, 'dibuat_pada', t.dibuat_pada)), '[]') from langganan_push t where t.user_id = pemanggil),
    'pemakaian_ai', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from pemakaian_ai t where t.user_id = pemanggil),
    'saldo_koin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from saldo_koin t where t.user_id = pemanggil),
    'mutasi_koin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from mutasi_koin t where t.user_id = pemanggil),
    'percakapan_amin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from percakapan_amin t where t.user_id = pemanggil),
    'pesan_amin', (select coalesce(jsonb_agg(to_jsonb(m)), '[]') from pesan_amin m
                   join percakapan_amin c on c.id = m.percakapan_id where c.user_id = pemanggil),
    'capaian_bab', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from capaian_bab t where t.user_id = pemanggil),
    'sesi_kuis', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from sesi_kuis t where t.user_id = pemanggil),
    'jawaban_kuis', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from jawaban_kuis t where t.user_id = pemanggil)
  );
end $$;
