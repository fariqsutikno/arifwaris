-- supabase/migrations/20261221000009_perangkat_masuk.sql
-- Keputusan pemilik 2026-12-17 (daftar-pendek butir 13, pilihan a): akun boleh masuk di banyak perangkat; pengguna
-- bisa melihat daftar perangkatnya dan mengeluarkan satu atau semua perangkat lain.
-- Sumbernya sesi GoTrue (auth.sessions); hanya baris milik pemanggil yang terbaca/terhapus. Alamat IP sengaja tidak dikembalikan
-- (data pribadi yang tak dibutuhkan untuk mengenali perangkat). Menghapus sesi mematikan refresh token seketika; access token
-- yang sudah terbit tetap berlaku sampai habis masa berlakunya (default satu jam).

-- id_sesi: pengenal sesi; perangkat_ini: sesi yang sedang dipakai memanggil.
create function daftar_perangkat_saya()
returns table (id_sesi uuid, agen_pengguna text, masuk_pada timestamptz, aktif_terakhir timestamptz, perangkat_ini boolean)
language sql stable security definer set search_path = public, auth as $$
  select s.id, s.user_agent, s.created_at, coalesce(s.refreshed_at, s.updated_at, s.created_at),
         s.id = nullif(auth.jwt() ->> 'session_id', '')::uuid
  from auth.sessions s
  where s.user_id = auth.uid()
  order by 4 desc;
$$;

-- Mengeluarkan satu perangkat (termasuk perangkat ini); mengembalikan jumlah sesi yang dihapus (0 bila bukan milik pemanggil).
create function keluarkan_perangkat(p_id_sesi uuid) returns int
language plpgsql security definer set search_path = public, auth as $$
declare terhapus int;
begin
  delete from auth.sessions where id = p_id_sesi and user_id = auth.uid();
  get diagnostics terhapus = row_count;
  return terhapus;
end $$;

-- Semua perangkat selain yang sedang dipakai.
create function keluarkan_perangkat_lain() returns int
language plpgsql security definer set search_path = public, auth as $$
declare terhapus int;
begin
  delete from auth.sessions where user_id = auth.uid() and id is distinct from nullif(auth.jwt() ->> 'session_id', '')::uuid;
  get diagnostics terhapus = row_count;
  return terhapus;
end $$;

revoke execute on function daftar_perangkat_saya(), keluarkan_perangkat(uuid), keluarkan_perangkat_lain() from public, anon;
grant execute on function daftar_perangkat_saya(), keluarkan_perangkat(uuid), keluarkan_perangkat_lain() to authenticated;
