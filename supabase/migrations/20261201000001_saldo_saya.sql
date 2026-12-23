-- supabase/migrations/20261201000001_saldo_saya.sql
-- Saldo koin yang tidak basi: klien memanggil `saldo_saya()` (bukan membaca tabel), sehingga jatah harian terisi saat halaman
-- Percakapan/panel dibuka, tidak menunggu pertanyaan pertama hari itu. Besar jatah = SATU sumber: `jatah_harian()` di bawah;
-- logika.ts (JATAH_HARIAN) harus sama, dijaga uji scripts/amin-saldo/jatah.test.ts.

create function jatah_harian() returns int language sql immutable set search_path = public as $$ select 20 $$; -- sementara, ditetapkan F6

create function saldo_saya() returns int
language plpgsql security definer set search_path = public as $$
declare pengguna constant uuid := auth.uid();
begin
  if pengguna is null then return null; end if;
  return isi_jatah(pengguna, jatah_harian());
end $$;

revoke execute on function jatah_harian(), saldo_saya() from public, anon;
grant execute on function saldo_saya(), jatah_harian() to authenticated;
