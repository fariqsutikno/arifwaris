-- saldo_saya(): mengisi jatah harian untuk pemanggil, tidak menumpuk, tertutup untuk anon.
begin;
select plan(7);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000b1', 'b1@tes.local');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000b1", "role": "authenticated"}';
select is(saldo_saya(), jatah_harian(), 'pengguna baru: jatah harian terisi saat saldo dibaca');
select is(saldo_saya(), jatah_harian(), 'dipanggil lagi hari itu: tidak menumpuk');
select is((select count(*) from mutasi_koin), 1::bigint, 'satu mutasi jatah');

reset role;
select is((select saldo from pakai_koin('00000000-0000-0000-0000-0000000000b1', 5)), jatah_harian() - 5, 'dipakai 5');
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000b1", "role": "authenticated"}';
select is(saldo_saya(), jatah_harian() - 5, 'memakai koin tidak membuka jatah lagi hari itu');

set local role anon;
select throws_ok($$select saldo_saya()$$, '42501', null, 'anon tidak boleh memanggil');
reset role;
select is(has_function_privilege('authenticated', 'jatah_harian()', 'execute'), true, 'authenticated boleh membaca jatah_harian() (angka, bukan data pengguna)');

select * from finish();
rollback;
