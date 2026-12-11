# Laporan QA Arif Waris

- **Situs:** https://arifwaris.vercel.app
- **Repo:** fariqsutikno/arifwaris (`apps/web/src`)
- **Mulai audit:** 5 Desember 2026

**Metode:**
- Cek visual di Chrome pada lebar 1461, 1024, 768, 390, dan 360 px.
- Audit kode read-only. Tidak ada perubahan, commit, atau push.

**Severity:**
- 🔴 Critical: rusak atau menyesatkan
- 🟠 Major: mengganggu alur atau tampilan jelas
- 🟡 Minor
- 💡 Saran

**Status bukti:**
- ✅ terlihat di layar
- 🧾 terbukti dari kode
- 👀 perlu cek visual atau perangkat

---

## Daftar isi
1. [Beranda](#1-beranda)
2. [Global: header, responsif, FAB, PWA](#2-global-header-responsif-fab-pwa)
3. [ArifLab (hitung)](#3-ariflab-hitung)
4. [Belajar & Materi](#4-belajar--materi)
5. [Latihan, Rujukan, FAQ, Glosarium, Akun](#5-latihan-rujukan-faq-glosarium-akun)
6. [Bagikan, Peringkat, Notifikasi, Tur, Pengaturan, Mode Arab (diuji langsung)](#6-bagikan-peringkat-notifikasi-tur-pengaturan-mode-arab-diuji-langsung)
7. [Impor, Ekspor, Bagikan, Cetak](#7-impor-ekspor-bagikan-cetak-audit-kode)
8. [Peringkat, XP/Streak, Akun, PWA, Notifikasi](#8-peringkat-xpstreak-akun-pwa-notifikasi-audit-kode)
9. [AMIN, Tur, Pengaturan, Keamanan, SEO/Performa](#9-amin-tur-pengaturan-keamanan-seoperforma-galat-global-audit-kode)
10. [Prioritas perbaikan](#10-prioritas-perbaikan)

**Awalan ID:**
- B/W/L/A: Beranda
- G: Global
- H: ArifLab
- P: Belajar
- X: Latihan/Rujukan/FAQ
- V: uji visual bagian 6
- S: Impor/Ekspor/Bagikan
- K: Peringkat/XP/Akun/PWA
- M: AMIN/Keamanan/SEO

---

## 1. Beranda

### 1A. Bug

| ID | Temuan | Bukti | Sev | Status |
|---|---|---|---|---|
| B-01 | Tautan "Nemu masalah? Laporkan" mengarah ke repo palsu `github.com/NAMA-ORG/arif-waris/issues` (404). Tautan yang sama dipakai di Hasil dan Materi. | `konten/umum.ts:6` | 🔴 | 🧾✅ |
| B-02 | Kartu ahli waris di demo berlabel "Lihat penjelasan", tapi tidak bereaksi saat diklik. Kartunya juga ikut terkena Tab tanpa fungsi. | `ContohHidup.tsx:48` `saatPilih={() => {}}` | 🟠 | ✅ |
| B-03 | `div.toast` kosong tampil terus sebagai kotak hitam kecil di tengah bawah layar. | Desktop & HP | 🟠 | ✅ |
| B-04 | Tombol "Lanjutkan kasus" membuka layar awal ArifLab, bukan kasusnya. | `Beranda.tsx:86,91`; `Aplikasi.tsx:258` | 🟠 | 🧾 |
| B-05 | "Kasus terakhir" sudah terisi begitu satu ahli waris dipilih, jadi kasus setengah jadi tampil dengan keterangan "Data belum lengkap". | `riwayat.ts:70-76` | 🟠 | 🧾✅ |
| B-06 | Ubin Latihan menulis "3/23 soal hitung" sekaligus "Belum ada kuis yang dikerjakan". Dua angka ini dari sumber berbeda: progres soal tersinkron, log kuis hanya lokal. | `Beranda.tsx:53,56,115` | 🟠 | 🧾✅ |
| B-07 | Tautan nama tim dan pembimbing ditandai "PLACEHOLDER (tebakan)" di kode. | `Beranda.tsx:25-35` | 🟠 | 🧾 |
| B-08 | Mode العربية: 35 dari 59 teks beranda belum diterjemahkan. "mengujinya" ditulis langsung di kode. | `Beranda.tsx:29` | 🟠 | 🧾 |
| B-09 | Grid 12 kolom bolong (sisa 3–4 kolom) saat ubin "Lanjutkan soal" muncul. | `beranda.css:85-101` | 🟠 | 🧾👀 |
| B-10 | Berganti tab demo membuat tinggi kartu berubah, sehingga judul hero ikut lompat. | Visual | 🟡 | ✅ |
| B-11 | Logo memakai `href="#"`, jadi buka di tab baru tidak mengarah ke beranda. | `ui/komponen.tsx:125` | 🟡 | 🧾 |
| B-12 | Streak 0 tapi XP > 0 tanpa penjelasan. "XP pekan ini" (Senin–Minggu) tidak sejajar dengan deret 7 hari bergulir. | `SapaHP.tsx:141-155` | 🟡 | 🧾 |

### 1B. UX writing

| ID | Sekarang | Usulan |
|---|---|---|
| W-01 | "Khuluq, M.H.." (titik dobel) | "Khuluq, M.H." |
| W-02 | "Fatih Ikhsan menjaga ilmunya, dan Riyan… menjaga ilmunya" | "…serta Muhammad Fatih Ikhsan dan Riyan Maulana Sidiq menjaga ketepatan ilmunya", atau daftar peran |
| W-03 | "Terhalang" lalu "Terhalang oleh Anak laki-laki." | "Terhalang oleh anak laki-laki" |
| W-04 | Tab "Suami, ibu, dan saudari", kartu "Kakak/adik perempuan kandung" | Satu istilah, misalnya "Saudari kandung" |
| W-05 | "Istri dan dua anak" / "Anak, ibu, dan saudara" | "Istri, putra, dan putri" / "Putra, ibu, dan saudara laki-laki" |
| W-06 | "3 Mendapat bagian" · "1 Tidak mendapat" | "3 orang dapat bagian" · "1 terhalang" |
| W-07 | "Rp 240 jt" berdampingan dengan "Rp 30.000.000" | Seragamkan format |
| W-08 | Hari "M S S R K J S" | "Min Sen Sel Rab Kam Jum Sab" |
| W-09 | "Selesaikan satu **pelajaran** hari ini" | "…satu pelajaran, soal, atau kuis hari ini" |
| W-10 | "Mulai streak" / "Mulai streak-mu" saat XP sudah ada | "Streak terputus, mulai lagi hari ini" |
| W-11 | "Latihan" / "soal hitung" / "kuis" dalam satu ubin | Latihan = Soal hitung + Kuis konsep |
| W-12 | "Lanjut belajar" vs "Lanjutkan belajar"; "Lihat materi" | "Lanjutkan…"; "Lihat semua pelajaran" |
| W-13 | "Coba di ArifLab" (ArifLab belum dikenal) | "Hitung warisan" |
| W-14 | Desktop "Waris itu gampang…" vs HP "Ahlan, Fariq / Siap eksplorasi faraidh?" | Samakan pesan inti; sapaan sebagai tambahan |
| W-15 | "Kasus terakhir · Data belum lengkap" | "Kasus belum selesai · tinggal isi harta (langkah 3/4)" |
| W-16 | Lead hero satu kalimat empat klausa | Pecah menjadi dua kalimat |
| W-17 | "by Prodi HKI…", `<title>` "Kalkulator Waris" | "oleh Prodi HKI…", judul "Arif Waris" |
| W-18 | Terjemahan Arab lead hero membuang klausa perbandingan madzhab | Samakan isi |
| W-19 | Pengguna baru: judul "Mulai hitung" + CTA "Mulai hitung →" | Judul "Hitung kasus keluargamu" |

### 1C. Layout

| ID | Temuan | Usulan |
|---|---|---|
| L-01 | **"Tentang ARIF" hanya setengah lebar.** Penyebabnya `.tentang-tim p{max-width:68ch}` (`komponen.css:983`). Bagian ini juga bergaya catatan kaki, bukan kartu. | **A (disarankan):** dua kolom selebar grid. Kiri berisi deskripsi ARIF dan asal kampus, kanan berisi daftar peran tim (Kode · Uji · Ilmu · Pembimbing). Batas 68ch dipakai per kolom. **B:** kartu penuh bergaya ubin. |
| L-02 | Ubin Kasus dan Latihan banyak ruang kosong di desktop. | Kurangi tinggi atau tambah info yang berguna |
| L-03 | Tiap ubin punya dua aksi ke tujuan yang sama (bulatan panah + tautan teks). | Cukup satu |
| L-04 | FAQ bisa dibuka dari 4 tempat di satu layar. FAQ dan Tanya jawab memakai ikon sama. | Kurangi duplikasi, bedakan ikon |
| L-05 | Belum ada footer situs (Privasi · Syarat · Laporkan · versi). | Tambahkan |
| L-06 | HP: judul "Mulai streak-mu" pecah karena terdesak label XP. | Label XP di bawah judul |
| L-07 | HP: pilihan bahasa terpotong "Indones" (`.pilih-bahasa{width:84px}`). | Label pendek: ID / ID+ع / عربي |

### 1D. Aksesibilitas

| ID | Temuan | Bukti |
|---|---|---|
| A-01 | HP: `<h1>` nama pengguna di dalam `<button>`, dan `aria-label` berbeda dengan teks terlihat | `SapaHP.tsx:116-117` |
| A-02 | Warna fokus oranye di atas krem kontrasnya 2,77:1 (minimal 3:1) | `token.css:8,11` |
| A-03 | Panah "→" ikut dibacakan pembaca layar | `Beranda.tsx:91,99,109…` |
| A-04 | Pergantian tab demo tidak diumumkan; heading demo tersembunyi di desktop | `ContohHidup.tsx`, `aplikasi.css:80` |
| A-05 | "Dari FAQ" berlevel h2 padahal tampil sebagai label; "Tentang ARIF" memakai `<footer>` di dalam `<main>` | `Beranda.tsx:121,139` |

---

## 2. Global: header, responsif, FAB, PWA

### 2A. Header dan navbar bertumpuk 🔴

**Bukti visual: jumlah tabrakan antar tombol header per lebar**

| Lebar | Tabrakan |
|---|---|
| 721 px | 8 |
| 768 px | 6 |
| 820 px | 4 |
| 900 px | 2 |
| 980 px | 2 |
| 1024 px | 1 ("Rujukan" ketimpa "Mulai streak", 69px) |
| 1100 px | 1 |
| ≥1180 px | 0 |

Di 768px menu menyusut menjadi "Beranda" + panah geser, dan "by Prodi HKI…" pecah 4 baris.

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| G-01 | Di desktop nav diberi `overflow:visible`, padahal isi header butuh ±1.230–1.310px. Akibatnya menu tumpah menimpa logo dan kontrol. | `komponen.css:1306-1307` | 🔴 |
| G-02 | AMIN terbuka memberi body `padding-inline-end:400px`, tapi breakpoint tetap membaca lebar viewport. Viewport 1.400 jadi konten 1.000 dengan layout lebar. | `amin.css:7-8` | 🔴 |
| G-03 | PWA desktop (jendela 900–1.300px) jatuh tepat di rentang rusak. | idem | 🔴 |
| G-04 | 561–720px: teks kecil logo masih tampil sehingga header meluap. | `komponen.css:144,151` | 🟠 |
| G-05 | 721–1.100px: nav `overflow-x:auto` memunculkan scrollbar di bawah menu. | `komponen.css:526` | 🟠 |
| G-06 | **Scroll horizontal di HP 360px** pada FAQ, Glosarium, dan Peringkat (lebar 482px). Pill "Mulai streak" mendorong tombol suara dan bahasa keluar layar. | Diukur | 🟠 ✅ |
| G-07 | Dropdown lonceng dan panel tampilan terkunci di bawah stacking header (z20). Di HP, nav bawah dan AMIN tetap bisa diklik di atas tirai notifikasi. | `komponen.css:102`; `aplikasi.css:11-12` | 🟠 |
| G-08 | Bar ujian kuis konsep sticky di posisi yang sama dengan header, sehingga saling timpa. | `latihan.css:261` | 🟠 👀 |

**Rekomendasi:**
- Header memakai container query (`.kepala{container-type:inline-size}`).
- Di bawah ±1.180px, nav diganti menu ringkas atau hamburger.
- Logo diberi `flex:none`.
- Tombol Tur dipindah ke menu Bantuan.
- Panel AMIN menjadi overlay kecuali viewport ≥1.500px.

### 2B. Bagan (pohon ahli waris) padat 🟠

| ID | Temuan | Bukti |
|---|---|---|
| G-09 | Pohon dikecilkan dengan `scale()` agar muat. Dengan 6 orang per baris, skala di HP bisa ±0,25 sehingga teks tinggal ±4–5px. | `PratinjauPohon.tsx:23`; `tataLetak.ts:19` |
| G-10 | "Pas ke layar" mengecil tanpa batas bawah, ditambah dua scrollbar. | `PanelPohon.tsx:26,50-52` |
| G-11 | Kolom teks node hanya ±84px (wizard ±70px). Label panjang pecah 3–4 baris, dan `b` tanpa `overflow-wrap`. | `komponen.css:276,1419,1705`; `wizard.css:156` |
| G-12 | `flex-wrap:wrap` pada baris generasi bisa membuat garis konektor melintang. | `komponen.css:268-269` 👀 |
| G-13 | RTL: `transform-origin` kiri membuat pratinjau bergeser. | `komponen.css:1214,1252` 👀 |
| G-14 | Pratinjau di kartu "Kasusmu" (1024px) sangat kecil, dan kartu miring saling tumpang tindih. | ✅ |

**Rekomendasi:**
- Di HP maksimal 3 orang per baris.
- Skala minimum 0,5; sisanya bisa digeser.
- Avatar di atas nama.
- Label disingkat ("Sdri. kandung") dengan teks penuh di `title`/aria.

### 2C. Scrollbar

- **Sembunyikan** pada strip chip/tab: nav, `.stepper`, `.pilih-contoh`. Pakai `scrollbar-width:none` + `::-webkit-scrollbar{display:none}` dan mask gradien di tepi.
- **Pertahankan** pada tabel dan pohon (sinyal bisa digeser). Pakai `scrollbar-width:thin`.
- Tambahkan penjaga global `html{overflow-x:clip}`, lalu perbaiki sumber luapnya (G-06).

### 2D. FAB (FAQ, Laporkan, AMIN) terlalu ramai 🟠

| ID | Temuan |
|---|---|
| G-15 | `.dok` (FAQ+Lapor) dan `.amin-pintu` sama-sama di `right:20px` dan bertabrakan 6–14px (`komponen.css:1111`, `amin.css:3,88`). |
| G-16 | AMIN, FAQ, dan Tur memakai ikon yang sama (`tanya`). |
| G-17 | "Nemu masalah?" disembunyikan di HP (≤720px). |
| G-18 | HP: AMIN di atas nav bawah menutupi konten kartu. Desktop: "Laporkan" menutupi "Ganti nama/Hapus" (Kasusmu) dan kartu modul terakhir (Belajar). ✅ |
| G-19 | Toast menimpa nav bawah di HP. Di desktop toast di-center ke viewport, sehingga bisa tertutup panel AMIN. |

**Usulan:**
- Satu FAB **"Bantuan"** (56px) berisi menu: Tanya AMIN · FAQ · Tur halaman ini · Laporkan masalah, masing-masing dengan ikon dan label.
- Di HP, jadikan item di nav bawah sehingga tidak ada FAB.
- Sembunyikan FAB saat sesi soal, saat modal terbuka, dan saat keyboard terbuka.
- Satu variabel `--tinggi-bar-bawah` untuk menghitung posisi.

### 2E. PWA, HP, dan input

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| G-20 | Input <16px membuat iOS auto-zoom (di PWA zoom-nya menetap): textarea AMIN 15px, select bahasa 12,5px, input latihan dan materi 13,3px, pencarian 15px. | `amin.css:66`; `aplikasi.css:87`; `latihan.css:65`… | 🟠 |
| G-21 | Lembar AMIN di HP `82vh` (bukan dvh). Keyboard menutup textarea; di landscape sisa ±130px. | `amin.css:86` | 🟠 👀 |
| G-22 | AMIN terbuka di desktop menutupi `.bar-bawah` wizard (tombol Lanjut). | `komponen.css:127`; `amin.css:7` | 🟠 👀 |
| G-23 | Tidak ada `viewport-fit=cover`, sehingga semua `env(safe-area-*)` bernilai 0. Tidak ada `interactive-widget`. Manifest mengunci portrait. `theme-color` gelap tidak cocok dengan header putih. | `index.html:5`; `manifest.webmanifest` | 🟡 |
| G-24 | Tap target <44px: lonceng, kontrol header, tutup AMIN, chip tingkat soal, nama tim, `.dok-lapor`. | banyak | 🟡 |
| G-25 | `100vh` di sesi kuis, sidebar materi, panel lonceng (seharusnya dvh). | `latihan.css:223`; `materi.css:91` | 🟡 |
| G-26 | Ellipsis tanpa `title` di beberapa judul, tautan, dan tombol. | `komponen.css:1587,378…` | 🟡 👀 |
| G-27 | Ada 16 breakpoint berbeda (480 s.d. 1280), sehingga rentang 721–980 dan 981–1.099 belum teruji. | `grep @media` | 🟡 |
| G-28 | RTL: properti fisik left/right dan `transform-origin:left` di banyak file. | `periksa.css`, `materi.css`… | 🟡 |

### 2F. Navigasi dan IA

| ID | Temuan | Sev |
|---|---|---|
| G-29 | Nav bawah HP: tombol ArifLab oranye selalu tampak aktif, sehingga ada dua item aktif. Di halaman FAQ yang aktif "Belajar". ✅ | 🟡 |
| G-30 | Judul tab browser selalu "Arif Waris" di semua halaman. | 🟡 |
| G-31 | URL tak dikenal (misalnya `#/tanya`) dialihkan diam-diam ke Beranda, tanpa halaman 404. | 🟡 |
| G-32 | Rujukan (menu utama) punya tombol "Kembali". ✅ | 🟡 |

---

## 3. ArifLab (hitung)

### 3A. Alur wizard (diuji langsung)

| ID | Temuan | Sev | Status |
|---|---|---|---|
| H-04 | **Jalan buntu.** Langkah Keluarga → "Kakek dari ayah punya saudara laki-laki?" hanya punya dua penghitung (−/+), tanpa tombol Ya/Tidak. Dengan keduanya 0, muncul pesan "Pilihan Ya atau Tidak belum dipilih." dan kedua tombol lanjut ditolak. User tanpa paman tidak bisa sampai Hasil kecuali menambah paman fiktif. Pemicu yang teramati: Ayah = "Belum tahu". | 🔴 | ✅ |
| H-05 | Label aksesibilitas penghitung paman masih "Tambah/Kurangi Kakak/adik laki-laki kandung", padahal teks terlihat "Paman kandung ayah" (sisa copy-paste). Pembaca layar membacakan kerabat yang salah. | 🟠 | ✅ |
| H-06 | Ayah = "Belum tahu" langsung masuk daftar **Ahli waris** di Ringkasan dan pohon, seolah masih hidup. | 🟠 | ✅ |
| H-07 | Wizard tetap menanyakan nenek (padahal Ibu masih hidup, jadi nenek terhalang) dan paman ayah (padahal ada anak laki-laki yang menghalangi semua ashabah di bawahnya). Pertanyaan yang tidak berpengaruh memperpanjang alur. | 🟠 | ✅ |
| H-08 | Kartu pertanyaan baru langsung menampilkan error merah "Pilih keadaannya." sebelum user menyentuhnya. | 🟡 | ✅ |
| H-09 | Penghitung "Keluarga: n bagian lagi" naik setelah dijawab (1 → 2). Bilah progres "6 dari 7 bagian selesai" juga mencentang bagian yang belum dikunjungi (Kakak atau adik, Kerabat jauh, Hal lain, Kamu). | 🟡 | ✅ |
| H-10 | Pohon di Ringkasan sudah menulis "meninggal sebelum almarhum" sebelum user memilih Sebelum/Sesudah. | 🟡 | ✅ |
| H-11 | Memilih status memunculkan kolom nama baru sehingga layout bergeser; klik berikutnya meleset ke tombol lain. | 🟡 | ✅ |
| H-12 | Dua tombol lanjut untuk aksi yang sama ("Selesai, lanjut ke Periksa" di kartu dan "Lanjut: Periksa" di bar bawah). Error validasi juga tampil dua kali dengan kalimat berbeda ("Isi total harta, harus lebih dari Rp 0." vs "Isi total harta peninggalan dulu, harus lebih dari Rp 0."). | 🟡 | ✅ |
| H-13 | Input harta menerima 20 digit ("99.999.999.999.999.999.999"), di atas batas presisi JavaScript (±9 kuadriliun). "1,5" dan "1.5" diam-diam menjadi "15". "-5000" menjadi "5.000". Harta "Rp 12" diterima tanpa peringatan. | 🟠 | ✅ |
| H-14 | "Langkah 2 dari 4", tapi stepper menampilkan 5 titik (Almarhum, Harta, Keluarga, Periksa, Hasil). | 🟡 | ✅ |
| H-15 | Mengganti URL manual dari wizard ke `#/hitung` tidak merender ulang (URL `#/hitung`, layar masih langkah 3). Back dari Hasil membuka wizard **kasus lain**, dan Back kedua tidak berpindah. | 🟠 | ✅ |

### 3B. Hasil

| ID | Temuan | Sev | Status |
|---|---|---|---|
| H-16 | Template "Istri dan anak" langsung membuka Hasil tanpa harta diisi. Semua nominal tampil "Rp ••••••", tanpa tombol untuk menampilkan dan tanpa ajakan "Isi harta dulu". | 🟠 | ✅ |
| H-17 | Kartu "Bandingkan madzhab" ternyata membuka dialog **Pilih madzhab** (pilih satu), bukan perbandingan berdampingan, padahal hero menjanjikan "bisa dibandingkan". Keterangan "sumber disebut di tiap titik yang berbeda" diulang di 3 opsi dan tidak jelas. | 🟠 | ✅ |
| H-18 | Desktop: kolom kiri kosong ±500px di bawah "Siapa dapat berapa?" karena kolom kanan jauh lebih panjang. Kartu hitam "Pelajari cara menghitungnya" juga kosong separuh. | 🟡 | ✅ |
| H-19 | Pohon 3 orang sudah memunculkan scrollbar horizontal; toggle "Pohon \| Tabel" ada, tapi keduanya tampil bersamaan. | 🟡 | ✅ |
| H-20 | HP: tabel "Apa yang dipakai di hitungan ini?" tetap dua kolom sempit, nilainya pecah per kata ("3 / penerima / · 0 tidak / mendapat"). Halaman setinggi ±5.000px. | 🟠 | ✅ |
| H-21 | HP: tautan "Kembali" di bar bawah tertutup nav bawah, dan ikon kelima header terpotong di tepi kanan. | 🟠 | ✅ |
| H-22 | Kepala kolom "Nominal" di tabel faraidh tertutup "Nemu masalah? Laporkan". | 🟡 | ✅ |
| H-23 | Label "Mayit: 1: Almarhum" dan chip "Pasti" tanpa penjelasan. | 💡 | ✅ |

### 3D. Temuan dari kode (engine, simpan, validasi)

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| H-27 | **Isian uang membuang semua non-digit.** Hasil tempel "Rp 1.500.000,00" menjadi Rp 150.000.000 (100×) tanpa peringatan. Terkonfirmasi di layar: "1,5" menjadi "15". | `IsianUang.tsx:139` `replace(/\D/g,'')` | 🔴 |
| H-28 | Menghapus kasus yang sedang berjalan dari Kasusmu tidak membersihkan sesi, sehingga hero tetap menawarkan "Lanjutkan" dan kasusnya **hidup lagi** (dicatat ulang ke riwayat dan akun). Berlaku juga untuk "Hapus semua yang sementara". | `BerkasKasus.tsx:48` vs `Aplikasi.tsx:121-125` | 🟠 |
| H-29 | Setiap kasus yang sampai ke Hasil otomatis masuk **Tersimpan** (permanen, ikut akun) tanpa nama. Ini bertentangan dengan teks "tersimpan otomatis selama 30 hari (Sementara)". Label "Tersimpan" dipakai untuk dua arti. | `useSimpanOtomatis.ts:19` | 🟠 |
| H-30 | Kaki Hasil selalu menulis "Hasil ini menurut madzhab Syafi'i", walau madzhab sudah diganti. | `Hasil.tsx:541` | 🟠 |
| H-31 | Template membuka Hasil berstatus "Pasti" walau Ayah/Ibu belum pernah ditanya (padahal bisa menghijab), dengan harta 0. "Lanjut" dari Kasusmu membuka langkah 2, jadi tempat mendaratnya tidak konsisten. (Lihat H-16.) | `Aplikasi.tsx:244-249`; `validasi.ts:47` | 🟠 |
| H-32 | Refresh atau buka tautan `#/hitung/<id>` hanya mencari di riwayat 30 hari. Kasus Tersimpan yang lebih tua atau dari perangkat lain dianggap "sudah lewat 30 hari". | `Aplikasi.tsx:327` | 🟠 |
| H-33 | Stepper "Hasil" bisa diklik dan melompati langkah Periksa serta pilihan janin. | `Wizard.tsx:54,109` | 🟠 |
| H-34 | Kasus tanpa ahli waris (baitul mal) buntu di "Tambahkan minimal satu ahli waris". Kalau semua terhalang, judulnya "Kasus ini belum bisa dihitung", padahal jawabannya sah. | `validasi.ts:20,31`; `pipeline.ts:123` | 🟠 |
| H-35 | Impor file rusak menampilkan pesan mentah berbahasa Inggris ("Unexpected token…"), jauh dari tautan impor, dan tidak pernah hilang. Memilih ulang file bernama sama tidak memicu apa-apa. | `kasus.ts:32-36`; `AwalHitung.tsx:52,85` | 🟠 |
| H-36 | Pindah langkah tidak memindahkan fokus/scroll, jadi pembaca layar tidak tahu ada pertanyaan baru. | `Wizard.tsx:97-104` | 🟠 |
| H-37 | Tabel faraidh: `<th role="button">` menghilangkan peran columnheader; tanpa caption/scope; nama ahli waris berupa `<td>`. | `TabelFaraidh.tsx:101,143-170` | 🟠 |
| H-38 | Utang > harta: "Yang akan dibagi" menampilkan potongan penuh (100 jt − 150 jt = 0) tanpa peringatan; padahal modal Ubah harta punya peringatannya. | `LangkahKewajiban.tsx:86` | 🟡 |
| H-39 | Istri ke-5 memunculkan pesan mentah "ISTRI maksimal 4"; tombol + tidak dinonaktifkan. | `PenghitungOrang.tsx:35` | 🟡 |
| H-40 | Alasan PERLU_INPUT ditampilkan mentah ("Pewaris harus sudah wafat (syarat 1, bab 2.2)"); "Ubah data" selalu ke langkah 1. | `Hasil.tsx:149` | 🟡 |
| H-41 | Tampilan kasus yang dibagikan (hanya-baca): tombol "Ubah data" tampil tapi tidak berfungsi. | `Hasil.tsx:120,134`; `KasusDibagikan.tsx:43` | 🟡 |
| H-42 | Hapus dari Lab tanpa Urungkan ("tidak bisa dikembalikan"); hapus dari Hasil bisa diurungkan. | `BerkasKasus.tsx:48` vs `Aplikasi.tsx:126` | 🟡 |
| H-43 | Status simpan: soal latihan (tidak disimpan) berlabel "Tersimpan di perangkat ini"; gagal simpan tanpa alasan atau coba lagi. | `Hasil.tsx:384` | 🟡 |
| H-44 | File unduhan selalu `kasus-waris.json`; `revokeObjectURL` terlalu cepat; tidak ada `@media print`; Cetak hanya di menu pohon layar penuh. | `berkas.ts:8-10` | 💡 |
| H-45 | Istilah: "Riwayat hitung" vs Kasusmu; "Lab Hitung" vs ArifLab; "skenario" vs "kasus"; "berkas" vs "file"; **"utang" (6) vs "hutang" (36)** dalam satu layar; "pewaris" vs "almarhum"; "Reset"; "Buka langkah Kewajiban" (langkahnya sudah dilebur ke Harta). | `snapshot.json` | 🟡 |
| H-46 | Register gaul di 13 string: "File-nya nggak bisa dibuka", "Bentar, masih ada yang perlu diisi", "Waduh, ada yang nggak beres…", "Habis ini ngapain?". | `snapshot.json` | 🟡 |
| H-47 | Dialog tanpa focus trap dan tanpa pengembalian fokus; PintuLab memakai `role="radio"` dengan `aria-checked` selalu false; tab Harta tanpa tabpanel. | `Dialog.tsx:29`; `PintuLab.tsx:27` | 🟡 |

✅ **Yang sudah baik:**
- Galat isian terhubung lewat `aria-describedby`.
- Total hasil sama dengan harta; sisa pembulatan dilaporkan terpisah.
- Wasiat dibatasi 1/3.
- Batas istri dan suami serta konsistensi jenis kelamin dijaga engine.

### 3C. Layar awal ArifLab

| ID | Temuan | Sev | Status |
|---|---|---|---|
| H-01 | Grid "Mulai kasus baru" di 1024px berisi 4 kartu + 1 kartu sendirian di baris kedua. | 🟡 | ✅ |
| H-02 | Kartu "Kasusmu" miring dan saling tumpang tindih; "Laporkan" menutupi aksi kartu ketiga. | 🟠 | ✅ |
| H-03 | Pratinjau pohon di hero ArifLab 1024px tidak menampilkan bagian, nama terpotong. | 🟡 | ✅ |
| H-24 | 6 tombol kartu (Lanjutkan, Mulai dari nol, template) **tanpa nama aksesibel**: pembaca layar hanya membaca "tombol". | 🟠 | ✅ |
| H-25 | Hero ArifLab memakai register santai ("nyoba", "Masukin", "dijelasin"), sedangkan halaman lain formal. | 🟡 | ✅ |
| H-26 | Node pohon mini memenggal "Anak laki- / laki" di tanda hubung. | 🟡 | ✅ |

---

## 4. Belajar & Materi

Total 55 pelajaran sudah cocok dengan repo. Hitungan progres dan persen tidak bermasalah (24/55 = 44%).

### 4A. Alur dan logika

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| P-03 | Tautan balik `[[#2]]` di umpan balik kuis inline menunjuk ke bagian yang salah. Pola seragam di 8 pelajaran, seperti nilai bawaan templat. | `4-3-ayah-kakek-dan-wala.md:105` (wala' ada di bagian 4); `7-2`, `6-3`, `4-1`, `4-2`, `5-2`, `6-1`, `7-1` | 🟠 |
| P-04 | Pelajaran yang belum terbit di DB ditolak server (400). Klien membuangnya diam-diam ke daftar gagal, sehingga **XP tidak masuk tanpa pemberitahuan**. Snapshot hanya memuat 11 dari 55 materi terbit. | `catat-percobaan/index.ts:85`; `antarmuka.ts:143` | 🟠 👀 |
| P-05 | Tidak ada tombol "Tandai selesai" dan tidak ada umpan balik. Pelajaran otomatis selesai saat nav bawah terlihat; melompat ke "Ringkasnya" lewat daftar isi juga langsung menandai selesai. Status tidak bisa dibatalkan. | `Materi.tsx:53-59,101` | 🟠 |
| P-06 | Semua 55 pelajaran memakai versi repo dengan `perluCek: true`, sehingga label "Draf belum direview" tampil di setiap pelajaran. | `materiSementara.ts:8-15` | 🟠 👀 |
| P-07 | Istilah unit bercampur: "Daftar materi" (isinya pelajaran), "Modul", dan "bab" di Latihan. Nomor bab KB (bab 5 = Ashabah) berbeda dengan Modul 4 = Ashabah. | `snapshot.json`; `judulBab.ts:9` | 🟠 |
| P-08 | Mode العربية: isi materi berbahasa Indonesia tapi berada di `<html lang="ar" dir="rtl">`, sehingga pembaca layar memakai suara Arab dan "1/6" bisa tertata terbalik. | `Aplikasi.tsx:158`; `Materi.tsx:92` | 🟠 |
| P-09 | Laci daftar isi di HP: tanpa focus trap, `aria-modal`, atau pengembalian fokus; konten di belakang tetap bisa di-Tab. | `ui/Laci.tsx:18-34` | 🟠 |
| P-10 | Pelajaran yang selesai sebelum login tidak pernah menghasilkan XP. | `antrean.ts:45`; `gabung.ts:32` | 🟡 |
| P-11 | Jawaban kuis inline hanya disimpan di state komponen: tidak tercatat, tanpa XP, hilang saat dimuat ulang. | `KartuSoalKuis.tsx:33-41` | 🟡 |
| P-12 | "Lanjutkan" mengarah ke pelajaran pertama yang belum selesai, bukan posisi terakhir. Posisi scroll tidak disimpan. | `Belajar.tsx:39`; `rute.ts:122` | 🟡 |
| P-13 | Setelah 55/55 hanya muncul "Semua pelajaran sudah selesai. Mantap!" tanpa CTA. Pelajaran terakhir tidak punya tombol "Selesaikan kursus". | `Belajar.tsx:67`; `Materi.tsx:111` | 🟡 |
| P-14 | Tombol laci "Modul 4 · 11/55" di samping bar persen mudah dibaca sebagai progres. Penomoran bercampur ("4.3" vs "Pelajaran 11 dari 55"). | `Materi.tsx:82,122` | 🟡 |
| P-15 | Sinkron login pertama memakai OR, sehingga reset progres bisa hidup lagi dari perangkat lain. | `gabung.ts:15-16` | 🟡 |
| P-16 | Prasyarat di frontmatter tidak dipakai; tidak ada pengingat "belum membaca 4-2". | `4-3…md:9` | 💡 |
| P-17 | Pelajaran pertama: grid 3 kolom berisi 2 tombol, jadi "Berikutnya" jatuh di tengah. | `komponen.css:600` | 🟡 👀 |

### 4B. Konten dan UX writing

| ID | Temuan | Bukti |
|---|---|---|
| P-18 | Apostrof tidak konsisten: `Syafi'i` ×88 vs `Syafi’i` ×127 (modul 12–15 dan 1-1 melengkung). | `grep`; `panduan-gaya.md:77` |
| P-19 | `'aul` vs `aul` dalam satu pelajaran; `Syafii` tanpa apostrof ikut tampil di judul daftar isi. | `8-3…md:68,70`; `8-1`, `13-3`, `14-5`, `10-1` |
| P-20 | `'ashabah` ×1 vs `ashabah` ×164; `muaddah` vs `Mu'addah`. | `3-2…md:57` |
| P-21 | Jargon internal "KB" dan "mode Syafi’i" tampil ke pembaca ("KB menjelaskan hikmah…"). | `4-3…md:57`; `14-6…md:48,60`; `12-3…md:50` |
| P-22 | Register campur: "Cheatsheet", "Reset progres", "Mantap!". Usulan: "Ringkasan cetak", "Atur ulang progres". | `snapshot.json` |
| P-23 | 44 dari 91 teks `belajar.*` belum punya terjemahan Arab. Hadits Arab inline tanpa `lang="ar" dir="rtl"`. | `snapshot.json`; `2-2…md:83` |

### 4C. Tampilan dan aksesibilitas

| ID | Temuan | Sev | Status |
|---|---|---|---|
| P-01 | Kartu modul di 1024px banyak ruang kosong: ikon centang/nomor dan panah di atas, judul mojok di bawah. Penyebab: `min-height:190px` dan `margin-top:auto`. Deskripsi modul hanya di `title`. | 🟡 | ✅🧾 |
| P-02 | HP: kartu modul "Pengantar" sangat tinggi untuk isi yang sedikit. | 🟡 | ✅ |
| P-24 | Ubin hanya menampilkan ✓ kalau modul tuntas; tidak ada status "sedang dikerjakan". | 🟡 | 🧾 |
| P-25 | Hero materi (berisi h1) berada di luar `<main>`, sehingga ada dua banner. Setiap blok Peta membuat landmark `<nav>`. | 🟡 | 🧾 |
| P-26 | Setelah menjawab kuis inline, semua pilihan `disabled` dan fokus keyboard hilang. Chip `[[#2]]` dibacakan "02". | 🟡 | 🧾 |
| P-27 | Tabel materi di HP bisa digeser tapi tanpa isyarat; baris dalil `.dasar` 14px agak kecil. | 💡 | 🧾 |
| P-28 | Slug tak dikenal: hanya "Pelajaran ini tidak ditemukan.", tanpa h1 dan tanpa saran. | 💡 | 🧾 |

---

## 5. Latihan, Rujukan, FAQ, Glosarium, Akun

### 5A. Akun, privasi, sinkron

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| X-05 | **Data dikirim ke server sebelum persetujuan privasi.** Saat login, data lokal langsung digabung dan dikirim; dialog persetujuan baru dicek sesudahnya. Kalau user menolak, seluruh data di perangkat (termasuk data tamu) dihapus, dan data itu tinggal ada di server yang tidak disetujui. | `Aplikasi.tsx:95,102,281`; `sinkron.ts:102` | 🔴 |
| X-06 | Logout menghapus rekor kuis dan isian soal yang belum selesai (keduanya tidak pernah disinkron). Dialog Keluar tidak memperingatkan. | `progres.ts:4`; `isianSoal.ts:1`; `sinkron.ts:60` | 🟠 |
| X-07 | Penggabungan latihan memakai "yang terbaru menang", sehingga status "benar" bisa berbalik jadi salah. Seharusnya `benar: a.benar \|\| b.benar`. | `gabung.ts:120` | 🟠 |
| X-08 | Notifikasi: "Aktifkan notifikasi" saat belum login menulis "aktif" padahal langganan tidak dibuat. "Hapus semua" tanpa konfirmasi. Penanda belum dibaca `aria-label="•"`. | `LonceNotifikasi.tsx:38,59,70,87` | 🟡 |
| X-09 | Peringkat: tab tanpa tabpanel dan navigasi panah; sekilas muncul "Namamu sedang disembunyikan" sebelum profil termuat; kegagalan disembunyikan. | `Peringkat.tsx:42,64,72` | 🟡 |
| X-10 | Input nama di modal profil 15px (iOS zoom). | `komponen.css:137` | 🟡 |

### 5B. Latihan dan Kuis

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| X-11 | Angka "1.180.175 soal" menyesatkan: termasuk soal yang tidak ditawarkan (dzawilArham, tanpa tabel); jumlah per modul tumpang tindih sehingga totalnya lebih besar dari total keseluruhan. | migrasi `20261205000001…sql:5,29`; `cariSoalBank.ts:26` | 🟠 |
| X-12 | Empat fitur "acak" yang mirip: "Soal acak" (20 soal pilihan), "Soal acak dari bank" (1,18 juta), "Kuis acak", "Soal kuis acak". | `Latihan.tsx:45,48` | 🟠 |
| X-13 | Tab "Soal hitung / Kuis konsep" dirender **di bawah** panel bank yang panjang, jadi harus menggulir dulu untuk pindah tab. | `Latihan.tsx:48-53` | 🟠 👀 |
| X-14 | Chip Semua/Dasar/Menengah/Sulit tingginya ±22px (di bawah WCAG 24px). | `latihan.css:359` | 🟠 |
| X-15 | Hasil kuis: `aria-live` pada elemen yang baru dipasang (biasanya tidak diumumkan), fokus tidak dipindah, "Nilai" tanpa tanda %. | `KuisKonsep.tsx:238,246` | 🟠 |
| X-01 | Grid bank soal: 11 ubin, baris terakhir selalu bolong. Kelas `.ubin-modul` bentrok dengan belajar.css. | `latihan.css:353`; `belajar.css:30` | 🟡 ✅ |
| X-16 | Kartu cuplikan bank hanya menampilkan kode generator (`pola@n#n`, mono 12px) yang tidak bermakna bagi pelajar. | `SoalBankCuplikan.tsx:220` | 🟡 |
| X-17 | Tombol "Acak dari bank" tidak dinonaktifkan selama mencari, jadi klik ganda memicu dua navigasi. | `UbinModulBank.tsx:143` | 🟡 |
| X-18 | Isian soal menolak tempelan "1.000" atau berspasi dengan pesan tentang pecahan. Input 15px dan select 14px (iOS zoom). | `isian.ts:11`; `tabelLatihan.css:23` | 🟡 |
| X-19 | Timer kuis: aria-label berubah tiap 250ms, tanpa peringatan 30 detik, tanpa opsi tambah waktu (WCAG 2.2.1). | `KuisKonsep.tsx:47,123,342` | 🟡 |
| X-20 | Muat ulang atau tutup tab di tengah kuis tidak dijaga `beforeunload`, sehingga jawaban hilang. | `Penjaga.tsx`; `Aplikasi.tsx:208` | 🟡 |
| X-21 | Durasi kuis dihitung dari daftar soal lama setelah "ulangi yang salah". | `KuisKonsep.tsx:104,107` | 🟡 |
| X-22 | "Mode latihan" di dalam halaman Latihan, maksudnya "Mode belajar". "Soal kuis acak" tanpa XP tapi tidak disebutkan. | `snapshot.json`; `SoalKuisBank.tsx:3` | 💡 |
| X-23 | Dropdown Bab/Tingkat: nama aksesibel hanya ringkasan ("Semua bab"), labelnya tidak terhubung. Select di "Soal kuis acak" tanpa gaya (±13px). | `DropdownCentang.tsx:40`; `SoalKuisBank.tsx:59` | 🟡 |

✅ **Yang sudah baik:** pesan kosong Soal acak jelas; keluar dari kuis dan soal hitung dijaga dialog; tidak ada bug skor kuis.

### 5C. Rujukan

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| X-24 | Semua kategori ditulis "{n} dalil", padahal "Kaidah hisab" bukan hukum fikih dan "Keterangan" bukan dalil. "Kitab madzhab 104" adalah jumlah baris rujukan; kitabnya hanya 16. | `Awal.tsx:73`; `Kategori.tsx:27-45` | 🟠 |
| X-25 | Hasil pencarian ayat/kitab hanya menautkan ke halaman kategori, bukan ke itemnya. "{n} hasil" tapi hanya 12 ditampilkan tanpa "lihat semua". Seluruh daftar di `role=status` dibacakan tiap ketikan. | `cari.ts:243`; `Awal.tsx:52-57` | 🟠 |
| X-26 | Chip "Bab 3" memakai nomor bab KB yang ditulis langsung di kode, dan aria-label "Bab KB", bertentangan dengan keputusan tidak menampilkan nomor bab KB. | `Kategori.tsx:72,76` | 🟠 |
| X-02 | Kategori "Masih dikaji · **0** dalil" tetap tampil, isinya daftar kosong tanpa pesan (kunci `rujukan.bab_kosong` ada tapi tidak dipakai). | `Kategori.tsx:23`; `BarisKategori.tsx:146` | 🟡 ✅ |
| X-27 | "Kembali" di halaman tingkat atas selalu ke Belajar; di detail dalil selalu ke akar Rujukan, bukan ke kategori asal. | `Awal.tsx:47`; `DetailDalil.tsx:180` | 🟡 ✅ |
| X-28 | Judul share selalu "Rujukan faraidh". Galat `navigator.share` selain pembatalan ditelan tanpa fallback. | `Kerangka.tsx:126`; `Bagikan.tsx:19` | 🟡 |
| X-29 | PDF kitab dimuat di `<iframe>`, di iOS biasanya hanya halaman pertama. | `PenampilKitab.tsx:216` | 🟡 👀 |

### 5D. FAQ dan Glosarium

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| X-03 | Label "Draf, belum direview tim keilmuan" tampil publik untuk seluruh FAQ (juga di PapanKuis), tanpa menjelaskan konsekuensinya. | `Faq.tsx:33`; `PapanKuis.tsx:58` | 🟠 ✅ |
| X-04 | Placeholder pencarian FAQ di HP terpotong ("mis. anak angkat, wasiat, hu…"). | Visual | 🟡 ✅ |
| X-30 | Deep link `#/faq/<id>` yang tidak ada tidak memunculkan pesan; jumlah hasil pencarian tidak diumumkan. | `Faq.tsx:26-38` | 🟡 |
| X-31 | Glosarium menambahkan "(draf, belum direview)" di setiap entri, berulang. | `Glosarium.tsx:102` | 💡 |
| X-32 | Teks ditulis langsung di kode ("Buka kasus ini?", "Buka"); "← Kembali" tidak berbalik di RTL; istilah campur "Asal masalah" vs "ashl", "wafat" vs "meninggal". | `TombolBukaKasus.tsx:23`; `snapshot.json` | 🟡 |

---

## 6. Bagikan, Peringkat, Notifikasi, Tur, Pengaturan, Mode Arab (diuji langsung)

| ID | Temuan | Sev | Status |
|---|---|---|---|
| V-01 | **Identitas akun tidak konsisten.** Header menampilkan "Masuk dengan Google" (seolah logout), tapi Peringkat menandai "Yang Punya KAI **(kamu)**" lengkap dengan foto Google. Setelah ganti bahasa, header tiba-tiba menampilkan avatar "F" dan "Mulai streak". Status login di UI tidak bisa dipercaya. | 🟠 | ✅ |
| V-02 | Teks pesan Bagikan menulis "Alasan tiap bagian: buka tautan hasil.", padahal **tidak ada tautan** di pesan itu. | 🟠 | ✅ |
| V-03 | Tombol merah "Hapus kasus ini" ada di dalam dialog **Bagikan**: aksi destruktif di tempat yang tidak terduga. Keterangannya "Dihapus dari perangkat ini dan dari akunmu" walau UI sedang logout. | 🟠 | ✅ |
| V-04 | Nominal di Hasil disembunyikan ("Nominal disembunyikan" hanya disebut di teks share), tanpa kontrol di halaman untuk menampilkannya. | 🟠 | ✅ |
| V-05 | Peringkat (tamu): "Minggu ini" kosong ("Belum ada yang mengumpulkan XP minggu ini") padahal tab "Sepanjang waktu" berisi 149 XP. Ajakan masuk hanya tautan bergaris bawah, bukan tombol. Header halaman ini berbeda gaya (putih, penuh, tidak di tengah), dan konten hanya ±40% lebar. | 🟡 | ✅ |
| V-06 | Notifikasi: mengklik satu notifikasi membuat badge 2 menjadi 0 (yang lain ikut dianggap dibaca). "Tandai semua dibaca" dan "Hapus semua" pecah dua baris di kepala panel; scrollbar panel terlihat. Notifikasi pribadi ("Kasus belum selesai") tampil saat UI logout. | 🟡 | ✅ |
| V-07 | Dialog penjaga "Isianmu belum selesai" masih memakai istilah lama "Riwayat hitung". | 🟡 | ✅ |
| V-08 | Label sub-langkah tertulis dobel: "Saudara kakek Kakek dari ayah". | 🟡 | ✅ |
| V-09 | Panel "Gerak dan suara": tanpa judul; pilihan Suara (Otomatis/Nyala/Mati) bertumpuk vertikal di tengah dengan lebar berbeda-beda; tombolnya hanya ikon speaker padahal juga mengatur animasi. "Otomatis (nyala di Belajar dan Latihan)" bisa membunyikan suara tanpa diminta. | 🟡 | ✅ |
| V-10 | Tur langkah 1: "Empat langkah saja", padahal stepper 5 titik. | 🟡 | ✅ |
| V-11 | Tur langkah 2: popover **menutupi** teks abu-abu yang sedang dijelaskan. "Satu pertanyaan sekali", padahal langkah Keluarga menampilkan banyak pertanyaan sekaligus. | 🟡 | ✅ |
| V-12 | Tur langkah 3: sorotan bar bawah terpotong di tepi layar dan popover menimpa tombol "Kembali". Langkah terakhir masih punya "Lewati" di samping "Selesai". | 🟡 | ✅ |
| V-13 | FAB FAQ dan "Laporkan" tidak ikut redup di atas overlay Tur (z-index). | 🟡 | ✅ |
| V-14 | Pohon di Ringkasan wizard dengan 9 orang: teks node sangat kecil, tidak terbaca (bukti visual G-09). | 🟠 | ✅ |
| V-15 | Mode العربية: penghitung kolom "Atur kolom" menjadi "0 dari 0" (mode Indonesia "5 dari 5"). | 🟠 | ✅ |
| V-16 | Mode العربية: teks campur ID/AR membuat tanda baca bidi berantakan ("?Siapa dapat berapa", "orang ٣ Menurut madzhab Syafi'i, dibagi ke.", "Aul / radd'"); angka Arab-Indic bercampur "Rp" Latin; FAB pindah ke kiri dan menimpa tabel. | 🟠 | ✅ |
| V-17 | Navigasi ke `#/` dari Hasil dengan dialog tertutup tidak berpindah halaman (tetap di Hasil). | 🟡 | ✅ 👀 |

---

## 7. Impor, Ekspor, Bagikan, Cetak (audit kode)

### 9A. Bagikan tautan dan privasi

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| S-01 | Status "sedang dibagikan" hanya disimpan di localStorage perangkat pembuat tautan. Akibatnya: (a) kasus yang dihapus di perangkat lain **tidak menghentikan tautan**, sehingga nama dan harta tetap terbuka tanpa batas waktu; (b) perubahan dari perangkat lain tidak terkirim, padahal UI menjanjikan "tampilan mereka ikut diperbarui". | `bagikanLokal.ts:6`; `kasusmu.ts:76`; `Aplikasi.tsx:143` | 🟠 |
| S-02 | "Unduh file kasus" di lembar Bagikan memakai `keJson` (bukan `keJsonDibagikan`), sehingga jangkar diri (`saya`) ikut. Penerima melihat "ayahmu/ibumu" dari sudut pengirim, hal yang sengaja dicegah untuk tautan. | `berkas.ts:7` | 🟠 |
| S-03 | Layar galat menyuruh melampirkan data kasus (nama + harta) ke **GitHub Issues publik**, lewat tautan yang 404 (B-01). "Salin data kasus" tanpa toast; teks "data kasus di bawah" padahal datanya tidak tampil. | `Hasil.tsx:130`; `umum.ts:6` | 🟠 |
| S-04 | Galat simpan tautan menampilkan pesan mentah Supabase ("TypeError: Failed to fetch", "violates check constraint" untuk kasus >200 KB). | `DialogBagikan.tsx:91` | 🟠 |
| S-05 | Belum login: baris "Bagikan tautan" hilang tanpa penjelasan; teks "Masuk dulu untuk membagikan…" sudah ada tapi tidak dipakai. | `Hasil.tsx:580` | 🟠 |
| S-06 | Akses email hanya berlaku untuk **akun Google**, tapi tidak disebutkan. Undangan ke alamat non-Google selalu berakhir di "Akunmu belum diundang". | `email_terverifikasi.sql:8` | 🟠 |
| S-07 | Teks ringkasan tidak memuat tautan walau menulis "buka tautan hasil" (konfirmasi V-02). | `ringkasanTeks.ts:24-32` | 🟠 ✅ |
| S-08 | Tautan tidak pernah kedaluwarsa; isinya semua nama, nominal, tanggal wafat/lahir. Tidak ada opsi "bagikan tanpa nominal/nama", dan konfirmasi tidak menyebut apa yang terlihat. | `kasus.ts:93-96`; `bagikan_kasus.sql:7-16` | 🟡 |
| S-09 | Penerima: kasus versi lebih baru ditampilkan sebagai "Kasus tidak ditemukan… salah ketik". | `KasusDibagikan.tsx:28` | 🟡 |
| S-10 | Setiap ketikan pemilik dikirim setelah 1,5 detik, jadi penerima bisa melihat keadaan setengah jadi; galat pembaruan ditelan. | `Aplikasi.tsx:64,145` | 🟡 |
| S-11 | Slug akses email bebas diketik (misalnya `waris-pak-budi`); anon yang menebak mendapat "perlu masuk", bukan "tidak ada", sehingga keberadaan kasus bocor. | `email_terverifikasi.sql:18` | 💡 |
| S-12 | Gagal memuat pengaturan: form tetap tampil dengan slug acak baru, sehingga menyimpan **mematikan tautan lama** tanpa peringatan. Klik di luar dialog membuang email yang sudah diketik. | `DialogBagikan.tsx:41,103,107` | 🟡 |
| S-13 | Profil → Tautan dibagikan: "Hentikan" langsung tanpa konfirmasi/urungkan; daftar hanya menampilkan slug acak, bukan nama kasus. | `TautanDibagikanSaya.tsx:35` | 🟡 |
| S-14 | Penerima tautan bisa membuka Ekspor (unduh JSON) lewat pohon layar penuh walau header Bagikan disembunyikan. "Salin ke riwayatku" hanya tautan teks dan tetap muncul untuk pemilik (membuat duplikat). | `Hasil.tsx:405,565`; `KasusDibagikan.tsx:47` | 🟡 |
| S-15 | Preview WhatsApp polos: tidak ada `og:title/description/image` (data kasus memang tidak bocor). | `index.html:6` | 💡 |

### 9B. Impor dan ekspor

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| S-16 | Validasi id memakai objek biasa, sehingga kunci seperti `constructor`, `toString`, `__proto__` lolos sebagai id orang. Berkas/tautan rakitan bisa merusak tampilan (bukan polusi prototipe global). | `kasus.ts:226,313,356-363` | 🟡 |
| S-17 | Field tak dikenal ikut terbawa, disimpan, disinkron, bahkan terbagikan publik; panjang nama tidak dibatasi. | `kasus.ts:383,393` | 🟡 |
| S-18 | Tanpa batas ukuran berkas, jumlah orang, maupun digit; perhitungan lintasan eksponensial, sehingga berkas rakitan bisa membekukan tab. | `AwalHitung.tsx:50`; `tanzil.ts:121` | 🟡 |
| S-19 | Pesan galat impor salah sasaran (kode dipakai ulang), membuka id internal ("Data orang o3 rusak"), angka JSON `5000000` ditolak dengan pesan "harus bulat". Empat pesan tidak lewat `t()`. | `kasus.ts:204,227,313,397` | 🟡 |
| S-20 | Berkas dari versi lebih baru mendapat saran terbalik: "Pakai file dari Arif Waris versi ini."; merek ditulis mati (padahal ada mode "Kalkulator Waris"). | `kasus.ts:182` | 🟡 |
| S-21 | HP: `accept="application/json,.json"` membuat JSON dari WhatsApp/Drive (`octet-stream`/`text/plain`) bisa tidak terpilih. Tanpa drag & drop, `file_handlers`, atau `share_target`. | `AwalHitung.tsx:85` | 🟡 👀 |
| S-22 | Round-trip ekspor → impor tidak identik: judul kasus hasil "Ganti nama" **hilang** dari berkas dan tautan. | `Hasil.tsx:382`; `tersimpan.ts:42` | 🟡 |
| S-23 | Format ekspor hanya JSON, teks, dan video `.webm` (tidak bisa diputar di iOS). Tidak ada PDF/gambar. Ada string mati "Ekspor tabel lengkap". | `LangkahDemiLangkah.tsx:117` | 💡 |

### 9C. Cetak dan aksesibilitas dialog

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| S-24 | Cetak pohon: `window.print()` dipanggil sebelum menu tertutup (menu ikut tercetak); overlay fixed + zoom hanya mencetak bagian terlihat; teks putih di latar gelap hilang bila grafik latar mati. Hasil dan tabel tidak bisa dicetak. | `PohonLayarPenuh.tsx:124`; `komponen.css:1244` | 🟠 👀 |
| S-25 | DialogBagikan: tanpa fokus awal, focus trap, atau pengembalian fokus. Dibuka dari lembar Bagikan, fokus jatuh ke belakang modal sehingga Esc tidak bekerja. | `DialogBagikan.tsx:106`; `LembarBagikan.tsx:63` | 🟠 |
| S-26 | Tombol "Selesai"/"Ya, simpan" yang difokus di-unmount, sehingga fokus jatuh ke body. | `DialogBagikan.tsx:182-196` | 🟠 |
| S-27 | Salin otomatis gagal tetap bilang "Tautan aktif. Tinggal kirim."; cek nama offline menampilkan aturan format; dua live region bertabrakan. | `DialogBagikan.tsx:71,157,164,211` | 🟡 |
| S-28 | LembarBagikan tanpa focus trap; `<pre>` pratinjau tanpa label. | `LembarBagikan.tsx:76` | 🟡 |
| S-29 | UX writing: "berkas" vs "file"; menu "Ekspor" membuka lembar "Bagikan hasil ini", dialog berjudul "Bagikan kasus ini"; langkah 2 "Salin tautan… bisa langsung dibagikan" padahal belum aktif; "Yakin mau menyimpan?" generik; konfirmasi memakai kalimat lampau sebelum aksi; hapus "bisa diurungkan" vs "tidak bisa dikembalikan". | `snapshot.json` (`bagikan.*`) | 🟡 |

✅ **Yang sudah baik:**
- Slug acak 16 karakter tanpa bias.
- Tabel bagikan ber-RLS, dibaca hanya lewat RPC.
- Kasus privat dilaporkan "tidak ada".
- "Hentikan" benar-benar menghapus.
- Tidak ada `innerHTML`, jadi nama berisi HTML aman.
- Impor selalu membuka sesi baru, tanpa bentrok id.
- Hash `#/k/…` terjaga setelah login.

---

## 8. Peringkat, XP/Streak, Akun, PWA, Notifikasi (audit kode)

### 8A. Kecurangan XP dan keamanan

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| K-01 | XP pelajaran (10/slug) didapat cukup dengan memanggil endpoint per slug; server tidak memeriksa materi dibaca. | `catat-percobaan/index.ts:82-97` | 🟠 |
| K-02 | Kuis bisa ditebak: respons `{benar}` membocorkan jawaban, dan XP diberikan pada jawaban benar pertama tanpa penalti salah sebelumnya. | `catat-percobaan/index.ts:91,97`; `xp_server.sql:75-81` | 🟠 |
| K-03 | Aturan bonus mandiri ("Periksa salah ≤3") bisa dilewati lewat mode Ujian berulang. | `tangga_bantuan.sql:97-101` | 🟠 |
| K-04 | Jalur `log_kegiatan` (kuis/pelajaran) tanpa batas laju; satu akun bisa menulis baris tanpa batas. | `catat-percobaan/index.ts:46,95` | 🟠 |
| K-05 | `papan_peringkat` terbuka untuk anon dan menghitung ulang XP + streak **semua** pengguna di setiap panggilan; klien memanggilnya setiap muat aplikasi. Rawan DoS, tidak berskala. | `peringkat.sql:185`; `SumberNotifikasi.tsx:126` | 🟡→🟠 |
| K-06 | Hari aktif (+2 XP, streak) terhitung hanya dengan **membuka** soal. Teks UI bilang "Selesaikan satu…". | `xp_server.sql:59-62` | 🟡 |
| K-07 | Mengganti zona waktu profil menghitung ulang seluruh riwayat, sehingga bisa menambal celah streak ke belakang. | `peringkat.sql:59,70,107` | 🟡 |
| K-08 | Klien boleh memilih revisi soal lama yang pernah disetujui, termasuk yang bobot XP-nya lebih tinggi. | `catat-percobaan/index.ts:54-59` | 🟡 |

### 8B. Privasi dan PDP

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| K-09 | Push "Peringkatmu pekan lalu" masih memakai aturan opt-out lama, jadi pengguna yang **tidak ikut** papan tetap diperingkat dan dikirimi. Angkanya juga berbeda dari papan. | `push.sql:48-58` | 🟠 |
| K-10 | Persetujuan push tidak pernah direkam; langganan server dibuat otomatis tiap login bila izin browser sudah granted. Kebijakan menjanjikan persetujuan terpisah. | `SumberNotifikasi.tsx:153`; `perangkat.ts:69-81` | 🟠 |
| K-11 | Tidak ada cara mencabut langganan push di UI, padahal kebijakan menulis "Saat kamu mematikan notifikasi: langganan perangkatmu langsung dihapus." | `ModalProfil.tsx:100-107`; `LonceNotifikasi.tsx:70` | 🟠 |
| K-12 | Papan bisa dibaca **siapa pun di internet** (anon): nama, XP, streak, foto Google. Kebijakan hanya menyebut "pengguna lain"; foto dimuat dari CDN Google. | `peringkat.sql:185`; `Peringkat.tsx:98` | 🟡 |
| K-13 | Opt-in di halaman Peringkat langsung merekam persetujuan tanpa penjelasan; teks penjelas sudah ada di diksi tapi tidak dipakai. | `Peringkat.tsx:36-43` | 🟡 |
| K-14 | Nama tampilan tanpa filter kata kasar/peniruan ("Admin", "Ustadz…"); nama berisi karakter tak terlihat (U+200B) lolos sehingga nama kosong di papan publik. | `ModalProfil.tsx:39`; `peringkat.sql:9` | 🟡 |
| K-15 | Multi-tab: tidak ada `onAuthStateChange`/pendengar `storage`. Logout di tab A, tab B tetap "login" dan data sisanya bisa tergabung ke akun berikutnya. (Kemungkinan terkait V-01.) | `sinkron.ts:25-31,55-62` | 🟡 |
| K-16 | Cek persetujuan gagal-terbuka: kalau `bacaPersetujuan` galat, dialog tidak muncul dan aplikasi dipakai tanpa persetujuan. | `Aplikasi.tsx:100-103` | 🟡 |
| K-17 | Batal/galat login Google (`?error=access_denied`) tidak ditangani, user kembali tanpa pesan. | `Aplikasi.tsx:96` | 🟡 |
| K-18 | Hapus akun tidak mencabut langganan push dan tanpa autentikasi ulang; "Unduh dataku" memanggil `revokeObjectURL` terlalu cepat dan tanpa data email akun. | `ModalProfil.tsx:53-73` | 🟡 |
| K-19 | Kontak kebijakan `cs@arifwaris.com` padahal situs di vercel.app (perlu cek); Google Fonts tidak tercantum sebagai pemroses. | `persetujuan.ts:17`; `index.html:11` | 🟡 |

### 8C. Streak, XP, dan notifikasi (logika)

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| K-20 | `penandaPekan()` mencampur hari lokal dan tanggal UTC, sehingga di WIB sebelum 07.00 pekannya bergeser dan memicu kabar "Peringkatmu pekan lalu" **palsu** di tengah pekan, plus kabar dobel dengan push server. | `SumberNotifikasi.tsx:41,131-144` | 🟠 |
| K-21 | Belajar luring dicatat pada waktu sinkron, bukan waktu kejadian, sehingga streak bisa putus. | `percobaan_soal.sql:21`; `antrean.ts:76-93` | 🟠 |
| K-22 | Dua sumber "peringkat pekan" (lokal vs server) dengan angka berbeda. | `SumberNotifikasi.tsx:121-146` | 🟡 |
| K-23 | XP pekanan terbelah bagi pengguna WITA/WIT (XP konten pakai pekan WIB, hari aktif pakai pekan lokal). | `xp_server.sql:81-85` | 🟡 |
| K-24 | Mengubah tingkat kuis mengubah XP semua orang ke belakang, sehingga XP di header bisa turun tanpa penjelasan. | `peringkat.sql:56-66` | 🟡 |
| K-25 | Ringkasan streak/XP tidak dimuat ulang saat ganti hari atau tab kembali aktif. | `ringkasan.ts:19-24` | 🟡 |
| K-26 | Kartu streak HP menyusun 7 hari dari tanggal perangkat; sebelum 02.00 "kemarin" tampil tercentang padahal belum aktif. | `SapaHP.tsx:60-66` | 🟡 👀 |
| K-27 | Centang push di Profil tampil tercentang walau perangkat belum pernah berlangganan. | `ModalProfil.tsx:101,105` | 🟡 |
| K-28 | Setelah "Hapus semua", pengingat "kasus menggantung" muncul lagi tiap muat halaman. | `SumberNotifikasi.tsx:91-102` | 🟡 |
| K-29 | Peringkat: key React bentrok untuk nama sama; baris diri di luar top-50 tanpa pemisah "…"; "Minggu ini" vs "pekan". | `Peringkat.tsx:79-107` | 💡 |
| K-30 | Tidak ada streak freeze; "+2 XP" tanpa label sumber; tidak ada level. Teks syarat streak dan jendela waktu pengingat (17–19 vs ≥17) tidak seragam. | `StreakKepala.tsx`; `logika.ts:22` | 💡 |

### 8D. PWA dan offline

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| K-31 | **Tidak ada precache.** Offline baru jalan setelah kunjungan daring kedua, padahal kebijakan menyebut "tetap jalan tanpa sambungan". | `public/sw.js:5,12-30` | 🟠 |
| K-32 | Nama cache tetap `arif-waris-v1`, aset lama tidak dibersihkan (cache membengkak tiap deploy); URL `/?code=…` OAuth ikut di-cache; font Arab tidak di-cache. | `sw.js:3-38` | 🟡 |
| K-33 | Tidak ada indikator luring; pembaruan via `skipWaiting` tanpa pemberitahuan; tab lama bisa gagal memuat chunk setelah deploy dan diam-diam jatuh ke "layanan akun tidak tersedia". | `sw.js:5`; `klien.ts:15-19` | 🟡 |
| K-34 | Manifest: nama "Kalkulator Waris" (bukan Arif Waris); tanpa `id`, `shortcuts`, `screenshots`; `orientation: portrait` mengunci tablet/desktop; ikon maskable sama dengan `any`; apple-touch-icon 192px; tanpa panduan pasang iOS. | `manifest.webmanifest`; `index.html:10` | 🟡 |
| K-35 | Handler push mengabaikan `tag`, melempar galat bila payload bukan JSON, dan `navigate()` bisa ditolak. | `sw.js:41-55` | 🟡 |

✅ **Yang sudah baik:**
- Penilaian soal dan XP dihitung di server.
- Ada idempotensi di `catat_percobaan`.
- Papan sudah opt-in.
- Versi kebijakan naik sehingga minta setuju ulang.
- Hapus akun lewat edge function dengan cascade dan konfirmasi ketik.
- Izin notifikasi hanya diminta lewat klik.

---

## 9. AMIN, Tur, Pengaturan, Keamanan, SEO/Performa, Galat global (audit kode)

**Kenapa tamu tidak melihat AMIN:**
- Tamu sebenarnya tetap melihat ikon AMIN. Saat dibuka, panel hanya menampilkan ajakan masuk, karena koin AMIN terikat ke akun.
- AMIN hilang total hanya dalam tiga keadaan: saklar `pengaturan_fitur.amin` mati (bawaannya mati), env Supabase kosong, atau saklar gagal dibaca saat halaman dimuat (`saklar.ts:21-25`).

**Yang sudah baik:**
- Tidak ada `innerHTML` atau `eval`. Jawaban AI dirender sebagai teks.
- Tautan dari AMIN hanya dari daftar putih. Server menolak jawaban yang berisi URL, HTML, atau angka yang tidak ada di sumber.
- Ada penyaring prompt injection. Prompt sistem memuat "Ini bukan fatwa".
- Kunci API hanya di server.
- Ada batas koin dan permintaan per hari, plus batas token.
- Konteks halaman dipangkas tanpa izin, dan nama orang ditolak.
- 31 tabel memakai RLS, fungsi `SECURITY DEFINER` memakai `search_path`, dan tidak ada secret yang ter-commit.
- Ada error boundary.

### 10A. AMIN

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| M-01 | Menu sorot "Salin" dan "Tanya AMIN" hanya bereaksi pada `onPointerDown`, jadi **tidak bisa dipakai lewat keyboard**. Esc juga tidak menutupnya. | `MenuSorot.tsx:29-36` | 🟠 |
| M-02 | Disclaimer "Bukan fatwa" baru muncul di kaki jawaban, dan hanya untuk cakupan waris. Tidak ada peringatan "jawaban AI bisa keliru" atau "jangan tulis nama/nominal", padahal kebijakan privasi mengandalkan itu. | `PanelAmin.tsx:95`; `JawabanAmin.tsx:48` | 🟡 |
| M-03 | Kebijakan privasi hanya menyebut DeepSeek, padahal ada penyedia cadangan (contoh: Qwen). | `.env.example:6-7`; `penyedia.ts:312` | 🟡 👀 |
| M-04 | Tanpa timeout dan tombol batal di klien; bisa menggantung sampai 60 detik di "AMIN sedang menyusun jawaban…". | `Amin.tsx:103` | 🟡 |
| M-05 | Draf pertanyaan hilang saat panel tertutup otomatis (kartu soal terlihat, pindah halaman, Esc). | `Amin.tsx:81`; `PanelAmin.tsx:39` | 🟡 |
| M-06 | Di HP, membuka panel langsung memunculkan keyboard dan menutupi lembar; `scrollIntoView` bisa ikut menggulir halaman di belakang. | `PanelAmin.tsx:43-45` | 🟡 👀 |
| M-07 | Mode ar: jawaban berbahasa Indonesia tanpa `dir="ltr" lang="id"`, sehingga tanda baca bisa terbalik. | `JawabanAmin.tsx:26` | 🟡 |
| M-08 | Batas biaya hanya per pengguna; banyak akun Google bisa melipatgandakan biaya. Tidak ada plafon global harian. | `logika.ts:28-33` | 💡 |
| M-09 | Markdown (`**tebal**`) bisa tampil mentah. Jempol tetap tampak aktif walau penyimpanan gagal. Kolom tulis tidak tumbuh mengikuti isi dan memotong tempelan >1000 karakter diam-diam. | `logika.ts:590`; `Amin.tsx:111,124`; `PanelAmin.tsx:85` | 💡 |
| M-10 | Prompt sistem menyebut aplikasi "Platform Waris", sehingga model bisa memperkenalkan diri dengan nama itu. Rute `#/amin` tetap terbuka saat saklar mati. Ringkasan kasus milik orang lain (`#/k/`) ikut dikirim ke AI atas izin penonton. | `logika.ts:398`; `kartuKonteks.ts:241` | 💡 |

### 10B. Keamanan

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| M-11 | `vercel.json` tanpa header keamanan: tidak ada CSP, `frame-ancestors`/X-Frame-Options (rawan **clickjacking**, termasuk alur hapus akun), Referrer-Policy, maupun Permissions-Policy. Token sesi disimpan di localStorage, jadi XSS apa pun kelak bisa mencurinya. | `vercel.json`; `klien.ts:17` | 🟠 |
| M-12 | Tautan dari konten (`kitab.tautan`, `cheatsheet.tautan`) dirender sebagai `href` tanpa batasan skema; `javascript:` lolos validasi. Butuh akun penulis/admin, saat ini nilainya kosong. | `skema.ts:167,179`; `KartuDalil.tsx:73` | 🟡 |
| M-13 | CORS jatuh ke `'*'` bila `AMIN_ORIGIN` kosong; `catat-percobaan`, `ai-bantu`, dan `hapus-akun` selalu `'*'` (risiko rendah karena autentikasi memakai bearer token). | `amin/index.ts:10`; `hapus-akun/index.ts:8` | 🟡 |
| M-14 | `esbuild@0.21.5` terkena advisory dev server (hanya saat pengembangan). | `pnpm-lock.yaml:2377` | 💡 |

### 10C. SEO, performa, boot

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| M-15 | Routing hash (`#/`), jadi **hanya beranda yang bisa diindeks**; materi, FAQ, dan glosarium tak terlihat mesin pencari. Tidak ada meta description, OG, Twitter card, robots.txt, sitemap, atau canonical. | `index.html`; `public/` | 🟠 |
| M-16 | Bundel awal kemungkinan berat: `snapshot.json` 772 KB diimpor statis; semua layar diimpor statis (tanpa lazy per rute); render menunggu `bacaCache()` sampai 1,5 detik; `#akar` kosong tanpa kerangka. | `sumber.ts:8`; `Aplikasi.tsx:22-52`; `main.tsx:36` | 🟠 👀 |
| M-17 | Font Arab dari Google Fonts memblokir render untuk **semua** pengguna (juga mode id), tidak tersedia offline, dan Google tidak tercantum sebagai pemroses. Gaya Kufi kurang terbaca untuk dalil berharakat. Font lokal masih TTF ±173 KB. | `index.html:11-12`; `font.css:2` | 🟡 |
| M-18 | Kalau chunk aplikasi gagal dimuat (404 setelah deploy, jaringan putus), muncul **layar putih tanpa pesan** karena gagal sebelum error boundary terpasang. | `main.tsx:37-38` | 🟡 |
| M-19 | Supabase lambat/mati saat boot: pengguna yang sudah login tampil seperti tamu tanpa pesan. Kemungkinan penyebab V-01. | `sinkron.ts:43-46`; `Aplikasi.tsx:94` | 🟡 |
| M-20 | Mode ar: `lang`/`dir` baru dipasang setelah render pertama, sehingga tata letak sempat LTR sesaat. | `Aplikasi.tsx:156-160` | 🟡 |

### 10D. Tur, pengaturan, bahasa

| ID | Temuan | Bukti | Sev |
|---|---|---|---|
| M-21 | **Ganti bahasa memuat ulang halaman.** Isian kuis hilang tanpa peringatan; di wizard muncul dialog `beforeunload`; kalau dibatalkan, preferensi sudah tersimpan duluan sehingga tampilan jadi campuran. | `Kepala.tsx:45` | 🟠 |
| M-22 | Tur (z 70-72) di atas semua modal, termasuk dialog persetujuan privasi, dan muncul otomatis. | `komponen.css:106,154,408` | 🟡 👀 |
| M-23 | Satu Esc menutup modal, panel AMIN, dan Tur sekaligus (listener di `document` tanpa tumpukan lapisan). | `PanelAmin.tsx:48`; `Tur.tsx:37`; `Dialog.tsx:33` | 🟡 |
| M-24 | Tur: label "Selesai"/"Lanjut" ditulis mati; tanpa `aria-modal` atau focus trap; fokus tidak kembali; klik tirai langsung mengakhiri tur dan menandainya sudah dilihat. | `Tur.tsx:48,55,63` | 🟡 |
| M-25 | Tur macet bila sasaran tidak terlihat atau user menekan Back di tengah tur, sehingga tombol "Tur singkat" mati sampai muat ulang. Posisi popup mengasumsikan tinggi 180px (bandingkan V-11/V-12). | `Tur.tsx:42,72-90` | 🟡 |
| M-26 | Saklar "Animasi" diabaikan oleh gerak berbasis JS (cahaya hero mengikuti kursor, smooth scroll, angka berjalan). | `sorotan.ts:19`; `DaftarIsi.tsx:32` | 🟡 |
| M-27 | Radio suara tanpa navigasi panah; font memakai px sehingga pengaturan ukuran teks browser diabaikan; suara bawaan "nyala di Belajar/Latihan". | `KontrolTampilan.tsx:35`; `tampilan.ts:44` | 💡 |

---

## 10. Prioritas perbaikan

### P0: kerjakan dulu (merusak data, privasi, atau alur inti)
1. **H-04** Wizard buntu di pertanyaan paman (penghitung 0, tanpa Ya/Tidak).
2. **H-27** Isian uang: "1.500.000,00" menjadi 100× lipat.
3. **X-05** Data dikirim ke server sebelum persetujuan privasi; menolak menghapus data tamu.
4. **B-01 / S-03** Tautan Laporkan 404, dan layar galat menyuruh menempel nama + harta ke GitHub publik.
5. **G-01–G-03** Header bertumpuk di 721–1179px, saat AMIN terbuka, dan di PWA.
6. **S-01** Tautan bagikan tidak berhenti saat kasus dihapus di perangkat lain (nama + harta tetap publik).
7. **K-09, K-10, K-11** Push: non-peserta diperingkat, persetujuan tidak direkam, langganan tidak bisa dicabut (melanggar teks kebijakan).
8. **V-01 / K-15 / M-19** Status login di UI tidak konsisten (tampil tamu tapi "(kamu)" di papan).

### P1: alur dan kepercayaan
6. **H-28, H-29, H-32, X-06, X-07** Model simpan/hapus/sinkron: kasus terhapus hidup lagi, autosave masuk Tersimpan, logout menghapus data, status benar berbalik.
7. **H-31, H-16, H-06, H-33** Hasil tampil "Pasti" padahal data belum lengkap atau Ayah "Belum tahu".
8. **H-07, H-08, H-09** Wizard menanyakan kerabat yang sudah terhalang; error sebelum disentuh; penghitung naik.
9. **H-30, H-17** Label madzhab: kaki halaman selalu Syafi'i; "Bandingkan" ternyata "Pilih".
10. **P-04, P-05** XP tidak masuk diam-diam; tidak ada umpan balik pelajaran selesai.
11. **G-06, H-20, H-21** Scroll horizontal dan tabel sempit di HP.
12. **G-15–G-19** Konsolidasi FAB menjadi satu tombol "Bantuan".
12a. **S-02, V-02/S-07, V-03, S-04, S-05, S-06** Bagikan: unduhan memuat jangkar diri, teks tanpa tautan, tombol Hapus di dalam lembar Bagikan, galat mentah, syarat akun Google tidak disebut.
12b. **K-01–K-04** Kecurangan XP (farm pelajaran, tebak kuis, akali bonus Ujian, tanpa batas laju).
12c. **K-20, K-21, K-31** Notifikasi "peringkat pekan lalu" palsu, streak putus saat luring, offline tidak jalan di kunjungan pertama.
12d. **M-11** Header keamanan (CSP, frame-ancestors).
12e. **M-21** Ganti bahasa memuat ulang halaman dan membuang isian.
12f. **M-01** Menu sorot AMIN tidak bisa dipakai lewat keyboard.

### P2: tampilan dan konsistensi
13. **G-09–G-11, H-14 dkk.** Keterbacaan pohon ahli waris.
14. **B-04, B-05, B-06** Logika kartu "Mulai dari mana?".
15. **X-11, X-12, X-24** Angka dan label yang menyesatkan (1,18 juta soal, "n dalil", empat fitur acak).
16. **G-20, X-14, G-24** Input <16px dan tap target kecil.
17. **L-01** Tata ulang "Tentang ARIF"; grid bolong (B-09, H-01, X-01).
18. **Glosarium istilah UI** (W-11, P-07, H-45, X-32) dan register bahasa (H-25, H-46, P-22).

### P3: aksesibilitas dan i18n
19. Fokus dan dialog (H-36, H-47, P-09), tabel hasil (H-37), label tanpa nama (H-24).
20. Mode العربية dan RTL (B-08, P-08, P-23, G-28).

---

## Log audit

| Tanggal | Cakupan | Cara |
|---|---|---|
| 5 Des 2026 | Beranda | Visual 1461/390 + audit kode |
| 6 Des 2026 | Responsif global, header, AMIN, PWA, pohon, FAB, scrollbar | Visual 360/768/1024 semua halaman + audit kode |
| 6 Des 2026 | ArifLab: wizard dan Hasil diuji langsung (input ekstrem, status "Belum tahu", Back, HP 360) | Visual + audit kode |
| 6 Des 2026 | Belajar & Materi (55 pelajaran, 16 sampel dibaca) | Audit kode |
| 6 Des 2026 | Latihan, Kuis, Rujukan, FAQ, Glosarium, Akun, Notifikasi | Audit kode + visual |

| 6 Des 2026 | Peringkat, notifikasi, panel Gerak & suara, Tur, dialog Bagikan, mode العربية | Uji visual |
| 6 Des 2026 | Impor/ekspor/bagikan/cetak; Peringkat/XP/akun/PWA/push; AMIN/Tur/keamanan/SEO/boot | Audit kode (3 agent paralel) |

**Belum dicakup:**
- AMIN dalam keadaan terbuka. Saklar/akun di tab uji belum memunculkannya.
- PWA standalone dan keyboard di perangkat asli.
- Hasil cetak nyata.
- Alur login/logout Google end-to-end.
- Ukuran bundel hasil `vite build`.
- Uji impor dengan berkas rakitan.
