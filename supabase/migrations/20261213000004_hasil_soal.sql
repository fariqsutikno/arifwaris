-- supabase/migrations/20261213000004_hasil_soal.sql
-- Latihan per bab T0 (spec 2026-12-13 bagian 2.3 dan 10.1 butir 5): angka latihan dihitung server dari kejadian `percobaan_soal` (K2).
--   hasil_soal(p_user)           satu baris per soal: modul, tingkat, label, predikat, waktu aktif, waktu selesai
--   rekap_latihan(p_user, ...)   rekap per bab, rekor waktu, hasil per tingkat, hitungan per hari, capaian bab (jsonb)
--   riwayat_latihan_saya(...)    daftar soal terbaru dulu untuk pemanggil
-- Predikat memakai aturan yang sama dengan xp_soal_baru (20261124000001): kejadian `lihat_jawaban`/`buka_kolom` pada atau
-- sebelum benar pertama = dibuka; `petunjuk` sebelum benar pertama = petunjuk; selain itu benar = mandiri. Satu pengecualian
-- yang disengaja (USULAN spec 2026-12-13 2.3): Periksa salah lebih dari 3 kali melepas bonus XP tetapi tetap mandiri.
-- Belum ada (menyusul tahap lain, bagiannya dikembalikan kosong): kuis (jawaban_kuis, sesi_kuis: T3), kecakapan_pengguna (T4),
-- Minggu ini (T4), soal_hari_ini (T7).

-- Bab KB → modul untuk soal kurasi (spec 2.1). Sama dengan MODUL_DARI_BAB_KB di @waris/content; diuji sama.
create table modul_bab_kb (
  bab_kb smallint primary key check (bab_kb between 1 and 14),
  modul smallint not null check (modul between 1 and 15)
);
insert into modul_bab_kb (bab_kb, modul) values
  (1, 1), (2, 2), (3, 2), (4, 3), (5, 4), (6, 5), (7, 9), (8, 10), (9, 6), (10, 7), (11, 8), (12, 11), (13, 13), (14, 12);
alter table modul_bab_kb enable row level security;
create policy baca on modul_bab_kb for select using (true);
revoke all on modul_bab_kb from anon, authenticated;
grant select on modul_bab_kb to anon, authenticated;

create function hasil_soal(p_user uuid)
returns table (soal_id text, modul smallint[], tingkat text, label text[], predikat text, detik_aktif int,
  selesai_pada timestamptz, periksa_pertama_benar boolean, ada_periksa_salah boolean, terakhir_disentuh timestamptz)
language sql stable set search_path = public as $$
  with kejadian as (
    select p.*, (p.aksi = 'periksa' and p.mode = 'latihan' or p.aksi = 'kirim' and p.mode = 'ujian') and coalesce(p.benar_semua, false) as benar_penuh
    from percobaan_soal p where p.user_id = p_user
  ), per_soal as (
    select k.soal_id,
      min(k.diterima_pada) filter (where k.benar_penuh) as t_benar,
      min(k.diterima_pada) filter (where k.aksi in ('lihat_jawaban', 'buka_kolom')) as t_buka,
      min(k.diterima_pada) filter (where k.aksi = 'petunjuk') as t_petunjuk,
      max(k.diterima_pada) as terakhir,
      (array_agg(k.revisi_soal order by k.diterima_pada desc, k.id desc))[1] as revisi_terakhir,
      (array_agg(k.detik_aktif order by k.diterima_pada, k.id) filter (where k.benar_penuh))[1] as detik_benar,
      (array_agg(k.benar_semua order by k.diterima_pada, k.id) filter (where k.aksi = 'periksa' and k.mode = 'latihan'))[1] as periksa_pertama,
      coalesce(bool_or(k.aksi in ('periksa', 'kirim') and k.benar_semua is false), false) as ada_salah
    from kejadian k group by k.soal_id
  ), terurai as (
    select s.*,
      -- Dibuka = melihat jawaban/membuka kolom pada atau sebelum benar pertama (atau tanpa pernah benar); sama dengan t_lihat di xp_soal_baru.
      (s.t_buka is not null and (s.t_benar is null or s.t_buka <= s.t_benar)) as dibuka
    from per_soal s
  )
  select t.soal_id,
    coalesce(b.modul, case when kb.modul is null then '{}'::smallint[] else array[kb.modul] end),
    coalesce(b.tingkat, r.isi ->> 'tingkat'),
    coalesce(b.label, '{}'::text[]),
    case when t.dibuka then 'dibuka'
         when t.t_benar is null then null
         when t.t_petunjuk is not null and t.t_petunjuk < t.t_benar then 'petunjuk'
         else 'mandiri' end,
    case when t.dibuka then null else t.detik_benar end,
    case when t.dibuka then t.t_buka else t.t_benar end,
    coalesce(t.periksa_pertama, false),
    t.ada_salah,
    t.terakhir
  from terurai t
  left join bank_soal b on b.kode = t.soal_id
  left join revisi r on r.id = t.revisi_terakhir
  left join modul_bab_kb kb on kb.bab_kb = case when r.isi ->> 'bab' ~ '^\d{1,2}$' then (r.isi ->> 'bab')::smallint end
