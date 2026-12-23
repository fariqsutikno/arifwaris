-- BRD-040 (T132c): kabar lokal Senin memakai ringkasan yang sama dengan push ("belajar N hari, X XP pekan lalu"), jadi pekan_saya
-- ikut mengembalikan jumlah hari belajar pekan lalu. Isi lain sama dengan 20261211000001; hanya kolom hari_pekan_lalu ditambah di ujung.
drop function pekan_saya();
drop function pekan_saya_pada(uuid, timestamptz);

create function pekan_saya_pada(p_user uuid, p_sekarang timestamptz)
returns table (peringkat int, peringkat_pekan_lalu int, jumlah_peserta int, xp int, xp_pekan_lalu int,
  xp_pelajaran int, xp_soal int, xp_kuis int, xp_hari int, hari_belajar int[], hari_pekan_lalu int)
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
     from hari_aktif(p_user) h, acuan a where senin(h.tanggal) = a.senin_ini),
    (select count(*)::int from hari_aktif(p_user) h, acuan a where senin(h.tanggal) = a.senin_lalu)
$$;

create function pekan_saya()
returns table (peringkat int, peringkat_pekan_lalu int, jumlah_peserta int, xp int, xp_pekan_lalu int,
  xp_pelajaran int, xp_soal int, xp_kuis int, xp_hari int, hari_belajar int[], hari_pekan_lalu int)
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  return query select * from pekan_saya_pada(auth.uid(), now());
end $$;

revoke execute on function pekan_saya_pada(uuid, timestamptz) from public, anon, authenticated;
revoke execute on function pekan_saya() from public, anon;
grant execute on function pekan_saya() to authenticated;
