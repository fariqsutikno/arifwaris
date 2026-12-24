-- supabase/migrations/20261221000008_retensi_dan_batas_baris.sql
-- Keputusan pemilik 2026-12-17 (T239 SEC-014, T240 SEC-015).
-- Retensi: laporan kirim_push 90 hari, pemakaian_ai 1 tahun, pesan_amin 12 bulan, tautan bagikan tak dibuka 1 tahun.
-- Batas baris: riwayat_hitung 200 per akun (ke-201 menggeser yang terlama), kasus_dibagikan 50 per akun (ke-51 ditolak).
-- Angka ini tertulis juga di halaman Privasi (diksi privasi.retensi_isi): ubah keduanya bersamaan.

-- Tautan "dibuka": diisi saat orang lain membaca lewat slug; sebelum pernah dibuka, dihitung dari diubah_pada.
alter table kasus_dibagikan add column dibuka_pada timestamptz;

-- Sekarang menulis dibuka_pada, jadi tidak lagi stable.
create or replace function baca_kasus_dibagikan(p_slug text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  baris kasus_dibagikan;
  -- Dipertahankan dari 20261120000001: klaim email hanya dipercaya dari Google (email terverifikasi penyedia).
  surel text := case when auth.jwt() -> 'app_metadata' ->> 'provider' = 'google'
    then lower(coalesce(auth.jwt() ->> 'email', '')) else '' end;
  boleh boolean;
begin
  select * into baris from kasus_dibagikan where slug = p_slug;
  if not found or (baris.akses = 'privat' and baris.pemilik is distinct from auth.uid()) then
    return jsonb_build_object('status', 'tidak_ada');
  end if;
  boleh := baris.pemilik is not distinct from auth.uid() or baris.akses = 'tautan'
    or (baris.akses = 'email' and surel <> '' and exists (select 1 from unnest(baris.email) as e where lower(e) = surel));
  if not boleh then
    return jsonb_build_object('status', case when auth.uid() is null then 'perlu_masuk' else 'tidak_boleh' end);
  end if;
  update kasus_dibagikan set dibuka_pada = now() where pemilik = baris.pemilik and id_riwayat = baris.id_riwayat;
  return jsonb_build_object('status', 'ok', 'kasus', baris.kasus, 'akses', baris.akses,
    'pemilik', baris.pemilik is not distinct from auth.uid());
end $$;

create function hapus_data_kedaluwarsa() returns void
language sql security definer set search_path = public as $$
  delete from kirim_push where dikirim_pada < now() - interval '90 days';
  delete from pemakaian_ai where pada < now() - interval '1 year';
  delete from pesan_amin where pada < now() - interval '12 months';
  delete from kasus_dibagikan where coalesce(dibuka_pada, diubah_pada) < now() - interval '1 year';
$$;
revoke execute on function hapus_data_kedaluwarsa() from public, anon, authenticated;
-- Jadwal harian ada di supabase/jadwal-retensi.sql (bukan migrasi: pg_cron per lingkungan).

-- SEC-015: riwayat ke-201 menggeser yang terlama. Menimpa baris yang sudah ada (upsert) tidak dihitung.
create function batasi_riwayat_hitung() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from riwayat_hitung where user_id = new.user_id and id = new.id) then
    return new;
  end if;
  delete from riwayat_hitung where user_id = new.user_id and id in (
    select id from riwayat_hitung where user_id = new.user_id order by disimpan_pada desc offset 199);
  return new;
end $$;
create trigger batasi_riwayat_hitung before insert on riwayat_hitung
  for each row execute function batasi_riwayat_hitung();

-- SEC-015: tautan ke-51 ditolak; klien mengenali pesan 'batas_tautan_bagikan'.
create function batasi_kasus_dibagikan() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from kasus_dibagikan where pemilik = new.pemilik and id_riwayat = new.id_riwayat) then
    return new;
  end if;
  if (select count(*) from kasus_dibagikan where pemilik = new.pemilik) >= 50 then
    raise exception 'batas_tautan_bagikan' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger batasi_kasus_dibagikan before insert on kasus_dibagikan
  for each row execute function batasi_kasus_dibagikan();
