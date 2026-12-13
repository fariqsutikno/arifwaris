-- supabase/migrations/20261213000001_detik_aktif.sql
-- Latihan per bab T0 (spec 2026-12-13 bagian 2.5 dan 10.1 butir 2): waktu aktif pengerjaan dikirim perangkat bersama percobaan.
-- Angka ini TIDAK dipercaya untuk XP; hanya untuk rekor pribadi dan lencana Kilat. Server tidak mengukurnya sendiri.

alter table percobaan_soal add column detik_aktif int check (detik_aktif between 0 and 86400);

-- Tanda tangan berubah (p_detik_aktif di akhir), jadi fungsi lama dibuang lalu dibuat ulang; isi selain kolom baru sama dengan 20261124000001.
drop function catat_percobaan(uuid, uuid, uuid, text, uuid, text, text, text, jsonb, jsonb, jsonb, boolean, timestamptz, jsonb, jsonb);

create function catat_percobaan(
  p_user uuid, p_id uuid, p_id_sesi_soal uuid, p_soal_id text, p_revisi_soal uuid, p_jenis_soal text, p_mode text,
  p_aksi text, p_isian jsonb, p_jangkar jsonb, p_hasil_kolom jsonb, p_benar_semua boolean, p_dimulai_pada timestamptz,
  p_versi jsonb, p_bantuan jsonb default null, p_detik_aktif int default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  BATAS_PER_MENIT constant int := 30;
  BATAS_PER_HARI constant int := 2000;
  lama percobaan_soal;
  sesi_pertama percobaan_soal;
begin
  -- Idempoten: id sama dengan isi sama = hasil lama; isi berbeda = bentrok. Waktu aktif tidak ikut dibandingkan (angka perangkat).
  select * into lama from percobaan_soal where user_id = p_user and id = p_id;
  if found then
    if (lama.id_sesi_soal, lama.soal_id, lama.revisi_soal, lama.mode, lama.aksi, lama.isian, lama.jangkar, lama.bantuan)
       is not distinct from (p_id_sesi_soal, p_soal_id, p_revisi_soal, p_mode, p_aksi, p_isian, p_jangkar, p_bantuan) then
      return jsonb_build_object('duplikat', true, 'diterima_pada', lama.diterima_pada, 'hasil_kolom', lama.hasil_kolom, 'benar_semua', lama.benar_semua);
    end if;
    raise exception 'ID_BENTROK' using errcode = 'PT409';
  end if;

  if (select count(*) from percobaan_soal where user_id = p_user and diterima_pada > now() - interval '1 minute') >= BATAS_PER_MENIT
     or (select count(*) from percobaan_soal where user_id = p_user and diterima_pada > now() - interval '1 day') >= BATAS_PER_HARI then
    raise exception 'LAJU_TERLAMPAUI' using errcode = 'PT429';
  end if;

  if (p_mode = 'ujian' and p_aksi in ('periksa', 'petunjuk', 'buka_kolom')) or (p_mode = 'latihan' and p_aksi = 'kirim')
     or ((p_aksi in ('petunjuk', 'buka_kolom')) <> (p_bantuan is not null)) then
    raise exception 'AKSI_TIDAK_SESUAI_MODE' using errcode = 'PT400';
  end if;

  -- Satu sesi = satu soal, satu mode; sesudah Kirim Ujian hanya lihat jawaban yang boleh.
  select * into sesi_pertama from percobaan_soal where user_id = p_user and id_sesi_soal = p_id_sesi_soal order by diterima_pada limit 1;
  if found then
    if sesi_pertama.soal_id <> p_soal_id or sesi_pertama.mode <> p_mode then raise exception 'SESI_BEDA_SOAL' using errcode = 'PT409'; end if;
    if p_aksi <> 'lihat_jawaban' and exists (
      select 1 from percobaan_soal where user_id = p_user and id_sesi_soal = p_id_sesi_soal and aksi = 'kirim' and mode = 'ujian') then
      raise exception 'SESI_SUDAH_DIKIRIM' using errcode = 'PT409';
    end if;
  end if;

  begin
    insert into percobaan_soal (id, user_id, id_sesi_soal, soal_id, revisi_soal, jenis_soal, mode, aksi, isian, jangkar,
      hasil_kolom, benar_semua, dimulai_pada_klien, versi, bantuan, detik_aktif)
    values (p_id, p_user, p_id_sesi_soal, p_soal_id, p_revisi_soal, p_jenis_soal, p_mode, p_aksi, p_isian, p_jangkar,
      p_hasil_kolom, p_benar_semua, p_dimulai_pada, p_versi, p_bantuan, p_detik_aktif)
    returning * into lama;
  exception when unique_violation then
    -- Balapan dua Kirim Ujian / dua buka: yang kalah ditolak oleh indeks unik.
    raise exception 'SESI_SUDAH_DIKIRIM' using errcode = 'PT409';
  end;
  return jsonb_build_object('duplikat', false, 'diterima_pada', lama.diterima_pada, 'hasil_kolom', lama.hasil_kolom, 'benar_semua', lama.benar_semua);
end $$;

revoke execute on function catat_percobaan(uuid, uuid, uuid, text, uuid, text, text, text, jsonb, jsonb, jsonb, boolean, timestamptz, jsonb, jsonb, int)
  from public, anon, authenticated;
grant execute on function catat_percobaan(uuid, uuid, uuid, text, uuid, text, text, text, jsonb, jsonb, jsonb, boolean, timestamptz, jsonb, jsonb, int)
  to service_role;
