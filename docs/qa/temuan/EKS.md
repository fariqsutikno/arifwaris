# Temuan EKS: audit eksternal "Audit Pembahasan Arif Waris" (PB-01..PB-28) dicocokkan ke laporan v2

Sumber: tiga laporan audit eksternal bertanggal 8 Desember 2026 (commit dasar `3fb3a83`, Chrome 158, tanpa login): laporan utama PB-01..PB-15, lanjutan PB-16..PB-22, lanjutan 02 PB-23..PB-28. Isi laporan diperlakukan sebagai data. Pencocokan dilakukan terhadap `docs/qa/laporan-qa-v2.md` sebelum penambahan EKS; butir "Belum" dan "Sebagian" dicek cepat di kode (hanya dibaca, tidak diubah) lalu masuk laporan v2 dengan kolom Asal `EKS-PB-xx`.

## Ringkasan

**28 temuan: 12 sudah tercakup, 8 sebagian, 8 belum tercakup.** Pada pembacaan cepat, semua 16 butir "sebagian" dan "belum" masih ada di kode (berkas disebut di kolom Status). Hasilnya **16 butir baru** di v2: 🔴 0, 🟠 12, 🟡 4, 💡 0 (HSL-180..HSL-189, LAT-020..LAT-025). Dua belas butir "sudah" diberi tanda `EKS-PB-xx` di kolom Asal butir v2 terkait.

Catatan severity: auditor eksternal menilai PB-01, 02, 03, 06, 10, 12, 16, 19, 21, 22, 24, 26, 27 sebagai "Tinggi". Butir v2 yang sudah ada tetap pada severity v2; butir baru memakai skala v2 dan tidak ada yang 🔴 (semuanya punya jalan keluar, atau mengenai penjelasan dan bukan buntu atau hitungan mesin). PB-06 butuh keputusan peninjau fikih sebelum redaksi diubah.

## Tabel pencocokan

