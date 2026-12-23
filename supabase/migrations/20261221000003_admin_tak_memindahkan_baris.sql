-- T270c (celah SEC-021): admin juga tak boleh mengubah user_id barisnya sendiri (peran tetap 'admin' tapi aksesnya hilang).
create or replace function cegah_admin_cabut_diri() returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is not null and old.user_id = auth.uid() and old.peran = 'admin'
     and (tg_op = 'DELETE' or new.peran is distinct from 'admin' or new.user_id is distinct from old.user_id) then
    raise exception 'admin tidak bisa mencabut, menurunkan, atau memindahkan perannya sendiri' using errcode = '42501';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
