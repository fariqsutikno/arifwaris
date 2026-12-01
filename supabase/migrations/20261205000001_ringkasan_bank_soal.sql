-- supabase/migrations/20261205000001_ringkasan_bank_soal.sql
-- Ringkasan jumlah soal hitung bank per tingkat dan modul, untuk angka "jutaan" di panel Latihan. Menghitung 1,18 juta baris
-- tiap halaman dibuka terlalu berat, jadi hasilnya disimpan di tabel kecil dan dihitung ulang oleh `segarkan_ringkasan_bank()`
-- (dipanggil `pnpm bank:bangun` setelah menulis bank). Baris `modul = 0` = jumlah soal tingkat itu seluruhnya; `modul > 0` =
-- soal yang punya modul itu (satu soal bisa punya beberapa modul, jadi jumlah antarmodul boleh melebihi total).

create table bank_soal_ringkasan (
  tingkat text not null check (tingkat in ('dasar', 'menengah', 'sulit')),
  modul smallint not null check (modul >= 0),
  jumlah int not null check (jumlah >= 0),
  primary key (tingkat, modul)
);

alter table bank_soal_ringkasan enable row level security;
create policy baca on bank_soal_ringkasan for select using (true);
-- Tanpa kebijakan tulis: hanya fungsi di bawah (security definer, admin) yang mengisi.
revoke insert, update, delete on bank_soal_ringkasan from anon, authenticated;

create function segarkan_ringkasan_bank() returns void
language plpgsql security definer set search_path = public set statement_timeout = '120s' as $$
begin
  if peran_saya() is distinct from 'admin' then
    raise exception 'hanya admin yang boleh menyegarkan ringkasan bank' using errcode = '42501';
  end if;

  -- Satu transaksi (badan fungsi): pembaca tidak pernah melihat tabel setengah terisi.
  delete from bank_soal_ringkasan where true;
  insert into bank_soal_ringkasan (tingkat, modul, jumlah)
    select tingkat, 0, count(*) from bank_soal where bentuk = 'hitung' group by tingkat;
  insert into bank_soal_ringkasan (tingkat, modul, jumlah)
    select tingkat, m, count(*) from bank_soal, unnest(modul) as m where bentuk = 'hitung' group by tingkat, m;
end $$;

revoke execute on function segarkan_ringkasan_bank() from public, anon;
grant execute on function segarkan_ringkasan_bank() to authenticated;
