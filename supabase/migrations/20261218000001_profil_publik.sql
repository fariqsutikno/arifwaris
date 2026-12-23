-- supabase/migrations/20261218000001_profil_publik.sql
-- Latihan per bab T5 (spec 2026-12-13 bagian 9.4, 9.5, 10.1 butir 5, P7): profil publik.
--   profil_publik(nama)       satu-satunya jalan baca profil orang lain; anon boleh; hanya kolom daftar 9.5; profil pribadi = tidak ada = null
--   persetujuan 'profil_publik' wajib sebelum profil.publik = true (dicek trigger, jadi klien tidak bisa melewatinya)
--   nama_pengguna_tersedia    dibatasi laju supaya daftar nama pengguna tidak bisa diurai
-- RLS tabel profil TIDAK dilonggarkan. Lencana belum ada di jawaban: menunggu T6 (lencana_pengguna).

alter table persetujuan drop constraint persetujuan_jenis_check;
alter table persetujuan add constraint persetujuan_jenis_check
  check (jenis in ('kebijakan_privasi','papan_peringkat','push','ai_konteks','usia_18','kelas_berbagi_nilai','profil_publik'));

-- Menarik persetujuan langsung mengembalikan profil ke pribadi.
create or replace function atur_persetujuan(p_jenis text, p_setuju boolean, p_versi int default 0)
returns void language plpgsql security definer set search_path = public as $$
declare pemanggil uuid := auth.uid();
begin
  if pemanggil is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  insert into persetujuan (user_id, jenis, versi, setuju) values (pemanggil, p_jenis, p_versi, p_setuju);
  if p_jenis = 'papan_peringkat' then
    if p_setuju then
      insert into profil (user_id, nama_tampilan, ikut_papan_peringkat)
      select pemanggil, nama_bawaan(au.raw_user_meta_data), true from auth.users au where au.id = pemanggil
      on conflict (user_id) do update set ikut_papan_peringkat = true;
    else
      update profil set ikut_papan_peringkat = false where user_id = pemanggil;
    end if;
  elsif p_jenis = 'push' and not p_setuju then
    delete from langganan_push where user_id = pemanggil;
  elsif p_jenis = 'profil_publik' and not p_setuju then
    update profil set publik = false where user_id = pemanggil;
  end if;
end $$;

-- Publik hanya bila ada nama pengguna dan persetujuan terakhir 'profil_publik' = setuju.
create function publik_wajib_setuju() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.publik and (new.nama_pengguna is null or not coalesce(
      (select p.setuju from persetujuan p where p.user_id = new.user_id and p.jenis = 'profil_publik' order by p.pada desc limit 1), false)) then
    raise exception 'PUBLIK_BELUM_DISETUJUI' using errcode = 'PT403';
  end if;
  return new;
end $$;
create trigger publik_sah before insert or update of publik, nama_pengguna on profil
  for each row when (new.publik) execute function publik_wajib_setuju();

-- Jawaban sama persis (null) untuk nama yang tidak ada dan profil pribadi. Tidak mengembalikan email, user_id, zona waktu, Minggu ini,
-- riwayat, kolom tersulit (tips), maupun waktu terakhir berlatih per bab.
create function profil_publik(p_nama_pengguna text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  baris record;
  rekap jsonb;
begin
  select p.user_id, p.nama_lengkap, p.nama_pengguna, p.peran, p.institusi, p.bio, p.tampilkan_avatar, au.created_at as bergabung,
    au.raw_user_meta_data ->> 'avatar_url' as avatar
  into baris from profil p join auth.users au on au.id = p.user_id
  where p.publik and p.nama_pengguna = lower(p_nama_pengguna);
  if not found then return null; end if;
  rekap := rekap_profil(baris.user_id, now());
  return jsonb_build_object(
    'nama_lengkap', baris.nama_lengkap, 'nama_pengguna', baris.nama_pengguna, 'peran', baris.peran, 'institusi', baris.institusi, 'bio', baris.bio,
    'foto', case when baris.tampilkan_avatar then baris.avatar end, 'bergabung', baris.bergabung,
    'rekap', jsonb_set(rekap -> 'rekap', '{per_modul}',
      coalesce((select jsonb_agg(m - 'terakhir_pada') from jsonb_array_elements(rekap -> 'rekap' -> 'per_modul') m), '[]')),
    'kecakapan', rekap -> 'kecakapan',
    'rekor_pribadi', rekap -> 'rekor_pribadi');
end $$;

-- Batas laju cek nama pengguna: 30 per menit per pengguna. Tabel ini tidak bisa dibaca klien.
create table cek_nama_pengguna (user_id uuid not null references auth.users on delete cascade, dicek_pada timestamptz not null default now());
create index cek_nama_pengguna_user on cek_nama_pengguna (user_id, dicek_pada);
alter table cek_nama_pengguna enable row level security;
revoke all on cek_nama_pengguna from anon, authenticated;

create or replace function nama_pengguna_tersedia(p_nama text) returns boolean language plpgsql volatile security definer set search_path = public as $$
declare
  BATAS_PER_MENIT constant int := 30;
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  delete from cek_nama_pengguna where dicek_pada < now() - interval '1 minute';
  if (select count(*) from cek_nama_pengguna where user_id = auth.uid()) >= BATAS_PER_MENIT then
    raise exception 'TERLALU_SERING' using errcode = 'PT429';
  end if;
  insert into cek_nama_pengguna (user_id) values (auth.uid());
  return p_nama ~ '^[a-z0-9._]{3,30}$' and not nama_pengguna_terlarang(p_nama)
    and not exists (select 1 from profil p where p.nama_pengguna = p_nama and p.user_id <> auth.uid());
end $$;

revoke execute on function profil_publik(text), publik_wajib_setuju() from public, anon, authenticated;
grant execute on function profil_publik(text) to anon, authenticated;
