-- Advisor keamanan Supabase (function_search_path_mutable): kunci search_path seperti fungsi lain.
alter function nama_pengguna_terlarang(text) set search_path = public;