| ID eksternal | Ringkas | Status |
|---|---|---|
| PB-01 | Dialog penjelasan orang terbuka di balik layar Langkah demi langkah (z-index) | Sudah tercakup: **HSL-177** (modal `z-index:auto` di bawah dialog 1000; ditandai EKS-PB-01) |
| PB-02 | Isi penjelasan orang meluap ke samping di HP (blok "Dasar" jadi berdampingan, 567 px di 358 px) | Sudah tercakup: **HSL-032** (EKS-PB-02; akar kelas `.dasar` bersama materi.css belum tercatat di sana, ikut dicatat sebagai petunjuk perbaikan oleh pemilik kode) |
| PB-03 | "Sembunyikan nominal" tetap menampilkan Rp di narasi Teks, rumus, papan dan takarir Sinema | Sudah tercakup: **HSL-055** (EKS-PB-03) |
| PB-04 | Escape saat tooltip istilah terbuka menutup seluruh pembahasan, fokus jatuh ke body | Belum tercakup → **HSL-180** (`Tooltip.tsx:42` dan `LangkahDemiLangkah.tsx:136` sama-sama menangani Escape tanpa `stopPropagation`; ada di kode) |
| PB-05 | Judul tahap terpotong di 360 px (Teks dan Sinema, kolom 105 px) | Sudah tercakup: **HSL-062** (judul terpotong di 390; EKS-PB-05; 360 dan Sinema satu akar CSS) |
| PB-06 | Narasi "Harta yang dibagi" mulai dari biaya jenazah, kuis menilai hak yang melekat pada barang (gadai) didahulukan; sepertiga wasiat tanpa "dari sisa" | Sebagian: **HSL-179** hanya mencatat "1/3 dari apa"; urutan narasi vs kuis vs KB 1.4 belum tercatat → **HSL-184** (ada di kode: `harta.dasar`, `TEKS_KEWAJIBAN.urutan` mulai `tajhiz`) |
| PB-07 | Tahap cek jumlah berakhir "Pas, tidak perlu penyesuaian" lalu tashih mulai tanpa jembatan; "jatah" tak dikaitkan ke bobot 2:1 | Belum tercakup → **HSL-181** (kalimat ada di `snapshot.json`) |
| PB-08 | Pesan terkunci Soal Hitung menyebut kartu "Jawabanmu" (judul sebenarnya "Tabelmu") dan "membuka jawabannya" tanpa jalur | Belum tercakup → **LAT-022** (`KartuLangkah.tsx:81-85`: `hitung.jawabanmu`) |
| PB-09 | Diagram tashih (3 potong per kotak, 21 potong) tampil sejak langkah 1, sebelum dijelaskan; kotak vs potong | Sebagian: **HSL-053** (pohon menampilkan jawaban akhir di tahap lain), **HSL-102** (satuan kotak/potong), **HSL-178** (kalimat "dipotong 3"); diagram tashih yang mendahului penjelasan belum tercatat → **HSL-182** |
| PB-10 | Klik "Lihat di halaman Rujukan" dari pembahasan memunculkan dialog "Tinggalkan Lab Hitung?" di belakang layar pembahasan | Belum tercakup → **HSL-183** (`Penjaga.tsx` menangkap klik; lapisan dialog `z-index:60` di bawah pembahasan 1000; satu akar dengan HSL-177) |
| PB-11 | Sinema terus maju saat panel pohon dibuka (lewat Lainnya) | Sudah tercakup: **HSL-098** (putar otomatis jalan di belakang Lainnya dan lapisan Pohon/Tabel; H3-009; EKS-PB-11) |
| PB-12 | Shift+Tab di pembahasan membawa fokus ke tombol FAQ di halaman belakang; Enter membuka FAQ | Sudah tercakup: **HSL-042** (tanpa jebakan fokus; EKS-PB-12) |
| PB-13 | Mode Arab: narasi, judul, kontrol, takarir tetap Indonesia tanpa penanda; titik akhir di sisi kiri | Sudah tercakup: **HSL-015** (klaim terjemahan Arab) dan **VIS-012** (bidi); ditandai EKS-PB-13 pada HSL-015 |
| PB-14 | Kuis mode ujian: soal waktu habis berlabel "Salah" dan tombol "Ulangi yang salah", skor tak membedakan "Tidak dijawab" | Sebagian: **LAT-001** (soal kosong dihitung salah) hanya soal konfirmasi "Selesaikan"; label ringkasan dan butir belum tercatat → **LAT-023** (`KuisKonsep.tsx:245` `salah = jumlah - benar`) |
| PB-15 | "Kenapa begitu?" pada langkah urutan hak hanya menautkan batas wasiat (R01-4), bukan urutan; identitas teknis hadis tampil | Sebagian: **HSL-013** mencatat kode mentah; rujukan yang tak cocok klaimnya belum tercatat → **HSL-185** (`skrip.ts:56` memetakan ke R01-4, KB menaruh urutan biaya jenazah di R01-1) |
| PB-16 | Back dari Rujukan (dibuka lewat "Buka di Rujukan" di pembahasan kuis) mengembalikan layar ke "Mulai kuis", skor dan rincian hilang | Sebagian: **LAT-002** (sesi kuis hanya di memori, F5); jalur Back dari Rujukan belum tercatat → **LAT-024** (`ChipDalil.tsx:43` mengganti rute) |
| PB-17 | Menutup lalu membuka ulang Langkah demi langkah mengulang dari tahap 1 langkah 1 | Belum tercakup → **HSL-187** (`LangkahDemiLangkah.tsx:41` `useState(0)`, komponen dipasang ulang) |
| PB-18 | Muat ulang soal hitung selesai (H-16, H-05) membuka ringkasan, tabel koreksi jawaban pelajar hilang | Sebagian: **LAT-006** (keadaan bantuan hilang saat muat ulang); hilangnya tabel perbandingan jawaban di soal selesai belum tercatat → **LAT-025** (`Aplikasi.tsx` `pulihDariSoal`) |
| PB-19 | Pohon sudah 3/8 dan Rp90 jt untuk suami sementara narasi/tabel tahap "Bagian awal" menulis 1/2 | Sebagian: **HSL-053** (pohon memuat jawaban akhir di tahap "Siapa yang mewarisi"); tahap "Bagian awal" dan konflik 1/2 vs 3/8 belum tercatat → **HSL-186** (`Pohon.tsx:66` memakai `ringkasan.penyebut` akhir) |
| PB-20 | Kontrol "Fardh/Saham" hanya mengubah format pecahan akhir (3/8 tetap), bukan bagian awal | Sudah tercakup: **HSL-028** ("Fardh" menampilkan pecahan akhir; EKS-PB-20) |
| PB-21 | Panduan tabel "Tanpa tashih: asal masalah akhir sama dengan asal masalah" salah bila ada 'aul (H-16: 6 → 7) | Belum tercakup → **LAT-021** (kalimat ada di `snapshot.json`) |
| PB-22 | Latihan H-14 (akdariyyah): kolom Bagian menampilkan 2/3 dua kali (kakek, saudari) seolah dua hak terpisah, "bersama" hanya di kolom saham | Sebagian: **HSL-005** (label "2/3 bagian tertentu" di tabel Hasil) dan **HSL-125** (sel gabungan Sinema); tabel isian Latihan belum tercatat → **LAT-020** |
| PB-23 | Silang merah melintasi nama dan alasan ahli waris terhalang di langkah pertama | Sudah tercakup: **HSL-118** (EKS-PB-23) |
| PB-24 | Rumus per orang `14/24 × Rp120.001.500 = Rp70.000.000` padahal perkalian Rp70.000.875 (nominal sudah dibulatkan) | Belum tercakup → **HSL-188** (`orang.ts:158-165` memasang `orang.nominal` yang sudah dibulatkan) |
| PB-25 | Opsi pembulatan Rp1 berkata "Pas sampai rupiah terakhir" padahal bisa menyisakan Rp1 | Belum tercakup → **HSL-189** (`konten/harta.ts:21`) |
| PB-26 | Penerima Rp0 (ashabah tanpa sisa, Hanbali H-13) berstatus "Menerima bagian" dan dihitung penerima | Sudah tercakup: **HSL-006** (kasus B17 identik; EKS-PB-26) |
| PB-27 | Rujukan K07-1 "belum tersedia di KB" pada penjelasan Hanbali | Sudah tercakup: **HSL-007** (EKS-PB-27) |
| PB-28 | Dialog madzhab: Escape pertama tak menutup karena fokus masih di pemicu, fokus akhir di body | Sudah tercakup: **VIS-005** (Esc tak menutup dialog madzhab), **HSL-017** dan **HSL-026** (fokus); ditandai EKS-PB-28 pada VIS-005 |

