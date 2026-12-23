-- SEC-021: pagar "admin tak mengunci diri" juga berlaku untuk DML langsung (kebijakan `kelola` ALL membolehkan admin
-- menghapus/menurunkan barisnya sendiri). Hanya berlaku bila pemanggil adalah pemilik baris itu; service_role
-- (auth.uid() null, mis. hapus-akun) dan cascade hapus akun tidak terkena.
create function cegah_admin_cabut_diri() returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is not null and old.user_id = auth.uid() and old.peran = 'admin' and (tg_op = 'DELETE' or new.peran is distinct from 'admin') then
    raise exception 'admin tidak bisa mencabut atau menurunkan perannya sendiri' using errcode = '42501';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;

create trigger cegah_admin_cabut_diri before update or delete on peran_pengguna
  for each row execute function cegah_admin_cabut_diri();
