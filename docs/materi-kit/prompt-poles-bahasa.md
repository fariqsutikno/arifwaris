# Paket poles bahasa materi (untuk GPT)

Ke-55 pelajaran di `konten/materi/modul-*/` sudah disusun ulang menjadi interaktif: bacaan pendek diselingi
aktivitas (tebak, simulasi, peraga, matriks, soal sisipan, dalil). **Struktur dan isinya sudah final.** Tugasmu
hanya memoles bahasa supaya enak dibaca, alami, dan konsisten, tanpa mengubah makna maupun susunan blok.

## Cara memakai

Kerjakan **satu pelajaran per giliran**. Tempel perintah di bawah ini, lalu lampirkan atau tempel isi berkas
pelajarannya. Sebelum pelajaran pertama, baca dulu `panduan-gaya.md` dan `format-materi.md` di folder ini.

```text
Kamu penyunting bahasa untuk materi belajar faraidh (hukum waris Islam) berbahasa Indonesia.
Baca panduan-gaya.md dan format-materi.md (terlampir) sebagai aturan.
Poles bahasa berkas pelajaran terlampir mengikuti ATURAN di bawah. Kembalikan berkas UTUH dalam satu blok
kode markdown, lalu di bawahnya daftar singkat "Yang diubah" dan "Yang perlu dicek tim" (kalau ada).
```

## Aturan

### Yang boleh diubah
- Susunan kalimat, pilihan kata, sambungan antarparagraf, kalimat yang terlalu panjang atau kaku.
- Teks yang dibaca pelajar di dalam blok: nilai `tanya:`, `jawab:`, `penjelasan:`, `pengantar:`, `cerita:`,
  `keterangan:`, `arti:` yang TIDAK berlabel `terjemah: Kemenag RI`, isi `lipat`, `ingat`, `matriks`, tabel,
  `cara-berpikir`, `peta` (keterangan simpul), pilihan dan alasan `soal`, `pembahasan:`, rencana `video menyusul:`.
- Ejaan dan tanda baca sesuai EYD V dan KBBI.

### Yang TIDAK boleh diubah
- **Isi fikih**: siapa mendapat apa, pecahan, syarat, nama madzhab, status hadits, urutan kaidah. Jangan menambah
  fakta, contoh fikih, atau alasan baru. Kalau sebuah kalimat terasa salah secara fikih, jangan perbaiki
  sendiri: catat di "Yang perlu dicek tim".
- **Angka**: rupiah, saham, penyebut, `harapan:`, jumlah orang.
- **Teks Arab** (`arab:`, kutipan Arab dalam kalimat) dan **terjemah berlabel `terjemah: Kemenag RI`**: salin
  persis, satu huruf pun jangan diubah.
- **Kerangka berkas**: frontmatter, judul `##`/`###` (boleh dipoles kata-katanya, jangan ditambah/dihapus/
  dipindah karena nomornya dipakai tautan), urutan blok, nama blok, nama kunci (`tahap:`, `pewaris:`,
  `ahli waris:`, `pilihan:`, `awal:`, `tampil:`, `kode:`, `tingkat:`, `rujukan:`, `berkas:`, `sumber:`).
- **Kunci ahli waris** (`ISTRI`, `ANAK_LK`, `SAUDARA_KANDUNG`, ...) di baris data. (Di dalam kalimat yang dibaca
  pelajar, tulis nama biasa, misalnya "anak laki-laki", bukan kuncinya.)
- **Tautan dan istilah bertooltip**: `[[istilah]]`, `[[istilah|teks]]`, `[[>slug]]`, `[[>slug#2b|teks]]`,
  `[[#3]]`. Boleh mengubah teks tampilnya (bagian setelah `|`), jangan sasarannya.
- **Kode soal** dan baris `* `/`- ` di soal: tanda `*` (jawaban benar) tetap di pilihan yang sama.
- **Blok `dasar`**: kalimatnya boleh dipoles ringan, baris `rujukan:` jangan disentuh.

### Gaya
- Sapaan "kamu", nada guru yang hangat dan lugas, bukan buku teks kaku dan bukan promosi.
- Satu gagasan per kalimat; paragraf pendek (2–4 kalimat). Kalimat pembuka aktivitas mengajak bertindak
  ("Coba...", "Bandingkan...", "Tebak dulu...").
- Pertanyaan `tebak` harus bisa dijawab sebelum membaca jawabannya; jangan membocorkan jawaban di pertanyaan.
- Istilah fikih memakai transliterasi baku di `docs/kb/15_glosarium.md` (hajb, ashabah, 'aul, radd, tashih, dst.).
- **Dilarang**: tanda pisah panjang (—), emoji, kata pengisi ("tentunya", "pada dasarnya", "perlu diingat
  bahwa"), kalimat penutup yang menggurui, singkatan paksa sebagai jembatan keledai.
- Terjemah hadits tanpa label Kemenag boleh dirapikan supaya wajar, tetapi harus tetap setia pada teks Arab di
  atasnya. Kalau ragu maknanya, biarkan dan catat.

## Setelah dipoles (dikerjakan tim, bukan GPT)
1. Simpan berkas, jalankan `pnpm materi:cek <berkas>`: harus 0 galat.
2. Bandingkan dengan versi sebelumnya (`git diff <berkas>`): pastikan baris `arab:`, terjemah Kemenag, angka,
   kunci ahli waris, `harapan:`, dan `rujukan:` tidak berubah.
3. Buka pelajaran di aplikasi lokal (`#/belajar/<slug>`) dan baca sekilas.
4. Commit satu pelajaran per commit.

## Urutan yang disarankan
Modul 1 → 15 sesuai `kerangka-kurikulum.md`. Modul 1–4 menjadi acuan nada; selesaikan dan setujui dulu sebelum
lanjut ke modul berikutnya supaya gaya seragam.
