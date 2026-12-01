-- Saklar fitur di runtime (bukan variabel build): satu baris per fitur, mati bawaan. Dibaca siapa saja (klien web dan fungsi
-- `amin`), diubah hanya admin lewat portal. Mematikan AMIN = ubah satu baris, tanpa deploy.
create table pengaturan_fitur (
  kunci text primary key,
  aktif boolean not null default false,
  diubah_pada timestamptz not null default now()
);
insert into pengaturan_fitur (kunci, aktif) values ('amin', false);

alter table pengaturan_fitur enable row level security;
create policy baca on pengaturan_fitur for select using (true);
create policy ubah on pengaturan_fitur for update to authenticated using (peran_saya() = 'admin') with check (peran_saya() = 'admin');

-- Hanya kolom `aktif` yang boleh diubah; tanpa insert/delete dari klien (fitur baru = migrasi).
revoke insert, update, delete on pengaturan_fitur from anon, authenticated;
grant update (aktif) on pengaturan_fitur to authenticated;

create function catat_waktu_ubah_fitur() returns trigger language plpgsql set search_path = public as $$
begin new.diubah_pada := now(); return new; end $$;
create trigger waktu_ubah before update on pengaturan_fitur for each row execute function catat_waktu_ubah_fitur();
