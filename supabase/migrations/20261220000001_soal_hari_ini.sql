-- supabase/migrations/20261220000001_soal_hari_ini.sql
-- Latihan per bab T7 (spec 2026-12-13 bagian 4.3 dan 10.1 butir 7, 11): satu soal per hari per pengguna, tetap sepanjang hari.
--   soal_hari_ini            baris (pengguna, tanggal) → soal; penulis satu-satunya = edge function `soal-hari-ini` (service role)
--   tanggal_hari_ini(user)   tanggal sekarang menurut zona profil (bawaan Asia/Jakarta); berganti tepat pukul 00.00 zona itu
--   pekan_soal_hari_ini(user) 7 hari Senin–Minggu minggu ini: ada soal hari itu? selesai? (selesai = soalnya punya predikat dengan selesai_pada di tanggal itu)

create table soal_hari_ini (
  user_id uuid not null references auth.users on delete cascade,
  tanggal date not null,
  soal_id text not null check (char_length(soal_id) between 1 and 200),
  -- pulihkan_kemarin = pulihkan untuk soal yang dibuka kemarin (beda kalimat alasan); lihat soalHariIni.ts.
  alasan text not null check (alasan in ('pulihkan', 'pulihkan_kemarin', 'menujuMahir', 'lanjutan')),
  primary key (user_id, tanggal)
);
alter table soal_hari_ini enable row level security;
create policy baca_sendiri on soal_hari_ini for select to authenticated using (user_id = auth.uid());
revoke all on soal_hari_ini from anon, authenticated;
grant select on soal_hari_ini to authenticated;

create function tanggal_hari_ini(p_user uuid, p_sekarang timestamptz default now()) returns date
language sql stable set search_path = public as $$
  select (p_sekarang at time zone coalesce((select p.zona_waktu from profil p where p.user_id = p_user), 'Asia/Jakarta'))::date
$$;

create function pekan_soal_hari_ini(p_user uuid, p_sekarang timestamptz default now())
returns table (tanggal date, ada boolean, selesai boolean)
language sql stable set search_path = public as $$
  with zona as (select coalesce((select p.zona_waktu from profil p where p.user_id = p_user), 'Asia/Jakarta') as nama),
  awal as (select date_trunc('week', p_sekarang at time zone z.nama)::date as senin, z.nama from zona z)
  select d.tanggal, s.soal_id is not null,
    coalesce(exists (
      select 1 from hasil_soal(p_user) h
      where h.soal_id = s.soal_id and h.predikat is not null and (h.selesai_pada at time zone a.nama)::date = d.tanggal), false)
  from awal a
  cross join lateral (select a.senin + g as tanggal from generate_series(0, 6) g) d
  left join soal_hari_ini s on s.user_id = p_user and s.tanggal = d.tanggal
  order by d.tanggal
$$;

revoke execute on function tanggal_hari_ini(uuid, timestamptz), pekan_soal_hari_ini(uuid, timestamptz) from public, anon, authenticated;
grant execute on function tanggal_hari_ini(uuid, timestamptz), pekan_soal_hari_ini(uuid, timestamptz) to service_role;

-- Unduh data saya (butir 7): tambah soal_hari_ini. Isi lain sama dengan 20261219000001.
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
    'soal_hari_ini', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from soal_hari_ini t where t.user_id = pemanggil)
  );
end $$;

