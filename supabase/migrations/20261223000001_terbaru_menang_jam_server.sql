-- SEC-039 (T247): "terbaru menang" memakai jam perangkat. Perangkat berjam maju menyimpan stempel di masa depan, lalu
-- simpanan sah dari perangkat berjam benar ditolak diam-diam. Server kini membatasi stempel ke now() + toleransi
-- (insert dan update), dan stempel lama yang terlanjur di masa depan dibandingkan sebagai now().
-- Urutan suntingan luring dengan jam benar tidak berubah (stempel lampau tetap dipakai apa adanya).

create or replace function tolak_data_lebih_lama() returns trigger language plpgsql set search_path = public as $$
declare
  kolom text := tg_argv[0];
  toleransi constant interval := interval '5 minutes';   -- selisih jam wajar antarperangkat
  waktu_baru timestamptz := (to_jsonb(new) ->> kolom)::timestamptz;
begin
  if waktu_baru > now() + toleransi then
    new := jsonb_populate_record(new, jsonb_build_object(kolom, now()));
    waktu_baru := now();
  end if;
  if tg_op = 'UPDATE' and waktu_baru <= least((to_jsonb(old) ->> kolom)::timestamptz, now()) then
    return null;
  end if;
  return new;
end $$;

create trigger jam_server_saat_tambah before insert on riwayat_hitung
  for each row execute function tolak_data_lebih_lama('disimpan_pada');
create trigger jam_server_saat_tambah before insert on progres_belajar
  for each row execute function tolak_data_lebih_lama('diubah_pada');
create trigger jam_server_saat_tambah before insert on progres_latihan
  for each row execute function tolak_data_lebih_lama('diubah_pada');
create trigger jam_server_saat_tambah before insert on preferensi
  for each row execute function tolak_data_lebih_lama('diubah_pada');
