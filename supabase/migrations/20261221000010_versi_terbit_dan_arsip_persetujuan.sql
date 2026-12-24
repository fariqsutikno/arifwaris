-- SEC-008 sisa (T238b) dan SEC-023 (T242b). File saja: pemilik yang menerapkan.

-- 1. Batas atas p_versi. DB tidak mengenal versi kebijakan di kode web, jadi versi terbit disimpan satu baris di sini.
--    PERHATIAN: tiap kali VERSI_KEBIJAKAN_PRIVASI (apps/web/src/akun/persetujuan.ts) naik, migrasi yang menaikkan
--    baris ini harus ikut dirilis lebih dulu; kalau tidak, persetujuan versi baru ditolak ('versi tak dikenal').
create table versi_kebijakan_terbit (
  satu_baris boolean primary key default true check (satu_baris),
  versi int not null check (versi >= 0)
);
insert into versi_kebijakan_terbit (versi) values (9);
alter table versi_kebijakan_terbit enable row level security;
revoke all on versi_kebijakan_terbit from anon, authenticated;

create or replace function atur_persetujuan(p_jenis text, p_setuju boolean, p_versi int default 0)
returns void language plpgsql security definer set search_path = public as $$
declare pemanggil uuid := auth.uid();
begin
  if pemanggil is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  if p_versi > (select versi from versi_kebijakan_terbit) then
    raise exception 'versi tak dikenal' using errcode = '22023';
  end if;
  if not exists (
    select 1 from (
      select distinct on (jenis) jenis, versi, setuju from persetujuan
      where user_id = pemanggil and jenis = p_jenis order by jenis, pada desc, id
    ) terakhir where terakhir.versi = p_versi and terakhir.setuju = p_setuju
  ) then
    insert into persetujuan (user_id, jenis, versi, setuju) values (pemanggil, p_jenis, p_versi, p_setuju);
  end if;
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
    -- Dipertahankan dari 20261218000001_profil_publik: menarik persetujuan mengembalikan profil ke pribadi.
    update profil set publik = false where user_id = pemanggil;
  end if;
end $$;

-- 2. Bukti persetujuan bertahan setelah akun dihapus: hanya hash user + jenis + versi + pilihan + waktu, tanpa identitas.
--    Baris persetujuan hilang lewat CASCADE dari auth.users; trigger baris ikut jalan pada penghapusan berantai.
--    uuid acak 122 bit, jadi sha256 tanpa garam tak bisa ditebak balik dari hash.
create table arsip_persetujuan (
  id uuid primary key default gen_random_uuid(),
  hash_user text not null,
  jenis text not null,
  versi int not null,
  setuju boolean not null,
  pada timestamptz not null,
  diarsipkan_pada timestamptz not null default now()
);
alter table arsip_persetujuan enable row level security;
revoke all on arsip_persetujuan from anon, authenticated;

create function arsipkan_persetujuan_terhapus() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into arsip_persetujuan (hash_user, jenis, versi, setuju, pada)
  values (encode(sha256(convert_to(old.user_id::text, 'utf8')), 'hex'), old.jenis, old.versi, old.setuju, old.pada);
  return old;
end $$;
create trigger arsipkan_saat_hapus after delete on persetujuan for each row execute function arsipkan_persetujuan_terhapus();
