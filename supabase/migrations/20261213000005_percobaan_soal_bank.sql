-- supabase/migrations/20261213000005_percobaan_soal_bank.sql
-- Latihan per bab T0 (keputusan pemilik 2026-12-14): soal bank dicatat di server. Soal bank tak punya baris `revisi` (kasusnya
-- diurai dari kode generator), jadi `percobaan_soal.revisi_soal` boleh null. Integritas dijaga `catat_percobaan` (satu-satunya penulis):
-- null hanya bila `soal_id` ada di `bank_soal`; FK tetap berlaku untuk nilai yang tidak null. Tanda tangan, grant, dan aturan lain
-- sama dengan 20261213000001. XP tidak berubah: bobot soal bank belum ada di `bobot_xp_revisi`, sehingga percobaan bank belum menambah XP server.

alter table percobaan_soal alter column revisi_soal drop not null;

create or replace function catat_percobaan(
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

  -- Tanpa revisi = soal bank: kodenya harus ada di bank_soal. Soal kurasi wajib punya revisi, jadi ia ikut ditolak di sini.
  if p_revisi_soal is null and not exists (select 1 from bank_soal where kode = p_soal_id) then
    raise exception 'SOAL_BANK_TIDAK_ADA' using errcode = 'PT400';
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
