-- Layar Peringkat K1 "Pekanmu" (docs/design/riset-ux-peringkat-2026-12-11.md bagian 8): hero membandingkan pengguna dengan
-- dirinya pekan lalu dan memecah XP pekan ini menurut asalnya. Semua dibaca dari peristiwa_xp yang sama dengan papan,
-- supaya jumlah rincian selalu sama dengan XP di papan.

-- peristiwa_xp mendapat kolom sumber. Isinya sama persis dengan versi 20261121000003; hanya diberi label.
drop function peristiwa_xp(uuid);
create function peristiwa_xp(p_user uuid) returns table (user_id uuid, xp int, minggu date, sumber text)
language sql stable set search_path = public as $$
  with pertama as (
    select distinct on (k.user_id, k.jenis, k.slug) k.user_id, k.jenis, k.tingkat, k.terjadi_pada
    from kegiatan_sah(p_user) k
    where k.jenis = 'pelajaran' or k.benar
    order by k.user_id, k.jenis, k.slug, k.terjadi_pada
  )
  select p.user_id, xp_konten(p.jenis, p.tingkat), senin_wib(p.terjadi_pada), p.jenis from pertama p
  union all
  select s.user_id, s.xp, senin_wib(s.terjadi_pada), 'soal' from xp_soal_baru(p_user) s
  union all
  select h.user_id, xp_hari_aktif(), senin(h.tanggal), 'hari' from hari_aktif(p_user) h
$$;

-- Peserta sama dengan papan_peringkat_pada sejak persetujuan PDP (20261121000004): hanya yang berbaris profil dan memilih ikut.
-- Versi lama masih memakai bawaan ikut, jadi peringkat di kabar push bisa beda dari papan.
create or replace function peringkat_minggu(p_senin date) returns table (user_id uuid, peringkat int)
language sql stable set search_path = public as $$
  with skor as (
    select x.user_id, sum(x.xp)::int as xp
    from peristiwa_xp(null) x join profil p on p.user_id = x.user_id and p.ikut_papan_peringkat
    where x.minggu = p_senin
    group by x.user_id
  )
  select s.user_id, rank() over (order by s.xp desc)::int from skor s where s.xp > 0
$$;

-- Peringkat null = tidak tampil di papan pekan itu (tidak ikut atau belum ber-XP). Hari belajar = hari ISO (Senin = 1).
create function pekan_saya_pada(p_user uuid, p_sekarang timestamptz)
returns table (peringkat int, peringkat_pekan_lalu int, jumlah_peserta int, xp int, xp_pekan_lalu int,
  xp_pelajaran int, xp_soal int, xp_kuis int, xp_hari int, hari_belajar int[])
language sql stable set search_path = public as $$
  with acuan as (select senin_wib(p_sekarang) as senin_ini, senin_wib(p_sekarang) - 7 as senin_lalu),
  papan_ini as (select * from peringkat_minggu((select senin_ini from acuan))),
  xp as (select x.* from peristiwa_xp(p_user) x, acuan a where x.minggu in (a.senin_ini, a.senin_lalu)),
  ini as (select x.* from xp x, acuan a where x.minggu = a.senin_ini)
  select
    (select p.peringkat from papan_ini p where p.user_id = p_user),
    (select p.peringkat from peringkat_minggu((select senin_lalu from acuan)) p where p.user_id = p_user),
    (select count(*)::int from papan_ini),
    (select coalesce(sum(i.xp), 0)::int from ini i),
    (select coalesce(sum(x.xp), 0)::int from xp x, acuan a where x.minggu = a.senin_lalu),
    (select coalesce(sum(i.xp), 0)::int from ini i where i.sumber = 'pelajaran'),
    (select coalesce(sum(i.xp), 0)::int from ini i where i.sumber = 'soal'),
    (select coalesce(sum(i.xp), 0)::int from ini i where i.sumber = 'kuis'),
    (select coalesce(sum(i.xp), 0)::int from ini i where i.sumber = 'hari'),
    (select coalesce(array_agg(distinct extract(isodow from h.tanggal)::int order by extract(isodow from h.tanggal)::int), '{}')
     from hari_aktif(p_user) h, acuan a where senin(h.tanggal) = a.senin_ini)
$$;

create function pekan_saya()
returns table (peringkat int, peringkat_pekan_lalu int, jumlah_peserta int, xp int, xp_pekan_lalu int,
  xp_pelajaran int, xp_soal int, xp_kuis int, xp_hari int, hari_belajar int[])
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  return query select * from pekan_saya_pada(auth.uid(), now());
end $$;

revoke execute on function peristiwa_xp(uuid), pekan_saya_pada(uuid, timestamptz) from public, anon, authenticated;
revoke execute on function pekan_saya() from public, anon;
grant execute on function pekan_saya() to authenticated;
