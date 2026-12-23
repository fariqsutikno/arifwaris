-- supabase/migrations/20261223000003_pecah_pelajaran_hajb.sql
-- T095b: pelajaran 5-1-hajb dipecah menjadi 5-1-hajb dan 5-1b-hajb-hirman. Yang sudah menyelesaikan 5-1 lama dianggap
-- menyelesaikan keduanya. Penyelesaian 5-1 versi baru sudah membawa baris 5-1b (selesai=false) dari klien, sehingga
-- "do nothing" tidak menandainya selesai; aman diulang. XP (log_kegiatan) sengaja tidak ditambah.
-- Belum diterapkan ke produksi.

insert into progres_belajar (user_id, pelajaran_slug, selesai, diubah_pada)
select user_id, '5-1b-hajb-hirman', true, diubah_pada from progres_belajar
where pelajaran_slug = '5-1-hajb' and selesai
on conflict (user_id, pelajaran_slug) do nothing;