$$;

-- Rekap untuk layar Latihan, halaman bab, dan profil. p_sekarang disuntik supaya bisa diuji; zona waktu dari profil (bawaan WIB).
-- Bagian kuis menunggu T3: kuis_terbaik null dan kuis_jumlah 0.
create function rekap_latihan(p_user uuid, p_sekarang timestamptz default now()) returns jsonb
language sql stable set search_path = public as $$
  with h as (select * from hasil_soal(p_user)),
  zona as (select coalesce((select p.zona_waktu from profil p where p.user_id = p_user), 'Asia/Jakarta') as nama),
  tiap_modul as (
    select unnest(x.modul) as modul, x.tingkat, x.predikat, x.detik_aktif, x.selesai_pada, x.terakhir_disentuh from h x
  ), per_modul as (
    select t.modul, count(*) filter (where t.predikat is not null) as selesai,
      count(*) filter (where t.predikat = 'mandiri' and t.tingkat = 'dasar') as mandiri_dasar,
      count(*) filter (where t.predikat = 'mandiri' and t.tingkat = 'menengah') as mandiri_menengah,
      count(*) filter (where t.predikat = 'mandiri' and t.tingkat = 'sulit') as mandiri_sulit,
      count(*) filter (where t.predikat is not null and t.tingkat = 'dasar') as dicoba_dasar,
      count(*) filter (where t.predikat is not null and t.tingkat = 'menengah') as dicoba_menengah,
      count(*) filter (where t.predikat is not null and t.tingkat = 'sulit') as dicoba_sulit,
      max(t.terakhir_disentuh) as terakhir_pada
    from tiap_modul t group by t.modul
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
        'kuis_terbaik', null, 'kuis_jumlah', 0, 'terakhir_pada', m.terakhir_pada) order by m.modul) from per_modul m), '[]'),
    'rekor', coalesce((select jsonb_agg(jsonb_build_object('modul', r.modul, 'tingkat', r.tingkat, 'rekor', r.rekor, 'rata', r.rata, 'dari', r.dari)
        order by r.modul, r.tingkat) from rekor r), '[]'),
    'per_tingkat', coalesce((select jsonb_agg(jsonb_build_object('tingkat', t.tingkat, 'mandiri', t.mandiri, 'petunjuk', t.petunjuk, 'dibuka', t.dibuka)
        order by t.tingkat) from per_tingkat t), '[]'),
    'per_hari', coalesce((select jsonb_agg(jsonb_build_object('tanggal', d.tanggal, 'jumlah', d.jumlah) order by d.tanggal) from per_hari d), '[]'),
    'capaian_bab', coalesce((select jsonb_agg(jsonb_build_object('modul', c.modul, 'tingkat', c.tingkat, 'dicapai_pada', c.dicapai_pada) order by c.modul) from capaian c), '[]')
  )
$$;

create function rekap_latihan_saya() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  return rekap_latihan(auth.uid(), now());
end $$;

-- Terbaru dulu; halaman berikutnya = p_sebelum diisi `waktu` baris terakhir halaman ini. Baris kuis menyusul di T3.
create function riwayat_latihan_saya(p_sebelum timestamptz default null, p_batas int default 30)
returns table (jenis text, soal_id text, modul smallint[], tingkat text, predikat text, detik_aktif int, waktu timestamptz)
language plpgsql stable security definer set search_path = public as $$
declare
  BATAS_MAKS constant int := 100;
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  if p_batas is null or p_batas not between 1 and BATAS_MAKS then raise exception 'BATAS_TIDAK_SAH' using errcode = 'PT400'; end if;
  return query
  select 'hitung'::text, h.soal_id, h.modul, h.tingkat, h.predikat, h.detik_aktif, coalesce(h.selesai_pada, h.terakhir_disentuh)
  from hasil_soal(auth.uid()) h
  where p_sebelum is null or coalesce(h.selesai_pada, h.terakhir_disentuh) < p_sebelum
  order by 7 desc, 2
  limit p_batas;
end $$;

revoke execute on function hasil_soal(uuid), rekap_latihan(uuid, timestamptz) from public, anon, authenticated;
grant execute on function hasil_soal(uuid), rekap_latihan(uuid, timestamptz) to service_role;
revoke execute on function rekap_latihan_saya(), riwayat_latihan_saya(timestamptz, int) from public, anon;
grant execute on function rekap_latihan_saya(), riwayat_latihan_saya(timestamptz, int) to authenticated;
