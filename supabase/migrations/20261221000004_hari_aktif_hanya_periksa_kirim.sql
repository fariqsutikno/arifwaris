-- BRD-033 (T130a): hari aktif/streak dari percobaan soal hanya dihitung untuk aksi periksa dan kirim, jadi membuka jawaban,
-- petunjuk, atau kolom tidak menjaga streak. Isi sama dengan versi 20261121000003 selain filter aksi pada percobaan_soal.
create or replace function hari_aktif(p_user uuid) returns table (user_id uuid, tanggal date) language sql stable set search_path = public as $$
  with lokal as (
    select k.user_id, k.terjadi_pada at time zone k.zona_waktu as waktu from kegiatan_sah(p_user) k
    union all
    select p.user_id, p.diterima_pada at time zone coalesce(pr.zona_waktu, 'Asia/Jakarta')
    from percobaan_soal p left join profil pr on pr.user_id = p.user_id
    where p.aksi in ('periksa', 'kirim') and (p_user is null or p.user_id = p_user)
  ), pasti as (
    select distinct l.user_id, l.waktu::date as tanggal from lokal l where l.waktu::time >= batas_toleransi()
  )
  select p.user_id, p.tanggal from pasti p
  union
  select l.user_id,
    case when exists (select 1 from pasti p where p.user_id = l.user_id and p.tanggal = l.waktu::date - 1)
      then l.waktu::date else l.waktu::date - 1 end
  from lokal l where l.waktu::time < batas_toleransi()
$$;
