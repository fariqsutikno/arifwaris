-- supabase/migrations/20270102000001_hari_ujian_wib.sql
-- Hari ujian teori berganti pukul 00.00 WIB untuk semua orang (keputusan pemilik 2027-01-02). Isi lain sama dengan 20261231000003.
create or replace function mulai_sesi_ujian(
  p_user uuid, p_id uuid, p_sifat text, p_jenis text, p_soal jsonb, p_menit_per_soal int default null, p_kode_paket text default null,
  p_modul_terkunci int default null, p_modul int[] default null, p_jumlah int default null
) returns void language plpgsql security definer set search_path = public as $$
declare
  SOAL_HITUNG_MAKS constant int := 10;
  SOAL_KUIS_MAKS constant int := 100;
  DETIK_PER_SOAL_KUIS constant numeric := 36;
  DETIK_PER_SOAL_RAHASIA constant int := 60;
  KELIPATAN_DETIK constant int := 30;
  -- Bukan zona profil: zona itu bisa diganti pelajar untuk memajukan hari.
  ZONA_HARI_UJIAN constant text := 'Asia/Jakarta';
  v_rahasia boolean := p_modul is not null;
  daftar jsonb := p_soal;
  jumlah int;
  pemilik uuid;
  sampai timestamptz;
  durasi_detik int;
begin
  perform tutup_sesi_lewat(p_user);
  -- Idempoten per id: kiriman ulang tidak membuat sesi baru, dan tidak terhalang penangguhan.
  select user_id into pemilik from sesi_ujian where id = p_id;
  if found then
    if pemilik <> p_user then raise exception 'ID_BENTROK' using errcode = 'PT409'; end if;
    return;
  end if;
  -- Tryout tetap terbuka saat akun ditangguhkan.
  sampai := case when p_sifat = 'ujian' then penangguhan_ujian(p_user) end;
  if sampai is not null then
    raise exception 'DITANGGUHKAN' using errcode = 'PT403', detail = to_jsonb(sampai) #>> '{}';
  end if;

  if v_rahasia then
    if p_sifat <> 'ujian' or p_jenis <> 'kuis' or p_kode_paket is null or p_jumlah is null or p_jumlah not in (5, 10, 20) then
      raise exception 'BENTUK_TIDAK_SAH' using errcode = 'PT400';
    end if;
    -- Sekali sehari per bab, dan sekali sehari untuk campuran apa pun: mengubah sedikit pilihan bab tidak boleh membuka ujian baru.
    -- Sesi yang masih terbuka dibiarkan lewat supaya ditolak sebagai SESI_MASIH_BERJALAN.
    if exists (
      select 1 from sesi_ujian u
      where u.user_id = p_user and u.rahasia and u.selesai_pada is not null
        and (u.mulai_pada at time zone ZONA_HARI_UJIAN)::date = (now() at time zone ZONA_HARI_UJIAN)::date
        and (select case when count(distinct q.modul) = 1 then min(q.modul) end
             from jsonb_array_elements(u.soal) s join soal_ujian q on q.kode = s ->> 'kode')
          is not distinct from case when cardinality(p_modul) = 1 then p_modul[1] end
    ) then
      raise exception 'BARU_BESOK' using errcode = 'PT409';
    end if;
    -- `giliran` = urutan dalam modulnya (paling jarang keluar dulu); mengambil per giliran membagi modul serata mungkin.
    with dipakai as (
      select s ->> 'kode' as kode, count(*) as kali from sesi_ujian u, jsonb_array_elements(u.soal) s
      where u.user_id = p_user and u.rahasia group by 1
    ), antrean as (
      select q.kode, coalesce(d.kali, 0) as kali, row_number() over (partition by q.modul order by coalesce(d.kali, 0), random()) as giliran
      from soal_ujian q left join dipakai d on d.kode = q.kode
      where q.aktif and q.modul = any(p_modul)
    ), terpilih as (
      select kode from antrean order by giliran, kali, random() limit p_jumlah
    )
    select coalesce(jsonb_agg(jsonb_build_object('kode', kode, 'idSesiSoal', '', 'revisiSoal', null) order by random()), '[]')
    into daftar from terpilih;
    if jsonb_array_length(daftar) < p_jumlah then raise exception 'SOAL_BELUM_CUKUP' using errcode = 'PT409'; end if;
  end if;

  jumlah := jsonb_array_length(daftar);
  if p_jenis = 'hitung' then
    if jumlah not between 1 and SOAL_HITUNG_MAKS or p_menit_per_soal is null or p_menit_per_soal not in (5, 10, 15) then
      raise exception 'BENTUK_TIDAK_SAH' using errcode = 'PT400';
    end if;
    durasi_detik := jumlah * p_menit_per_soal * 60;
  else
    if jumlah not between 1 and SOAL_KUIS_MAKS or p_kode_paket is null then raise exception 'BENTUK_TIDAK_SAH' using errcode = 'PT400'; end if;
    durasi_detik := case when v_rahasia then jumlah * DETIK_PER_SOAL_RAHASIA
      else greatest(KELIPATAN_DETIK, round(jumlah * DETIK_PER_SOAL_KUIS / KELIPATAN_DETIK)::int * KELIPATAN_DETIK) end;
  end if;
  begin
    insert into sesi_ujian (id, user_id, sifat, jenis, kode_paket, modul_terkunci, soal, batas_pada, rahasia)
    values (p_id, p_user, p_sifat, p_jenis, p_kode_paket, p_modul_terkunci, daftar, now() + make_interval(secs => durasi_detik), v_rahasia);
  exception when unique_violation then
    -- Balapan: id yang sama dikirim dua kali = berhasil; sesi terbuka lain = ditolak indeks unik.
    if not exists (select 1 from sesi_ujian where id = p_id and user_id = p_user) then
      raise exception 'SESI_MASIH_BERJALAN' using errcode = 'PT409';
    end if;
  end;
end $$;
