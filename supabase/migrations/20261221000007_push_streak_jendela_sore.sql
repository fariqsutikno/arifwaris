-- BRD-039 (T230): pengingat streak dikirim 15:30-17:29 waktu lokal, sebelum Maghrib di WIB/WITA/WIT (bukan lagi 17:00-19:59 yang memuat Maghrib dan Isya).
-- BRD-041 (T230): kolom profil.push_jeda_sampai ('Jeda 7 hari' dari lonceng); kandidat tidak dibuat selama jeda berlaku.
-- Isi lain sama dengan kandidat_push di 20261216000005. Jendela lokal di apps/web (SumberNotifikasi) memakai aturan yang sama.
alter table profil add column if not exists push_jeda_sampai timestamptz;

create or replace function kandidat_push(p_sekarang timestamptz)
returns table (user_id uuid, jenis text, kunci text, parameter jsonb, tautan text, mendesak boolean)
language sql stable set search_path = public as $$
  with lokal as (
    select l.user_id, coalesce(p.zona_waktu, 'Asia/Jakarta') as zona,
      coalesce(p.push_streak, true) as streak_ok, coalesce(p.push_peringkat, true) as peringkat_ok,
      p_sekarang at time zone coalesce(p.zona_waktu, 'Asia/Jakarta') as waktu
    from (select distinct ls.user_id from langganan_push ls) l left join profil p on p.user_id = l.user_id
    where p.push_jeda_sampai is null or p.push_jeda_sampai <= p_sekarang
  ), terancam as (
    -- Streak 3 hari atau lebih, hari ini belum aktif, jendela 15:30-17:29 lokal (sebelum Maghrib di WIB/WITA/WIT); kunci per hari (satu nilai streak hanya terjadi pada satu hari), jadi cocok dengan id kotak masuk lokal.
    select s.user_id, 'streak_terancam'::text as jenis, 'streak_terancam:' || l.waktu::date as kunci,
      jsonb_build_object('jumlah', s.streak_sekarang) as parameter, '#/belajar'::text as tautan, false as mendesak
    from streak_pada(null, p_sekarang) s join lokal l on l.user_id = s.user_id
    where l.streak_ok and s.streak_sekarang >= 3 and not s.aktif_hari_ini and (extract(hour from l.waktu) * 60 + extract(minute from l.waktu)) >= 930 and (extract(hour from l.waktu) * 60 + extract(minute from l.waktu)) < 1050
  ), xp_lalu as (
    select x.user_id, sum(x.xp)::int as xp from peristiwa_xp(null) x
    where x.minggu = senin_wib(p_sekarang - interval '7 days') group by x.user_id
  ), hari_lalu as (
    select h.user_id, count(*)::int as hari from hari_aktif(null) h
    where senin(h.tanggal) = senin_wib(p_sekarang - interval '7 days') group by h.user_id
  ), pekan as (
    -- Senin 08:00-09:59 lokal: ringkasan pekan lalu bagi yang ber-XP.
    select l.user_id, 'peringkat_pekan'::text, 'peringkat_pekan:' || senin(l.waktu::date),
      jsonb_build_object('hari', coalesce(h.hari, 0), 'xp', x.xp), '#/peringkat'::text, false
    from lokal l
    join xp_lalu x on x.user_id = l.user_id
    left join hari_lalu h on h.user_id = l.user_id
    where l.peringkat_ok and x.xp > 0 and extract(isodow from l.waktu) = 1 and extract(hour from l.waktu) between 8 and 9
  ), semua as (
    select * from terancam union all select * from pekan
  )
  select c.user_id, c.jenis, c.kunci, c.parameter, c.tautan, c.mendesak
  from semua c join lokal l on l.user_id = c.user_id
  where not exists (select 1 from kirim_push k where k.user_id = c.user_id and k.kunci = c.kunci)
    and (c.mendesak or not exists (
      select 1 from kirim_push k
      where k.user_id = c.user_id and not k.mendesak and (k.dikirim_pada at time zone l.zona)::date = l.waktu::date))
$$;
