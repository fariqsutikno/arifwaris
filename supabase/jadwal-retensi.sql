-- supabase/jadwal-retensi.sql
-- BUKAN migrasi (pg_cron dipasang per lingkungan, seperti jadwal-push.sql). Menjalankan hapus_data_kedaluwarsa() tiap hari 02:00 UTC.
-- Prasyarat: ekstensi pg_cron aktif (Dashboard > Database > Extensions).
select cron.schedule('hapus-data-kedaluwarsa', '0 2 * * *', $$ select hapus_data_kedaluwarsa() $$);
-- Menghentikan: select cron.unschedule('hapus-data-kedaluwarsa');
