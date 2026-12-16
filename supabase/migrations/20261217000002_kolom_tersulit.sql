-- supabase/migrations/20261217000002_kolom_tersulit.sql
-- Tips kecakapan (spec 2026-12-13 §9.7): kolom dengan sel salah terbanyak dalam 30 hari sebelum penyelesaian terakhir, hanya sel yang
-- diisi sendiri (kolom yang dibuka dan soal yang jawabannya dilihat tidak dihitung). Isi tipsnya konten (tipsKolom.ts), bukan SQL.
-- Hanya untuk pemilik: rekap_profil_saya menambah kuncinya; profil_publik (T5) tidak memakainya.

create function kolom_tersulit(p_user uuid) returns text language sql stable set search_path = public as $$
  with bahan as (select * from bahan_kecakapan(p_user)),
  batas as (select max(selesai_pada) - interval '30 days' as awal from bahan),
  salah as (
    select k ->> 'idJudul' as id_judul, count(*) as jumlah
    from bahan b, batas, jsonb_array_elements(coalesce(b.hasil_kolom, '[]')) k, jsonb_array_elements(k -> 'sel') s
    where b.selesai_pada >= batas.awal and not b.jawaban_dilihat and b.hasil_kolom is not null
      and not ((k ->> 'idKolom') = any (b.kolom_dibuka))
      and (s ->> 'benar')::boolean is false
    group by 1
  )
  select id_judul from salah order by jumlah desc, id_judul limit 1
$$;

create or replace function rekap_profil_saya() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'belum masuk' using errcode = '42501'; end if;
  return rekap_profil(auth.uid(), now()) || jsonb_build_object('kolom_tersulit', kolom_tersulit(auth.uid()));
end $$;

revoke execute on function kolom_tersulit(uuid) from public, anon, authenticated;
grant execute on function kolom_tersulit(uuid) to service_role;
