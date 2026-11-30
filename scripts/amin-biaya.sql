-- Hitung biaya AMIN dari pemakaian_ai (F6). HANYA MEMBACA. Jalankan di SQL editor Supabase atau psql oleh pemilik.
-- Panduan: docs/design/amin-hitung-biaya.md. Semua nilai bertanda ISI-PEMILIK sengaja kosong (null): selama kosong,
-- kolom biaya dan koin bernilai null, bukan nol. Tidak ada harga, TOKEN_PER_KOIN, atau JATAH_HARIAN yang diputuskan di sini.
--
-- Catatan bentuk data: pemakaian_ai TIDAK punya kolom penyedia/model. Jadi biaya per penyedia di bawah adalah
-- "andaikan semua token ini ditagih penyedia itu", bukan tagihan nyata. Untuk perbandingan adil, isi baris harga dengan
-- harga tiap kandidat lalu bandingkan kolomnya; atau pilot dengan satu penyedia dulu (lihat panduan pilot).

-- ============================================================================
-- Kueri 1. Token per panggilan menurut fitur (tanpa parameter harga).
-- 'amin' = panggilan jawaban; 'amin_contoh' = panggilan ke-2 contoh berangka; 'amin_kata_kunci' = cadangan pencarian (murah, tidak ditagih koin). Baris tanpa token (kalimat tetap) tidak dihitung.
-- ============================================================================
select
  fitur,
  count(*)                                                        as panggilan,
  count(*) filter (where not berhasil)                            as panggilan_gagal,
  round(avg(token_masuk))                                         as masuk_rata,
  percentile_disc(0.5)  within group (order by token_masuk)       as masuk_p50,
  percentile_disc(0.95) within group (order by token_masuk)       as masuk_p95,
  round(avg(token_keluar))                                        as keluar_rata,
  percentile_disc(0.95) within group (order by token_keluar)      as keluar_p95
from pemakaian_ai
where fitur in ('amin', 'amin_contoh', 'amin_kata_kunci')
  and token_masuk is not null
  and pada >= now() - interval '30 days'   -- jendela pengamatan; ubah bila perlu
group by fitur
order by fitur;

-- ============================================================================
-- Kueri 2. Biaya per jawaban, per penyedia, dan hubungannya dengan koin.
-- Jawaban = baris 'amin' berhasil bertoken. Biaya satu jawaban dihitung dari semua token (termasuk panggilan contoh dan
-- panggilan gagal, karena penyedia tetap menagihnya) dibagi jumlah jawaban.
-- ============================================================================
with parameter as (
  select
    null::numeric as token_per_koin,   -- ISI-PEMILIK (F6): token per 1 koin; di kode: TOKEN_PER_KOIN
    null::numeric as jatah_harian      -- ISI-PEMILIK (F6): koin gratis per hari; di kode: JATAH_HARIAN
),
harga (penyedia, mata_uang, per_juta_masuk, per_juta_keluar) as (values
  -- ISI-PEMILIK: satu baris per kandidat. Harga per 1.000.000 token dari halaman harga penyedia (cek tanggal dan syaratnya).
  ('DeepSeek', null::text, null::numeric, null::numeric),
  ('Qwen',     null::text, null::numeric, null::numeric)
),
total as (
  select
    count(*) filter (where fitur = 'amin' and berhasil)::numeric as jawaban,
    coalesce(sum(token_masuk), 0)::numeric                       as masuk,
    coalesce(sum(token_keluar), 0)::numeric                      as keluar
  from pemakaian_ai
  where fitur in ('amin', 'amin_contoh', 'amin_kata_kunci') and token_masuk is not null and pada >= now() - interval '30 days'   -- kata kunci ikut: biaya nyata penyedia walau tidak ditagih koin
),
per_jawaban as (
  select jawaban, masuk / nullif(jawaban, 0) as masuk, keluar / nullif(jawaban, 0) as keluar from total
),
hitung as (
  select
    h.penyedia, h.mata_uang, j.masuk, j.keluar, p.jatah_harian,
    j.masuk / 1e6 * h.per_juta_masuk + j.keluar / 1e6 * h.per_juta_keluar as biaya,
    ceil((j.masuk + j.keluar) / p.token_per_koin)                         as koin_mentah   -- null bila token_per_koin kosong
  from per_jawaban j cross join parameter p cross join harga h
)
select
  penyedia,
  mata_uang,
  round(masuk)  as token_masuk_per_jawaban,
  round(keluar) as token_keluar_per_jawaban,
  round(biaya, 6) as biaya_per_jawaban,
  -- Minimal 1 koin per jawaban (hitungBiaya di logika.ts). `greatest` mengabaikan null, jadi null dijaga eksplisit.
  case when koin_mentah is null then null else greatest(1, koin_mentah) end as koin_per_jawaban,
  round(biaya / nullif(greatest(1, koin_mentah), 0), 6) as biaya_per_koin,
  -- Batas atas biaya satu pengguna per hari bila ia menghabiskan seluruh jatah gratis.
  round(jatah_harian * biaya / nullif(greatest(1, koin_mentah), 0), 6) as biaya_jatah_penuh_per_pengguna_hari
from hitung
order by penyedia;

-- ============================================================================
-- Kueri 3. Koin yang benar-benar dipotong per jawaban (angka nyata dari pesan_amin.biaya, bukan simulasi).
-- ============================================================================
select
  count(*)                          as jawaban,
  round(avg(biaya), 2)              as koin_rata,
  percentile_disc(0.95) within group (order by biaya) as koin_p95,
  max(biaya)                        as koin_maks
from pesan_amin
where peran = 'amin' and isi ->> 'jenis' = 'jawaban' and pada >= now() - interval '30 days';
