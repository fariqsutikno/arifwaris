-- supabase/migrations/20261213000003_capaian_bab.sql
-- Latihan per bab T0 (spec 2026-12-13 bagian 2.4 P9 dan 10.1 butir 6, 7, 8): tingkat bab tertinggi yang pernah dicapai.
-- Satu baris per (pengguna, bab, tingkat) yang pernah tercapai, tidak pernah dihapus, jadi level dan lencana tidak turun
-- walau kuis bab baru ditambahkan atau pelajar lama tidak berlatih. Penulis satu-satunya = edge function (service role).

create table capaian_bab (
  user_id uuid not null references auth.users on delete cascade,
  modul smallint not null check (modul between 1 and 15),
  tingkat smallint not null check (tingkat between 1 and 4),
  dicapai_pada timestamptz not null default now(),
  primary key (user_id, modul, tingkat)
);
alter table capaian_bab enable row level security;
create policy baca_sendiri on capaian_bab for select to authenticated using (user_id = auth.uid());
revoke all on capaian_bab from anon, authenticated;
grant select on capaian_bab to authenticated;

-- Dibaca hasil_soal / rekap_latihan per pengguna menurut waktu (butir 6; indeks jawaban_kuis dan sesi_kuis menyusul bersama tabelnya, T3).
create index percobaan_soal_pengguna_waktu on percobaan_soal (user_id, diterima_pada);

-- Unduh data saya (PDP-3) wajib memuat tabel data pribadi baru (butir 7). Isi lain sama dengan 20261130000001_amin.sql.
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
    -- Kunci langganan push (rahasia perangkat) sengaja tidak ikut; cukup bukti ada langganan.
    'langganan_push', (select coalesce(jsonb_agg(jsonb_build_object('bahasa', t.bahasa, 'dibuat_pada', t.dibuat_pada)), '[]') from langganan_push t where t.user_id = pemanggil),
    'pemakaian_ai', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from pemakaian_ai t where t.user_id = pemanggil),
    'saldo_koin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from saldo_koin t where t.user_id = pemanggil),
    'mutasi_koin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from mutasi_koin t where t.user_id = pemanggil),
    'percakapan_amin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from percakapan_amin t where t.user_id = pemanggil),
    'pesan_amin', (select coalesce(jsonb_agg(to_jsonb(m)), '[]') from pesan_amin m
                   join percakapan_amin c on c.id = m.percakapan_id where c.user_id = pemanggil),
    'capaian_bab', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from capaian_bab t where t.user_id = pemanggil)
  );
end $$;
