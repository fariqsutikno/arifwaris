# AMIN: lembar hitung biaya (bahan F6, 2026-12-01)

Status: **bahan untuk pemilik.** Tidak ada harga, `TOKEN_PER_KOIN`, `JATAH_HARIAN`, paket, atau harga koin yang diputuskan di sini
(harga koin ditunda sampai bahas model bisnis). Semua angka bertanda **[ISI-PEMILIK]** kosong. Angka bertanda **[CONTOH KHAYALAN]**
hanya memperlihatkan cara menghitung; jangan dipakai sebagai harga, usulan, atau keputusan.

Berkas terkait: `scripts/amin-biaya.sql` (kueri), `pnpm amin:uji-penyedia` (token dari 30 pertanyaan tetap), `spec-amin.md` bagian 9 dan 14.

## 1. Rumus

Satu jawaban = satu panggilan `amin`, ditambah satu panggilan `amin_contoh` bila memuat contoh berangka, ditambah panggilan ulang bila
pemeriksa menolak jawaban pertama. Semua panggilan itu ditagih penyedia, termasuk yang ditolak.

```
M  = rata-rata token masuk per jawaban      (jumlah semua panggilan jawaban itu)
K  = rata-rata token keluar per jawaban
Hm = harga per 1.000.000 token masuk         [ISI-PEMILIK, per penyedia]
Hk = harga per 1.000.000 token keluar        [ISI-PEMILIK, per penyedia]

biaya_jawaban   = M / 1.000.000 × Hm + K / 1.000.000 × Hk          (dalam mata uang harga penyedia)
koin_jawaban    = max(1, ceil((M + K) / TOKEN_PER_KOIN))           (sama dengan hitungBiaya di logika.ts)
biaya_per_koin  = biaya_jawaban / koin_jawaban
biaya_jatah_penuh_per_pengguna_hari = JATAH_HARIAN × biaya_per_koin    (batas atas; pengguna yang menghabiskan seluruh jatah)
```

Akibat yang perlu diketahui sebelum memutuskan:
- Biaya minimum satu jawaban = 1 koin. `TOKEN_PER_KOIN` yang terlalu besar membuat jawaban pendek dan panjang sama-sama 1 koin; yang terlalu kecil membuat jawaban contoh berangka cepat menghabiskan jatah.
- Jawaban dengan contoh berangka kira-kira menggandakan token (dua panggilan). Pertanyaan yang disaring `saringCepat` (kode, terjemahan, soal latihan) dan jawaban kalimat tetap tidak memanggil penyedia atau tidak dipotong koinnya.
- `JATAH_HARIAN` adalah batas atas biaya gratis per pengguna aktif per hari; biaya total hari itu = jumlah pengguna aktif × (rata-rata koin terpakai), paling besar JATAH_HARIAN × pengguna.
- Mata uang harga penyedia (USD, yuan, dll.) dan kurs ke rupiah ditentukan pemilik; kueri hanya mengalikan, tidak mengonversi.

## 2. Mengambil token

Dua sumber, dipakai berurutan:

1. **Sebelum ada pengguna:** jalankan `pnpm amin:uji-penyedia` (butuh secret, lihat panduan deploy). Laporan `docs/design/hasil-uji-penyedia-<tanggal>.md`
   memuat token masuk/keluar rata-rata per pertanyaan untuk tiap penyedia. Itu perkiraan (sumber dipilih pencarian kata sederhana, contoh berangka hanya panggilan pertama).
2. **Sesudah pilot:** jalankan `scripts/amin-biaya.sql` (hanya membaca `pemakaian_ai` dan `pesan_amin`). Kueri 1 = token per panggilan, kueri 2 = biaya dan koin per jawaban per penyedia, kueri 3 = koin yang benar-benar dipotong.

Keterbatasan data: `pemakaian_ai` tidak punya kolom penyedia atau model. Kueri 2 karenanya menghitung "andaikan token ini ditagih penyedia X" untuk tiap kandidat,
bukan tagihan nyata. Untuk tagihan nyata per penyedia, bandingkan dengan dasbor penagihan penyedia, atau pilot satu penyedia per periode.
Menambah kolom `model` ke `pemakaian_ai` butuh migrasi dan perubahan fungsi `amin`: **keputusan pemilik** (di luar paket ini).

## 3. Tabel harga penyedia (isi dari halaman harga resmi, catat tanggal)

| Penyedia | Model | Mata uang | Hm (per 1 juta token masuk) | Hk (per 1 juta token keluar) | Tanggal dicek | Catatan harga cache / jam sepi |
|---|---|---|---|---|---|---|
| DeepSeek | [ISI-PEMILIK] | [ISI-PEMILIK] | [ISI-PEMILIK] | [ISI-PEMILIK] | [ISI-PEMILIK] | [ISI-PEMILIK] |
| Qwen | [ISI-PEMILIK] | [ISI-PEMILIK] | [ISI-PEMILIK] | [ISI-PEMILIK] | [ISI-PEMILIK] | [ISI-PEMILIK] |

## 4. Token per jawaban (dari laporan uji atau kueri 1)

| Penyedia | M (token masuk) | K (token keluar) | Dari | 
|---|---|---|---|
| DeepSeek | [ISI-PEMILIK] | [ISI-PEMILIK] | uji 30 pertanyaan / pilot |
| Qwen | [ISI-PEMILIK] | [ISI-PEMILIK] | uji 30 pertanyaan / pilot |

## 5. Tabel penetapan TOKEN_PER_KOIN dan JATAH_HARIAN

