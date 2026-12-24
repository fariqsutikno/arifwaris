-- supabase/tests/database/44_peran_saya_anon.test.sql
-- SEC-022: peran_saya() SENGAJA dapat dijalankan anon (policy baca konten tamu memakainya); advisor
-- anon_security_definer_function_executable untuk fungsi ini disengaja. Untuk anon hasilnya selalu null, tanpa membocorkan peran siapa pun.
begin;
select plan(2);

select ok(has_function_privilege('anon', 'peran_saya()', 'execute'), 'anon boleh menjalankan peran_saya (dipakai policy baca konten)');
set local role anon;
select is(peran_saya(), null, 'bagi anon peran_saya = null');

select * from finish();
rollback;
