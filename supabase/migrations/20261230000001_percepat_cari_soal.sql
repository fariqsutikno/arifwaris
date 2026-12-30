-- supabase/migrations/20261230000001_percepat_cari_soal.sql
-- cari_soal untuk bab bersoal sedikit melewati batas 3 detik peran anon (bab 9 6,4 detik, bab 3 4,7 detik saat data belum di memori),
-- jadi web melaporkan "bank soal belum bisa dijangkau". Indeks parsial menurut `urut` hanya untuk kombinasi yang jarang: pada
-- kombinasi yang sering, menyusuri bank_soal_urut sudah cepat, dan ukuran database mendekati batas paket.
create index bank_soal_dasar_modul_3 on bank_soal (urut, kode) where tingkat = 'dasar' and modul @> '{3}'::smallint[];
create index bank_soal_dasar_modul_4 on bank_soal (urut, kode) where tingkat = 'dasar' and modul @> '{4}'::smallint[];
create index bank_soal_dasar_modul_7 on bank_soal (urut, kode) where tingkat = 'dasar' and modul @> '{7}'::smallint[];
create index bank_soal_sulit_modul_9 on bank_soal (urut, kode) where tingkat = 'sulit' and modul @> '{9}'::smallint[];
create index bank_soal_menengah_modul_11 on bank_soal (urut, kode) where tingkat = 'menengah' and modul @> '{11}'::smallint[];
create index bank_soal_sulit_modul_11 on bank_soal (urut, kode) where tingkat = 'sulit' and modul @> '{11}'::smallint[];
create index bank_soal_sulit_modul_13 on bank_soal (urut, kode) where tingkat = 'sulit' and modul @> '{13}'::smallint[];

-- Indeks parsial hanya terpakai bila nilai parameter diketahui saat menyusun rencana.
alter function cari_soal(int, text, text, smallint, text, text[], text[], text[], text) set plan_cache_mode = force_custom_plan;