Satu baris per calon angka. Isi kolom pertama dan kedua dengan calon yang ingin dibandingkan; kolom lain dihitung dengan rumus bagian 1.
Kolom "jawaban per jatah" = berapa jawaban rata-rata yang cukup dari satu jatah harian; kolom "terasa" dibaca pemilik (cukup / terlalu sedikit / terlalu boros).

| TOKEN_PER_KOIN | JATAH_HARIAN | koin_jawaban | jawaban per jatah (JATAH_HARIAN ÷ koin_jawaban) | biaya_per_koin (tiap penyedia) | biaya_jatah_penuh_per_pengguna_hari (tiap penyedia) | terasa |
|---|---|---|---|---|---|---|
| [ISI-PEMILIK] | [ISI-PEMILIK] | | | | | |
| [ISI-PEMILIK] | [ISI-PEMILIK] | | | | | |
| [ISI-PEMILIK] | [ISI-PEMILIK] | | | | | |

Yang ditetapkan pemilik (keputusan), lalu dipasang di kode oleh sesi implementasi:

| Konstanta | Letak | Nilai saat ini | Keputusan |
|---|---|---|---|
| `TOKEN_PER_KOIN` | `supabase/functions/amin/logika.ts` | 2000 (sementara, spec 9) | [ISI-PEMILIK] |
| `JATAH_HARIAN` | `logika.ts` **dan** fungsi `jatah_harian()` di migrasi (`scripts/amin-saldo/jatah.test.ts` menjaga keduanya sama; ubah keduanya) | 20 (sementara) | [ISI-PEMILIK] |
| `BATAS_PERMINTAAN_HARIAN`, `UANG_MUKA_KOIN`, `TOKEN_KELUAR_MAKS` | fungsi `amin` (PR #72, F3) | 100, 1, 800 (sementara) | [ISI-PEMILIK] (boleh dibiarkan) |
| Paket dan harga koin (top up) | belum ada (G8) | tidak ada | ditunda sampai bahas model bisnis |

## 6. Contoh cara menghitung (**[CONTOH KHAYALAN]**, bukan harga, bukan usulan)

Misalkan satu penyedia khayalan dengan Hm = 1 dan Hk = 2 (per juta token, satuan bebas), M = 3.000, K = 150, TOKEN_PER_KOIN = 2.000, JATAH_HARIAN = 20.

```
biaya_jawaban  = 3.000 / 1.000.000 × 1  +  150 / 1.000.000 × 2  = 0,003 + 0,0003 = 0,0033 satuan
koin_jawaban   = max(1, ceil((3.000 + 150) / 2.000)) = ceil(1,575) = 2 koin
biaya_per_koin = 0,0033 / 2 = 0,00165 satuan
jawaban per jatah = 20 / 2 = 10 jawaban
biaya_jatah_penuh_per_pengguna_hari = 20 × 0,00165 = 0,033 satuan
```

Semua angka di blok ini khayalan; hasil sebenarnya bergantung pada harga dan token yang diisi pemilik.

## 7. Cara menjalankan kueri

Salin isi `scripts/amin-biaya.sql` ke SQL editor Supabase (proyek produksi atau salinan yang ada datanya), isi baris `[ISI-PEMILIK]` di kueri 2
(`token_per_koin`, `jatah_harian`, tabel `harga`), lalu jalankan. Selama kosong, kolom hasil kosong (null), bukan nol. Kueri hanya `select`.

## 8. Skenario hitung (Claude, 2026-12; ASUMSI, bukan keputusan)

Semua angka di bawah memakai asumsi, bukan hasil uji penyedia. Ganti dengan angka `pnpm amin:uji-penyedia` begitu ada.
Harga penyedia dari pencarian web (sumber saling berbeda; cek halaman resmi sebelum dipakai): DeepSeek V4-Flash sekitar US$0,14 masuk / US$0,28 keluar per juta token
(ada laporan harga jam sibuk 2-3x lipat); qwen-plus (internasional) US$0,4 masuk / US$1,2 keluar; kisaran murah-mahal yang dipakai di bawah: US$0,14/0,28 sampai US$0,44/1,32.
Asumsi lain: jawaban rata-rata M = 4.000 token masuk, K = 400 keluar; jawaban dengan contoh berangka ~1,8x; kurs Rp16.500/US$.

- Biaya per jawaban biasa: sekitar Rp11 (termurah) sampai Rp40 (termahal); dengan contoh berangka Rp20-70.
- Dengan `TOKEN_PER_KOIN = 2000`: jawaban biasa ~3 koin, dengan contoh ~5-6 koin. `JATAH_HARIAN = 20` -> ~6 jawaban biasa atau ~3 dengan contoh per hari.
- Biaya jatah penuh per pengguna per hari: sekitar Rp70-280. Pemakaian nyata biasanya jauh di bawah jatah: contoh 1.000 pengguna bulanan, masing-masing ~8 hari aktif x ~3 jawaban = Rp0,3-1 juta per bulan.
- Rekomendasi sementara: `TOKEN_PER_KOIN = 2000`, `JATAH_HARIAN = 15-20`, ditambah **batas anggaran harian global** (bila total biaya hari ini melewati ambang, jatah gratis dijeda) dan **cache jawaban untuk pertanyaan tanpa konteks kartu** (pertanyaan sama dan madzhab sama dijawab ulang tanpa token). Keduanya belum dikerjakan.
- Harga koin dan paket tetap ditunda; biaya pokok per koin hanya sekitar Rp5-20, jadi hampir semua harga jual yang masuk akal menutup biaya (sebelum biaya payment gateway, cek tarif QRIS/e-wallet terbaru).