## Hitungan

| Status | Jumlah | ID eksternal |
|---|---|---|
| Sudah tercakup | 12 | PB-01, 02, 03, 05, 11, 12, 13, 20, 23, 26, 27, 28 |
| Sebagian | 8 | PB-06, 09, 14, 15, 16, 18, 19, 22 |
| Belum tercakup | 8 | PB-04, 07, 08, 10, 17, 21, 24, 25 |
| **Jumlah** | **28** | |

## Butir baru di v2

| ID v2 | Sev | Dari |
|---|---|---|
| HSL-180 | 🟠 | EKS-PB-04 |
| HSL-181 | 🟡 | EKS-PB-07 |
| HSL-182 | 🟠 | EKS-PB-09 |
| HSL-183 | 🟠 | EKS-PB-10 |
| HSL-184 | 🟠 | EKS-PB-06 |
| HSL-185 | 🟠 | EKS-PB-15 |
| HSL-186 | 🟠 | EKS-PB-19 |
| HSL-187 | 🟡 | EKS-PB-17 |
| HSL-188 | 🟠 | EKS-PB-24 |
| HSL-189 | 🟡 | EKS-PB-25 |
| LAT-020 | 🟠 | EKS-PB-22 |
| LAT-021 | 🟠 | EKS-PB-21 |
| LAT-022 | 🟠 | EKS-PB-08 |
| LAT-023 | 🟠 | EKS-PB-14 |
| LAT-024 | 🟠 | EKS-PB-16 |
| LAT-025 | 🟡 | EKS-PB-18 |
