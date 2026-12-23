-- Pemantauan pilot AMIN (F7). HANYA MEMBACA. Jalankan di SQL editor Supabase oleh pemilik; panduan: docs/design/amin-panduan-deploy-dan-pilot.md bagian 4.
-- Ukuran sukses: riset-ux-amin-2026-11-25.md bagian 9. Jendela waktu ada di tiap kueri (`interval '14 days'`, sesuai pilot 2 minggu); ubah bila perlu.
-- Bentuk `pesan_amin.isi` (peran 'amin') mengikuti Edge Function `amin` (PR #72): jenis, jawaban, cakupan, perluAhli, contoh, biaya.
-- Tidak ada kueri di sini yang menampilkan pertanyaan pengguna atau identitas pengguna, kecuali yang diberi tanda [KEPUTUSAN PRIVASI].

-- ============================================================================
-- K1. "≥ 70% jawaban dinilai membantu" (jempol). Hanya jawaban AI sungguhan; kalimat tetap tidak dinilai.
-- ============================================================================
select
  count(*) filter (where nilai = 1)                                                   as membantu,
  count(*) filter (where nilai = -1)                                                  as kurang_membantu,
  count(*) filter (where nilai is null)                                               as belum_dinilai,
  round(100.0 * count(*) filter (where nilai = 1) / nullif(count(*) filter (where nilai is not null), 0), 1) as persen_membantu,
  round(100.0 * count(*) filter (where nilai is not null) / nullif(count(*), 0), 1)   as persen_yang_menilai
from pesan_amin
where peran = 'amin' and isi ->> 'jenis' = 'jawaban' and pada >= now() - interval '14 days';

-- ============================================================================
-- K2. Aktivitas harian (WIB): pengguna, jawaban, panggilan gagal ke penyedia, kalimat tetap (tanpa token).
-- ============================================================================
select
  (pada at time zone 'Asia/Jakarta')::date                          as hari,
  count(distinct user_id)                                            as pengguna,
  count(*) filter (where fitur <> 'amin_kata_kunci')                 as permintaan,
  count(*) filter (where token_masuk is null)                        as kalimat_tetap,
  count(*) filter (where fitur <> 'amin_kata_kunci' and token_masuk is not null and not berhasil) as gagal_ke_penyedia,
  count(*) filter (where fitur = 'amin_contoh')                      as panggilan_contoh,
  count(*) filter (where fitur = 'amin_kata_kunci')                  as panggilan_kata_kunci
from pemakaian_ai
where fitur in ('amin', 'amin_contoh', 'amin_kata_kunci') and pada >= now() - interval '14 days'
group by 1
order by 1;

-- ============================================================================
-- K3. Jenis jawaban dan kotak ahli: seberapa sering AMIN menjawab, menolak, atau mengarahkan ke ahli.
-- ============================================================================
select
  isi ->> 'jenis'                                                       as jenis,
  count(*)                                                              as jumlah,
  count(*) filter (where isi ->> 'perluAhli' is not null)               as dengan_kotak_ahli,
  count(*) filter (where isi -> 'contoh' is not null and isi ->> 'contoh' <> 'null') as dengan_contoh_berangka
from pesan_amin
where peran = 'amin' and pada >= now() - interval '14 days'
group by 1
order by 2 desc;

-- ============================================================================
-- K4. "Belum ada di materi kami" per topik: daftar kerja konten. Dikelompokkan per judul halaman, tanpa teks pertanyaan.
-- ============================================================================
select
  c.judul_halaman                 as halaman,
  count(*)                        as jawaban_belum_ada,
  min(m.pada)::date               as pertama,
  max(m.pada)::date               as terakhir
from pesan_amin m
join percakapan_amin c on c.id = m.percakapan_id
where m.peran = 'amin' and m.isi ->> 'jenis' = 'jawaban'
  and lower(m.isi ->> 'jawaban') like '%belum ada di materi kami%'
  and m.pada >= now() - interval '14 days'
group by c.judul_halaman
order by jawaban_belum_ada desc, halaman
limit 50;

-- [KEPUTUSAN PRIVASI] K4b. Teks pertanyaan yang berujung "belum ada di materi kami", tanpa identitas. Membaca isi percakapan pengguna:
-- jalankan hanya bila pemilik memutuskan boleh (draf privasi: pengelola membuka isi percakapan hanya bila perlu untuk memperbaiki layanan).
-- select p.isi ->> 'pertanyaan' as pertanyaan, c.judul_halaman as halaman
-- from pesan_amin j
-- join percakapan_amin c on c.id = j.percakapan_id
-- join lateral (select isi from pesan_amin q where q.percakapan_id = j.percakapan_id and q.peran = 'pengguna' and q.pada <= j.pada order by q.pada desc limit 1) p on true
-- where j.peran = 'amin' and lower(j.isi ->> 'jawaban') like '%belum ada di materi kami%' and j.pada >= now() - interval '14 days'
-- order by random() limit 50;

-- ============================================================================
-- K5. Koin: tidak ada saldo minus, buku koin cocok dengan saldo, dan tidak ada pemotongan untuk jawaban yang tidak sampai.
-- Semua kolom "bermasalah" harus 0.
-- ============================================================================
select
  (select count(*) from saldo_koin where saldo < 0)                                                         as saldo_minus,
  (select count(*) from saldo_koin s
     where s.saldo <> coalesce((select sum(jumlah) from mutasi_koin m where m.user_id = s.user_id), 0))     as saldo_tak_cocok_buku;

-- Selisih harian antara koin yang terpotong bersih di buku (pakai + koreksi) dan koin yang tertulis di jawaban yang sampai ke pengguna.
-- Harus 0 tiap hari. Selisih positif = koin terpotong tanpa jawaban (mis. jawaban gagal tidak dikembalikan); negatif = jawaban gratis.
-- Berlaku sesudah PR #72 (jenis 'koreksi' memuat pengembalian uang muka).
with potong as (
  select (pada at time zone 'Asia/Jakarta')::date as hari, -sum(jumlah) as koin
  from mutasi_koin where jenis in ('pakai', 'koreksi') and pada >= now() - interval '14 days' group by 1
), tertulis as (
  select (pada at time zone 'Asia/Jakarta')::date as hari, sum(biaya) as koin
  from pesan_amin where peran = 'amin' and pada >= now() - interval '14 days' group by 1
)
select coalesce(p.hari, t.hari) as hari, coalesce(p.koin, 0) as terpotong_di_buku, coalesce(t.koin, 0) as tertulis_di_jawaban,
       coalesce(p.koin, 0) - coalesce(t.koin, 0) as selisih
from potong p full join tertulis t on t.hari = p.hari
order by 1;

-- Pengguna yang kehabisan koin sekarang (gambaran apakah jatah terasa cukup; tanpa identitas).
select count(*) filter (where saldo = 0) as saldo_nol, count(*) as pemilik_saldo from saldo_koin;

-- ============================================================================
-- K6. Biaya: lihat scripts/amin-biaya.sql (kueri 1 dan 3).
-- ============================================================================

-- ============================================================================
-- [KEPUTUSAN PRIVASI] K7. Sampel jawaban untuk dibaca manusia ("0 angka bagian yang berbeda dari engine", mutu dalil).
-- Tanpa identitas dan tanpa pertanyaan; hanya jawaban AMIN. Pemeriksa server sudah menolak pecahan di luar sumber, jadi ini jaring kedua.
-- ============================================================================
-- select c.judul_halaman as halaman, m.isi ->> 'cakupan' as cakupan, m.isi ->> 'jawaban' as jawaban
-- from pesan_amin m join percakapan_amin c on c.id = m.percakapan_id
-- where m.peran = 'amin' and m.isi ->> 'jenis' = 'jawaban' and m.isi ->> 'cakupan' = 'waris' and m.pada >= now() - interval '14 days'
-- order by random() limit 30;
