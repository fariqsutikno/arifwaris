-- Soal bank (revisi_soal null, 20261213000005) memberi XP: bobot dari tingkat di bank_soal lewat xp_konten('soal', tingkat),
-- sama dengan bobot soal kurasi tanpa bobotXp di revisinya. Selebihnya xp_soal_baru tidak berubah dari 20261124000001.
create or replace function xp_soal_baru(p_user uuid) returns table (user_id uuid, soal_id text, xp int, terjadi_pada timestamptz)
language sql stable set search_path = public as $$
  with sudah_di_log_lama as (
    select l.user_id, l.slug as soal_id from log_kegiatan l where l.jenis = 'soal' and l.benar and (p_user is null or l.user_id = p_user)
  ), kejadian as (
    select p.*, coalesce(bobot_xp_revisi(p.revisi_soal), xp_konten('soal', (select b.tingkat from bank_soal b where b.kode = p.soal_id))) as bobot,
      (p.aksi = 'periksa' and p.mode = 'latihan' or p.aksi = 'kirim' and p.mode = 'ujian') and coalesce(p.benar_semua, false) as benar_penuh
    from percobaan_soal p
    where (p_user is null or p.user_id = p_user)
      and not exists (select 1 from sudah_di_log_lama s where s.user_id = p.user_id and s.soal_id = p.soal_id)
  ), per_soal as (
    select k.user_id, k.soal_id,
      min(k.diterima_pada) filter (where k.aksi in ('lihat_jawaban', 'buka_kolom')) as t_lihat,
      min(k.diterima_pada) filter (where k.benar_penuh) as t_benar,
      min(k.diterima_pada) filter (where k.aksi = 'kirim' and k.mode = 'ujian') as t_kirim
    from kejadian k group by k.user_id, k.soal_id
  ), mandiri as (
    select s.user_id, s.soal_id,
      count(*) filter (where k.aksi = 'petunjuk') = 0
      and count(*) filter (where k.aksi = 'periksa' and k.mode = 'latihan' and not coalesce(k.benar_semua, false)) <= 3 as ya
    from per_soal s
    join kejadian k on k.user_id = s.user_id and k.soal_id = s.soal_id and k.diterima_pada < s.t_benar
    where s.t_benar is not null
    group by s.user_id, s.soal_id
  ), parsial as (
    select s.user_id, s.soal_id, s.t_kirim as terjadi_pada,
      (k.bobot * (select count(*) from jsonb_array_elements(k.hasil_kolom) h where h ->> 'status' = 'benar')
        / greatest(jsonb_array_length(k.hasil_kolom), 1))::int as xp
    from per_soal s
    join lateral (select * from kejadian x where x.user_id = s.user_id and x.soal_id = s.soal_id and x.diterima_pada = s.t_kirim
      and x.aksi = 'kirim' and x.mode = 'ujian' order by x.id limit 1) k on true
    where s.t_kirim is not null and (s.t_lihat is null or s.t_lihat > s.t_kirim)
  ), sisa as (
    select s.user_id, s.soal_id, s.t_benar as terjadi_pada,
      greatest(k.bobot * 6 / 10 + case when coalesce(m.ya, true) then k.bobot - k.bobot * 6 / 10 else 0 end - coalesce(pa.xp, 0), 0) as xp
    from per_soal s
    join lateral (select * from kejadian x where x.user_id = s.user_id and x.soal_id = s.soal_id and x.diterima_pada = s.t_benar
      and x.benar_penuh order by x.id limit 1) k on true
    left join parsial pa on pa.user_id = s.user_id and pa.soal_id = s.soal_id
    left join mandiri m on m.user_id = s.user_id and m.soal_id = s.soal_id
    where s.t_benar is not null and (s.t_lihat is null or s.t_lihat > s.t_benar)
  )
  select user_id, soal_id, xp, terjadi_pada from parsial where xp > 0
  union all
  select user_id, soal_id, xp, terjadi_pada from sisa where xp > 0
$$;
