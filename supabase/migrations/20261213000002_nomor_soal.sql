-- supabase/migrations/20261213000002_nomor_soal.sql
-- Latihan per bab T0 (spec 2026-12-13 bagian 2.6 dan 10.1 butir 3): nomor soal pendek 6 simbol (`3EY-DHD`) yang bisa diketik.
-- Bank berisi 1,18 juta soal berkode panjang; nomor pendek tidak bisa diturunkan dari kode tanpa tabrakan, jadi diberikan
-- berurutan saat soal pertama kali dibuka siapa pun. Teks nomornya dibuat klien (@waris/latihan `nomorDariUrutan`);
-- SQL hanya menyimpan urutan dan menerjemahkan balik (`soal_dari_nomor`, algoritme sama, diuji dengan vektor emas yang sama).

create table nomor_soal (
  -- Kapasitas 2^25 - 1: nomor memuat 5 simbol Base32 (25 bit). Habis = galat, bukan nomor ganda.
  urutan bigint generated always as identity (minvalue 1 start with 1 maxvalue 33554431) primary key,
  soal_id text not null unique check (char_length(soal_id) between 1 and 200),
  dibuat timestamptz not null default now()
);
-- Tanpa kebijakan: hanya fungsi security definer di bawah yang boleh membaca atau menulis.
alter table nomor_soal enable row level security;
revoke all on nomor_soal from anon, authenticated;

-- Batas laju (maks 60 nomor baru per menit per IP/pengguna, USULAN spec 2026-12-13 10.1 butir 3) dijaga edge function (T1);
-- karena itu fungsi ini hanya untuk service_role, bukan RPC terbuka.
create function nomor_untuk_soal(p_soal_id text) returns bigint
language plpgsql security definer set search_path = public as $$
declare hasil bigint;
begin
  if not (exists (select 1 from bank_soal where kode = p_soal_id)
       or exists (select 1 from entri_konten where jenis = 'soal_hitung' and slug = p_soal_id)) then
    raise exception 'SOAL_TIDAK_ADA' using errcode = 'PT404';
  end if;
  -- Baca dulu: insert ... on conflict sudah memakai satu nilai identity walau tidak jadi menyisipkan.
  select urutan into hasil from nomor_soal where soal_id = p_soal_id;
  if hasil is null then
    insert into nomor_soal (soal_id) values (p_soal_id) on conflict (soal_id) do nothing returning urutan into hasil;
    if hasil is null then select urutan into hasil from nomor_soal where soal_id = p_soal_id; end if; -- kalah balapan
  end if;
  return hasil;
end $$;

-- Terjemahan balik; null bila nomor tidak sah atau belum pernah diberikan. Boleh dipanggil tamu.
create function soal_dari_nomor(p_teks text) returns text
language plpgsql stable security definer set search_path = public as $$
declare
  SIMBOL_ISI constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  SIMBOL_CEK constant text := SIMBOL_ISI || '*~$=U';
  PEMBAGI_CEK constant int := 37;
  KAPASITAS constant bigint := 33554432;
  -- 2654435761 * 9121617 = 1 (mod 2^25): invers pengali pengacak di nomorSoal.ts.
  INVERS_PENGALI constant bigint := 9121617;
  baku text;
  nilai bigint := 0;
  posisi int;
begin
  baku := translate(upper(regexp_replace(coalesce(p_teks, ''), '[\s-]', '', 'g')), 'OIL', '011');
  if char_length(baku) <> 6 then return null; end if;
  for i in 1..5 loop
    posisi := strpos(SIMBOL_ISI, substr(baku, i, 1));
    if posisi = 0 then return null; end if;
    nilai := nilai * 32 + (posisi - 1);
  end loop;
  if substr(SIMBOL_CEK, (nilai % PEMBAGI_CEK)::int + 1, 1) <> substr(baku, 6, 1) then return null; end if;
  return (select n.soal_id from nomor_soal n where n.urutan = (nilai * INVERS_PENGALI) % KAPASITAS);
end $$;

revoke execute on function nomor_untuk_soal(text), soal_dari_nomor(text) from public, anon, authenticated;
grant execute on function nomor_untuk_soal(text) to service_role;
grant execute on function soal_dari_nomor(text) to anon, authenticated, service_role;
