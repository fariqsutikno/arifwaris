-- SEC-008, SEC-009 (QA v2). Hanya mengetatkan; tidak ada izin yang ditambah.

-- 1. atur_persetujuan tidak menyisipkan baris bila pilihan terakhir untuk jenis itu sama persis (jenis, versi, setuju):
--    memanggilnya berulang tidak lagi menggemukkan tabel bukti. Perubahan pilihan tetap menambah baris (jejak append-only).
create or replace function atur_persetujuan(p_jenis text, p_setuju boolean, p_versi int default 0)
returns void language plpgsql security definer set search_path = public as $$
declare pemanggil uuid := auth.uid();
begin
  if pemanggil is null then raise exception 'belum masuk' using errcode = '42501'; end if;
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
  end if;
end $$;

-- 2. TRUNCATE, REFERENCES, TRIGGER tidak tunduk RLS dan tak dipakai aplikasi (pola sama dengan 20261123000001 untuk kasus_dibagikan).
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke truncate, references, trigger on tables from anon, authenticated;
