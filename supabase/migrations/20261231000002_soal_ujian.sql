-- supabase/migrations/20261231000002_soal_ujian.sql
-- Soal ujian teori hanya di server (spec 2026-12-31 soal-ujian-rahasia). `soal_ujian` memuat kunci, jadi hanya service role yang
-- menyentuhnya. Sesi `rahasia` = ujian kuis yang soalnya dipilih di sini; `hasil` per soalnya tidak boleh sampai ke pelajar,
-- sehingga pelajar juga tidak lagi membaca `sesi_ujian` langsung.

create table soal_ujian (
  kode text primary key,
  modul smallint not null check (modul between 1 and 15),
  pelajaran text not null,
  tingkat text not null check (tingkat in ('dasar', 'menengah', 'sulit')),
  -- SoalKuis (packages/content), termasuk kunci dan pembahasan.
  isi jsonb not null check (jsonb_typeof(isi) = 'object'),
  aktif boolean not null default true,
  diubah_pada timestamptz not null default now()
);
alter table soal_ujian enable row level security;
revoke all on soal_ujian from anon, authenticated;

alter table sesi_ujian add column rahasia boolean not null default false;
drop policy baca_sendiri on sesi_ujian;
revoke select on sesi_ujian from authenticated;

-- Parameter bertambah, jadi fungsi lama dibuang supaya tidak ada dua fungsi bernama sama.
drop function mulai_sesi_ujian(uuid, uuid, text, text, jsonb, int, text, int);

-- p_modul terisi = sesi rahasia: p_soal diabaikan, soal dipilih dari soal_ujian.
create function mulai_sesi_ujian(
  p_user uuid, p_id uuid, p_sifat text, p_jenis text, p_soal jsonb, p_menit_per_soal int default null, p_kode_paket text default null,
  p_modul_terkunci int default null, p_modul int[] default null, p_jumlah int default null
) returns void language plpgsql security definer set search_path = public as $$
declare
  SOAL_HITUNG_MAKS constant int := 10;
  SOAL_KUIS_MAKS constant int := 100;
  DETIK_PER_SOAL_KUIS constant numeric := 36;
  DETIK_PER_SOAL_RAHASIA constant int := 60;
  KELIPATAN_DETIK constant int := 30;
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

revoke execute on function mulai_sesi_ujian(uuid, uuid, text, text, jsonb, int, text, int, int[], int) from public, anon, authenticated;
grant execute on function mulai_sesi_ujian(uuid, uuid, text, text, jsonb, int, text, int, int[], int) to service_role;

-- Balasan kontrak edge function. p_id null = sesi terbuka, atau yang terakhir selesai dalam 24 jam.
-- Sesi rahasia: `hasil` diganti ringkasan; `soalTampil` diisi edge function (kode pilihan dihitung di sana).
create or replace function keadaan_sesi_ujian(p_user uuid, p_id uuid default null) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform tutup_sesi_lewat(p_user);
  return jsonb_build_object(
    'sekarang', now(),
    'ditangguhkanSampai', penangguhan_ujian(p_user),
    'sesi', (
      select jsonb_build_object('id', s.id, 'sifat', s.sifat, 'jenis', s.jenis, 'kodePaket', s.kode_paket, 'modulTerkunci', s.modul_terkunci, 'soal', s.soal,
        'jawaban', s.jawaban, 'mulaiPada', s.mulai_pada, 'batasPada', s.batas_pada, 'kaliTambah', s.kali_tambah,
        'pelanggaran', (select count(*) from pelanggaran_ujian p where p.sesi_id = s.id),
        'selesaiPada', s.selesai_pada, 'alasanSelesai', s.alasan_selesai, 'hasil', case when not s.rahasia then s.hasil end,
        'rahasia', s.rahasia, 'soalTampil', null,
        'ringkasanHasil', case when s.rahasia and s.hasil is not null then (
          select jsonb_build_object(
            'benar', count(*) filter (where h.value ->> 'benarSemua' = 'true'),
            'total', count(*),
            'pelajaranUlang', coalesce(jsonb_agg(distinct q.pelajaran) filter (where h.value ->> 'benarSemua' <> 'true' and q.pelajaran is not null), '[]'))
          from jsonb_each(s.hasil) h left join soal_ujian q on q.kode = h.key
        ) end)
      from sesi_ujian s
      where s.user_id = p_user and case when p_id is null then s.selesai_pada is null or s.selesai_pada > now() - interval '24 hours' else s.id = p_id end
      order by s.selesai_pada desc nulls first limit 1
    ));
end $$;

-- Unduh data saya (PDP-3): sesi rahasia tanpa `hasil` per soal, diganti jumlah benar. Isi lain sama dengan 20261231000001.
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
    'langganan_push', (select coalesce(jsonb_agg(jsonb_build_object('bahasa', t.bahasa, 'dibuat_pada', t.dibuat_pada)), '[]') from langganan_push t where t.user_id = pemanggil),
    'pemakaian_ai', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from pemakaian_ai t where t.user_id = pemanggil),
    'saldo_koin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from saldo_koin t where t.user_id = pemanggil),
    'mutasi_koin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from mutasi_koin t where t.user_id = pemanggil),
    'percakapan_amin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from percakapan_amin t where t.user_id = pemanggil),
    'pesan_amin', (select coalesce(jsonb_agg(to_jsonb(m)), '[]') from pesan_amin m
                   join percakapan_amin c on c.id = m.percakapan_id where c.user_id = pemanggil),
    'capaian_bab', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from capaian_bab t where t.user_id = pemanggil),
    'sesi_kuis', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from sesi_kuis t where t.user_id = pemanggil),
    'jawaban_kuis', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from jawaban_kuis t where t.user_id = pemanggil),
    'kecakapan_pengguna', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from kecakapan_pengguna t where t.user_id = pemanggil),
    'lencana_didapat', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from lencana_didapat t where t.user_id = pemanggil),
    'kemajuan_lencana', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from kemajuan_lencana t where t.user_id = pemanggil),
    'soal_hari_ini', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from soal_hari_ini t where t.user_id = pemanggil),
    'sesi_ujian', (select coalesce(jsonb_agg(case when not t.rahasia then to_jsonb(t) else
        to_jsonb(t) - 'hasil'::text || jsonb_build_object('jumlah_benar',
          case when t.hasil is not null then (select count(*) from jsonb_each(t.hasil) h where h.value ->> 'benarSemua' = 'true') end)
      end), '[]') from sesi_ujian t where t.user_id = pemanggil),
    'pelanggaran_ujian', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from pelanggaran_ujian t where t.user_id = pemanggil)
  );
end $$;
