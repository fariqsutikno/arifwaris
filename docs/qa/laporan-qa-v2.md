# Laporan QA v2: Arif Waris (kalkulator dan laboratorium faraidh)

| | |
|---|---|
| **Aplikasi** | `apps/web` (Arif Waris), dijalankan lokal di `localhost:5173-5176` |
| **Tanggal uji** | 11 Desember 2026 |
| **Penguji** | Dua puluh agen: C1 (copywriting, kode), K1 (Latihan, Belajar, Beranda, PWA, kode), L1 dan L1b (Lab: pintu dan wizard), L2 (Hasil), L3 dan L3b (Periksa, kasus khusus, Kasusmu, Bagikan, contoh), S1 (keamanan, kode + katalog Supabase), V1 (sapuan visual), **G2** (konsistensi gaya Logivo, probe `getComputedStyle` 1440 dan 390 + kode), **L4** (Lab Hitung menyeluruh: 22 jenis ahli waris, kondisi, harta, kombinasi, 1024×768), **W1** (perjalanan kunci tiga persona: awam di HP 390, pelajar 1440, konsultan 1024), **G1** (PWA di build produksi `localhost:4173`), **R1** (cek ulang butir v1 + menu simpul pohon, Tur, halaman pendukung 360, Hasil 1024), **B4** (kasus buntu kakek/nenek wafat LAB-001 pada matriks jalur × variasi di 390 dan 1440 + Belajar satu materi lengkap: 1-1 dan 5-1, kuis konsep), **S2** (backend lebih dalam: RLS, fungsi SQL, edge function, privasi PDP, kecurangan e-learning; kode + katalog Supabase), **M1** (55 materi dan kuisnya, kode dan berkas), **X1** (uji perusakan: isian, penyimpanan, impor, URL, multi-tab), **H1** (Tampilan Sinema di Hasil dan semua tabel; 1440, 1024, 390, 360 dan lanskap 844×390), **P1** (pohon keluarga di semua tempat dan inventaris semua tombol, tautan, aksi; 1024 dan 390) |
| **Cara uji** | Sebagai **tamu** (tanpa login). Browser untuk L1, L1b, L2, L3, L3b, L4, G2, V1, W1, G1, R1, B4; **tanpa browser** (hanya kode dan teks) untuk C1, K1, S1, S2, M1; X1 memakai browser dev (`127.0.0.1:5175`). Bukti: ✅ terlihat di layar, 🧾 `file:baris`, 👀 belum pasti |
| **Dasar angka fikih** | Hanya `docs/kb/16_kasus_uji.md` dan `docs/kb/18_matriks_khilaf.md` |
| **Bahan pembanding** | `laporan-qa-v1.md`, `_artikel-v3.2.md` (klaim laboratorium), `_brief-agen.md` |
| **Penyusun** | Penggabungan dua puluh berkas `docs/qa/temuan/*.md`; duplikat antaragen digabung dan ID asal disebut |

> **Catatan keamanan penting.** Rahasia `x-cron` untuk pengiriman push pernah tampil di keluaran audit S1 (hasil `select command from cron.job`). Anggap **sudah terekspos**: putar (rotasi) `CRON_RAHASIA` di Supabase, perbarui jadwal cron dan fungsi `kirim-push`, lalu simpan nilainya di Vault. Lihat SEC-001 dan bagian 6. Laporan ini tidak memuat nilainya.

---

## 1. Ringkasan Singkat

### 1.1 Jumlah temuan

Sebelum digabung ada **±830 temuan mentah** dari dua puluh agen. Setelah duplikat antaragen digabung dan butir 🟡/💡 yang sejenis dikelompokkan, laporan ini memuat **388 butir** (🔴 dan 🟠 hampir semuanya satu baris sendiri; 🟡/💡 sering mewakili beberapa temuan mentah, ID asalnya tercatat di kolom "Asal").

| Prioritas | Artinya | Jumlah butir |
|---|---|---|
| 🔴 **Tinggi** | Rusak, data salah, menyesatkan, celah, atau buntu. Perbaiki lebih dulu. | **12** |
| 🟠 **Sedang** | Mengganggu alur, ada jalan keluar. | **186** |
| 🟡 **Rendah** | Kurang rapi atau kurang nyaman. | **157** |
| 💡 **Peluang UX** | Bukan bug; saran dengan alasan perilaku pengguna. | **33** |

Verifikasi 🔴: dari **18 temuan 🔴 mentah**, **10 tetap 🔴**, **4 digabung** ke butir lain (L1-051, L3-023, L3-073 ke LAB-001; L2-005 ke LAB-003), dan **4 diturunkan** karena bukti kode tidak sekuat klaim: K1-091 (PWA-001, 👀 belum dibuktikan), L3-001 (PRK-001, hanya terbukti pada berkas impor; wizard punya pertanyaannya), L2-001 (HSL-003, ada jalan lewat wizard), L2-004 (HSL-004, banding madzhab ada di mode Belajar).

**Penambahan G2 dan L4 (11 Desember 2026, sore):** dua agen tambahan menyumbang 68 temuan mentah (G2 konsistensi gaya Logivo 34, L4 Lab Hitung menyeluruh 34; tidak ada 🔴). Sebanyak 12 digabung ke butir lama (tercatat di kolom Asal), sehingga **56 butir baru**: 🟠 21, 🟡 29, 💡 6. L4 menambah 27 butir LAB-052..LAB-078 (bagian 5.1); G2 menambah 29 butir GAY-001..GAY-029 (bagian 5.11).

**Penambahan W1, G1, R1 (11 Desember 2026, malam):** tiga agen tambahan menyumbang 47 temuan mentah (W1 perjalanan tiga persona 20, G1 PWA di build produksi 11, R1 cek ulang v1 dan sisa area 16; baris W1-021 hanya penanda lubang cakupan dan tidak dihitung). Sebanyak 13 digabung ke butir lama (W1-003, 007, 008, 009, 013, 015, 016, 017 dan G1-003, 007, 008, 010, 011; tercatat di kolom Asal), sehingga **34 butir baru**: 🔴 1 (LAB-079, diverifikasi langsung di `komponen.css:1206`), 🟠 10, 🟡 18, 💡 5. Satu butir dipindah: **PWA-001 turun dari 🟠 ke 🟡** karena G1 membantah premis chunk lazy per rute. Dua butir PWA sebagian terbantah (PWA-002: rute luring jalan setelah kunjungan ke-2; PWA-005: ikon maskable aman, nama manifest disengaja). Butir v1 yang dicek ulang R1 tercatat di Lampiran A (90 ID).

**Penambahan B4 (12 Desember 2026):** satu agen tambahan menyumbang 29 temuan mentah bernomor (B4-001..013 jalur kasus buntu; B4-020..035 Belajar dan kuis; header berkas B4 menulis 31, hitung ulang per baris = 29) beserta 13 test case matriks jalur × variasi (TC-B4-A1..A13). Sebanyak 13 digabung ke butir lama (B4-001, 002 ke LAB-001; B4-004 ke LAB-030; B4-006, 007 ke LAB-007; B4-008 ke PRK-007; B4-011 ke CPY-018; B4-012 ke LAB-038; B4-013 ke LAB-006; B4-020 ke BLJ-003; B4-021 ke BLJ-002; B4-023 ke LAT-004; B4-027 ke BLJ-006; tercatat di kolom Asal), sehingga **16 butir baru**: 🔴 0, 🟠 6, 🟡 8, 💡 2 (LAB-087..089, BRD-019, BLJ-007..016, LAT-015..016). **LAB-001 dikonfirmasi B4 (390 dan 1440)** dengan akar masalah di kode (dua daftar `BAGIAN_YA_TIDAK` tak sinkron) dan matriks jalur × variasi (bagian 5.1). B4 juga mengonfirmasi LAB-002 (sebagian), LAB-026 dan LAB-079 di 390 dan 1440. Tidak ada 🔴 baru.

**Penambahan S2, M1, X1 (12 Desember 2026, kemudian):** tiga agen tambahan menyumbang 70 temuan mentah (S2 backend, privasi, dan integritas 15; M1 55 materi dan kuisnya 34; X1 uji perusakan 21). Sebanyak 26 digabung ke butir lama (S2-008 ke SEC-008, S2-009 ke SEC-002, S2-010 ke PWA-004; M1-001, 008, 033 ke BLJ-010, M1-002 ke BLJ-006, M1-003 ke SEC-003, M1-004 ke SEC-017, M1-005 ke BLJ-009, M1-013 dan 029 ke BLJ-005, M1-014 ke BLJ-003, M1-016 ke BLJ-004, M1-023 ke BLJ-002; X1-002 ke LAB-014, X1-004 dan 005 ke SEC-005, X1-008 ke BRD-019, X1-011..013 ke LAB-003, X1-015 ke LAB-018, X1-016 ke LAB-037, X1-020 dan 021 ke LAB-015; tercatat di kolom Asal), sehingga **39 butir baru**: 🔴 1, 🟠 19, 🟡 15, 💡 4 (SEC-012..SEC-025, BLJ-017..BLJ-033, LAB-090..LAB-097). **Verifikasi 🔴 M1 (enam butir 🔴 mentah, dicek di kode/berkas):** hanya **M1-009 tetap 🔴** (BLJ-017: soal K-4.3-3 berkunci "Ayah" padahal 1/6 + 1/6 + 2/3 = 1, tidak ada sisa; dibaca langsung di `4-3-ayah-kakek-dan-wala.md:179-186`). Lima lain **diturunkan**: M1-001 ke 🟠 (digabung BLJ-010: terbukti selesai lewat gulir/Berikutnya, tetapi hanya mengganggu kejujuran progres), M1-002 ke 💡 (BLJ-006: terbukti nol pemakaian `prasyarat` di `apps/web/src`, tetapi prasyarat saran, bukan gerbang), M1-003 ke 🟠 (SEC-003: kunci di klien sama dengan temuan S1; XP akun dinilai server), M1-004 ke 🟠 (SEC-017: hanya lokal sampai ada konsumen bernilai), M1-018 ke 🟠 (BLJ-018: pola kunci terbukti lewat hitung ulang 227 soal, A 92 / B 114 / C 21, sulit B 53 dari 54, tetapi merusak validitas kuis, bukan data). Hasil `pnpm materi:cek` M1: 55 berkas, 0 galat, 39 peringatan durasi. Uji perusakan X1: tidak ada layar putih dari penyimpanan rusak dan tidak ada XSS (lihat bagian 10.2).

**Penambahan H1 dan P1 (12 Desember 2026, sesudah S2/M1/X1):** dua agen tambahan menyumbang 77 temuan mentah (H1 Tampilan Sinema dan semua tabel 53; P1 pohon keluarga di semua tempat dan inventaris tombol 24). Sebanyak 14 digabung ke butir lama (H1-002 dan P1-004 ke HSL-017; H1-039 ke HSL-016; H1-042 dan P1-017 ke HSL-019; P1-010 ke HSL-018; P1-015 ke HSL-021; P1-009 ke HSL-028; H1-033 dan P1-014 ke VIS-008; P1-020 ke BRD-016; P1-024 ke PRK-004; dan dua digabung ke baris baru: H1-028 ke HSL-049, P1-001 ke HSL-042), sehingga **63 butir baru**: 🔴 0, 🟠 23, 🟡 34, 💡 6 (HSL-042..HSL-095, LAB-098..LAB-101, PRK-011, LAT-017..LAT-018, BLJ-034..BLJ-035). Butir baru ditulis di tiga bagian baru: **5.12 Tampilan Sinema**, **5.13 Tabel**, **5.14 Pohon keluarga**; bagian **5.15** memuat inventaris tombol dan uji spam (tanpa ID baru). **Verifikasi 🔴:** H1 melaporkan satu 🔴 (H1-023, kalimat sinema "bagian tiap orang dihitung dari sisanya" saat ada penerimaan di muka). Dicek di kode: kalimatnya memang ada (`narasi.sisa_hak.ringkasan` di `snapshot.json`), tetapi jejak `SISA_HAK` menghitung nominal dari harta penuh dan angka panel Hasil benar (Rp 46.666.666, sudah diterima Rp 10.000.000, masih Rp 36.666.666), jadi yang keliru kalimat narasi, bukan hitungan: **diturunkan ke 🟠 (HSL-050)**. Tidak ada 🔴 baru; total 🔴 tetap 12. Angka di tabel 1.1 dan 1.2 dihitung ulang dari baris ID nyata di bagian 5 (388 baris, tanpa ID ganda).

### 1.2 Jumlah per fitur

| Fitur | Kode | 🔴 | 🟠 | 🟡 | 💡 | Total |
|---|---|---|---|---|---|---|
| Lab Hitung (pintu, wizard, Kasusmu, impor) | LAB | 4 | 44 | 48 | 5 | 101 |
| Hasil dan penjelasan (termasuk Tampilan Sinema, tabel, pohon) | HSL | 2 | 47 | 37 | 9 | 95 |
| Periksa, kasus khusus, contoh jadi | PRK | 0 | 6 | 4 | 1 | 11 |
| Latihan | LAT | 0 | 11 | 6 | 1 | 18 |
| Belajar / materi | BLJ | 1 | 15 | 14 | 5 | 35 |
| Beranda, Peringkat, FAQ, Rujukan, Tur | BRD | 1 | 9 | 7 | 2 | 19 |
| **Tampilan rusak (360/390/768/1024)** | VIS | 3 | 12 | 4 | 1 | 20 |
| Keamanan, privasi, validasi, integritas | SEC | 0 | 15 | 7 | 3 | 25 |
| PWA dan offline | PWA | 0 | 5 | 6 | 1 | 12 |
| Copywriting | CPY | 1 | 12 | 8 | 1 | 22 |
| **Konsistensi gaya Logivo** | GAY | 0 | 10 | 16 | 4 | 30 |
| **Jumlah** | | **12** | **186** | **157** | **33** | **388** |

### 1.3 Vonis

**Siap uji kegunaan penelitian (think aloud + SUS, tugas T1-T3)? BELUM, tetapi dekat.** Mesinnya benar: 22 dari 24 kasus KB 16 yang bisa dimasukkan tepat sampai ke rupiah; M1-M12 munasakhat cocok; pembulatan eksak. Uji persona W1 (tanpa petunjuk) menegaskan: semua angka tiga persona cocok hitung tangan dan Tabel 7-8 artikel; T1 selesai dalam 4 klik, T2 benar dengan ±15 aksi, T3 pada percobaan ke-3 (SUS perkiraan ahli ±58 awam HP, ±74 pelajar, ±64 konsultan; bukan skor peserta, lihat bagian 3). Yang menghalangi bukan angka, melainkan tiga hal:
1. **Peserta bisa buntu di pintu masuk.** LAB-001 (kartu "saudara kakek" menolak Lanjut pada hampir setiap keluarga yang kakek-neneknya sudah wafat) menghalangi T1 dan semua kasus nyata (**dikonfirmasi B4 di 390 dan 1440** pada setiap kakek dari ayah yang wafat, baik Ayah wafat saja maupun bersama Ibu dan nenek; pintu cepat "Belajar atau latihan soal" tidak terdampak; W1 tidak mengulanginya pada satu jalur awam, perbedaannya belum dijelaskan 👀); LAB-079 (🔴 baru dari R1: simpul pohon tak bisa diketuk dengan mouse/sentuhan, sehingga tandai wafat, tambah mertua, dan ubah nama lewat pohon di jalur Belajar tak terjangkau); LAB-002 ("Belum tahu" dijanjikan boleh, ternyata tak menghasilkan apa pun); LAB-003 (angka ×100 diam-diam).
2. **Artikel menjanjikan lebih dari yang ada.** "Bisa dicoba dengan perbandingan sebelum dan sesudah" tidak ada (HSL-001), "kembalikan susunan awal" tidak ada dan percobaan menimpa kasus tersimpan (HSL-002), banding madzhab berdampingan hanya di mode Belajar (HSL-004), jembatan materi ke Lab satu arah (PRK-005). Bagian klaim ini harus diubah atau fiturnya ditambah (bagian 2.2).
3. **Tampilan di tablet dan HP rusak untuk navigasi dan dialog** (VIS-001..003), dan kanal laporan masalah mengarah ke URL placeholder (BRD-001), padahal peserta akan memakainya.

Syarat minimum sebelum sesi peserta pertama: BLJ-017 (kunci soal 4-3 salah), LAB-079, LAB-001, LAB-002, LAB-003, HSL-002, HSL-032 (modal alasan terpotong di HP), VIS-001, VIS-002, VIS-003, BRD-001, CPY-001 beres, dan bagian artikel "bisa dicoba / banding madzhab" disesuaikan dengan kenyataan.

**Tambahan H1 dan P1 pada vonis (tidak mengubahnya):** angka sinema dan pohon benar (lima kasus KB 16 dan tiga keluarga besar cocok), jadi vonis "mesin benar" bertahan. Empat butir baru layak masuk syarat sebelum peserta: **HSL-055** (mode "Sembunyikan nominal" jebol di sinema: rupiah tetap tampil dan diucapkan; fitur privasi untuk rapat keluarga), **LAB-098 dan LAB-099** (Kurangi anak menghapus orang bernama tanpa konfirmasi atau Urungkan; klik Simpan beruntun menggandakan anggota keluarga), dan **HSL-050** (narasi sinema "dihitung dari sisanya" bertentangan dengan angka pada kasus penerimaan di muka; angka benar). Sinema sendiri masih menyisakan kelemahan awam (istilah tanpa arti HSL-047, penutup tanpa rupiah HSL-045, tahap munasakhat tanpa alasan HSL-057, bisu bila perangkat tanpa suara id-ID HSL-043 dan HSL-061).

**Layak jual? BELUM.** Selain syarat di atas (tambahan S2/M1/X1: (i) kepatuhan UU PDP belum cukup: persetujuan tak lengkap, data kasus dikirim sebelum persetujuan, tanpa retensi, pertanyaan AMIN ke penyedia luar tanpa persetujuan, lihat SEC-012..SEC-018 dan 6.3; (ii) integritas e-learning: kemajuan "selesai" tanpa bukti membaca, kuis mudah diakali pola kunci, dan modul 10 dan 12-15 berumpan templat, lihat 6.4; (iii) data tak boleh hilang diam-diam: penyimpanan penuh dan dua tab saling menimpa, LAB-094 dan LAB-097; (iv) tak ada header keamanan, SEC-024): (a) lencana "Draf, belum direview tim keilmuan" di hampir setiap layar (HSL-014) membuat produk tampak belum resmi; (b) tautan tim masih "PLACEHOLDER (tebakan)" (BRD-002); (c) klaim privasi di FAQ bertentangan dengan Kebijakan Privasi (CPY-001) dan "isi soal rahasia" tak terjaga di server (SEC-003); (d) offline baru jalan setelah kunjungan kedua dan tanpa indikator (PWA-002), kunjungan pertama memuat ±770 KB gzip tanpa pemecahan bundel (PWA-007); (e) mode Arab baru 24% terjemah dan tampak rusak (CPY-014, VIS-012); (f) tak ada cetak (HSL-019, dikonfirmasi W1); (g) gaya Logivo belum merata: Peringkat, Kebijakan Privasi, Syarat, dan pesan galat `#/k/` masih bergaya lama dan halaman hukum tak punya tautan Kembali atau kaki halaman (GAY-001..005); (h) angka kewajiban yang tak masuk akal (jenazah/hutang/wasiat melebihi harta) tampil tanpa peringatan (LAB-052, LAB-053, LAB-009) dan wala', riqq, murtad, li'an tak punya tempat serta tak disebut "belum didukung" (LAB-055, LAB-056). Nilai jual utamanya (hasil benar, penjelasan berlapis, banding madzhab, munasakhat) kuat; yang kurang adalah kerapian dan kejujuran klaim.

---

## 2. Kesiapan Laboratorium vs Artikel

### 2.1 Klaim artikel → kenyataan

Skor: ✅ terbukti · ⚠️ sebagian atau dengan syarat · ❌ tidak terbukti.

| Klaim artikel v3.2 | Kenyataan | Skor | Butir |
|---|---|---|---|
| **Empat ruang** (Tabel 6): Lab Hitung, Periksa, Banding madzhab, Latihan | Ruang ada. Nama di UI: "ArifLab", "Lab Hitung", "Bandingkan madzhab" (beda dengan artikel) | ⚠️ | CPY-002 |
| **Lab Hitung**: "menyusun keluarga ... lalu mengubah anggota dan mengamati dampaknya" | Menyusun keluarga bisa, tetapi buntu pada keluarga yang kakek-neneknya wafat; mengubah anggota di Hasil hanya jumlah jenis yang sudah ada | ⚠️ | LAB-001, HSL-003 |
| **Periksa**: cerita per babak "di atas pohon" | Ada kisah per babak di `/langkah/4`, tetapi tanpa linimasa/heading, halaman 5.474 px untuk 5 babak; di 360 pohon dulu, cerita di 1.057 px | ⚠️ | PRK-004 |
| **Banding madzhab**: empat madzhab berdampingan, perbedaan disorot | Hasil biasa hanya membuka dialog "pilih satu"; tabel berdampingan hanya di mode Belajar; kasus radd di Hanbali/Hanafi/Maliki TIDAK_DIDUKUNG | ❌ (dikonfirmasi W1) | HSL-004, HSL-038 |
| **Latihan**: umpan balik per kolom, bantuan bertahap | Ada (kolom ditandai, petunjuk setelah 2 usaha); keadaan bantuan hilang saat muat ulang | ✅ | LAT-006, LAT-007, LAT-013 |
| **Prinsip 1 Berlapis** (siapa dapat berapa, alasan satu kalimat, langkah/tabel/rujukan) | Ketiga lapis ada; lapis 3 padat; "Kenapa begitu?" hanya judul rujukan + kode mentah | ⚠️ | HSL-012, HSL-013 |
| **Prinsip 2 Bisa dicoba** ("ditambah, dihapus, diubah langsung dari hasil ... perbandingan sebelum dan sesudah") | Hanya jumlah jenis yang ada; jenis baru pindah ke wizard; **tak ada** sebelum/sesudah | ❌ | HSL-001, HSL-003 |
| **Prinsip 3 Arti awam dulu, maks. satu istilah baru per langkah** | Arti awam di kalimat ya; batas satu istilah dilanggar di tashih, radd, bagian awal, mafqud, 1-1, 7-2 | ⚠️ | HSL-012, BLJ-003 |
| **Prinsip 4 Salah itu informatif** | Latihan ✅; kuis mode langsung membocorkan jawaban tanpa kesempatan kedua; wizard menulis "Pilihan Ya atau Tidak belum dipilih" pada kontrol yang tak ada | ⚠️ | LAT-004, LAB-001 |
| **Prinsip 5 Satu sumber angka** (pohon, tabel, langkah, banding madzhab, kunci soal) | Daftar, pohon, tabel, langkah, modal, Bagikan sama untuk 22 kasus. Selisih: haml Rp 2 tak dilaporkan; beranda memakai dua sumber (23 soal vs bank); teks Bagikan M2 tak menyebut kasus berlapis | ⚠️ | HSL-024, BRD-003, HSL-023 |
| **Pola papan tulis** (tanya → aturan → keluarga ini → hitung+alasan → jembatan) | Konsisten di tahap 1-3 dan 5; tashih dan radd menumpuk 3-6 ide | ⚠️ | HSL-012 |
| **Percobaan 1** (istri, ibu, 2 saudara kandung; ashl 12 → tashih 24; lalu tambah ayah) | Angka tepat (6/4/7/7), tashih dijelaskan ✅. **W1 menjalankannya:** tanpa ayah 12→24, istri 6/24, ibu 4/24, tiap saudara 7/24; dengan ayah 12, istri 3, ibu 2, ayah 7/12, saudara "Terhalang oleh Ayah." (persis Tabel 7) dengan 4 klik (Ubah Ahli waris → Tambah Ayah → Lanjut → Lihat hasil). Tetap tanpa sebelum/sesudah, dan tashih hilang tanpa catatan | ⚠️ (angka ✅) | HSL-001, HSL-003, HSL-040 |
| **Percobaan 2** (munasakhat M2: 24 lalu 3, jami'ah 72, istri 16 = 9 + 7) | Angka cocok KB; **W1 ✅:** Istri Rp 16.000.000 (2/9), anak laki-laki Rp 56.000.000 (7/9), jami'ah 72, tabel "3·1→16" (Tabel 8). Tetapi "9 + 7" tidak ditulis di Hasil, kata "Ibu" tidak muncul di layar, dan alasan tabayun tidak berarti awam | ⚠️ | HSL-023, PRK-003, PRK-002 |
| **T1** (menambah ayah di Lab) | **W1 (pelajar, 1440): lulus** dalam 4 klik dari hasil awal, angka sama Tabel 7. Jalur "kasus sungguhan" tidak dicoba W1, jadi risiko buntu LAB-001 belum tertutup; simpul pohon jalur Belajar tak bisa diketuk (LAB-079) | ✅ (jalur Belajar); ⚠️ jalur sungguhan | LAB-001, LAB-079 |
| **T2** (Periksa, "berapa bagian ibu, dari siapa") | **W1:** sampai Hasil benar (Rp 16 jt dan 56 jt) dalam ±5-6 menit dan ±15 aksi; pertanyaan "ibu" tak bisa dijawab dengan membaca karena label "Istri" (PRK-002); "9 + 7" tak ditulis (HSL-023) | ⚠️ (diuji W1) | PRK-002, PRK-004, HSL-023 |
| **T3** (satu soal Latihan) | **W1:** soal H-17 selesai pada percobaan ke-3 dengan bantuan petunjuk; jebakan sel gabungan kolom "Asal masalah" vs "akhir" | ⚠️ (diuji W1) | LAT-013, LAT-007 |
| **Tabel 9** cakupan uji fungsi (dasar, 'aul, radd; munasakhat; gharqa; dzawil arham; haml; input tak lengkap) | Dasar/'aul/radd ✅. Munasakhat ✅ (M1-M12). Gharqa serentak ✅ (impor); gharqa tengah rantai tak bisa dimasukkan. Dzawil arham ✅ mesin, **tak ada pintu di wizard** (B24). Haml ✅ angka masuk akal, selisih Rp 2. **Input tak lengkap: "aplikasi bertanya, tidak menebak" tidak sepenuhnya**: hamil bawaan "Tidak", Sebelum/Sesudah dianggap lengkap, "Belum tahu" tak menghasilkan | ⚠️ | HSL-010, LAB-007, LAB-022, LAB-002, PRK-001 |
| **Tabel 4 (JTBD)**: tiga kelompok pengguna | Lihat bagian 3 | ⚠️ | |
| **Orang awam memasukkan kasusnya, semua kerabat tercakup** (L4) | 22 jenis + menu hubungan jauh; wala', riqq, murtad, li'an tak ada; dzawil arham (Bibi) dapat ditambah tetapi tidak dihitung; cicit tampil sebagai "Cucu 2"; mawani' hanya beda agama dan pembunuhan | ⚠️ | LAB-054, LAB-055, LAB-056, HSL-010 |
| **Angka kewajiban** (jenazah, hutang, wasiat) (L4) | Benar bila masuk akal; bila melebihi harta tampil tak masuk akal tanpa peringatan; kalimat "kelebihan hanya berlaku bila semua ahli waris setuju" muncul juga saat sisa 0 | ⚠️ | LAB-009, LAB-052, LAB-053 |
| **Gaya Logivo di seluruh aplikasi** (keputusan 2026-10-01) (G2) | 11 dari 20 layar penuh; 4 campuran; 5 gaya lama (Peringkat, Privasi, Syarat, `#/k/` galat, contoh tak ditemukan); 9 tombol sekunder masih berbingkai; 6 aturan hover masih neobrutalism | ⚠️ | GAY-001..GAY-010 |
| **Tabel 1**, kolom ARIF: hasil, dalil, alasan terhalang, langkah, munasakhat, ubah keluarga, latihan | Hasil ✅, dalil ⚠️ (kode mentah), terhalang ✅, langkah ✅, munasakhat ✅, "ubah keluarga dan lihat dampak" ❌ setengah, latihan ✅ | ⚠️ | HSL-013 |
| **Langkah demi langkah**: "teks atau sinema bersuara" (kartu Hasil; H1) | Sinema berjalan pada dasar, 'aul, radd, hajb; angka sama dengan tabel Hasil. Suara hanya bila perangkat punya suara id-ID, tanpa itu bisu dan pemberitahuan tersembunyi di "Lainnya"; video rekaman selalu bisu dan ±120-190 MB; sembunyikan nominal dan pengaturan suara global tak dihormati; penutup tanpa rupiah; tahap munasakhat hanya rumus | ⚠️ | HSL-043, HSL-045, HSL-055, HSL-056, HSL-057, HSL-061 |
| **Pohon wajib benar; zoom, geser, ketuk orang** (P1) | Struktur benar untuk 4 istri, anak beda ibu, 60 anak, munasakhat 3 lapis (0 tumpang tindih; total rupiah cocok). Layar penuh: keyboard dan cubit tidak lengkap; teks ±6-7 px pada "Pas"; ekspor hanya teks/JSON, tanpa gambar; di wizard simpul tak bisa diketuk | ⚠️ | HSL-086, HSL-087, HSL-089, HSL-019, LAB-079 |

### 2.2 Klaim artikel yang perlu diubah (atau fitur ditambah sebelum artikel mengklaimnya)

1. **Tabel 5, baris "Bisa dicoba"**: ubah menjadi "jumlah tiap jenis ahli waris dapat diubah langsung dari hasil; menambah jenis baru lewat langkah Keluarga" dan **hapus "lengkap dengan perbandingan sebelum dan sesudah"** (belum ada), atau bangun fitur selisih (HSL-001).
2. **Tabel 6, ruang "Banding madzhab"**: ubah menjadi "membandingkan lewat pilihan madzhab pada hasil; tampilan berdampingan tersedia di mode Belajar" dan sebutkan bahwa kasus radd belum didukung selain Syafi'i (HSL-004).
3. **Tabel 14, nomor 4 ("kembalikan susunan awal")**: tidak ada; "Reset skenario" membuka kasus baru. Jangan dinyatakan sudah ditambah (HSL-002).
4. **Tabel 9, baris "Input tidak lengkap: aplikasi bertanya, tidak menebak"**: sempitkan ("untuk status hidup/wafat yang ditandai belum tahu") atau perbaiki LAB-002, LAB-007, LAB-022 dulu. Tambahkan catatan bahwa uji black-box lewat UI baru mencakup 22 dari 24 kasus KB 16; dzawil arham dan cicit tak punya pintu di wizard.
5. **Nama ruang**: samakan dengan UI ("Lab Hitung" di artikel dan di aplikasi, CPY-002).
6. **Kalimat "peserta dapat menjelaskan 16 = 9 + 7"**: hanya bisa bila "9 + 7" ditulis di Hasil (HSL-023); saat ini harus dihitung sendiri.
7. **Klaim "terverifikasi"**: UI menampilkan "Draf, menunggu pengecekan tim keilmuan" di tiap modal dan pelajaran (HSL-014); artikel tidak boleh mengklaim konten terverifikasi selama lencana itu tampil.
8. **Klaim bahasa Arab**: jangan disebut selesai (24% kunci, CPY-014).

### 2.3 Layak untuk awam belajar? Vonis per ruang

Penilaian "awam" = orang yang belum pernah belajar faraidh.

| Ruang | Vonis | Alasan singkat |
|---|---|---|
| **Lab Hitung (wizard)** | ⚠️ Layak dengan syarat | Bahasa ramah dan pertanyaan pendek (pujian C1 dan L1), tetapi buntu pada keluarga yang kakek-neneknya wafat (LAB-001) dan "Belum tahu" tak menghasilkan (LAB-002). Di HP pertanyaan di bawah lipatan (VIS-004). Awam tak akan sampai Hasil pada jalur yang buntu (dikonfirmasi B4, 390 dan 1440; pintu cepat "Belajar atau latihan soal" tak buntu dan jadi jalan keluar); W1: pada jalur awam (ayah dan kakek wafat) Hasil tercapai dalam ±45 ketukan dan 9-11 menit (perkiraan), tetapi simpul pohon tak bisa diketuk pointer (LAB-079). |
| **Hasil** | ✅ Layak, dengan perbaikan | Angka benar, alasan terhalang satu kalimat, modal per orang di tempat, sembunyikan nominal. Kekurangan: "bisa dicoba" tak lengkap; tahap tashih/radd terlalu padat; kode mentah di "Kenapa begitu?"; di 390 modal alasan terpotong (HSL-032) dan label Istri/Ibu berlawanan sudut pandang (HSL-033). |
| **Periksa (munasakhat)** | ⚠️ Layak untuk konsultan, berat untuk awam | Angka benar, "Ubah sesuatu" terarah; istilah (jami'ah, tabayun, mas'alah) tanpa arti awam; halaman panjang. |
| **Banding madzhab** | ❌ Belum | Tak ada tampilan berdampingan di Hasil; radd tak didukung; kode internal bocor di madzhab non-Syafi'i. |
| **Latihan** | ✅ Layak | Tangga bantuan dan umpan per kolom ada; kelemahan: empat pintu "acak" membingungkan, sesi kuis hilang saat muat ulang, topik soal acak bocor, tabel H-17 menjebak lewat sel gabungan (LAT-013). |
| **Belajar** | ⚠️ Layak dengan syarat (vonis B4: belum sepenuhnya, mendekati) | Isi benar dan konkret sebelum abstrak, alat coba bagus. 1-1, 5-1 dan 7-2 melompat ke banyak istilah; durasi tak jujur; prasyarat sebagian tak logis; jargon "KB" dan kode "(03, 5d)" bocor; kuis tak tersimpan dan "selesai" tercatat tanpa bukti paham (BLJ-003, BLJ-002, BLJ-007, BLJ-009, BLJ-010). |
| **Mode Arab** | ❌ Tidak layak | 24% terjemah, bidi kacau, pohon Kasusmu kosong. |

#### Vonis B4: apakah awam bisa belajar faraidh dasar dari sini?

**Belum sepenuhnya, tetapi mendekati.** Isinya benar dan konkret (angka 1-1 dan 5-1 cocok KB; widget "Coba sendiri" 1-1 benar; tabel pelajaran dihitung mesin yang sama; umpan balik per pilihan sangat informatif; tebak dulu sebelum contoh; tak ada luapan horizontal di 390). Yang masih menghalangi: (1) halaman pertama memperkenalkan lebih dari selusin istilah dan peta 9 kotak sebelum contoh pertama, dan 5-1 satu halaman ±21 ribu karakter dengan ±12 istilah (BLJ-003, BLJ-002); (2) kode internal "(03 dan 05)", "(5d)" bocor ke teks dan umpan balik (BLJ-007); (3) jawaban kuis tidak tersimpan dan pelajaran dicatat "selesai" hanya karena menekan Berikutnya, sehingga kemajuan tak jujur (BLJ-009, BLJ-010); (4) paket kuis konsep hanya 1-2 soal dan tak tertaut ke pelajaran (LAT-016, BLJ-015). Untuk kasus keluarga sendiri, awam yang kakeknya wafat buntu di wizard (LAB-001) dan harus memakai pintu cepat sebagai jalan keluar.

---

## 3. Perjalanan Pengguna Kunci per JTBD (Tabel 4 artikel)

Hasil nyata agen **W1**: tamu tanpa login, tanpa membaca kode, persona awam di HP 390×844, pelajar di 1440×900, konsultan di 1024×768, ±200 aksi browser. Status: **Berhasil / Tersendat / Gagal**. Catatan keterbatasan: "waktu" dan hitungan klik adalah **perkiraan ahli** untuk orang yang sungguh membaca (browser latar, animasi masuk menahan tiap layar 1-2 detik), bukan stopwatch; beberapa klik dilakukan lewat skrip. **SUS di bawah juga perkiraan ahli, bukan skor peserta.** Belum dijalankan: Belajar satu materi, 360 dan 768.

### 3.1 Tabel JTBD → hasil

| Pengguna | JTBD (Saat ... ingin ...) | Hasil | Yang terjadi | Butir |
|---|---|---|---|---|
| Pelajar | Salah soal, ingin tahu langkah yang salah | **Tersendat** | Hanya kolom yang ditunjuk; 3 percobaan dan 2 petunjuk; sel gabungan menjebak (H-17) | LAT-013, LAT-007 |
| Pelajar | Sudah hafal aturan, ingin lihat dalam kasus utuh | **Berhasil** | T1 (4 klik) dan T2 (±15 aksi) benar; label "ibu" tak ada di T2 | PRK-002, HSL-040 |
| Konsultan | Hasil dipertanyakan, ingin tunjukkan pecahan, langkah, rujukan | **Tersendat** | Pecahan dan langkah ada; tak bisa dibawa (tanpa cetak/PDF) | HSL-019 |
| Konsultan | Kasus berlapis, ingin periksa hitungan sendiri cepat | **Berhasil dengan catatan** | 3 mayit benar; ±25 aksi; impor menghasilkan hasil identik; panel harta sebagian tak mengubah daftar | HSL-035, HSL-037 |
| Umum | Rapat keluarga, ingin tahu tiap orang berapa rupiah | **Berhasil dengan tersendat** | Angka benar ("Bagianmu, sebagai anak laki-laki Rp 198.333.333"), ±45 ketukan, 9-11 menit; LAB-001 tidak terulang di jalur ini; Bagikan tak memuat utang dan nama | HSL-033, HSL-034, LAB-080 |
| Umum | "Kok saya tidak dapat?", ingin alasan satu kalimat | **Berhasil** di layar | "Terhalang oleh Ayah." (T1); tidak diuji pada kasus awam karena semua dapat | HSL-018 |
| Semua | Ragu satu angka, ingin tahu mengapa tanpa kehilangan tempat | **Tersendat di HP** | Modal per orang ada tetapi terpotong di 390 | HSL-032 |
| Semua | Ingin tahu "bagaimana kalau" | **Tersendat** | Bisa dengan 4 klik, tetapi tanpa sebelum/sesudah dan tanpa kembali ke awal | HSL-001, HSL-002 |

### 3.2 Skor SUS perkiraan ahli (bukan skor peserta)

| Persona | SUS perkiraan | Alasan singkat |
|---|---|---|
| Awam (HP) | ±58 (di bawah rata-rata) | Hasil benar dan personal, tetapi wizard panjang, penjelasan terpotong, istilah belum diterjemahkan, tanpa cetak |
| Pelajar | ±74 (di atas rata-rata) | Pola tanya → aturan → hitung dan petunjuk berlapis; kendala di label dan isian |
| Konsultan | ±64 | Mesin kuat, kasus berlapis dan impor baik; cetak, banding madzhab berdampingan, dan panel harta sebagian lemah |

### 3.3 Jalan tiap persona (ringkas)

- **Awam (HP 390).** Ayah wafat, ibu, istri, tiga anak, harta Rp 750 jt, utang Rp 50 jt: Beranda sampai Hasil ±45 ketukan, 9-11 menit (perkiraan), 13 layar. Dibagi dari Rp 700.000.000; istri 1/8, ibu 1/6, tiap anak laki-laki 17/60, anak perempuan 17/120, sisa pembulatan Rp 2; cocok hitung tangan. Hambatan: pertanyaan wajib "hartanya sudah dibagi?" tersembunyi di bawah dua kotak opsional; penghitung mulai 0 setelah "Ya" (LAB-004); tiap anak minta status sendiri (LAB-080); penjelasan alasan terpotong (HSL-032); label Istri/Ibu berlawanan sudut pandang (HSL-033); Bagikan tak memuat utang (HSL-034); tak ada cetak. Istilah yang tak dipahami tanpa bantuan: ashabah, qismah at-tirkah, tashih, tabayun/tawafuq.
- **Pelajar (1440).** T1 dalam 4 klik, angka sama Tabel 7. T2 benar (Rp 16 jt dan 56 jt, jami'ah 72) tetapi 5-6 menit dan pertanyaan "ibu" tak terjawab (PRK-002). T3 (H-17) pada percobaan ke-3 (LAT-013). Pintu "Belajar atau latihan soal" lebih cepat daripada pintu sungguhan.
- **Konsultan (1024).** Munasakhat 3 mayit, harta sebagian, ganti madzhab, ekspor dan impor berjalan; angka benar. Kekurangan: tanpa cetak/PDF, banding madzhab bukan berdampingan (HSL-004, HSL-038), panel harta sebagian tak mengubah daftar (HSL-035), header 1024 masih bertumpuk (VIS-003).
- **Test case W1:** TC-W1-01, 04, 05, 06, 10 lulus (angka/data); TC-W1-02, 07, 08, 09 sebagian; TC-W1-03 (cetak) gagal; TC-W1-11 tidak diuji penuh.


## 4. Peta Temuan per Bagian

Jumlah butir per severity (🔴 / 🟠 / 🟡 / 💡). Satu butir bisa menyentuh beberapa rute; di sini dihitung di bagian pemiliknya.

| Bagian | Rute / layar | 🔴 | 🟠 | 🟡 | 💡 | Butir utama |
|---|---|---|---|---|---|---|
| Lab Hitung: pintu, Awal Lab, wizard (Almarhum, Harta, Keluarga, Periksa), Kasusmu, Impor | `#/hitung`, `#/hitung/<id>/langkah/1..4`, `#/riwayat` | 4 | 42 | 46 | 5 | LAB-001..LAB-097 |
| Hasil, penjelasan, Bagikan, Cetak | `#/hitung/<id>` | 2 | 27 | 9 | 3 | HSL-001..HSL-041 |
| Periksa, kasus khusus, contoh jadi | `/langkah/4`, `#/lab/contoh/...`, `#/k/<slug>` | 0 | 6 | 3 | 1 | PRK-001..PRK-010 |
| Latihan | `#/latihan`, `#/latihan/soal/..`, `#/latihan/kuis` | 0 | 11 | 4 | 1 | LAT-001..LAT-016 |
| Belajar | `#/belajar`, pelajaran | 1 | 14 | 13 | 5 | BLJ-001..BLJ-033 |
| Beranda, Peringkat, FAQ, Rujukan, Tur | `#/`, `#/peringkat`, `#/faq`, `#/rujukan` | 1 | 9 | 7 | 2 | BRD-001..BRD-019 |
| Header, dialog, pelampung, hero | semua halaman | 3 | 12 | 4 | 1 | VIS-001..VIS-020 |
| Supabase, edge function, SQL, privasi PDP, integritas e-learning, header | server dan klien | 0 | 15 | 7 | 3 | SEC-001..SEC-025 |
| Service worker, manifest | PWA | 0 | 5 | 6 | 1 | PWA-001..PWA-012 |
| Teks di semua layar | seluruh situs | 1 | 12 | 8 | 1 | CPY-001..CPY-023 |
| Konsistensi gaya Logivo | `#/peringkat`, `#/privasi`, `#/syarat`, `#/faq`, `#/glosarium`, `#/tanya-jawab`, `#/amin`, `#/k/<slug>`, tombol dan token global | 0 | 10 | 16 | 4 | GAY-001..GAY-030 |
| Tampilan Sinema (Langkah demi langkah) | dialog di `#/hitung/<id>` | 0 | 16 | 18 | 4 | HSL-042..HSL-079 (bagian 5.12) |
| Tabel (Hasil, sinema, pelajaran, isian Latihan) | `#/hitung/<id>`, `#/belajar/<materi>`, `#/latihan/soal/<kode>` | 0 | 3 | 7 | 0 | HSL-080..HSL-085, BLJ-034..035, LAT-017..018 (bagian 5.13) |
| Pohon keluarga di semua tempat | Hasil, layar penuh, Kasusmu, wizard langkah 3, Periksa, contoh | 0 | 4 | 9 | 2 | HSL-086..HSL-095, LAB-098..101, PRK-011 (bagian 5.14) |

Tiga baris terakhir dihitung per bagian (5.12 sampai 5.14), jadi butir berkode LAB, PRK, LAT, dan BLJ di dalamnya tidak tercatat di baris fitur induknya; tabel 1.2 menghitung per kode dan memuatnya. Jumlah semua baris di tabel ini = 388. Bagian 5.15 (inventaris tombol dan uji spam) tidak memuat butir baru.

---

## 5. Temuan per Fitur

Bagian **5.12 sampai 5.15** (Tampilan Sinema, Tabel, Pohon keluarga, inventaris tombol dan spam) berasal dari agen H1 dan P1 yang bekerja lintas fitur; ID-nya memakai kode fitur yang dituju (HSL, LAB, LAT, BLJ, PRK) dan dilanjutkan dari nomor terakhir fitur itu. Urutan di tiap fitur: 🔴 → 🟠 → 🟡 → 💡. **Bagian visual (5.7 VIS) diletakkan menonjol** dengan peta cepat per lebar layar. ID baru per fitur; "Asal" berisi ID di berkas agen (`temuan/<agen>.md`). ID v1 (G-, H-, V-, X-...) di kolom Asal berarti temuan v1 yang masih ada.

### 5.1 LAB: Lab Hitung (pintu, wizard, Kasusmu, impor)

> Lanjutan dari P1 (bagian 5.14): **LAB-098..LAB-101** (penghitung anggota tanpa batas dan tanpa Urungkan, Simpan beruntun menggandakan, key kembar di pohon mini Kasusmu, tombol "Buka" tak berbeda nama). Cek ulang P1: LAB-079 dan LAB-086 masih ada.

Penambahan B4: LAB-087..LAB-089 dan konfirmasi **LAB-001 (390 dan 1440)**, LAB-002, LAB-026, LAB-079; B4-001, 002, 004, 006, 007, 012, 013 digabung ke LAB-001, LAB-030, LAB-007, LAB-038, LAB-006 (kolom Asal).

Penambahan W1 dan R1: **LAB-079 🔴** (simpul pohon mati untuk mouse/sentuhan, diverifikasi di kode) dan LAB-080..LAB-086. W1-007/W1-008, W1-009, W1-013, W1-016 digabung ke LAB-007, LAB-022, LAB-027, LAB-040. W1 **tidak** mengulang LAB-001 dan LAB-003 (format titik) pada jalur yang dicoba; keduanya tetap terbuka (lihat kolom Bukti).

Butir L4 (LAB-052..LAB-078) ditambahkan di akhir tabel severity masing-masing; tujuh temuan L4 yang sudah ada digabung ke butir lama dan tercatat di kolom Asal (LAB-003, LAB-005, LAB-009, LAB-034, LAB-038, LAB-042, HSL-010). Hasil test case L4: TC-L4-01 (66 orang, 4 istri + ayah + ibu + 60 anak, harta 240 jt; istri 1/32, ayah dan ibu 1/6, anak 13/1440) **Lulus** dan tampil ±3,7 detik; TC-L4-04 (ganti madzhab lalu Ubah data) dan TC-L4-05 (muat ulang di langkah Keluarga, 13 bagian pulih) **Lulus**; TC-L4-03 (harta sebagian) **Lulus** fungsi, copy bermasalah (LAB-070); TC-L4-02 (cicit) dan TC-B44 varian (wasiat/hutang/jenazah melebihi harta) **Sebagian** (LAB-052, LAB-053, LAB-054); TC-B49 (5 istri) **Sebagian**; TC-B45/B46 (beda agama, membunuh) **Sebagian** (LAB-055); wala' **Gagal** (LAB-056).

Kolom: ID · Asal (ID agen) · Di bagian mana · Masalahnya · Cara memunculkan · Dampak · Saran · Heuristik · Bukti. Bukti: ✅ terlihat di layar, 🧾 file:line, 👀 belum pasti.

#### 🔴 Tinggi

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| LAB-001 🔴 | L1-001, L1-051, L3-023, L3-073, L3-076, V1-026, B4-001, B4-002 | Wizard langkah Keluarga, kartu "Saudara laki-laki Kakek dari ayah" (`#/hitung/<id>/langkah/3`) | **Jalan buntu.** Kartu hanya punya penghitung 0/0, tanpa Ya/Tidak, tetapi tombol Lanjut menolak dengan "Pilihan Ya atau Tidak belum dipilih." Muncul begitu seorang kakek/nenek dicatat "Sudah meninggal" (juga pada kasus biasa Istri + Anak). Satu-satunya jalan: mengarang seorang paman, atau mengubah fakta. | Kasus keluarga sungguhan, Ayah wafat sebelum, Kakek "Sudah meninggal", Lanjut dengan 0/0. | Hampir setiap keluarga nyata (kakek-nenek sudah wafat) tidak bisa sampai Hasil. Kasus "tanpa ahli waris" (TC-B52), mafqud dan banyak kasus KB 16 tidak bisa dimasukkan lewat UI. Tugas T1 di artikel bisa buntu. | Anggap 0/0 sebagai jawaban "Tidak", atau tampilkan Ya/Tidak dulu; lewati bagian yang tak memengaruhi hasil. | H1, H3, H5, H9 | ✅ 1440 dan 1024 (diulang beberapa agen); 🧾 `layar/keluarga/KanvasKeluarga.tsx:34` (`BAGIAN_YA_TIDAK` tak memuat `saudaraKakek`) vs `kelompok.ts:174` (`kekuranganBagian` mewajibkan `sudahDijawab`) · W1: **tidak terulang** di jalur awam (Ayah "Sudah meninggal" → Kakek (dari ayah) "Sudah meninggal" → Hal lain → Kamu → Periksa lolos, ✅ 390); jalur lain belum dicoba, butir tetap terbuka · **dikonfirmasi B4 (390 dan 1440)**, TC-B4-A1..A4 dan A8 buntu: akar masalah `isianBagian.ts:17` memuat `saudaraKakek` sedangkan `KanvasKeluarga.tsx:34` tidak (dua daftar tak sinkron); pesan "Pilihan Ya atau Tidak belum dipilih" menyebut kontrol yang tak ada dan tanpa jalan keluar; chip bagian, tombol "Lanjut: Periksa" dan tab "Periksa" tak membantu melompat; menjawab 0 lewat + lalu − tak dihitung; kartu ini mendahului "Kakak atau adik" sehingga saudara pun tak bisa diisi. Jalan keluar: Kakek "Belum tahu" (tak menghasilkan, LAB-002), Kakek "Masih hidup", atau mengarang paman (mengubah hasil). Ayah hidup tidak terdampak. Saran akar: satu sumber daftar `BAGIAN_YA_TIDAK`; atau anggap 0/0 = Tidak; beri pesan "Tidak tahu/tidak ada? Biarkan 0 lalu lanjut" |
| LAB-002 🔴 | L1-024, B4 (TC-B4-A6, konfirmasi sebagian) | Wizard Keluarga → Periksa (`/langkah/4`), orang "Belum tahu" | **Janji palsu + buntu.** Kartu berkata "Tidak apa-apa, pertanyaan ini muncul lagi di Periksa", Periksa berkata "hasil ditampilkan sebagai beberapa kemungkinan". Padahal satu orang "Belum tahu" membuat hasil tak bisa dihitung; satu-satunya tombol utama "Pastikan" hanya menggulir ke pertanyaan. | Ayah wafat sebelum, Ibu "Belum tahu", Kakek hidup, lanjut ke Periksa, klik "Pastikan" tiga kali. | Orang awam yang sungguh tidak tahu (alasan pintu "kasus keluarga sungguhan") tidak pernah mendapat hasil. Teks menjanjikan hal yang tidak ada. | Hitung per kemungkinan (mesin sudah bisa), atau ubah teks jujur ("perlu dijawab dulu") dan beri jalan "tanyakan ke keluarga". | H1, H2, H5 | ✅ 1440; 🧾 `belumPasti.ts` (`bisaDihitungDenganKemungkinan` false bila ada `tidakDiketahui`, dengan komentar bahwa ini belum didukung) dan `statusPeriksa.ts:25` |
| LAB-003 🔴 | L1-009, L2-005, L4-003, X1-011, X1-012, X1-013 | Wizard langkah Harta, kotak "Total harta peninggalan"; sama di modal "Ubah harta" di Hasil | **Angka salah 100× diam-diam.** Semua non-angka dibuang: tempel "Rp 1.500.000,00" menjadi 150.000.000; "1,5" menjadi 15; "-5000" menjadi 5.000; 20 digit diterima. | Ketik atau tempel nilai itu di kotak harta. | Nominal seluruh ahli waris salah 100× tanpa peringatan; melanggar prinsip "eksak" dan "satu sumber angka". Salin dari rekening/Excel sangat lazim. | Tafsirkan koma sebagai desimal atau tolak dengan pesan; tolak minus; batas digit; tampilkan terbilang ("seratus lima puluh juta") sebagai pembaca terbalik. | H5, H9 | ✅ 1440 (dua agen); 🧾 `layar/wizard/IsianUang.tsx:51` (`value.replace(/\D/g,'')`) · W1: tidak terulang untuk format titik ("750.000.000" dan "72000000" benar, ✅ 390/1440); "Rp 1.500.000,00" belum diuji ulang · X1: ✅ `1000,50` atau `1000.50` jadi Rp 100.050; `-100` jadi 100, `1e9` jadi 19, `0x10` jadi 10, `+5` jadi 5 tanpa pesan; 400 digit diterima dan melebarkan ringkasan. Saran: tolak desimal dengan "Isi bilangan bulat rupiah", batas ±15 digit, tampilkan pesan saat karakter dibuang |
| LAB-079 🔴 | R1-001, B4 (TC-B4-A12, konfirmasi ✅ 390), P1 (cek ulang) | Wizard jalan "Belajar atau latihan soal", langkah 3 Keluarga, pohon di panel kanan (`#/hitung/<id>/langkah/3`) | **Simpul pohon tidak bisa diketuk dengan mouse atau sentuhan.** `.pratinjau-isi{pointer-events:none}` mematikan semua tombol "Buka menu …" di dalamnya; `PratinjauPohon` hanya melepas `inert` bila `interaktif`, tidak menyalakan kembali pointer. Tes jsdom lolos karena `fireEvent` mengabaikan CSS. Lewat keyboard (Tab, Enter) masih bisa. Ini penyebab "klik tidak mengenai" yang dicatat L4 (bagian 11). | Langkah 1-2 diisi; langkah 3 tambah Istri dan satu Anak; klik simpul "Almarhum". Atau `document.elementFromPoint(...)` di tengah tombol mengembalikan `.pratinjau-pohon.murni`. | Petunjuk "Ketuk nama orang untuk menandainya wafat" tidak berfungsi; tambah mertua/saudara, ubah nama, ubah jenis kelamin, hapus, dan tandai wafat lewat pohon tidak terjangkau pengguna mouse atau ponsel. Langkah 3 terasa rusak bagi awam. | Beri `pointer-events:auto` pada tombol di `.pratinjau-pohon:not(.murni) .pratinjau-isi` (atau kelas `interaktif`); uji dengan `elementFromPoint`, bukan `fireEvent`. | H3, H7, H4 | ✅ 1440 dan 360 (`elementFromPoint` pada 5 titik = wadah; klik nyata tidak membuka menu); 🧾 `gaya/komponen.css:1206` (dicek langsung: tak ada `pointer-events:auto` di `wizard.css`/`lab.css`), `hasil/PratinjauPohon.tsx:35-39` · P1: ✅ 1024, `elementFromPoint` di tengah tombol "Buka menu almarhum" = `.pratinjau-pohon.murni`; lewat `.click()` menu terbuka |


**Matriks jalur × variasi untuk LAB-001 (B4; kasus dasar: Almarhum laki-laki, tanpa istri/anak, harta Rp 240 jt). Dikonfirmasi B4 (390 dan 1440).** L = lolos, B = buntu.

| Jalur \ variasi | Kakek (dari ayah) wafat, Ayah wafat | Nenek (ayah/ibu) wafat, kakek wafat | Keduanya wafat (Ayah, Ibu, kakek, nenek) | Ayah hidup | Ada kakak/adik |
|---|---|---|---|---|---|
| Pintu cepat "Belajar atau latihan soal" (penghitung) | L | L | L | L | L |
| Wizard "Kasus keluarga sungguhan" 390 | **B** (A1, A4) | **B** | **B** (A3) | L (A7, pohon masih menggambar kakek, LAB-026) | **B** (A8) |
| Wizard "Kasus keluarga sungguhan" 1440 | **B** (A2) | tak diulang | tak diulang | L | tak diulang |
| Pohon/kanvas (ketuk simpul) | tak berfungsi (A12, LAB-079) | tak berfungsi | tak berfungsi | - | - |
| "Ubah Ahli waris" dari Hasil (kasus wizard) | B bila kakek dijadikan wafat (A13, diturunkan dari logika) | | | | |

Variasi lain: Kakek "Masih hidup" lolos, nenek tak ditanya (A5, A9); Kakek "Belum tahu" melewati kartu dan lolos tanpa jawaban (A6); semua penghitung 0 di pintu cepat tak bisa lanjut, tak ada jalan kasus tanpa ahli waris (A11, LAB-089).

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| LAB-004 🟠 | L1-002, L3-008 | Wizard Keluarga, kartu Istri | Istri sudah "Ya" tetapi jumlah masih 0; pesan yang tampil "Pilihan Ya atau Tidak belum dipilih" padahal Ya sudah dipilih. | Istri Ya, Lanjut tanpa menekan +. | Orang mencari tombol yang sudah ia tekan. | "Isi jumlah istri (minimal 1), atau pilih Tidak." Atau mulai dari 1. | H5, H9 | ✅ 1440 · dikonfirmasi W1 (✅ 390) |
| LAB-005 🟠 | L1-003, L3-074, L4-014 | Penghitung "Paman kandung ayah" | Nama aksesibel tombol −/+ "Tambah/Kurangi Kakak/adik laki-laki kandung" padahal teks terlihat "Paman kandung ayah". | Baca `aria-label` di kartu saudara kakek. | Pembaca layar menyebut kerabat yang salah (WCAG 2.5.3). | Pakai sebutan kartu yang sama. | H4 | ✅ DOM; 🧾 `PenghitungOrang.tsx:22,52` |
| LAB-006 🟠 | L1-004, L1-025, L3-030, L3-075, B4-013 | Wizard Keluarga, urutan dan relevansi kartu | Kerabat paling jauh ditanya sebelum yang dekat (saudara kakek, anak paman sebelum kakak/adik). Kakek-nenek, kakak-adik dan kerabat jauh tetap ditanya walau Ayah hidup dan jelas menghalangi mereka; janin "dari suami lain" juga memicu kartu tak relevan. | Istri + Ayah hidup: ada 8 kartu berurutan. | Alur panjang, jawaban asal, dan jalan masuk ke LAB-001. | Tanya kakak/adik dulu; sembunyikan bagian yang tak memengaruhi hasil di semua kemungkinan. | H2, H7, H8 | ✅ 1440 dan 1024 |
| LAB-007 🟠 | L1-005, L1-026, L3-009, W1-007, W1-008, B4-006, B4-007 | Kartu orang "Sudah meninggal" | Sebelum/Sesudah tidak dijawab tetapi dianggap lengkap: "Bagian ini sudah lengkap" muncul, Lanjut aktif, dan pohon mini menulis "meninggal sebelum almarhum". | Ayah/Kakek → Sudah meninggal, jangan pilih Sebelum/Sesudah. | Asumsi diam-diam atas fakta yang menentukan siapa mewarisi; melanggar "data kurang, tanya". | Wajibkan pilihan, atau tulis "belum dipilih" di pohon. **W1:** untuk Ayah, Lanjut kini menolak ("Waktu meninggalnya Ayah belum dipilih"), tetapi untuk Kakek Lanjut tetap lolos tanpa jawaban (W1-008); pintu "Belajar atau latihan soal" tak pernah menanyakan Ayah/Kakek, namun pohon di Periksa dan Hasil menggambar "Ayah, meninggal sebelum almarhum" dan "Kerabat 1/2 meninggal sebelum almarhum" (W1-007), padahal itu inti T1. Gambar sebagai garis putus "tidak ditanya". | H1, H5 | ✅ 1440 · dikonfirmasi W1 (✅ 1440, 390; berubah sebagian) |
| LAB-008 🟠 | L1-007 | Kartu "Kamu" (langkah 3 akhir) | Berlabel "Tidak wajib / boleh kosong" tetapi Selesai ditolak "Pilihan Kamu belum dijawab". | Klik Selesai tanpa memilih. | Wajib atau tidak, bingung. | Pilihan "Lewati" yang jelas. | H4, H5 | ✅ 1440 |
| LAB-009 🟠 | L1-008, L4-004 | Wizard langkah Harta | Utang Rp 150 jt > harta Rp 100 jt tampil "Hutang −Rp 150.000.000", "Untuk ahli waris Rp 0" tanpa peringatan; Lanjut tetap aktif; pesan wasiat menyesatkan. | Harta 100 jt, utang 150 jt, wasiat 50 jt. | Hasil Rp 0 tanpa penjelasan. | Peringatan "utang melebihi harta"; batasi potongan pada sisa. | H5, H9 | ✅ 1440 |
| LAB-010 🟠 | L1-010, L3-038 | Awal Lab dan Kasusmu, Hapus kasus yang sedang berjalan | Kasus yang dihapus muncul lagi lewat "Lanjutkan" di `#/hitung` dan kembali ke daftar. Janji "tidak bisa dikembalikan" dilanggar. | Buat kasus, kembali ke Lab, Hapus dari Kasusmu, lihat hero "Lanjutkan". | Penghapusan tidak benar-benar menghapus. | Hapus juga sesi aktif bila id sama. | H1, H5 | ✅ 1440, 1024; 🧾 `BerkasKasus.tsx:48` vs `Aplikasi.tsx` |
| LAB-011 🟠 | L1-012 | Awal Lab, 6 tombol kartu dan tombol "Buka" | Tombol "Lanjutkan", "Mulai dari nol", 4 templat, dan "Buka" tidak punya nama aksesibel. | `read_page` interaktif di `#/hitung`. | Pembaca layar hanya membaca "tombol" (WCAG 4.1.2, 2.5.3). | `aria-label` berisi judul kartu. | H4 | ✅ 1440 |
| LAB-012 🟠 | L1-013, L1-018 | Awal Lab, templat "Istri dan anak" dan "Ibu dan saudara" | Kasus dari templat tampil "Lanjutkan, data belum lengkap" sedangkan Hasilnya berstatus "Pasti" dengan harta Rp 0; Ayah/Ibu tidak pernah ditanya padahal bisa menghijab. Ubin tidak menyebut isinya (berapa anak/saudara apa). | Templat → langsung Hasil → kembali ke Lab. | Dua layar bertentangan; Hasil "Pasti" bisa salah. | Templat membuka wizard di Harta dan menanyakan Ayah/Ibu, atau tandai Hasil "perlu data". Sebut rincian templat. | H1, H4, H6 | ✅ 390 dan 1440 |
| LAB-013 🟠 | L1-014 | Awal Lab, Kasusmu | Kasus yang hanya dibuka otomatis berlabel "Tersimpan" (permanen, ikut akun), padahal teks bilang "tersimpan otomatis 30 hari (Sementara)". Satu label, dua arti. | Buka templat, lihat Kasusmu. | Orang tak tahu mana yang akan hilang. | "Sementara" sampai pengguna menyimpan. | H1, H2 | ✅ 1440 · dikonfirmasi W1 (✅ 1440) |
| LAB-014 🟠 | L1-015, L3-011, X1-002 | Awal Lab, Impor file | Berkas rusak: pesan Inggris teknis ("Expected property name or '}' in JSON...") dengan register gaul, muncul ±970 px di bawah tautan (di luar layar); memilih berkas bernama sama tak memicu apa pun; berkas 12 MB dibaca penuh tanpa batas. | Impor berkas `{bukan json`, kosong, `[]`, 12 MB. | Orang menekan Impor lalu tidak melihat apa pun. | Pesan awam di dekat tautan, batas ukuran, kamus untuk semua galat. | H1, H9 | ✅ 1440; 🧾 `kasus.ts:31-34,154-157` · X1: ✅ berkas kosong atau HTML menampilkan `Unexpected end of JSON input` dan `Unexpected token '<'`; petakan ke "Berkas ini bukan berkas kasus Arif Waris" 🧾 `packages/latihan/src/kasus.ts:112-116` |
| LAB-015 🟠 | L1-021, L2-056, X1-020, X1-021 | URL rekaan `#/hitung/xyz`, `/langkah/99`, `#/asdf` | Membuka kasus lain yang terakhir dipakai dengan URL tetap `xyz`, hanya toast; `#/asdf` berubah diam-diam ke kasus terakhir; langkah 99 dan −1 membuka Hasil tanpa memperbaiki URL. | Ketik URL-nya. | Orang melihat kasus lain di bawah alamat yang salah; tautan tersalin menyesatkan. | Halaman "tidak ditemukan" dengan jalan ke Lab; normalkan URL. | H4, H9 | ✅ 1440 · X1: `#/hitung/__proto__/langkah/99` jatuh ke awal Lab tanpa "kasus tidak ditemukan" (tak konsisten dengan `#/k/`, `#/belajar/99-99`); `#/hitung/x/langkah/NaN` tak dinormalkan ke URL kanonik ✅ |
| LAB-016 🟠 | L1-022, L2-055, L3-061 | Seluruh wizard dan "Ubah data" | Langkah memakai `history.replaceState`: Back dari langkah 3 keluar dari Lab; "Ubah data" lalu Back tidak kembali ke Hasil; `/cerita` dan `/langkah/4` dua alamat untuk layar berbeda. | Selesaikan beberapa langkah, tekan Back. | Pengguna HP (Back sistem) kehilangan tempat. | `pushState` per langkah. | H3, H4 | ✅ `history.length`; 🧾 `Aplikasi.tsx:166-172` |
| LAB-017 🟠 | L1-023, L1-044 | Pintu Lab ("Belajar atau latihan soal" / "Kasus keluarga sungguhan") | Dua `role=radio` tanpa nama aksesibel, `aria-checked` tetap false, dua-duanya `tabindex=0`, panah tak memindahkan fokus; bertingkah seperti tombol. Pintu tidak menjelaskan mulai dari mana dan namanya bercampur dengan menu Belajar/Latihan. | `read_page` di pintu. | Pembaca layar: "radio" kosong; awam bingung memilih pintu. | Tombol biasa atau radio benar; ganti kata menjadi "Coba kasus rekaan" vs "Kasus keluargamu". | H2, H4 | ✅ DOM; 🧾 `PintuLab.tsx:27-30` |
| LAB-018 🟠 | L1-037, X1-015 | Langkah 1, nama almarhum | Nama 10.000 karakter diterima; lebar halaman menjadi 114.632 px; nama panjang menembus ke semua kalimat. Nama hanya spasi diterima. | Ketik 10.000 karakter. | Tata letak rusak. | `maxLength` 60, trim, `overflow-wrap:anywhere`. | H5 | ✅ 1440 · X1: ✅ nama 10.000 huruf `Z` melebarkan panel ringkasan 75.906 px, `scrollWidth` halaman 92.164 px; `maxLength` ±60 dan `overflow-wrap:anywhere` |
| LAB-019 🟠 | L1-040 | Langkah Harta, mode "Rinci per jenis" | Galat harta 0 tampil dua kali dengan kalimat berbeda; harta Rp 0 ditolak di wizard tetapi templat masuk Hasil dengan harta 0. Pengguna yang hanya ingin pecahan dipaksa mengarang angka. | Rinci → Lanjut dengan 0. | Aturan tak konsisten. | Izinkan "lewati harta, tampilkan pecahan saja". | H4, H5 | ✅ 1440 · dikonfirmasi W1 (✅ 1440) |
| LAB-020 🟠 | L1-041, L3-035 | Dialog "Hapus Suami?", dialog Kasusmu (Beri nama, Hapus) | Fokus tidak terjebak, setelah Esc fokus jatuh ke BODY, elemen lain tidak `inert`. Dialog untuk baris kosong terlalu berat. | Tambah Suami → Hapus → Tab/Esc. | Pengguna keyboard kehilangan posisi (WCAG 2.4.3). | Pengikat fokus, kembalikan fokus, tanpa dialog untuk baris kosong. | H3 | ✅ 1440, 1024 |
| LAB-021 🟠 | L1-043 | Wizard, kartu Anak setelah Istri hamil | Janin muncul sebagai "Anak laki-laki 1" dengan Ya terpilih dan pilihan keadaan biasa; pohon menggambar janin sebagai anak; salah klik "Sudah meninggal" membuat cabang "Anak dari Anak laki-laki". | Istri Ya → hamil Ya → Belum lahir → Lanjut ke Anak. | Awam mengira ia mengisi anak yang sudah ada; jenis kelamin janin diasumsikan. | Tampilkan "Janin (belum lahir)" dan jangan bawa ke kartu Anak. | H2, H5 | ✅ 1440, 👀 baris itu janin |
| LAB-022 🟠 | L3-027, L1-030, W1-009 | Pertanyaan "apakah Ibu/Istri sedang hamil?" | "Tidak" sudah terpilih sebelum menjawab, padahal wizard lain sengaja tanpa jawaban bawaan; 4 istri = 4 pertanyaan hamil. **W1 (meluas):** "hilang tanpa kabar" dan "istri dicerai" juga sudah "Tidak" sebelum dijawab, padahal langkah 1 menulis "Sengaja tanpa jawaban bawaan supaya tidak terlewat"; pesan galat langkah 1 itu sendiri bocor sebagai alasan pengembang dan tampil dua kali (di kartu dan di bar bawah, menimpa tombol AMIN). Saran: ganti galat menjadi "Pilih salah satu." | Ibu/Istri masih hidup. | Kehamilan yang tak diketahui tercatat "Tidak" diam-diam (prinsip "data kurang, tanya"). | Tanpa pilihan awal; tanya sekali per keluarga. | H5 | ✅ 1024, 1440 · dikonfirmasi W1 (✅ 390) |
| LAB-023 🟠 | L3-028, L3-029 | Dialog "Janin Ibu dari siapa?" | Dibatalkan (Esc/Batal) tetapi pilihan "Ya" tetap tertanda dan ringkasan tetap "Kondisi khusus: Tidak ada". Satu-satunya pilihan "Suami lain"; Ayah tidak ada tanpa penjelasan. | Hamil Ya → Esc. | Tampilan dan model tak sinkron. | Kembalikan ke jawaban lama; tulis alasan atau tampilkan Ayah. | H2, H3 | ✅ 1024 (👀 mungkin disengaja) |
| LAB-024 🟠 | L3-078, L1-032, L3-082 | Khuntsa dan wafat bersamaan via wizard | "Kelaminnya belum jelas" sejajar "Masih hidup/Sudah meninggal/Belum tahu" (dua hal berbeda dalam satu pertanyaan), tanpa istilah dan alasan; lalu "Sudah dewasa (baligh)?" tanpa alasan. Wafat bersamaan (gharqa) tidak punya pintu (hanya Sebelum/Sesudah). | Anak → Kelaminnya belum jelas. | Kasus khusus hanya terjangkau lewat impor JSON. | Pertanyaan terpisah + satu kalimat alasan; opsi "Bersamaan". | H2, H7 | ✅ 1024; 🧾 `keadaanOrang.ts` |
| LAB-025 🟠 | L3-024 | Pertanyaan "Ada yang hilang tanpa kabar?" → daftar Ayah/Ibu | Dua kotak centang bernama aksesibel "on", tanpa teks "Siapa yang hilang?". | `read_page`. | Pembaca layar tak tahu siapa. | Beri label dan pertanyaan. | H6 | ✅ |
| LAB-026 🟠 | L3-026, L1-031, B4 (TC-B4-A1, A7, konfirmasi ✅ 390 dan 1440) | Pohon mini Keluarga | Setelah Ayah dikembalikan "Masih hidup" atau paman dihapus, pohon tetap menggambar "Ayah/Ibu dari kakek dari ayah" dan "Kerabat 1/2/3" yang tak pernah dimasukkan. | LAB-001 lalu Ubah Orang tua. | Pohon tidak benar (aturan "pohon wajib benar"). | Bersihkan simpul yatim. | H5 | ✅ 1440, 1024 |
| LAB-027 🟠 | L3-007, W1-013 | Navigasi Lab Hitung | Saat ada kasus berjalan, "Lab Hitung" dan "Kembali ke Lab Hitung" membuka Hasil kasus itu (URL `#/hitung`); beranda Lab hanya lewat "Reset skenario". | Selesaikan kasus, klik Lab Hitung. | Buntu; "Reset" menakutkan. | Beranda Lab selalu terjangkau. | H3, H7 | ✅ · dikonfirmasi W1 (✅ 1440; 👀 sebagian lewat skrip); saran W1: tautan "Kasus baru" di Hasil |
| LAB-028 🟠 | L3-010 | Kasusmu `#/riwayat` | Teks pohon mini dibaca pembaca layar sebelum judul kartu. | `#/riwayat`. | Urutan baca kacau. | `aria-hidden` pada pohon mini. | WCAG 1.3.1 | ✅ |
| LAB-029 🟠 | L3-043, L3-044 | Kasusmu, mode العربية | Judul, filter, "Ganti nama", status tetap Indonesia; pohon mini kotak gelap kosong; "قبل 0 ساعات" untuk menit. | Pilih العربية, `#/riwayat` di 360. | Campur bahasa dan pratinjau hilang. | Terjemah penuh atau label "Indonesia saja"; perbaiki penskalaan RTL. | H4 | ✅ 360 |
| LAB-052 🟠 | L4-005 | Langkah Harta, jumlah kewajiban melebihi harta | Jenazah 60 jt + hutang 50 jt dari harta 100 jt: kedua baris tampil penuh ("−60" dan "−50", total 110 jt) dan "Untuk ahli waris Rp 0". Urutan prioritas (jenazah dulu, hutang hanya dari sisa 40 jt) tidak tampak; hutang yang tidak terlunasi tidak disebut. | Isi tiga angka itu. | Pembaca menjumlah sendiri dan menemukan 110 > 100; tidak tahu bahwa hutang Rp 10 jt tidak terbayar. | Tampilkan "Hutang terbayar Rp 40 jt, kurang Rp 10 jt". | H1, H9 | ✅ 1024 |
| LAB-053 🟠 | L4-006 | Langkah Harta, kalimat wasiat dipangkas | Kalimat "Kelebihan Rp X hanya berlaku kalau semua ahli waris setuju" muncul juga bila sisa harta sudah 0 (hutang = harta: kelebihan Rp 50 jt) dan bila wasiat melebihi seluruh harta (wasiat 200 jt dari harta 100 jt: "kelebihan Rp 166.666.667"). Persetujuan ahli waris hanya dapat melampaui 1/3 sampai sisa setelah hutang (KB K01-1), tidak lebih. | Isi: harta 100 jt, hutang 100 jt, wasiat 50 jt; lalu harta 100 jt, wasiat 200 jt. | Menjanjikan hal yang tidak mungkin. | Batasi kalimat ke "bisa sampai Rp sisa" atau tolak wasiat > sisa. | H2, H5 | ✅ 1024; KB `18_matriks_khilaf.md` K01-1 |
| LAB-054 🟠 | L4-009 | Jalan "Belajar", menu "Tambah mertua, menantu, ipar, dll." → Cicit | Cicit laki-laki yang ditambahkan tampil sebagai "Cucu laki-laki 2" (peran "Cucu laki-laki (dari anak lk)", simpul pohon sederajat dengan cucu 1, kolom Hasil "Cucu laki-laki 2"), bukan "Cicit". Hukum benar ("Terhalang oleh Cucu laki-laki 1") tetapi nama dan pohon menyesatkan; dialognya pun tidak bertanya cicit dari cucu yang mana. | Belajar → Perempuan → Harta → Keluarga → +Cucu laki-laki → menu → Cicit → Laki-laki → Simpan. | Awam menyimpulkan ada dua cucu; kalimat penjelasan "terhalang oleh cucu" terdengar aneh. | Tandai "Cicit laki-laki 1" dan gambar sebagai tingkat bawah; tanya induknya bila lebih dari satu cucu. | H2, H4 | ✅ 1024 (Hasil `#/hitung/mxitqs1x-e00cf`, "Cucu laki-laki 2: Terhalang oleh Cucu laki-laki 1.") |
| LAB-055 🟠 | L4-010 | Kartu "Hal lain" (wizard) dan kartu "Hal lain"/Periksa | Hanya dua mawani' yang bisa ditandai: beda agama dan ikut menyebabkan kematian. Budak (riqq), murtad, li'an/zina (K13-2), mafqud/khuntsa lewat kartu lain, tidak punya tempat dan tidak disebut sebagai "belum didukung". Kalimat pembuka menyiratkan itu semua ("Ada yang beda agama … atau terlibat"). | Wizard Keluarga → Hal lain → Ada. | Kasus dengan ahli waris budak/murtad menghasilkan angka salah tanpa peringatan; brief meminta setiap mawani'. | Sebut "Belum didukung: perbudakan, murtad, anak li'an" dengan tautan, atau kembalikan TIDAK_DIDUKUNG. | H1, H5 | ✅ 1024; 🧾 `packages/engine/src/stages/mawani.ts:13-17` (hanya agama dan pembunuhan); KB `02_asas_kewarisan.md` 2.4 |
| LAB-056 🟠 | L4-011 | Penghitung 22 jenis, menu hubungan jauh, kartu keluarga | Wala' (mu'tiq dan mu'tiqah, ahli waris no. 15 lk dan 10 pr di KB 03, K05-2 untuk Hanbali) tidak dapat dimasukkan lewat jalan mana pun; mesin mengenal MUTIQ/MUTIQAH. Artikel dan KB menyebutnya. | Telusuri kerabat lain, menu hubungan, kartu wizard. | Kasus sisa tanpa ahli waris lain ("baitul mal") atau Hanbali K05-2 tak dapat dicoba. | Tambah "Orang yang memerdekakan almarhum" di Kerabat lain, atau catat "belum didukung". | H1, H7 | ✅ UI; 🧾 grep: `MUTIQ` ada di `packages/engine/src/types.ts`, tidak di `apps/web/src` |
| LAB-057 🟠 | L4-013 | Dialog tambah kerabat dari menu hubungan jauh (Cicit) | Dialog tidak punya judul (alertdialog tanpa nama, kolom nama tanpa nama aksesibel, radio "Laki-laki" dan "Perempuan" berperan `type=button` di read_page). Tanpa cucu: galat merah "Tambahkan anaknya dulu." muncul sebelum pengguna berbuat apa pun, Simpan mati, tanpa tautan "Tambah cucu". | Belajar → Keluarga → menu → Cicit (tanpa cucu). | Buntu halus: pesan tidak menyebut "anak siapa" dan tidak menawarkan jalan. | Judul "Cicit dari siapa?", tautan "Tambah cucu dulu". | H9, H10 | ✅ 1024; read_page: `textbox [ref]` tanpa nama |
| LAB-058 🟠 | L4-019 | Wizard Keluarga, Ibu "Sudah meninggal" lalu "Sesudah" | Satu jawaban menambah enam kartu (6 menjadi 13 bagian: "Suami Ibu", "Anak dari Ibu", "Anak", "Anak dari Anak laki-laki", "Hal lain Ibu"). Nama bagian "Anak" dan "Anak dari Anak laki-laki" muncul dua kali di peta tanpa pemilik; hanya tiga yang berawalan Ibu. Kartu "Suami Ibu" bertanya "apakah beliau punya suami?" padahal Ayah (suaminya) sudah dijawab Masih hidup di kartu sebelumnya; jawaban tidak diisi dari kartu Ayah. | Ayah Masih hidup, Ibu Sudah meninggal → Sesudah. | Pengguna bingung "Anak" milik siapa; bisa mengisi "Tidak ada" untuk suami Ibu padahal ada. | Awali semua bagian turunan dengan pemilik ("Anak Ibu") dan isi otomatis dari kartu Ayah. | H4, H6 | ✅ 1024 peta bagian "Anak / Anak dari Anak laki-laki" ganda |
| LAB-059 🟠 | L4-021 | Hasil, dialog "Pilih madzhab" | Empat radio punya nama aksesibel "on" (read_page: `radio "on"` ×4); nama madzhab hanya teks sebelahnya. (L2-022 hanya mencatat keterangan identik dan fokus.) | Hasil → ganti madzhab → read_page. | Pembaca layar membaca "on, on, on, on". | `aria-label` tiap radio = nama madzhab. | WCAG 4.1.2 | ✅ `read_page` 1024 |
| LAB-060 🟠 | L4-023, H1-025 (terkait) | Navigasi Back dari Hasil | Back dari Hasil sebuah kasus tidak kembali ke wizard kasus itu, melainkan membuka Hasil kasus yang dibuka sebelumnya (id lain). Forward kembali lagi. Riwayat berisi kasus, bukan langkah. (Beda dari L1-022 yang mencatat Back keluar dari Lab.) | Buat 3 kasus berurutan; di Hasil kasus ke-3 tekan Back dua kali. | Orang yang menekan Back untuk "ubah yang tadi" masuk ke kasus orang lain; risiko mengubah data yang salah. | Back dari Hasil ke langkah Periksa kasus yang sama. | H3, H4 | ✅ 1024 `#/hitung/<id>` → `history.back()` ×2 menampilkan id berbeda · H1-025 (HSL-052): Back peramban saat dialog Langkah demi langkah terbuka juga meninggalkan kasus dan menutup dialog sekaligus |
| LAB-061 🟠 | L4-032 | Wizard "Kasus keluarga", kartu "Anak dari Ibu" (sesudah Ibu "Sudah meninggal → Sesudah") | Kartu terbuka dengan jawaban "Ya" dan satu "Anak laki-laki 1 (Sudah meninggal, Sebelum Ibu)" yang belum pernah diisi pengguna, dengan tombol Hapus yang berkata "masih punya keturunan di pohon". Identitas jelas bukan Almarhum (almarhum tak bisa dihapus), tetapi tak diberi keterangan siapa; kemungkinan anak lk almarhum yang ikut tertarik ke Ibu. 👀 | Kasus: istri, anak lk wafat sebelum + anak pr + cucu, Ayah hidup, Ibu wafat sesudah; Lanjut sampai "Anak dari Ibu". | Pengguna menghapus orang yang dikira salah, memutus garis keturunan. | Cantumkan "(almarhum sendiri)" atau jangan tampilkan. | H1, H5 | ✅ 1024 `#/hitung/mxitj483-n23i6/langkah/3` |
| LAB-062 🟠 | L4-033 | Kartu "Anak dari Ibu" | Pertanyaan hamil: "Waktu Ibu meninggal, apakah Istri atau Nenek (dari ibu) sedang hamil?" Memakai "Istri" untuk kartu milik Ibu (maksudnya istri almarhum) dan menumpuk dua orang berbeda dalam satu pertanyaan Ya/Tidak. | Sama dengan L4-032. | Awam tidak tahu "Istri" siapa; jawaban tunggal untuk dua orang. | Satu pertanyaan per orang dengan nama lengkap ("Istri almarhum"). | H2, H5 | ✅ 1024 |
| LAB-087 🟠 | B4-003 | Wizard Keluarga, stepper dan chip bagian ("Hal lain", "Kamu", tab "Periksa") | Saat buntu (LAB-001) tak ada chip atau tab yang boleh melompat; hanya pesan kecil di bar "Masih 4 bagian, lanjutkan dari Saudara kakek Kakek dari ayah." tanpa tindakan. | Ketuk chip atau "Periksa" saat kartu saudara kakek buntu. | Pengguna tak punya jalan keluar yang terlihat; membuat LAB-001 fatal. | Chip boleh melompat dengan peringatan, atau pesan memberi tindakan ("Biarkan 0 lalu lanjut"). | H3, H7 | ✅ 390 |
| LAB-089 🟠 | B4-009 | Pintu cepat "Belajar atau latihan soal", langkah 3 penghitung | Semua penghitung 0 tidak bisa lanjut; hanya pesan "Tambahkan minimal satu ahli waris." Kasus tanpa ahli waris (baitul mal, dzawil arham) tak bisa dicoba. | Pintu cepat → semua 0 → Lanjut: Periksa. | Tidak ada jalan mencoba kasus tanpa ahli waris di kedua pintu (wizard buntu LAB-001, pintu cepat menolak). | Izinkan dan tampilkan "tidak ada ahli waris, ke baitul mal (belum didukung penuh)". | H3 | ✅ 390 |
| LAB-092 🟠 | X1-007 | Impor berkas → wizard (`#/hitung`) | Setelah impor berkas lengkap (harta, 30 anak) pengguna dilempar ke langkah 1 dengan langkah 2-5 terkunci dan "0 dari 5 bagian selesai"; semua pertanyaan keluarga harus dijawab ulang walau datanya ada; "Lanjut" ditekan 8× tak pindah apa pun. Berkas ekspor sendiri tak bisa dibuka kembali tanpa mengulang. (Lebih luas dari LAB-046.) | Impor berkas kasus lengkap lewat "Buka berkas"; klik Lanjut berkali-kali. | Pekerjaan berulang; impor kehilangan gunanya. | Turunkan `kelompokDijawab` dari graf yang sudah ada dan langsung ke Periksa. | H3, H7 | ✅ langkah 1, "0 dari 5 bagian selesai", langkah 2-5 `disabled` |
| LAB-094 🟠 | X1-010 | Penyimpanan kasus (seluruh Lab) | Saat localStorage penuh, kasus tak tersimpan dan TIDAK ADA peringatan; muat ulang mengosongkan isian. `simpanLokal` menelan `QuotaExceededError` ("tetap jalan tanpa autosave"). Sejenis LAT-008 tetapi untuk kasus. | Penuhi localStorage (`setItem('junk'+n,'x'.repeat(1e5))`), isi kasus di `#/hitung`, muat ulang. | Kehilangan kerja berjam-jam tanpa tahu (perangkat penuh, mode privat Safari). | Banner "Penyimpanan penuh, kasus tidak tersimpan; Unduh berkas" saat `simpanMentah` bernilai false. | H1, H9 | ✅ `arif-waris:kasus` null setelah reload; 🧾 `apps/web/src/kasus.ts:40-47` |
| LAB-097 🟠 | X1-018 | Penyimpanan kasus lintas tab | Dua tab pada kasus yang sama tak saling sinkron: A menyimpan 111, B memuat harta kosong, B ketik 222, A ketik 333; B tetap menampilkan 222 padahal simpanan 333. Tak ada pendengar `storage` (grep nihil). Terakhir menulis menang tanpa peringatan. | Buka URL kasus yang sama di 2 tab, ubah harta bergantian. | Hitungan di tab B memakai angka berbeda dari yang tersimpan; kerja satu tab hilang diam-diam. | Dengarkan `storage`, tampilkan "Kasus ini diubah di tab lain, muat ulang?". | H1, H5 | ✅ B menampilkan 222, simpanan 333 |

#### 🟡 Rendah dan 💡 Peluang (satu baris: bagian · masalah · saran)

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| LAB-030 🟡 | L1-006, L3-025, B4-004 | Tombol Lanjut, peta bagian | "Saudara kakek Kakek dari ayah": kata Kakek dobel tanpa pemisah. Tulis "Saudara laki-laki kakek". | ✅ |
| LAB-031 🟡 | L1-016, L1-045, L3-016, L3-058, L3-072 | Dialog penjaga dan "Reset skenario" | "Riwayat hitung" (istilah lama) vs Kasusmu; "skenario" vs kasus; tombol "Reset" menakutkan padahal data disimpan. Dialog "Tinggalkan Lab Hitung?" juga muncul pada kasus yang sudah tersimpan dan bersaing dengan tur. Satu istilah, "Mulai kasus baru (yang ini tetap di Kasusmu)". | ✅ |
| LAB-032 🟡 | L1-019 | Kasusmu di 1440 | Kartu miring saling menindih; avatar "I A A" terbaca sebagai nama tombol. | ✅ |
| LAB-033 🟡 | L1-027 | Kartu "Hal lain" | Dua hal digabung (beda agama, terlibat kematian), kata "terlibat" terasa menuduh, 7 nama menjadi 14 kotak, dan ringkasan Periksa tidak menyebutnya. Pisahkan dan tampilkan di Periksa. | ✅ |
| LAB-034 🟡 | L1-028, L4-016 | Penghitung Istri | Istri ke-5: pesan mentah "ISTRI maksimal 4", tombol + tidak dinonaktifkan, pesan basi. "Istri paling banyak empat (aturan fikih)". | ✅ |
| LAB-035 🟡 | L1-029 | Penghitung anak | Tanpa batas atas (30 anak dalam 1,8 detik). Batas wajar atau "tambah banyak sekaligus". | ✅ |
| LAB-036 🟡 | L1-033, L1-046 | Kartu dan nama orang | Tiga gaya jawaban (Ya/Tidak, penghitung, 3-4 tombol); kolom nama tanpa label; "Saudara lk kandung 1" vs "Kakak/adik laki-laki kandung 1". Satu pola dan satu sebutan. | ✅ |
| LAB-037 🟡 | L1-038, X1-016 | Tahun wafat | 5, 12, 1500, 2099 diterima; "-5" menjadi 5. Rentang 1900 sampai tahun ini. | ✅ · X1: ✅ `0001`, `9999`, `2100` (masa depan) diterima; `-5` jadi 5; `1e9` jadi 19; 20 digit dipotong ke 9999; tak ada peringatan wafat di masa depan |
| LAB-038 🟡 | L1-039, L4-001, B4-012 | Jawaban "Sudah pernah dibagi" | Tak ada cara menyatakan sebagian/seluruhnya; pesan galat membocorkan alasan desain. Pertanyaan lanjutan + alasan bertanya. | ✅ |
| LAB-039 🟡 | L1-042 | Semua langkah | Fokus tetap di tombol Lanjut; kartu baru beranimasi menggeser ±50 px sehingga klik berikutnya meleset (data salah mungkin). Fokus ke judul, tunda interaksi. | ✅ |
| LAB-040 🟡 | L1-047, W1-016 | Stepper dan tur | Centang pada "Periksa" yang belum terjawab; tur "Empat langkah" vs stepper 5 titik. Samakan hitungan. | ✅ · dikonfirmasi W1: "Periksa ✓" pada kasus baru yang belum sampai Periksa (👀 1440) |
| LAB-041 🟡 | L1-048 | Teks kontekstual Kakek-nenek | Judul menyebut nenek yang tak selalu ditanya; pertanyaan pintu tanpa alasan; "kandung/satu ayah" tanpa contoh. Satu kalimat alasan per kartu. | ✅ |
| LAB-042 🟡 | L1-049, L4-022 | Awal Lab dari Hasil | `#/hitung` saat Hasil terbuka tetap Hasil; ketuk "Lab Hitung" di HP menampilkan hero kosong beberapa detik. Sinkronkan rute. | ✅ |
| LAB-043 🟡 | L1-050 | Nama merek | Lima nama untuk satu produk (lihat CPY). | ✅ |
| LAB-044 🟡 | L3-031 | Mafqud | Satu orang hilang melahirkan 8 bagian dan sub-pertanyaan sebelum/sesudah. Ringkas. | ✅ |
| LAB-045 🟡 | L3-036, L3-039, L3-040, L3-041, L3-042 | Kasusmu | Dialog nama: tanpa penghitung 80 karakter dan galat kosong; hapus tanpa Urungkan dan menyebut "akunmu" ke tamu; urutan Tersimpan dulu bukan menurut waktu; pencarian kosong tanpa "Tampilkan semua"; 360 px: 16 kartu ±7.500 px, Hapus 39×40 dekat Ganti nama. | ✅ 1024, 360 |
| LAB-046 🟡 | L3-062 | Impor berkas valid | Berkas M2 (tanpa Ayah/Ibu) tetap meminta jawab ulang Ayah/Ibu. Terima apa adanya. | ✅ |
| LAB-047 🟡 | L3-077 | Templat "Istri dan anak" | Dijanjikan "tinggal isi harta", tetapi tetap meminta Ayah/Ibu; "Ubah Ahli waris" sebelum harta diisi membuka Harta. Sesuaikan teks. | ✅ |
| LAB-048 🟡 | L3-045 | Ganti bahasa | `location.reload()` menghapus posisi gulir dan keadaan dialog/kuis. Terapkan tanpa muat ulang. | ✅ (lihat BRD-009) |
| LAB-049 🟡 | L3-032 | Mafqud | Keterangan "Ubah di pertanyaan lanjutan" bukan tautan. Jadikan tautan. | ✅ |
| LAB-063 🟡 | L4-002 | Wizard langkah 1, jawaban "Tidak tahu" | "Tidak tahu" diterima begitu saja, tanpa kalimat tindak lanjut seperti "Sudah pernah dibagi" yang memberi peringatan; pengguna tidak tahu efeknya pada hasil. Saran: Satu kalimat dampak di bawah tiap jawaban. | ✅ |
| LAB-064 🟡 | L4-007 | Langkah Harta, tombol "Rinci per jenis" | Beralih dari Total langsung (Rp 100 jt) ke Rinci per jenis menampilkan Total Rp 100.000.000 padahal keenam kolom jenis kosong; begitu satu kolom diisi, total lama (100 jt) hilang tanpa kabar (30 jt tabungan menjadi total 30 jt). Saran: Saat beralih, kosongkan total atau letakkan di "Lainnya". | ✅ 1024 |
| LAB-065 🟡 | L4-008 | Wizard, hapus baris (Istri 2) | Dialog "Hapus Istri 2? Istri 2 dihapus dari keluarga ini." berisi kalimat pernyataan tanpa akibat; nomor istri di bawahnya digeser diam-diam (Istri 3 menjadi Istri 2). Nama bawaan bergantung urutan. Saran: "Istri 2 akan dihapus. Istri 3 dan 4 menjadi Istri 2 dan 3." | ✅ |
| LAB-066 🟡 | L4-012 | Jalan "Belajar", bagian "Kerabat lain", tautan "Kok kakek dari ibu, cucu dari anak perempuan, atau bibi tidak ada?" | Jawaban menyebut mereka tidak ada di daftar dan "Aplikasi menghitung bagian mereka dengan metode tanzil", padahal menu "Tambah mertua, menantu, ipar, dll." di panel kanan memuat "Kakek dari ibu" dan "Bibi". Dua tempat saling bertentangan; awam tak tahu jalan mana yang benar. Saran: Tautan di jawaban ke menu itu. | ✅ 1024 |
| LAB-067 🟡 | L4-015 | Wizard Keluarga, pertanyaan hamil pada kartu cucu | "Waktu Anak laki-laki meninggal, apakah Istri sedang hamil?" memakai "Istri" tanpa pemilik (istri anak yang meninggal, bukan istri almarhum) dan pilihan "Tidak ada / Ada" sedangkan pertanyaan hamil lain memakai "Tidak/Ya". Saran: "Istri dari Anak laki-laki"; seragamkan "Tidak/Ya". | ✅ 1024 |
| LAB-068 🟡 | L4-017 | Jalan "Belajar", langkah 1 | Jalan ini hanya bertanya jenis kelamin; jalan "Kasus keluarga" bertanya nama, tahun wafat, "sudah dibagi?". URL tetap `#/hitung` tanpa id sampai jawaban pertama. Dua wizard bernama sama (langkah 1 dari 4) dengan isi berbeda, tanpa penjelasan. Saran: Beri label jalan pada stepper atau satukan pertanyaan. | ✅ |
| LAB-069 🟡 | L4-018 | Jalan "Belajar", penanda pewaris perempuan | Teks "Mayit pertama: Almarhumah" memakai istilah Arab "Mayit" (tahap awam), sedangkan simpul pohon dan Hasil menulis "Almarhum" untuk pewaris perempuan ("A Almarhum", "Mayit: 1: Almarhum"). Jenis kelamin ada, label tidak mengikutinya. Saran: "Almarhumah" di pohon dan Hasil; ganti "Mayit" dengan "Orang yang wafat". | ✅ 1024 |
| LAB-070 🟡 | L4-020 | Hasil, "Sudah ada yang menerima sebagian?" | Galat "Jumlah yang sudah diterima melebihi tirkah bersih. Periksa lagi isian." memakai istilah "tirkah bersih" tanpa arti dan tidak menyebut angkanya. Saran: "Melebihi harta yang dibagi (Rp 240.000.000)." | ✅ 1024 |
| LAB-071 🟡 | L4-025 | Dialog tambah kerabat dari menu (Bibi vs Cicit) | Kolom nama berbeda aturan: "Nama (wajib, supaya bisa disebut di pohon)" untuk Bibi; "Nama (boleh dikosongkan)" untuk Cicit; judul "Tambah Bibi untuk almarhumah" ada pada Bibi, tidak ada pada Cicit. Saran: Satu pola dialog. | ✅ 1024 |
| LAB-072 🟡 | L4-026 | Hasil, kasus hanya Suami (K09-1) | Syafi'i: "Suami 1/2" dan baris "Sisa: dzawil arham / baitul mal". Opsi `kebijakanSisa` (radd atau baitul mal) di mesin tidak punya kontrol di UI sehingga pengguna tak dapat melihat dampak "baitul mal tegak atau tidak" yang KB K09-1 sebutkan sebagai titik khilaf. Saran: Sakelar "Baitul mal tegak?" di Hasil. | ✅ 1024; 🧾 `packages/engine/src/types.ts:82` (tidak ada di `apps/web/src`) |
| LAB-073 🟡 | L4-028 | Dialog "Siapa yang sedang hamil?" dan "Tambah Bibi" | Tombol "Lanjut →" dan "Simpan" nonaktif abu-abu tanpa alasan sampai satu pilihan dibuat. Catatan audit UX proyek: tombol tak dinonaktifkan, beri tahu yang kurang. Saran: Aktif; pesan "Pilih siapa yang hamil" saat diklik. | ✅ 1024 |
| LAB-074 🟡 | L4-029 | Hasil, harta sangat kecil | Harta Rp 1 diterima; hasil menampilkan Suami "Rp 0" dengan label "Diterima 1 penerima" dan "Sisa pembulatan Rp 1", status "Pasti", tanpa kalimat bahwa pembulatan menghapus seluruh nilai. Saran: Peringatan "Harta lebih kecil dari satuan pembulatan". | ✅ 1024 |
| LAB-075 🟡 | L4-030 | Panel "Ringkasan kasus" (wizard), label "AHLI WARIS" | Memuat semua kerabat yang diisi sebelum aturan penghalang: Ayah + Nenek dari ayah tampil "AHLI WARIS: Ayah, Nenek (dari ayah)" padahal Hasil menyatakan nenek "Terhalang oleh Ayah" (Syafi'i); Ibu wafat sesudah + Nenek dari ibu serupa. Saran: Judul "Keluarga yang diisi". | ✅ 1024 |
| LAB-076 🟡 | L4-031 | Panel "Ringkasan kasus", "KONDISI KHUSUS" | Nilai "1 dicatat" tanpa menyebut apa (pada kasus Ibu wafat sesudah almarhum dan hamil "Ada"). Saran: Tampilkan daftar singkat. | ✅ 1024 |
| LAB-050 💡 | L3-022, L3-082 | Impor | Tidak ada templat berkas; memasukkan M1-M12 lewat wizard puluhan klik. Impor cepat untuk konsultan; opsi "Bersamaan". | ✅ |
| LAB-051 💡 | L3-033, L3-064 | Dialog bayi | "Bayinya sudah lahir?" lima pilihan dengan penjelasan awam sudah baik; "Ubah nama/harta/Ahli waris" di Hasil sudah ada. Pertahankan. | ✅ |
| LAB-077 💡 | L4-027 | Langkah Harta | Hanya rupiah ("Rp"), tanpa pilihan mata uang atau satuan; tak ada keterangan bahwa nilai bukan rupiah (emas, dolar) dikonversi lebih dulu. Saran: Catatan "Masukkan nilai setara rupiah" atau pilihan mata uang. | ✅ 1024 |
| LAB-078 💡 | L4-034 | Kartu Ibu/Ayah "Sudah meninggal" → "Sesudah" | Sebelum menekan "Sesudah", beri satu kalimat: "Ini menambah 6 bagian karena bagian Ibu diwariskan lagi." Pengguna kini terkejut oleh "10 dari 13 bagian". Saran: Kalimat pratinjau konsekuensi. | ✅ 1024 |
| LAB-080 🟡 | W1-010 | Wizard Keluarga, urutan layar di 390 | Pohon mini menempati ±40% layar sebelum pertanyaan; dua tombol "Lanjut" sekaligus ("Lanjut: Anak" di kartu, "Lanjut: Periksa" di bar) padahal lima bagian belum selesai; tiap anak wajib satu jawaban "Keadaannya sekarang?" (3 anak = 3 ketukan) tanpa "semua masih hidup". Saran: satu tombol Lanjut; bawaan "masih hidup" dengan galat bila diganti; pohon di bawah. | ✅ 390 (👀 apakah bar "Lanjut: Periksa" menolak saat belum lengkap tidak diuji) |
| LAB-081 🟡 | R1-005 | Jalan Belajar, menu simpul Istri → Hapus (Istri yang punya anak) | Pohon dan Periksa lalu menulis "Istri, meninggal sebelum almarhum": fakta yang tak pernah dijawab pengguna; di Hasil ia jadi "wafat". Kasus berubah arti diam-diam. Saran: jelaskan di dialog bahwa ia akan tampil wafat dan tanyakan "Apakah istri sudah wafat sebelum almarhum?". | ✅ 1440 |
| LAB-082 🟡 | R1-006 | Wizard langkah 4, "Beda agama / Ikut menyebabkan" | Mencentang kategori tanpa memilih satu orang pun tetap bisa "Lihat hasil", tanpa pesan, status "Pasti". Saran: pesan "Pilih siapa yang beda agama". | ✅ 1440 |
| LAB-083 🟡 | R1-008 | Wizard, layar penuh pohon ("Lihat pohon lengkap") | Petunjuk "ketuk orang untuk penjelasannya" dan "roda tetikus atau tombol + dan −"; ketukan simpul tidak membuka apa pun (hanya cincin fokus), padahal di Hasil fungsi yang sama membuka modal. Petunjuk khusus mouse tampil di ponsel. Saran: buka penjelasan ringkas atau ubah petunjuk per layar/perangkat. | ✅ 1440, 360 |
| LAB-084 🟡 | R1-009 | Dialog "Ubah …" dari menu simpul (jenis kelamin) | Mengganti "Anak laki-laki" ke Perempuan langsung memindahkan orang ke jenis lain dan mengubah hitungan tanpa peringatan dampak (anak perempuan menerima separuh bagian laki-laki). Saran: satu kalimat "Ini mengubah bagian yang diterima". | ✅ 1440 |
| LAB-085 🟡 | R1-015 | Wizard, "Reset skenario" di langkah 3 (kasus dilanjutkan dari Lab) | Klik tidak memunculkan dialog atau perubahan terlihat; riwayat tetap berisi kasus; tombol terkesan mati (lihat juga LAB-031). Saran: konfirmasi dan umpan. | 👀 satu percobaan 1440 |
| LAB-086 💡 | R1-016, P1 (cek ulang) | Menu simpul pohon | Tombol pemicu tanpa `aria-haspopup="menu"`/`aria-expanded`; label "Buka menu Istri" tidak menyebut isinya (tambah/ubah/hapus). Saran: atribut ARIA dan label "Aksi untuk Istri". | ✅ 1440 (DOM) · P1: ✅ `aria-haspopup`/`aria-expanded` = null pada "Buka menu almarhum"; menu Bagikan layar penuh memakai pola menu berbeda (HSL-093) |
| LAB-088 🟡 | B4-005 | Kartu Paman kandung ayah setelah + | Baris paman menampilkan "Kelaminnya belum jelas" padahal "paman" pasti laki-laki, dan memunculkan lagi kewajiban "Keadaannya sekarang?". Sembunyikan pertanyaan kelamin untuk peran berkelamin tetap (lihat LAB-024). | ✅ 390 |
| LAB-090 🟡 | X1-003 | Impor berkas kasus | Sebagian pesan galat tak lewat kamus `t()` (hardcode) dan menyebut kunci internal: "Orang tua X tidak ada di file", "Bagian X rusak", "Nilai X harus angka bulat ...", "Jenis harta ... tidak dikenal". Pindah ke kamus `hitung.*`, sembunyikan id. 🧾 `apps/web/src/kasus.ts:32-35` |
| LAB-091 🟡 | X1-006 | Impor berkas kasus | Mesin menolak 5 istri (PERLU_INPUT "melebihi batas 4") tetapi impor meloloskannya; galat baru muncul di Hasil. Tampilkan galat saat impor. ✅ `jalankan` → PERLU_INPUT |
| LAB-093 🟡 | X1-009 | `#/hitung/<id>` (Hasil) untuk kasus belum lengkap | Mengubah hash dari `.../langkah/1` ke `#/hitung/<id>` tak mengganti layar dan muat ulang kembali ke `langkah/1`; URL Hasil yang disalin tak membuka Hasil tanpa penjelasan. Beri pesan "kasus ini belum lengkap". ✅ |
| LAB-095 🟡 | X1-014 | Isian harta vs tahun wafat | Digit Arab-Indic (`١٠٠٠`) diterima di Harta tetapi ditolak diam-diam di tahun (`٢٠٢٠`), padahal ada mode العربية. Samakan normalisasi digit. ✅ |
| LAB-096 🟡 | X1-017 | Isian nama (wizard) | Spasi saja, karakter kontrol (`A\u0000B`), U+202E (override RTL), dan homoglif Sirilik lolos dan tersimpan; nama tampak kosong atau menipu di riwayat dan tautan bagikan. Trim; buang kontrol dan bidi override. ✅ panjang tersimpan 3/3/10 |

### 5.2 HSL: Hasil dan penjelasan (inti laboratorium)

> Lanjutan dari H1 dan P1: **HSL-042..HSL-079** Tampilan Sinema (bagian 5.12), **HSL-080..HSL-085** tabel (5.13), **HSL-086..HSL-095** pohon keluarga (5.14). Catatan H1 dan P1 juga ditambahkan ke HSL-016, HSL-017, HSL-018, HSL-019, HSL-020, HSL-021, HSL-028 (kolom Asal dan Bukti).

Angka layar Hasil dicocokkan dengan `docs/kb/16_kasus_uji.md`: 22 dari 24 kasus bisa dimasukkan dan semuanya tepat. Temuan di bawah bukan soal angka, melainkan **janji "laboratorium"** (bisa dicoba, bandingkan, kembalikan) dan **kejelasan penjelasan**.

#### 🔴 Tinggi

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| HSL-001 🔴 | L2-002 | Hasil setelah "Ubah jumlah" | **Tidak ada perbandingan sebelum/sesudah.** Artikel (Tabel 5 dan 7) menjanjikan "lengkap dengan perbandingan sebelum dan sesudah". Nyatanya setelah "+" pada Istri daftar langsung berubah (1/8 → 1/16) tanpa sorotan; satu-satunya tanda adalah "Tersimpan di perangkat ini". | Buka kasus Istri + Anak, Ubah jumlah Istri "+", Selesai. | Inti "ubah, amati, simpulkan" bergantung pada ingatan pengguna. Klaim artikel tidak terbukti. | Simpan "susunan awal" dan tampilkan strip selisih per orang (1/8 → 1/16, Rp 30 jt → 15 jt) dengan kalimat "yang berubah karena ...". | H1, H6 | ✅ 1440 · dikonfirmasi W1 (✅ 1440) |
| HSL-002 🔴 | L2-003 | Hasil, "Ubah jumlah" dan "Reset skenario" | **Coba-coba menimpa kasus tersimpan tanpa Urungkan.** Tidak ada "kembalikan susunan awal" (artikel Tabel 14 no. 4 menyatakan sudah ditambah). "Reset skenario" tidak mengembalikan, melainkan membuka kasus baru dan menyimpan isian sekarang sebagai "data belum lengkap". | Buka kasus, tambah satu istri, tutup, muat ulang: kasus asli hilang, tersimpan versi 2 istri. | Kasus nyata keluarga rusak karena coba-coba; pelajar tak bisa kembali. Mengancam keselamatan data. | Dua mode: "Coba-coba" (salinan sementara dengan "Kembali ke awal") dan "Ubah kasus"; atau tombol Urungkan di toast. | H3, H5 | ✅ 1440; 🧾 `Hasil.tsx` (kaki), teks konfirmasi Reset |

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| HSL-003 🟠 | L2-001 | Hasil, modal orang "Ubah jumlah" | Artikel menjanjikan anggota "ditambah, dihapus, atau diubah langsung dari hasil". Nyatanya hanya jumlah jenis yang sudah ada; menambah jenis baru (mis. ayah di Percobaan 1) memaksa ke wizard langkah 3. Diturunkan dari 🔴: ada jalan keluar lewat wizard, tetapi pelajar kehilangan konteks angka sebelumnya. | Kasus Istri + Ibu + 2 saudara, ketuk Ibu → "Ubah jumlah". | "Bagaimana kalau" tidak terjadi di satu layar. | Tombol "Coba tambah/kurangi" untuk seluruh jenis, langsung menghitung ulang. | H3, H7 | ✅ 1440; 🧾 `ModalUbahJumlah.tsx:34`, `Hasil.tsx` |
| HSL-004 🟠 | L2-004, L2-021, L2-087 | Hasil, kartu "Bandingkan madzhab" | Ruang "Banding madzhab" (artikel Tabel 6) tidak ada di Hasil biasa: kartu membuka dialog pilih satu. Tabel berdampingan hanya di mode Belajar sesudah jawaban terbuka, hanya baris yang nominalnya berbeda, tanpa sumber. Semua kasus radd (B09-B11) di Hanbali/Hanafi/Maliki berujung TIDAK_DIDUKUNG (K09-1 belum punya overlay). Diturunkan dari 🔴: bandingan ada di mode Belajar. | Buka kasus B14, tekan "Bandingkan madzhab". | Khilaf tak terlihat berdampingan; untuk anak perempuan + ibu saja perbandingan gagal. | Tabel 4 kolom di semua kasus dengan sel beda disorot dan sumber; isi overlay radd. | H6, H7 | ✅ 1440; 🧾 `Hasil.tsx:486-489`, `BandingMadzhab.tsx:1-4` · dikonfirmasi W1 (✅ 1024) |
| HSL-005 🟠 | L2-006, L2-007 | Tabel faraidh, akdariyyah (B12) dan jadd wal ikhwah (B14) | Baris kakek berlabel "2/3 bagian tertentu" (sebenarnya bagian gabungan kakek + saudari) dan "1/4 bagian tertentu" (sebenarnya 1/3 dari sisa). | Buka B12 dan B14. | Awam mengira kakek punya fardh 2/3 atau 1/4. | Label sel gabungan "Kakek + saudari: 2/3 (dibagi 2 : 1)"; "1/3 dari sisa (= 1/4 harta)". | H2, H4 | ✅ |
| HSL-006 🟠 | L2-008, L2-009, L2-010 | Qarib masy'um (B17) | Dua saudara sebapak yang menerima 0 dihitung "Penerima 5 orang"; tahap 2 menulis "Tidak ada yang terhalang" lalu tahap 3 mereka "tidak mendapat bagian"; modal berjudul "MENERIMA BAGIAN" dengan pertanyaan "Kenapa mendapat sisa?". | Buka B17. | Tiga pernyataan saling bertentangan. | Pindahkan ke "Tidak mendapat bagian" dengan alasan khusus; modal bentuk "tidak mendapat". | H2, H4, H9 | ✅ |
| HSL-007 🟠 | L2-011, L2-012, L2-023 | Madzhab Hanbali, musyarrakah (B13) | Modal menampilkan teks mesin "Rujukan K07-1 belum tersedia di KB." dan "Urutan ashabah menurut [SYF]"; tahap 2 kontradiksi ("tidak digabung" lalu "5 orang mewarisi"); beda dengan Syafi'i (tasyrik) tak dikatakan; "tiap titik menyebut sumbernya" tak terlihat. | B13 → Hanbali → ketuk saudara kandung → Langkah demi langkah. | Kasus khilaf paling edukatif tanpa penjelasan; kode teknis bocor. | Isi rujukan overlay dan sembunyikan kode; satu kalimat "Syafi'i menggabungkan ...; Hanbali tidak". | H2, H9, H10 | ✅ 🧾 `refs.ts:271` |
| HSL-008 🟠 | L2-013 | Hasil Hanafi (B04, B12) | 👀 Hanafi menghitung "suami, ibu, kakek" sama dengan Syafi'i dan berstatus "Pasti"; KB 18.4 menandai R04-6 [HNF] belum dikaji; `bagian.ts:218` memberi pengecualian. Perlu keputusan peninjau fikih. | B04 → Hanafi. | Bila keliru, hasil Hanafi salah berlabel pasti. | Putuskan tertulis di KB 18. | H2 | ✅ 1440; 🧾 `rulesets/berlaku.ts:6`, `stages/bagian.ts:218` |
| HSL-009 🟠 | L2-014, L2-020 | Hero Hasil dan kaki halaman, madzhab non-Syafi'i | Chip tetap "Pasti" padahal sumber sekunder (Lahim, Ithraa); kaki halaman tetap "Hasil ini menurut madzhab Syafi'i." walau hero "Menurut madzhab Hanbali". | B13 → Hanbali, gulir ke bawah. | Dua pernyataan bertentangan; "Pasti" melebih-lebihkan keyakinan. | Nama madzhab aktif di kaki; chip "Sesuai Hanbali (sumber sekunder)". | H1, H4 | ✅ 🧾 `Hasil.tsx:541` |
| HSL-010 🟠 | L2-015, L2-016, L4-024 | Lab Hitung → Hasil, dzawil arham dan cicit (B24, B18) | Kasus khalah + 'ammah dan cicit tidak bisa dimasukkan lewat checklist (`adaAhliWaris` hanya menghitung checklist). Teks FAQ bilang dzawil arham "belum dihitung" padahal mesin mendukung. | Muat kasus dari kode soal; cari cicit di wizard. | Kasus uji wajib B18/B24 tak bisa direproduksi pelajar. | Tambah bagian kerabat jauh atau samakan teks. | H4, H6 | ✅ 🧾 `layar/wizard/validasi.ts:55`, `grafAhliWaris.ts:24` |
| HSL-011 🟠 | L2-018, L2-066 | Kartu TIDAK_DIDUKUNG dan PERLU_INPUT | Kode internal tampil: "belum dikaji untuk madzhab Maliki: R09-7"; PERLU_INPUT: "Jika hilang → mafqud (bab 13b)" tanpa menyebut siapa dan "Ubah data" selalu ke langkah 1. | B09 → Maliki; kasus ayah "tidak diketahui". | Melanggar keputusan produk (tanpa kode teknis); orang tak tahu apa yang harus diisi. | "Pembagian sisa (radd) belum tersedia untuk madzhab Maliki"; tunjuk "Ayah" dan lompat ke bagiannya. | H2, H9 | ✅ · dikonfirmasi W1 (✅ 1024, kasus 3 mayit di Hanbali) |
| HSL-012 🟠 | L2-024, L2-025, L2-026, L2-027, L2-097 | Langkah demi langkah: tashih, bagian awal, radd, mafqud | Satu tahap memuat 3-6 ide dan 3-5 istilah baru (tabayun, ru'us, tashih; fardh, hajb nuqshan, ashabah, kalalah; mauquf, taqdir, jami'ah). Visual radd menulis "2 kotak kosong dibuang (radd)". Melanggar "maks. satu istilah baru per langkah, dua kalimat". | B01 tahap 6; B10 tahap 5; B09 tahap 5. | Beban kognitif tertinggi tepat di tahap tersulit; konsep radd keliru terbawa. | Pecah tashih jadi 3 tahap; pisahkan radd dan tashih; "dikembalikan ke ahli waris". | H2, H8, H10 | ✅ |
| HSL-013 🟠 | L2-030, L2-084 | "Kenapa begitu?" | Tombol berjanji alasan tetapi yang terbuka hanya judul rujukan dan kode mentah ("shamela:499/2350", "hadits:bukhari:2742"). | Tahap 1 atau 6 → "Kenapa begitu?". | "Mengapa" tak terjawab; identitas teknis bocor. | Satu alasan awam dulu; sumber di ketukan kedua tanpa kode. | H2, H10 | ✅ 1440 |
| HSL-014 🟠 | L2-032, C1-156 | Modal orang, pelajaran, FAQ, glosarium | Lencana "Draf, menunggu pengecekan tim keilmuan" muncul di setiap modal, pelajaran, FAQ, kuis. | Ketuk siapa pun. | Status internal tampil ke publik; merusak kepercayaan dan menyulitkan klaim "terverifikasi". | Satu pernyataan di Tentang; lencana hanya pada butir yang benar-benar belum diperiksa. | H2, H8 | ✅ 🧾 `materiSementara.ts:9`, `Faq.tsx:33`, `Glosarium.tsx:47`, `ModalOrang.tsx:120` |
| HSL-015 🟠 | L2-040, L2-041, L2-042, L2-043 | Mode العربية, Hasil dan Langkah | Separuh teks Hasil dan seluruh narasi langkah tetap Indonesia; "Langkah {n} dari {total}" dan tombol tur tak lewat `t()`. | Ganti ke العربية → B07. | Klaim "penjelasan langkah berbahasa Arab" tak terpenuhi. | Selesaikan terjemah atau beri catatan "sebagian". | H2, H4 | ✅ 1440 |
| HSL-016 🟠 | L2-054, H1-039 | Hero Hasil, chip "Pasti" | "Pasti" tampil walau harta 0 (nominal ••••••) dan bagian keluarga belum dijawab (templat). | Muat kasus harta 0. | Awam mengira nominal disembunyikan demi privasi, bukan karena belum diisi. | "Isi harta untuk melihat rupiah", status "Menunggu harta". | H1 | ✅ · H1-039: harta belum diisi menampilkan "Harta dibagi Rp ••••••" dan "sudah bersih dari utang dan wasiat", sama dengan mode sembunyi nominal; sinema melewati tahap harta (✅ 1024) |
| HSL-017 🟠 | L2-057, L2-102, L3-055, H1-002, P1-004 | Tutup modal orang, Bagikan, Pilih madzhab, lapisan Langkah | Fokus kembali ke BODY, bukan ke pemicu; latar tidak `inert`. (Lembar Bagikan sudah benar.) | Ketuk Suami → Esc. | WCAG 2.4.3. | Satu komponen dialog yang mengembalikan fokus. | H3 | ✅ · H1/P1: fokus ke BODY juga setelah Langkah demi langkah ditutup (H1-002, ✅ 1024) dan setelah modal orang ditutup di layar penuh pohon (P1-004, ✅ 1024); dialognya tanpa jebakan fokus: lihat HSL-042 |
| HSL-018 🟠 | L2-067, L2-068, L3-053, V-02, P1-010 | Dialog Bagikan (tamu) | "Alasan tiap bagian: buka tautan hasil." tanpa tautan; orang yang tak dapat bagian tidak muncul; tombol merah "Hapus kasus ini" di dalam Bagikan dengan "dari akunmu" untuk tamu. | Tamu, B15 → Bagikan. | Menjanjikan yang tak ada; hapus di tempat tak terduga; "kok saya tidak dapat?" tak terjawab. | Hapus kalimat bila tak ada tautan; cantumkan "Saudara: terhalang oleh ayah"; pindahkan Hapus. | H2, H5 | ✅ 1440, 1024 · dikonfirmasi W1 (✅ 390) · P1-010: "Hapus kasus ini" (99×18) dan "Tutup" (35×18) hanya tautan kecil di bawah 24 px; konfirmasi "Hapus kasus ini?" ada (✅ 1024) |
| HSL-019 🟠 | L2-070, L3-057, L3-054, W1-015, H1-042, P1-017 | Cetak dan Unduh | Tidak ada `@media print`; "Cetak" hanya di menu pohon layar penuh; unduh selalu `kasus-waris.json` tanpa umpan. Belajar menjanjikan "ringkasan satu halaman untuk dicetak". | grep `@media print` kosong. | Konsultan tak bisa membawa hasil ke musyawarah (TC-F03). | Gaya cetak untuk Hasil; nama berkas memuat judul/tanggal. | H7, H10 | 🧾 `PohonLayarPenuh.tsx:124` · dikonfirmasi W1: 0 aturan `@media print`, tanpa tombol Cetak/PDF (✅ 390); W1-015: ekspor selalu `kasus-waris.json` tanpa nama/tanggal/madzhab, impor membuka kasus baru tanpa notifikasi (✅ 1024) · H1-042: cetak tak diuji langsung, 0 `@media print` di `gaya/*.css`; P1-017: menu Bagikan layar penuh hanya "Ekspor" (dialog teks yang sama: WhatsApp, Salin teks, JSON) dan "Cetak" (`window.print()`), tanpa ekspor gambar (PNG/SVG) pohon (✅ 1024) |
| HSL-020 🟠 | L2-071, L2-072, L2-073, H1 (cek ulang) | Hasil di HP 390/360 | Hero memakan ±580 px; baris jawaban pertama di y=742 dari 844, di balik bar bawah; tabel 482 px di wadah 324 px; "0 tidak mendapat" tampil walau nol. | Buka B07 di 390. | Di rapat keluarga tak satu angka pun terlihat di layar pertama (TC-F05). | Daftar di atas, hero ringkas, kolom nama lengket. | H1, H8 | ✅ 390 · W1: berubah, kartu "Bagianmu, sebagai anak laki-laki" kini muncul di layar pertama; daftar pertama tetap di bawah lipatan (✅ 390) · H1: di 360 tabel 503 px di wadah 294 px, kolom "Per orang saham" dan "Nominal" di luar layar tanpa petunjuk gulir (✅ 360); lihat juga HSL-082 dan BLJ-034 untuk tabel sinema dan pelajaran |
| HSL-021 🟠 | L2-075, P1-015 | Pohon pratinjau Hasil | Teks simpul 6,5 px dan nominal 5,6 px di semua lebar; hanya layar penuh (13 px) terbaca. | B07 di tiap lebar. | Ikon utama lab tak terbaca. | Batas bawah skala 11 px dan gulir. | H1, H8 | ✅ 6 lebar · P1-015: di 390 pohon `qa-besar` 417 px dalam wadah 324 px (`overflow:auto`), geser tanpa petunjuk, teks ±5 px (✅ 390) |
| HSL-022 🟠 | L2-092, L2-095, L2-096 | Hasil gharqa (TC-B37, B38) | Dua almarhum bernama sama "Anak laki-laki" tanpa nomor ("dari Anak laki-laki dan Anak laki-laki"); enam kolom rupiah dengan judul identik. | Muat `qa-G1`, `qa-G2`. | Kasus berlapis tak terbaca. | Nomor otomatis dan kolom bernomor. | H2, H4, H6 | ✅ 1440 |
| HSL-023 🟠 | L2-104, L3-052, L3-003 | Hasil munasakhat M2, modal Istri dan teks Bagikan | Janji artikel "16 = 9 + 7" tidak ditulis; modal hanya "3 bagian (3/24)" dan "1 bagian (1/3)"; teks Bagikan hanya Istri dan Anak lk (tanpa menyebut kasus berlapis) sehingga penerima bingung 1/8 vs 2/9. | Muat M2, ketuk Istri; Bagikan. | Aliran harta (nilai jual utama) tak terlihat. | Baris "9 (istri, 3×3) + 7 (ibu, 1×7) = 16"; satu kalimat "Anak perempuan wafat sebelum harta dibagi". | H1, H2, H6 | ✅ |
| HSL-024 🟠 | L3-080 | Hasil haml (TC-B50) | Jumlah cair 13.333.333 + 17.777.777 + 17.777.777 = 48.888.887 dan ditahan 71.111.111 = 119.999.998; selisih Rp 2 tidak ditulis. | Impor kasus anak dalam kandungan, 120 jt. | Angka tak menutup tanpa penjelasan (prinsip engine #2). | Tampilkan "selisih pembulatan Rp 2". | H1 | ✅ 👀 |
| HSL-032 🟠 | W1-001 | Hasil, modal penjelasan orang (mis. Anak perempuan), **390** | Isi modal 567 px di wadah 388 px: kalimat "Di keluarga ini" (penjelasan paling awam) terpotong di tepi kanan; blok "Dasar · berlaku untuk semua kasus" pecah tiga kolom sempit (satu kata per baris). Gulir samping `overflow-x:auto` tanpa petunjuk. | 390 → buka kasus apa pun → ketuk "Anak perempuan" → baca ke bawah. | Awam di HP tidak bisa membaca alasan, padahal itu kebutuhan inti ("kok saya segini?"). | Satu kolom, `min-width:0`, `overflow-wrap`; uji di 360/390. | H8, H2 | ✅ 390: `.isi-modal` scrollWidth 567, clientWidth 388 |
| HSL-033 🟠 | W1-002 | Hasil: daftar, hero, teks Bagikan | Istilah memakai sudut pandang almarhum ("Istri", "Ibu") sedangkan Periksa dan "Bagianmu" memakai sudut pandang pengguna ("ibumu (Istri)", "nenekmu (Ibu)"). Anak almarhum melihat ibunya berlabel "Istri" dan neneknya "Ibu"; pesan Bagikan menulis "Ibu: 1/6" tanpa "almarhum", sehingga anggota grup mengira itu ibu mereka. | Alur awam sampai Hasil → Bagikan. | Salah menunjuk siapa mendapat berapa di rapat keluarga. | "Ibu almarhum", "Istri almarhum"; di pesan Bagikan ikut nama bila diisi. | H2, H4 | ✅ 390: Periksa "ibumu (Istri) … nenekmu (Ibu)"; Bagikan "• Ibu: 1/6 = Rp 116.666.666" |
| HSL-034 🟠 | W1-005 | Teks Bagikan (tamu), alur awam | Pesan menulis "Harta yang dibagi: Rp 700.000.000" tanpa menyebut harta Rp 750 jt dan utang Rp 50 jt, tanpa nama orang (nama kosong), tanpa sisa pembulatan Rp 2. Menambah HSL-018 dan HSL-030. | Alur awam → Bagikan. | Keluarga yang tahu hartanya 750 jt bertanya "kok 700?"; rapat dimulai dengan salah paham angka. | Baris "Harta Rp 750 jt − utang Rp 50 jt = Rp 700 jt" dan "sisa pembulatan". | H1, H6 | ✅ 390 |
| HSL-035 🟠 | W1-006 | Hasil, panel "Sudah ada yang menerima sebagian?" (1024) | Mengisi Rp 10 jt untuk anak laki-laki hanya mengisi tabel kecil di panel ("Masih diterima Rp 46.000.000", "Harta yang masih ada Rp 62.000.000"); hero ("Harta dibagi Rp 72.000.000") dan daftar tetap Rp 56.000.000. Pada kasus munasakhat panel hanya memuat lapis pertama dan tak bisa mengisi bagian di lapis berikut. | Kasus 2 mayit → buka panel → isi 10.000.000. | Konsultan membaca dua angka berbeda di satu layar. | Ubah daftar utama, atau tampilkan kolom "Masih diterima" di daftar. | H1, H4 | ✅ 1024 |
| HSL-036 🟠 | R1-002 | Hasil **1024**, kartu "Siapa dapat berapa?", bagian "Tidak mendapat bagian" | Alasan ("Tidak mewarisi karena berbeda agama dengan almarhum.") dirender dari x=113 sampai 525 dan menumpuk di atas nama "Budi (Anak perempuan)" yang terbungkus tiga baris; "Rp 0" berdempet. | Dua anak perempuan, satu beda agama, buka Hasil di 1024. | Alasan, nilai jual utama Hasil, tak terbaca persis di baris yang dikecualikan. | Lebar minimum kolom nama; alasan di baris sendiri di bawah nama. | H8, H1 | ✅ 1024 (rect alasan l113-r525, t652-b690 menimpa blok nama) |

#### 🟡 Rendah dan 💡 Peluang

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| HSL-025 🟡 | L2-017, L2-079, L2-080 | Daftar dan tabel | "Sisa pembulatan [Rp 1] ... Rp 2" (pil satuan dibaca sebelum nilai); sel "Jumlah" berisi "-"; "Penerima 3 orang" dan "Diterima 3 penerima" ganda. | ✅ |
| HSL-026 🟡 | L2-019, L2-022 | Kartu TIDAK_DIDUKUNG dan dialog madzhab | Satu-satunya jalan keluar tautan kecil "hitung menurut Syafi'i"; dialog madzhab: fokus di BODY, tiga keterangan identik. | ✅ |
| HSL-027 🟡 | L2-028, L2-029, L2-036, L2-037, L2-038, L2-039, L2-044, L2-045, L2-046 | Langkah demi langkah | Kalimat dan chip duplikat; chip istilah Arab tanpa arti; asal angka 2, 6, 3 tak dijelaskan; tahap kosong "Pas" di 17 dari 24 kasus; "tahap" vs "langkah"; "Tampilkan semua" tersembunyi di "Lainnya"; kalimat akdariyyah berbelit; "8 ÷ 8 = 1 kotak" tanpa "1/8 = satu dari delapan". | ✅ |
| HSL-028 🟡 | L2-031, L2-033, L2-034, L2-035, L2-049, L2-050, L2-051, L2-063, L2-064, P1-009 | Modal, daftar, kontrol | Judul rujukan Arab tanpa arti; satu orang bernama lima cara; "Kakak/adik" menyiratkan usia; "Fardh" menampilkan pecahan akhir; "Putar aliran" tak jelas; "Mayit/Biasa/'adilah"; kapitalisasi tombol; delapan pintu "ubah" tersebar. | ✅ · P1-009: "Ubah pembulatan" (berbingkai, 68×26) dan "Ubah Pembulatan" (teks) dua kontrol di halaman sama; "Ubah Ahli waris" (W besar), "ganti madzhab" huruf kecil (✅ 1024) |
| HSL-029 🟡 | L2-047, L2-048, L2-058, L2-059, L2-060, L2-061, L2-062, L2-076, L2-077, L2-065 | A11y dan struktur | `th role=button` hanya Enter; judul tab selalu "Kalkulator Waris"; dua `nav` bernama sama, tanpa skip link; H1 tak memuat kasus, loncat H2 ke H4; `aria-pressed` ganda; label "Rp 1" menutupi nilai; tautan "‹ Periksa" ambigu; "Ubah jumlah" tanpa umpan; modal "Ubah harta" merujuk langkah Kewajiban dan input tanpa nama. | ✅ DOM · judul tab statis → naik jadi PWA-008 (G1-002) |
| HSL-030 🟡 | L2-052, L2-053, L2-069, L2-074, L2-078, L2-081, L2-093, L2-094, L2-098..L2-101, L2-103, L2-105, L2-106 | Lain-lain | utang/hutang; register gaul; pesan Bagikan tanpa sisa pembulatan; ikon tur 360 menempel tepi; KHI panel sama untuk semua kasus; tur dimulai dari pohon; ringkasan hero urutan beda; istilah mauquf, khuntsa, "Jenis kasus" tanpa arti awam; dua angka untuk Istri di munasakhat; modal tanpa `inert`. | ✅/👀 |
| HSL-031 💡 | L2-082, L2-083, L2-085, L2-086, L2-088, L2-089, L2-090, L2-091 | Peluang | Chips "Coba: kalau ada ayah? kalau istri 2?"; tombol "Bandingkan dengan awal"; "Bagikan alasan" per orang; Cetak/PDF ringkas; kartu "Tahap tersulit"; kalimat per orang di baris daftar; chip "beda di Hanbali"; terbilang di modal harta. | - |
| HSL-037 🟡 | W1-011 | Hasil kasus 2/3 mayit, menandai anak wafat (1440) | Instruksi "Ketuk nama orang untuk menandainya wafat", tetapi jalannya ±9 ketukan: nama → menu → Ubah → "Ubah keadaan" → "Sudah wafat" → Lanjut → Sebelum/Sesudah → Lanjut → "sudah dibagi?" → Lanjut; menu tak punya "Wafat". Saran: "Wafat sebelum harta dibagi" langsung di menu. | ✅ 1440 |
| HSL-038 🟡 | W1-014 | Banding madzhab, kasus yang sama di empat madzhab (1024) | Memilih Hanbali pada kasus yang hasilnya sama tidak memberi kalimat "sama di keempat madzhab"; pilihan madzhab menempel ke penyuntingan berikut sehingga kasus 3 mayit langsung "belum bisa dihitung" saat madzhab masih Hanbali. Saran: ringkasan "Sama di 4 madzhab" atau daftar titik beda. | ✅ 1024 |
| HSL-039 🟡 | R1-013 | Modal orang di Hasil, kasus radd | Judul "Kenapa 1/2?" sementara "Pecahan 1/1" dan "100%" tampil di atasnya; awam tak tahu 1/2 menjadi 1/1 karena radd. Saran: "Kenapa 1/2, lalu jadi 1/1 setelah radd?". | ✅ 1440 |
| HSL-040 💡 | W1-018 | Hasil T1 setelah menambah ayah (1440) | Tashih (12 → 24) hilang begitu saja; artikel menjanjikan penjelasan "tashih muncul karena sisa tidak habis dibagi", UI hanya menghapus baris tanpa catatan. Saran: chip "Tashih tak diperlukan: sisa diambil satu orang". | ✅ 1440 |
| HSL-041 💡 | W1-019 | Langkah demi langkah munasakhat | 15 tahap dengan dua penghitung ("Tahap 1 dari 15 · Langkah 2 dari 5"), ±45 ketukan Lanjut sampai "Menggabungkan"; lompat tahap hanya lewat tombol bernama label aksesibel. Saran: tombol "Langsung ke penggabungan". | ✅ 1440 (daftar tahap lewat DOM) |

### 5.3 PRK: Periksa (munasakhat), kasus khusus, contoh jadi dari materi

> Lanjutan dari P1 (bagian 5.14): **PRK-011** (halaman "Contoh tidak ditemukan" tanpa judul); P1-024 ("ubah" 32×18 di Periksa) digabung ke PRK-004.

#### 🟠 Sedang (tidak ada 🔴 setelah verifikasi)

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| PRK-001 🟠 | L3-001 | Hasil munasakhat M9 (anak lahir sesudah wafat) | Angka salah diam-diam (67/701, bukan 75/693) bila `dikandungSetelahWafat` tak diisi. Diturunkan dari 🔴: jalur wizard punya pertanyaannya (`keadaanOrang.ts:139`, `silsilah.ts:44`); yang terbukti hanya berkas impor tanpa kolom itu. Tetap serius karena prinsip "data kurang, tanya". | Impor M9 tanpa kolom itu. | Angka salah tampak benar. | Mesin kembalikan PERLU_INPUT bila ada anak dari pernikahan baru. | H5 | ✅ (impor); 👀 jalur wizard |
| PRK-002 🟠 | L3-002, L3-065, L3-079, W1-003 | Daftar penerima dan Periksa kasus berlapis | Peran tanpa "dari siapa": "Ayah", "Ibu 1..3", "Kerabat"; M1 "Anak laki-laki" ialah anak suami; kasus 5 babak: tiga "Ibu". Khuntsa/mafqud/janin tampil "Anak laki-laki" biasa. | Impor M1/M8; kasus ≥3 babak. | Pembaca tak bisa memeriksa "apakah ceritanya benar". | "(ayah Istri 1)"; "(belum jelas kelaminnya)". | H2, H6 | ✅ 1440, 1024 · dikonfirmasi W1: pada munasakhat T2 orang yang sama (Istri babak 1, ibu anak yang wafat di babak 2) hanya tertulis "Istri"; kata "Ibu" tak muncul di seluruh layar Hasil, sehingga "berapa bagian ibu dan dari siapa" tak terjawab dengan membaca; saran "Istri (juga ibu Anak perempuan)" dan "16 = 9 dari ayah + 7 dari anak" (✅ 1440) |
| PRK-003 🟠 | L3-004, L3-005, L3-006, L3-003, L3-013 | Tabel munasakhat, dialog Istri, M3, M10-M12 | "× 7", "lama × 3", "tabayun" tanpa arti awam; dialog Istri memuat banyak istilah (far'u warits, hajb nuqshan); M3 jami'ah 93.312 dengan 11 kolom tanpa ikhtishar; dzawil arham berlabel "Sisa (ashabah)". | Impor M2, M3, M12. | Prinsip artikel dilanggar tepat di Percobaan 2. | Arti dulu, satu istilah per langkah; jalan pintas ikhtishar. | H2, H8 | ✅ 1440 |
| PRK-004 🟠 | L3-065, L3-066, L3-067, L3-068, L3-070, P1-024 | Periksa `/langkah/4` | Babak bukan heading/daftar (0 `<ol>`), 5.474 px untuk 5 babak, lima tombol "Ubah" tanpa nama pembeda; Esc tak menutup panel dan fokus jatuh ke BODY; di 360 pohon dulu, cerita baru di 1.057 px; pohon mini tak terbaca. Artikel Tabel 6: "cerita per babak di atas pohon". | Impor kasus 5 babak. | T2 bisa tersendat (artikel sendiri mencatat peserta tak menemukan babak kedua). | Linimasa `<ol>` dengan heading per babak, "Ubah <nama babak>", cerita dulu pohon dilipat. | H6, WCAG 1.3.1, 2.4.3, 4.1.2 | ✅ 360, 1024 · P1-024: tautan "ubah" 32×18 px (tiga buah, satu per keluarga) tanpa nama pembeda, di 390 dan 1024 (✅) |
| PRK-005 🟠 | L3-046, L3-047, L3-048, L3-049, L3-050, TC-F02 | Contoh jadi `#/lab/contoh/<pelajaran>/<n>` | Contoh 12-1 menulis "Belum ada ahli waris" di atas dua penerima "Kerabat 1/2" tanpa hubungan; contoh 15-1 murtad menampilkan Istri + Anak biasa; pita "bagian 5" (indeks internal); jembatan satu arah (hanya hanya-baca, tanpa "Ubah sendiri di Lab"); slug sah tapi indeks salah hanya tautan "← Belajar". | Buka tautan dari pelajaran 12.1, 15.1. | TC-F02 "dan sebaliknya" tak terpenuhi; jembatan materi-lab tak mengajarkan inti pelajaran. | Tulis kerabat; tombol "Ubah sendiri di Lab"; nama bagian. | H2, H7, H9 | ✅ 1024 |
| PRK-006 🟠 | L3-023 (sub-kasus mafqud) | Mafqud via wizard | Ayah hilang memaksa 8 bagian dan terhenti di LAB-001. | Lihat LAB-001. | Kasus khusus tak bisa dimasukkan lewat wizard jujur. | Perbaiki LAB-001. | H1 | ✅ |

#### 🟡 Rendah dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| PRK-007 🟡 | L3-014, L3-015, L3-063, L3-081, B4-008 | Penamaan dan istilah | "Kakak/adik laki-laki kandung" vs "Saudara lk kandung"; "Kerabat 1..5" vs "Kakek dari ayah"; Ringkasan "Tidak ada" padahal wafat sebelum; "Jenis kasus: munasakhat/gharqa" huruf kecil tanpa arti; tab bocor di teks tabel. | ✅ |
| PRK-008 🟡 | L3-018, L3-019, L3-020 | Status simpan dan "Ubah data" | "Tersimpan di perangkat ini · 01.01" berubah tiap dibuka, tanpa tanggal; satu kasus disimpan tiga kali di localStorage; "Ubah data" selalu ke Langkah 1. | ✅ |
| PRK-009 🟡 | L3-056, L3-059, L3-060, L3-061, L3-069, L3-071 | Lain-lain | Salin gagal tanpa pilih otomatis; `#/k/<slug>` pesan sama untuk tak-ada dan tak-berhak; judul tab tetap "Kalkulator Waris"; `/cerita` menampilkan Hasil; Hasil 360: ikon kelima terpotong, "Indones"; Periksa mode Arab separuh Indonesia. | ✅ · judul tab statis → lihat PWA-008 |
| PRK-010 💡 | L3-021 | Periksa | "Ubah sesuatu" 2 langkah dan "Kembali ke Periksa" bagus. Pertahankan. | ✅ |

### 5.4 LAT: Latihan (soal hitung, kuis konsep)

> Lanjutan dari H1 (bagian 5.13): **LAT-017, LAT-018** (kotak angka tabel isian: pesan salah arah dan isi hilang; arti ganda "Asal masalah").

Seluruh bukti 🧾 (K1 hanya membaca kode; belum ada uji di browser). Visual Latihan: lihat VIS.

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| LAT-001 🟠 | K1-001, K1-020 | Kuis konsep, mode ujian, "Selesaikan" | Aktif di soal terakhir yang terjawab walau soal lain kosong; tanpa konfirmasi "n soal belum dijawab"; tak ada "tandai untuk dicek". | Mode ujian, lompat ke soal terakhir, jawab, Selesaikan. | Soal kosong dihitung salah dan tercatat; nilai terbaik paket rusak. | Dialog ringkas "3 soal belum dijawab. Selesaikan?". | H5 | 🧾 `KuisKonsep.tsx:136,181-182,194-195` |
| LAT-002 🟠 | K1-002 | Sesi kuis, muat ulang | Sesi hanya di memori: F5 atau tab ditutup menghapus jawaban, timer, dan (paket acak) mengundi soal lain. `usePenjaga` hanya menjaga navigasi dalam aplikasi. | Jawab 5 soal, F5. | Kerja hilang; di HP, browser sering membuang tab. | Simpan draf sesi; `beforeunload`. | H3, H5 | 🧾 `KuisKonsep.tsx:77-97` |
| LAT-003 🟠 | K1-003, K1-004 | Kuis mode ujian, hasil | Peringatan waktu hanya warna ≤30 detik, tanpa pengumuman pembaca layar atau waktu tambahan (WCAG 2.2.1); `aria-label` timer berubah tiap 250 ms; hasil tak memindahkan fokus, `aria-live` di elemen yang baru dipasang; "Nilai" tanpa `%`. | Mode ujian dengan pembaca layar. | Pengguna lambat/berkebutuhan khusus kehilangan nilai. | `aria-live` terbatas di 60/30/10 detik; fokus ke judul skor; tambah `%`. | H1, WCAG 2.2.1, 4.1.3 | 🧾 `KuisKonsep.tsx:47,123-126,243-249` |
| LAT-004 🟠 | K1-006, K1-021, B4-023 | Kuis mode "langsung" | Jawaban final satu klik (tombol `disabled`), tanpa undo di HP; pesan "Belum tepat, jawabannya huruf X" langsung membocorkan jawaban tanpa kesempatan kedua (prinsip "salah itu informatif"). | Ketuk pilihan keliru. | Nilai dan catatan salah oleh ketukan tak sengaja. | Undo 3 detik atau tombol "Periksa"; mode "dua kesempatan" dengan petunjuk. | H3, H5 | 🧾 `KartuSoalKuis.tsx:60-79` |
| LAT-005 🟠 | K1-008 | Soal acak (pratinjau) | Pratinjau menampilkan `judulTopik(terpilih.bab)` sebelum soal dikerjakan. Melanggar keputusan "isi soal rahasia sebelum dikerjakan (kartu hanya kode + tingkat)". | Latihan → Soal hitung → "Acak soal". | Petunjuk topik bocor (mis. "'Aul dan radd"). | Kode + tingkat saja. | Keputusan produk | 🧾 `SoalAcak.tsx:60-62` |
| LAT-006 🟠 | K1-010, K1-011, K1-014 | Soal hitung, tangga bantuan | Keadaan bantuan (usaha, salah, kolom dibuka) hanya di state; F5 mengembalikannya ke nol sementara isian kembali; penanda XP "bonus mandiri" tetap tampil; klik ganda "Periksa" menaikkan `usaha` dan `salah` dua kali (bonus hangus); draf dibuang diam-diam bila soal direvisi. | Buka petunjuk, F5; klik ganda Periksa. | Informasi XP menyesatkan; kerja hilang. | Simpan keadaan bantuan; abaikan Periksa bila isian tak berubah; tawarkan pulihkan draf. | H1, H3, H5 | 🧾 `TabelLatihan.tsx:106-130`; `bantuanSoal.ts:9`; `isianSoal.ts:38-41` |
| LAT-007 🟠 | K1-012 | Umpan balik salah | Pesan sama ("kolom X belum tepat") hanya menunjuk kolom pertama; salah di dua kolom hanya terlihat satu; terasa "tebak-tebakan". | Isi dua kolom salah, Periksa. | Frustrasi. | "Mungkin ada kolom lain" atau hitung kolom salah tanpa menyebutnya. | H9 | 🧾 `TabelLatihan.tsx:127,390`; `tanggaBantuan.ts:19-21` · W1: berubah, pesan kini menyebut kolom ("Kolom Asal masalah akhir belum tepat semua"), bukan sel (✅ 1440; lihat LAT-013) |
| LAT-008 🟠 | K1-016 | Penyimpanan progres | `catatLatihan` dan `tandaiPelajaranSelesai` mengabaikan nilai balik `simpanMentah`; mode privat/penuh: progres hilang diam-diam. | Mode privat Safari, selesaikan pelajaran, tutup tab. | Progres hilang tanpa kabar. | Pita peringatan satu kali. | H1, H9 | 🧾 `progres.ts:41,61`; `penyimpanan.ts:17-26` |
| LAT-009 🟠 | K1-018, K1-025 | Latihan, jalur "acak" dan kode soal | Empat jalur acak/rekomendasi di satu layar tanpa panduan "mulai dari mana" (X-12); kartu hanya menampilkan kode generator tanpa nomor yang bisa disebut. | Buka Latihan sebagai pemula. | Beban kognitif tinggi; sulit membahas soal ke guru. | Satu pintu "Latih aku"; nomor ringkas "Soal 4821". | H2, H8 | 🧾 `Latihan.tsx:43-53`; `SoalBankCuplikan.tsx:40` |
| LAT-013 🟠 | W1-004 | Latihan soal H-17, tabel isian (1440) | Dua anak perempuan yang berbagi 2/3 digabung satu sel di kolom "Asal masalah" (label "bersama", isi 16), tetapi di "Asal masalah akhir" harus per orang (8 tiap anak) dan sel anak 2 sudah berisi "8" tanpa label. "Cara mengisi" hanya menyebut penggabungan untuk Ashabah, bukan fardh. Umpan "Kolom Asal masalah akhir belum tepat semua" tak menunjuk sel; petunjuk 2 baru menyebut "Anak perempuan 1". Selesai pada percobaan ke-3. Nama aksesibel sel saham "Asal masalah Istri" padahal isinya saham. | Soal H-17: bagian 1/8, 1/6, 2/3, 2/3, 1/6+Ashabah; isi 16 lalu akhir 16. | Pelajar menyalahkan pemahamannya, bukan aturan isian; hilang motivasi. | Samakan penggabungan di kedua kolom; ganti judul kolom "Saham"; tunjuk sel yang salah. | H4, H5, H9 | ✅ 1440 (3 kali Periksa; nilai sel dibaca lewat DOM) |
| LAT-016 🟠 | B4-033 | Latihan, paket kuis konsep (`#/latihan/kuis`) | Tiap paket hanya 1-2 soal ("Pendahuluan dan Hak-hak atas Tirkah" 2 soal, "Daftar dan Klasifikasi Ahli Waris" 1 soal); nilai hanya 0/50/100 dan predikat "Cukup" (50%) lemah; nama paket tak sama dengan nama pelajaran, tanpa tautan dari pelajaran ke kuisnya atau sebaliknya; semua berlencana "Draf, belum direview". | #/latihan/kuis | "Ujian akhir bab" tidak ada dalam arti sebenarnya; awam tak tahu kuis mana setelah pelajaran mana. | Tambah soal dan tautan "Uji dirimu" di akhir pelajaran. | Prinsip belajar | ✅ 390 |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| LAT-010 🟡 | K1-005, K1-007, K1-013, K1-015, K1-017, K1-019, K1-022, K1-023, K1-024 | Kuis dan kotak isian | Pilihan pecahan dibacakan kosong; "Ulangi yang salah" menaikkan `jumlahCoba` tanpa batas; "1.000" ditolak utuh, pesan jauh dari kotak; peta isian satu kunci ditulis ulang tiap ketikan dan tak dipangkas; entri rusak lolos validasi; tab di bawah hero panel; "Kerjakan lagi" hanya bila semua benar; mode terakhir tak terlihat; durasi ujian bisa berbeda dari janji. | 🧾 |
| LAT-011 🟡 | K1-009 | Beranda ubin "Lanjutkan soal" | Topik tampil bila soal sudah dimulai (aman); satukan aturan dengan LAT-005. | 🧾 |
| LAT-012 💡 | K1-026 | Soal hitung | Tak ada mode "satu kolom" untuk pemula; mulai dari kolom sasaran satu per satu. | 🧾 |
| LAT-014 🟡 | W1-012 | Latihan, awal dan dialog "Buka kasus ini?" | "Kerjakan" pada soal memunculkan "Buka kasus ini? Kasus yang sekarang sudah tersimpan…" (yang dibuka soal); cuplikan bank menampilkan kode mentah "G1-M-G00200000200080CMAQGBA10"; hitung "0 soal hitung berbeda" tak berubah setelah 5 detik (👀 mungkin animasi tertahan di tab latar). Saran: "Buka soal ini?"; sembunyikan kode atau beri alias. | ✅ 1440 (👀 penghitung) |
| LAT-015 🟡 | B4-032 | Kuis konsep (mode latihan) | Tombol "Soal berikutnya" nonaktif sebelum dijawab tanpa alasan terlihat; tak ada opsi lewati. Biarkan aktif dengan pesan "Pilih satu jawaban" (aturan "tombol tak nonaktif", lihat LAB-073). | ✅ 390 |

### 5.5 BLJ: Belajar dan materi (8 pelajaran dibaca penuh browser/kode; 55 diperiksa lewat berkas oleh M1)

> Lanjutan dari H1 (bagian 5.13): **BLJ-034, BLJ-035** (tabel pelajaran di HP terpotong tepat di kolom rupiah; kolom "Per orang saham" kembar).

Angka aritmetika 1-1, 4-1, 5-1, 6-2, 7-2, 11-1 dicocokkan ke KB: semua cocok (TC-K1-10 lulus). **B4 (browser, tamu, 390, `127.0.0.1:5173`)** menguji dua pelajaran sungguhan: 1-1 "Apa itu faraidh" (9.694 karakter) dan 5-1 "Hajb" (21.315 karakter ≈ 3.400 kata); angka contoh (istri 1/8 = Rp 15 jt dan anak Rp 105 jt dari Rp 120 jt; istri+ibu+ayah = 1/4, 1/4, 1/2; ibu 1/6 dengan 2 saudara; kakek menggugurkan saudara seibu/paman) cocok. Butir B4: BLJ-007..BLJ-016 dan penambahan Asal pada BLJ-002, BLJ-003, BLJ-006.

#### 🔴 Tinggi

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| BLJ-017 🔴 | M1-009 | Pelajaran 4-3, soal K-4.3-3 (kuis inline, draf publik) | **Kunci jawaban salah.** Soal "Ibu, ayah, dan dua anak perempuan hadir. Siapa yang mengambil sisa?" berkunci "Ayah", padahal 1/6 + 1/6 + 2/3 = 1: tidak ada sisa. Pilihan "Tidak seorang pun, karena sisa tidak pernah ada" yang benar diberi umpan "Belum tepat"; pembahasan sendiri berhedging "jika masih ada sisa". | Buka 4-3, soal 3; jumlahkan bagian ibu 1 + ayah 1 + dua anak 4 = 6 dari penyebut 6. | Pelajar yang paham dihukum, penebak diberi hadiah; menanamkan konsep salah. `pnpm materi:cek` lolos karena hanya memeriksa blok kasus (lihat BLJ-032). | Ganti stem jadi satu anak perempuan (ibu 1/6, ayah 1/6, anak 1/2, sisa 1/6 ke ayah) atau ubah kunci. | Keputusan produk (satu sumber angka) | 🧾 diverifikasi langsung `konten/materi/modul-04/4-3-ayah-kakek-dan-wala.md:179-186` |

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| BLJ-001 🟠 | K1-030, K1-031, K1-046 | Prasyarat 12-1, 11-1, 6-3 | 12-1 meminta 11-5 (munasakhat) padahal dzawil arham bergantung pada radd/baitul mal; 11-1 meminta 10-4 akdariyyah (kasus langka); 6-3 hanya meminta 6-2. Prasyarat tampaknya urutan modul, bukan kebutuhan konsep. | Buka frontmatter. | Jalur belajar menyesatkan; pemula mengira harus menguasai akdariyyah. | 12-1: 6-3 dan 2-3; 11-1: 8-3; 6-3: 6-1. | H2 | 🧾 `modul-12/12-1…md:9,15-16`; `modul-11/11-1…md:9,15`; `modul-06/6-3…md:9` |
| BLJ-002 🟠 | K1-032, K1-033, B4-021, M1-023 | Durasi dan panjang 5-1 | `durasi: 20` untuk ±3.400 kata (6-2: 15 menit untuk ±2.550; 1-1: 10 menit untuk ±1.760); 5-1 memuat nuqshan, hirman, 6 yang tak gugur dalam sekali baca. | Bandingkan `durasi` dengan `wc -w`. | Janji waktu tak jujur; banyak pelajar berhenti. | Hitung durasi dari kata + aktivitas; pecah 5-1. | H2, beban kognitif | 🧾 `modul-05/5-1-hajb.md` · M1: durasi tetap 10 menit pada 39 pelajaran modul 4-15 padahal 340-640 kata; 12-15 kurang dari 450 kata tanpa dua contoh jadi (kedalaman jatuh setelah modul 3); `pnpm materi:cek` 39 peringatan durasi 🧾 |
| BLJ-003 🟠 | K1-034, K1-041, K1-037, B4-020, M1-014 | 1-1, 7-2, 12-1 | Pelajaran pembuka memuat fardh, tirkah, kalalah, ashabah, fardhu kifayah, dha'if; 7-2 memuat inkisar, tashih, ru'us, FPB, tabayun, wafq; 12-1 membenturkan "tanpa radd" dengan "dilengkapi radd" tanpa jembatan. | Baca ketiganya. | Melanggar "maks. satu istilah baru per langkah"; awam kewalahan. | Tunda kalalah dan dha'if; `[[wafq]]` dan arti sehari-hari; satu kalimat tanzil. | Prinsip 3 artikel | 🧾 `1-1…md:49-80`; `7-2…md:60-73`; `12-1…md:77,123-125` · M1: 2-1 memuat 29 istilah baru (22 miring + 7 tooltip) dalam 1.491 kata, terberat di pelajaran ke-5 🧾 `modul-02/2-1-rukun-syarat-sebab.md` |
| BLJ-004 🟠 | C1-154, K1-047, M1-016 | Pelajaran 4-3, 12-3 | "KB menjelaskan hikmah rasio 2:1...", "Contoh KB ialah...": jargon internal tampil ke pelajar. | Baca 4-3 baris 93; 12-3 baris 92, 146. | Melanggar "tanpa kode teknis". | "Kitab rujukan". | Keputusan produk | 🧾 `4-3…md:93`; `12-3…md:92,146` · M1: bocor lebih luas, juga "[HNF]" `5-1:263`, `13-2:97`, `14-6:87`, "Contoh KB ialah" 🧾 |
| BLJ-007 🟠 | B4-022 | Pelajaran dan umpan balik kuis (5-1 tabel 2b, soal 3) | Rujukan internal tanpa penjelasan bocor ke pelajar: "(03 dan 05)", "(06)", "pada 03", "(04)", "(2b)", "Pilihan A ... (5d)", "(5a)" dan "Peta bab ... 04, 05, 06". Awam tak tahu "03" itu nomor kotak atau bab. | Baca tabel 2b di 5-1; salah di soal 3. | Umpan balik "informatif" jadi misteri. | Ganti dengan tautan bernama ("lihat bagian Hirman"). | H2, H4; keputusan produk (tanpa kode teknis) | ✅ 390 |
| BLJ-009 🟠 | B4-025, M1-005 | Kuis inline di pelajaran (1-1) | Jawaban tidak tersimpan setelah muat ulang (semua soal kosong, centang "Coba sendiri" kembali awal) padahal pelajaran sudah tercatat selesai. | Jawab soal, buka #/belajar lalu kembali. | Skor/umpan hilang; bukti belajar tak bisa diulang. | Simpan jawaban terakhir per soal (lihat LAT-002). | H1 | ✅ 390 · M1: terkonfirmasi di kode, tak ada `catatLatihan` di `Materi.tsx`/`KartuSoalKuis.tsx`; jawaban tak masuk skor, XP, atau rekomendasi ulang 🧾 |
| BLJ-010 🟠 | B4-026, M1-001, M1-008, M1-033 | Penandaan selesai | "Berikutnya →" langsung menandai pelajaran selesai (`progres-belajar` selesai:true) walau tak ada soal dijawab benar dan halaman tak dibaca; #/belajar lalu menunjukkan 1/4, 2%, "LANJUTKAN". | Jawab sebagian soal 1-1, tekan Berikutnya. | Persentase kemajuan tak jujur; predikat tak bermakna. | Selesai = tombol "Tandai selesai" atau kuis lulus. | H1, H5 | ✅ 390 · M1: selesai juga lewat gulir ke dasar halaman (IntersectionObserver di sentinel `nav.navigasi-materi`), tanpa syarat waktu atau kuis; 55 pelajaran bisa "selesai" dalam ±1 menit dan terkirim sebagai kegiatan `pelajaran`. Diverifikasi 🧾 `Materi.tsx:53-58,102`, `progres.ts:36-46`. **Diturunkan dari 🔴 (M1-001)**: merusak kejujuran progres, bukan data atau keamanan; XP tidak bergantung padanya. Saran tambahan: pisahkan "dibaca" dan "dikuasai" (soal inline ≥3 dari 4) |
| BLJ-018 🟠 | M1-018, M1-006, M1-019, M1-020 | Seluruh bank kuis pelajaran (227 soal, modul 1-15) | **Kunci mudah ditebak dari pola.** Posisi benar: A 92, B 114, C hanya 21 (9%); soal "sulit" berkunci B pada 53 dari 54. 49 soal bergaya "Temanmu berkata ..." selalu berkunci "Keliru"; kunci pilihan terpanjang pada 52% soal; 225 dari 227 soal hanya 3 pilihan (tebak 33%); urutan soal dan pilihan tetap sehingga ulangan paket bisa dihafal. | Kerjakan semua soal ke-4 dengan B; ulang paket bab 3. | Skor, XP, dan lencana kuis bernilai tipis; kuis tak mengukur penguasaan. **Diturunkan dari 🔴 (M1-018)**: terbukti (hitung ulang 227 soal: A 92 / B 114 / C 21; sulit B 53 dari 54), tetapi merusak validitas kuis, bukan data atau keamanan. | Acak urutan pilihan saat tampil; sebar kunci; 4 pilihan untuk menengah ke atas; variasikan kutipan teman yang benar. | Prinsip belajar | 🧾 hitung ulang `konten/materi/modul-*/*.md`; `KuisKonsep.tsx:56-67,171` |
| BLJ-021 🟠 | M1-011, M1-025 | 41 soal di 10-1..10-4 dan modul 12-15 (19 pelajaran) | **Teks templat tak informatif.** Umpan "Perhatikan syarat dan akibatnya pada penjelasan pelajaran ini" (37 kali), pembahasan "Keputusan mengikuti hubungan, keadaan, dan ketentuan ..." (37 kali), pembahasan 10-x yang menyebut "saham" padahal tak berhubungan, blok `dasar` generik (49 kali di 17 berkas); tujuan, `alur.tanya`, penutup, dan ringkasan identik di 14-19 pelajaran. | `grep -rc "Perhatikan syarat dan akibatnya" konten/materi` | Prinsip "salah itu informatif" gagal; kunci benar tanpa alasan; chip "Dalil" kosong makna; tujuan tak terukur. | Tulis ulang per soal (alasan fikih satu kalimat); hapus `dasar` generik; tujuan dan ringkasan per pelajaran. | Prinsip 3 artikel | 🧾 `modul-14/14-5-gharqa.md`; `modul-12/12-2-tanzil.md` |
| BLJ-022 🟠 | M1-012 | 12-2 tanzil, tabel dan soal ke-3 | "Paman seibu" dipakai untuk saudara seibu dari ayah (ditempatkan sebagai ayah), padahal "seibu" di pelajaran lain berarti satu ibu dengan pewaris; awam akan membaca paman dari ibu, hasilnya terbalik. | Baca tabel di 12-2 baris 36 lalu soal 3. | Bagian ibu/ayah bisa terbalik. | "Saudara seibu dari ayah (paman seibu)" pada kemunculan pertama. | H4 | 🧾 `modul-12/12-2-tanzil.md:36,53,147`; KB `14_dzawil_arham.md:51` |
| BLJ-023 🟠 | M1-017, M1-031 | Soal 14-5, 12-4, 15-x, 10-1, 13-3 | Stem berupa fragmen ("Jika pasti anak wafat sesudah ayah?", "Batas aul masalah dzawil arham?") atau berjargon tanpa definisi ("unit saudara", "simpanan", "kelas D"). | Buka kuis pelajaran itu. | Awam tak tahu yang ditanya; soal menguji kosakata. | Kalimat tanya lengkap berkonteks; definisikan istilah di stem. | H2 | 🧾 `14-5-gharqa.md` K-14.5-1/2; `12-4-arham-pasangan-dan-aul.md`; `10-1-kakek-dan-saudara.md` |
| BLJ-025 🟠 | M1-021 | 1-4 hibah dan harta bersama | Judul memuat "harta bersama" tetapi prosa tak pernah menyebut "gono-gini" atau KHI separuh (nol hasil `grep -i gono`); konflik fikih vs hukum positif tak dijelaskan. | Cari "gono" di berkas. | Awam Indonesia mencari "gono-gini" lalu bingung atau menyimpulkan KHI salah. | Satu paragraf: istilah gono-gini, fikih tak otomatis separuh, KHI Pasal 96-97 separuh, tautan ke 15-4. | H2 | 🧾 `modul-01/1-4-hibah-dan-harta-bersama.md` |
| BLJ-027 🟠 | M1-024 | Modul 12-15 (19 pelajaran) | Nol tooltip glosarium; istilah baru (khuntsa, gharqa, tilad, tharif, taqdir, laqith, sabq, mauquf, jihah) masih "istilah usulan" tanpa arti awam. | `konten/materi/modul-1[2-5]/LAPORAN.md`, bagian istilah usulan. | "Arti awam dulu" gagal. | Tambah ke glosarium lalu tautkan. | Prinsip 3 artikel | 🧾 `modul-1[2-5]/LAPORAN.md` |
| BLJ-028 🟠 | M1-030 | 20 pelajaran berblok `kasus-berkas` | Angka hasil contoh tak tampil di teks (harapan "lihat berkas"); contoh dipakai ulang antar topik ("Contoh penerapan Syafi'i" 15 kali). | Baca 14-5, bagian akhir. | Pelajar tak bisa mengaitkan angka dengan alasan di halaman. | Tabel kecil angka per pelajaran. | H6 | 🧾 `grep "Contoh penerapan" konten/materi` |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| BLJ-005 🟡 | K1-035, K1-036, K1-038..K1-040, K1-042..K1-045, K1-048..K1-051, M1-013, M1-029 | Materi 1-1, 5-1, 6-2, 7-2, 11-1, 12-1 | "Kakak laki-laki" (23 kali) menyiratkan usia; 1/4 tanpa pengingat; tiga kotak "dasar" identik; tujuan 12-1 tak terukur; istilah "garis atas" sebelum contoh; `singgung:` kosong di 7-2; 6-2 sejarah khilaf sebelum mekanisme; soal "ashl 8" hafalan; 11-1 `harapan: lihat berkas`; hadits "laki-laki terdekat" sebelum ashabah didefinisikan; tak ada uji otomatis `[[#n]]`. | 🧾 · M1: 6-2 K-6.2-1 dan K-6.2-5 menguji fakta sama (batas tujuan aul); 1-4 konektor "Sebaliknya" keliru, ganti "Adapun" 🧾 |
| BLJ-006 💡 | K1-052, B4-027, M1-002 | Prasyarat dan "Lanjutkan" | UI tak memperingatkan "belum membaca 4-2"; tampilkan "Sebelum ini: 3 pelajaran (belum 1)". | 🧾 · M1: terbukti, `prasyarat` hanya dipakai `packages/content` (skema, pemeriksa), nol rujukan di `apps/web/src`; `#/belajar/14-7-...` terbuka langsung. **Diturunkan dari 🔴 (M1-002)**: prasyarat bersifat saran, bukan gerbang |
| BLJ-008 🟡 | B4-024, M1-018 | Kuis 1-1 | Kelima kunci jawaban 1-1 ada di opsi B (Soal 1-5); pola bisa ditebak (5-1 tidak: kunci C pada soal 3). Acak posisi. | ✅ 390 · M1: pola kunci meluas ke seluruh bank, lihat BLJ-018 |
| BLJ-011 🟡 | B4-028 | Widget "Coba sendiri" (1-1) | Hasil hanya "mendapat 1/4" tanpa alasan; bila anak dihapus, sisa 3/4 tak ditampilkan. Tambah baris "Sisa 3/4: belum ada yang menerima (nanti dibahas)". | ✅ 390 |
| BLJ-012 🟡 | B4-029 | 1-1 | Kasus pembuka tanpa nama, penutup menyebut "Pak Rahmat"; awam mencari tokohnya. Pakai satu nama dari awal. | ✅ 390 |
| BLJ-013 🟡 | B4-030 | `#/belajar` | Empat kartu CHEATSHEET berlabel "Segera hadir" tampil sebagai kartu kosong; melanggar "kartu tanpa isi tidak dirender". Sembunyikan sampai ada. | ✅ 390 |
| BLJ-014 🟡 | B4-031 | Blok dalil di pelajaran | Label "Dalil \| Dalil" tampil dua kali berurutan di bawah tiap blok dalil. Hapus satu. | ✅ 390 |
| BLJ-015 💡 | B4-034 | Akhir pelajaran | Hanya "Sebelumnya / Beranda belajar / Berikutnya"; tak ada jembatan ke Latihan atau Lab (modul "Hajb" di Latihan punya 937 ribu soal tetapi tak ditautkan dari 5-1). Tautan "Latih bab ini". | ✅ 390 |
| BLJ-016 💡 | B4-035 | Awal pelajaran | Daftar "Terkait" (5 tautan ke pelajaran yang belum dipelajari, mis. 3.4, 4.1) tampil sebelum kalimat pertama sehingga isi bergeser di bawah lipatan 390. Pindah ke akhir. | ✅ 390 |
| BLJ-019 🟡 | M1-007 | `tandaiPelajaranSelesai` | Tak ada "batalkan selesai" per pelajaran, hanya reset total. Tautan "Tandai belum selesai". `progres.ts:36-46,96-103` 🧾 |
| BLJ-020 🟡 | M1-010 | 6-3 radd, kasus pembuka | Cerita "Bu Aminah" tetapi blok kasus `pewaris: L`. Samakan (`P` atau "Pak"). 🧾 `modul-06/6-3-radd.md` |
| BLJ-024 🟡 | M1-015 | 6-3 radd (dan sebagian modul 4-7) | "muhaqqiq", "al-ashah", "baitul mal tegak" tanpa arti awam; tambah satu kalimat penjelas. 🧾 `6-3-radd.md` |
| BLJ-026 🟡 | M1-022 | 8-1 ke rupiah | Contoh pembuka (suami, ibu, ayah) adalah umariyyatain yang baru diajarkan di 9-1; distraktor "3/10" tak masuk akal. Pakai contoh tanpa pasangan atau tandai maju. 🧾 `modul-08/8-1-ke-rupiah.md` |
| BLJ-029 🟡 | M1-026 | Seluruh materi | Ejaan tak konsisten: Syafi'i apostrof lurus 126 vs lengkung 161 vs "Syafii" 3; fardh 75 vs furudh 27; 'aul 107 vs aul 195. Satu aturan sesuai glosarium KB 15. 🧾 grep |
| BLJ-030 🟡 | M1-027 | Blok `video` (54 blok) | 54 video berstatus "menyusul" (tak dirender, aman) sehingga tak ada jalur visual-gerak selain peraga; klaim "materi interaktif seimbang" bergantung padanya. Prioritaskan 5 video (6-2, 7-2, 10-4, 11-4, 14-6). 🧾 `Materi.tsx:203` |
| BLJ-031 🟡 👀 | M1-028 | 6-2 aul, kepala berkas | `judul:` diawali apostrof tunggal tanpa penutup; pengurai YAML standar bisa gagal. Kutip penuh. 🧾 `6-2-aul.md:4` |
| BLJ-032 💡 | M1-032 | Pemeriksa konten `pnpm materi:cek` | Memeriksa blok `kasus` terhadap engine tetapi bukan jawaban angka soal (BLJ-017 lolos). Tambah pemeriksa kunci soal terhadap engine. 🧾 `scripts/materi-cek.ts` |
| BLJ-033 💡 | M1-034 | Kuis inline | Soal salah masuk antrean "Ulangi nanti" (1 dan 3 hari) lewat `rekomendasiKuis.ts` yang sudah ada, setelah jawaban inline dicatat (BLJ-009). 🧾 |

### 5.6 BRD: Beranda, Peringkat, FAQ dan halaman pendukung, Tur

#### 🔴 Tinggi

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| BRD-001 🔴 | C1-102, L1-020 | Kaki Hasil ("Laporkan ke pengembang"), pojok semua halaman ("Nemu masalah? Laporkan"), layar galat mesin | **Satu-satunya kanal laporan mengarah ke URL placeholder** `https://github.com/NAMA-ORG/arif-waris/issues`. Layar galat mesin ("Tolong laporkan...") berujung buntu. Komentar kode: "Ganti dengan URL repo sungguhan saat dipublikasikan". Awam juga tak punya akun GitHub. | Hasil → gulir ke kaki → klik tautan; atau klik pelampung di halaman mana pun. | Peserta uji kegunaan dan pembeli tak bisa melapor; tautan ke organisasi yang bukan milik proyek. | URL sungguhan, atau formulir/email di dalam aplikasi. | H9, H10 | ✅ DOM `href` (L1-020); 🧾 `konten/umum.ts:6` (`TAUTAN_LAPORAN`); 👀 belum dibuka |

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| BRD-002 🟠 | K1-060 | Beranda "Tentang tim" | Empat tautan Instagram/LinkedIn/GitHub orang dan dua pembimbing masih berkomentar "PLACEHOLDER (tebakan)"; bisa mengarah ke orang lain. | Beranda, kaki halaman. | Reputasi dan kelayakan jual. | Verifikasi atau hapus tautan. | H2 | 🧾 `Beranda.tsx:25-36` |
| BRD-003 🟠 | K1-062 | Beranda ubin Latihan | "3/23 soal hitung" hanya menghitung 23 soal kurasi, bukan bank 1,18 juta; "kuis terakhir" dari log lokal. Pelajar yang mengerjakan 40 soal bank melihat "0/23". | Kerjakan soal bank, buka Beranda. | Kemajuan tak terlihat; angka dua sumber. | Jumlahkan soal bank atau label "soal kurasi". | H1, satu sumber angka | 🧾 `Beranda.tsx:53,115,117` |
| BRD-004 🟠 | K1-064, C1-107, C1-059 | Beranda hero | "Coba di ArifLab" tanpa penjelasan apa itu ArifLab; "faraidh" tanpa arti awam di sapaan HP. | Pengunjung baru. | Istilah tak dikenal sebagai tombol utama. | "Coba hitung waris"; ArifLab di sub-teks. | H2 | 🧾 `Beranda.tsx:74,141-143` |
| BRD-005 🟠 | K1-071, K1-072, K1-082 | Peringkat, opt-in | `aturIkut` menelan galat tanpa pesan, tanpa status sibuk; klik ganda mengalihkan lalu mencabut; "Tampilkan namaku" langsung merekam persetujuan tanpa menyebut data yang tampil (nama, avatar, hari beruntun, XP); "Masuk" langsung memulai OAuth Google tanpa menyebut Google. | Klik "Tampilkan namaku" saat offline. | Persetujuan UU PDP kurang informatif dan bisa tak sesuai pilihan. | Status "Menyimpan…", dialog ringkas dengan daftar data, "Masuk dengan Google". | H1, H5, H9 | 🧾 `Peringkat.tsx:36-69,57` |
| BRD-006 🟠 | K1-078, C1-151 | Tanya jawab (fatwa), FAQ madzhab | Entri "Fatwa/Saran ustadz" tanpa keterangan madzhab; FAQ "Madzhab Syafi'i saja... KHI belum dipakai" bertentangan dengan fitur Banding madzhab dan panel KHI. | Buka artikel Fatwa; FAQ vs Hasil. | Pembaca menganggap bagian di sana = hasil kalkulator. | Label "Madzhab: ..."; perbarui FAQ. | H2, H4, H10 | 🧾 `TanyaJawab.tsx:20,70`; FAQ `madzhab-apa-yang-dipakai` |
| BRD-007 🟠 | C1-120, L2-067 | Teks bagikan WhatsApp | Penutup "Alasan tiap bagian: buka tautan hasil. Mohon dicek ulang ke ustadz." padahal teks tak memuat tautan dan tautan hanya untuk yang masuk. | Tamu → Hasil → Bagikan → Salin teks. | Penerima diminta membuka tautan yang tak ada. | Tambah tautan bila ada; bila tamu: "bisa dilihat di Arif Waris". | H2, H10 | 🧾 `hasil/ringkasanTeks.ts:31` 👀 |
| BRD-008 🟠 | C1-130 | Rujukan | Kartu kosong tampil placeholder "Arti ayat ini belum diisi. Akan ditambahkan tim keilmuan." Melanggar "kartu tanpa isi tidak dirender". | Rujukan → An-Nisa → ayat tanpa tafsir. | Kabar proses internal ke publik. | Sembunyikan blok bila kosong. | H8 | 🧾 kunci `rujukan.*`; `KartuDalil.tsx:71,74` |
| BRD-009 🟠 | C1-153 | Rujukan, saring | Chip "Bab 5", "Bab 9", "Saring menurut bab", `aria-label` "Bab KB" memunculkan nomor bab KB. Melanggar "portal publik tanpa kode teknis". | Rujukan → kategori dalil. | Jargon internal. | Saring menurut pokok bahasan. | Keputusan produk | 🧾 `layar/rujukan/Kategori.tsx:72,76` |
| BRD-015 🟠 | R1-003 | Tur Hasil, langkah 3 "Pelajari langkahnya" | Sorotan langkah 3 berukuran persis sama dengan langkah 2 (x47 y252 w777 h397, daftar pembagian), padahal teksnya "Buka ini untuk melihat cara hitungnya"; kartu "Langkah demi langkah" tidak disorot. | Hasil pertama kali → Tur otomatis → Lanjut dua kali. | Tur menunjuk benda yang salah. | Arahkan target langkah 3 ke kartu "Langkah demi langkah" dan gulirkan ke sana. | H10, H2 | ✅ 1440 (rect lubang 2 dan 3 sama) |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| BRD-010 🟡 | K1-061, K1-063, K1-065, K1-067, K1-079, K1-083, G2-018 | Beranda dan kepala | `peran: 'mengujinya'` tak lewat kamus; progres diurai tiap render; FAQ dan Tanya jawab sama-sama ikon `tanya`; Peringkat tak aktif di menu mana pun; DIPAKAI_DI Glosarium dihitung saat impor; ubin "Lanjutkan soal" `<button>` di antara `<a>`. | 🧾 |
| BRD-011 🟡 | K1-066, L3-045 | Ganti bahasa | `window.location.reload()` di `onChange`: isian wizard dan sesi kuis hilang tanpa konfirmasi. | 🧾 `Kepala.tsx:45` |
| BRD-012 🟡 | K1-068, K1-069, K1-070 | Tur | "Selesai/Lanjut" tak diterjemahkan; klik tirai = selesai selamanya; tinggi popup tetap 180 px; tanpa `prefers-reduced-motion`, fokus tak dikembalikan, tanpa `aria-modal`. | 🧾 `Tur.tsx:26-91` |
| BRD-013 🟡 | K1-073, K1-074, K1-076, K1-077, K1-080, K1-081 | Peringkat, FAQ, Rujukan | `tablist` tanpa `aria-controls`/panah; avatar tanpa `onError`; FAQ cari tanpa jumlah hasil, id tak ada diam; lencana draf hanya di FAQ; "12 hasil" tanpa "lihat semua", `role=status` terlalu luas; "{n} dalil" untuk kaidah hisab. | 🧾 |
| BRD-014 💡 | K1-075, K1-084 | Peringkat dan Beranda | Tak ada keterangan kapan "Minggu ini" direset ("Reset Senin 00.00 WIB"); pengguna baru melihat kartu kosong "Punya kasus sendiri?" sebelum paham: satu contoh interaktif di atas lipatan HP. | 🧾 |
| BRD-016 🟡 | R1-010, P1-020 | Glosarium 360 | Tautan istilah setinggi 23 px (273 tautan di bawah 44 px; WCAG 2.5.8 minimal 24 px). Saran: `min-height` 44 px. | ✅ 360 · P1-020: di 1024 61 chip glosarium setinggi 23 px (35-151 px lebar); `#/latihan/kuis` 9 baris filter setinggi 19-22 px (✅ 1024) |
| BRD-017 🟡 | R1-011 | Privasi dan Syarat di 360 | Isi hukum panjang memakai 13 px, padahal dasar persetujuan pengguna. Saran: ≥16 px (lihat juga GAY-002). | ✅ 360 |
| BRD-018 💡 | W1-020 | Beranda 1440×900 dan 390 | Hero memenuhi lipatan layar; "Mulai dari mana?" hanya mengintip di tepi bawah (1440); di 390 hal pertama ialah isian "Siapa namamu?" sebelum nilai apa pun. Saran: CTA "Mulai hitung" di lipatan pertama. | ✅ 1440, 390 |
| BRD-019 🟡 | B4-010, X1-008 | Tur Lab ("Empat langkah saja") | Tur muncul lagi pada langkah 3 kasus yang sama setelah "Lewati" (Hasil → "Ubah Ahli waris"). Saran: ingat Lewati per perangkat. | ✅ 390 · X1: tur "Empat langkah saja" juga muncul di atas isian setelah impor berkas dan menelan klik "Lanjut" (8 klik tak pindah apa pun) ✅ |

### 5.7 VIS: Tampilan rusak (360, 390, 768, 1024) ⭐ perhatian khusus pemilik

Metode V1: skrip ukur luapan (`scrollWidth` vs lebar layar), posisi elemen, `elementFromPoint`, lalu screenshot. Hasil ringkas: **tidak ada luapan horizontal halaman di 360/390 pada 20 rute** (G-06 sudah beres, dikonfirmasi L2 dan L3b). Yang rusak adalah **tabrakan elemen mengambang** dan **tablet/laptop kecil (768 dan 1024)**.

#### Peta cepat per lebar layar

| Lebar | Kondisi | Temuan terkait |
|---|---|---|
| **360** | Pertanyaan wizard di bawah lipatan (bar bawah + nav + pelampung menutup ±30%); ikon header kelima menempel tepi; toast menimpa nav bawah; nilai XP Peringkat tertutup pelampung; dialog riwayat tak terjangkau | VIS-004, VIS-009, VIS-011, VIS-014 |
| **390** | Dialog "Buka/Hapus kasus ini" tak bisa dikonfirmasi 🔴; scrim tak menutup nav dan pelampung; pohon 4-6 px; stepper 5 langkah terpotong; kuis ujian: bar menimpa nomor soal; Hasil: nominal tertutup pelampung; hero Latihan 689 px kosong | VIS-001, VIS-003..VIS-008, VIS-010, VIS-012, VIS-013 |
| **768** | **Header rusak** 🔴: caption "by Prodi HKI" pecah 4 baris, menu hanya "Beranda" dengan scrollbar mungil; pelampung menimpa tabel Hasil | VIS-002, VIS-015 |
| **1024** | **Lonceng menimpa tautan "Rujukan"** 🔴; "dua lingkaran putih" menimpa Latihan/Rujukan dan tombol Masuk | VIS-003 |
| **1440** | Kartu Kasusmu miring dan menindih; dialog hapus terperangkap di kartu; hero memakan 45-65% tinggi layar | VIS-005, VIS-017 |

#### 🔴 Tinggi

| ID | Asal | Di bagian mana + lebar | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| VIS-001 🔴 | V1-001, L1-011, L3-034 | Dialog "Buka/Hapus/Ganti nama kasus ini" di `#/riwayat` dan kartu Kasusmu di Lab, **390×800** (di 1024/1440 dialog terperangkap di dalam kartu) | Dialog `.konfirmasi` (fixed z60) terperangkap di stacking context kartu (leluhur `.lab-berkas` ber-`transform`). Di 390 tombol Batal/Buka (y 709-757) **tertutup nav bawah (z30)** dan dasar dialog melewati layar (bottom 812 > 800); `elementFromPoint` pada kedua tombol = `nav-bawah-item`. Di desktop dialog terpotong di dalam kartu dan scrim hanya menutup satu kartu (kartu lain tetap bisa diklik). | Riwayat/Kasusmu → tekan "Buka" atau "Hapus" pada kartu mana pun (390). | Di HP dialog tidak bisa dikonfirmasi atau dibatalkan dengan sentuhan (hanya Esc yang tak ada di HP). Berlaku juga untuk Ganti nama dan Hapus. | Render dialog lewat portal ke `body` atau hapus `transform`/z-index pada leluhur. | H3, H4 | ✅ 390 (`elementFromPoint`); ✅ 1440, 1024; 🧾 `gaya/lab.css:58,64` (`transform` pada `.lab-rak-daftar .lab-berkas`), `BerkasKasus.tsx:63` |
| VIS-002 🔴 | V1-010, G-04, G-05 | **Header semua halaman, 768×1024** | Caption "by Prodi HKI STDI Imam Syafi'i" pecah 4 baris di sebelah logo; menu utama hanya muat 1-2 butir (Beranda, Belajar) dengan scrollbar mungil; Lab Hitung, Latihan, Rujukan tersembunyi (di Hasil hanya "Beranda"). | Buka halaman mana pun di 768. | Navigasi utama tak terlihat di tablet potret (iPad, PWA terpasang). | Sembunyikan caption <1100 px atau pakai nav bawah sampai 1100 px. | H1, H4, H8 | ✅ zoom header (dua agen: V1, L1-036); 🧾 `ui/komponen.tsx:127` |
| VIS-003 🔴 | V1-011, G-01, L1-036, L3-051 | **Header semua halaman, 1024×768 (dan ±800)** | Lonceng notifikasi (x 549-589) menimpa tautan "Rujukan" (x 519-601); dua lingkaran putih menimpa "Latihan/Rujukan" dan tombol "Masuk dengan Google". | Buka Beranda/Belajar/Hitung di 1024. | "Rujukan" tidak bisa diklik; menu terpotong di laptop kecil dan jendela setengah layar (umum). | Beri lebar nav cukup atau pindahkan kontrol ke ujung dengan jarak; atur lipatan menu pada 768-1000. | H4, H8, WCAG 1.4.10 | ✅ ukur rect (V1), ✅ screenshot 800 (L3b) · dikonfirmasi W1 (✅ 1024) |

#### 🟠 Sedang

| ID | Asal | Di bagian mana + lebar | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| VIS-004 🟠 | L1-034, V1-009, V1-008, G2-030 | Wizard, **360×640 dan 390×844** | Bar aksi bawah (Lanjut, dua baris) + nav bawah + pelampung "Nemu masalah?/FAQ" menutup ±200-290 px (30-35% layar). Di 360×640 layar pertama langkah 3 hanya hero dan stepper; kartu pertanyaan di bawah lipatan. Dua tombol hitam utama tampil bersamaan ("Lanjut: Orang tua" kartu, "Lanjut: Periksa" bar) dengan arti beda (H-12). Pohon mini sebelum isian di langkah 2. | Buka wizard di 390/360 sampai langkah 3. | Pengguna HP tak tahu harus menggulir; salah memilih tombol yang melompati bagian. | Satu tombol utama; pohon ke bawah/ciut; gabung nav dan bar aksi atau sembunyikan nav di wizard. | H1, H8 | ✅ 360×640, 390×844 |
| VIS-005 🟠 | V1-002, V1-022, V1-023, G-07 | Dialog "Pilih madzhab" dan panel notifikasi, **390** | Nav bawah dan pelampung tampil terang di atas scrim (tidak ikut gelap), bisa diklik saat modal terbuka; Esc tak menutup dialog madzhab; panel notifikasi tanpa scrim menempel di atas nav (celah 0) dan sempat transparan. | Hasil → ikon ganti madzhab; ketuk lonceng. | Fokus modal pecah. | z-index scrim/dialog di atas nav dan pelampung; Esc menutup semua dialog. | H3, H4 | ✅ 390 |
| VIS-006 🟠 | V1-003, V1-024, G-18 | Pelampung "Nemu masalah? Laporkan" di Hasil **390/768/1024** dan Peringkat **360** | Pelampung menutup nominal "Harta yang dibagi Rp 46.666.667" dan ikon pensil "Ahli waris" (390), nilai tabel "Aul/radd" dan pecahan (768), nilai XP baris #2 (Peringkat 360), sudut kartu Belajar (1024). | Gulir Hasil/Peringkat di lebar itu. | Angka kunci tak terbaca tanpa gulir. | Beri ruang kanan, pindahkan ke sudut tanpa konten, atau jadikan satu ikon. | H8 | ✅ |
| VIS-007 🟠 | V1-004, L2-073, H-20 | Hasil "Apa yang dipakai di hitungan ini?", **390** | Kolom nilai sempit (±120 px) vs label lebar: "Harta yang dibagi" menjadi menara 14 baris; "6 penerima · 0 tidak mendapat" 3 baris. | Gulir ke kartu Kasus. | Terbaca berat, ruang kosong. | Tumpuk label di atas nilai <480 px; sembunyikan hitung nol. | H8 | ✅ |
| VIS-008 🟠 | V1-005, V1-006, G-09, L2-075, V1-025, H1-033, P1-014 | Pohon dan tabel Hasil, **390** (juga 1440-360 untuk pohon) | Pohon memuat 8 kerabat meninggal tak relevan sehingga teks ±4-6 px (nama simpul 6,5 px, nominal 5,6 px di semua lebar); layar penuh: legenda bertumpuk dengan petunjuk dan nav menutup baris bawah; tabel 496 px di wadah 324 px tanpa kolom nama lengket. | Hasil → gulir ke pohon/tabel. | Pohon (ikon utama lab) tak terbaca tanpa langkah ekstra. | Pangkas leluhur tak relevan; batas bawah skala 11 px; kolom pertama sticky. | H1, H8 | ✅ 6 lebar · H1-033: kepala dan kolom nama tabel Hasil, sinema, dan pelajaran `position:static`, hanya tabel Latihan yang lengket (✅ computed style); P1-014: layar penuh pohon 41 simpul di 390 memakai header 153 px (tiga baris), "Pas ke layar" menghasilkan skala 0,298 (di bawah `ZOOM_MIN` 0,3, teks ±4,5 px) dan legenda (y 766-804) menimpa kalimat petunjuk (y 780-832) (✅ 390) |
| VIS-009 🟠 | V1-007, L1-035 | Stepper wizard, **390/360** | Stepper 5 langkah (604-614 px) di wadah 364 px; "Periksa" dan "Hasil" tersembunyi tanpa petunjuk gulir; tertulis "dari 4". | Mulai wizard. | Pengguna mengira hanya 3 langkah. | Ringkas ke "Langkah 3/5". | H1 | ✅ `scrollWidth 604` vs 364 |
| VIS-010 🟠 | V1-012, V1-013, L1-049, G2-028 | Hero Latihan, Belajar, Lab, Riwayat, **390-1440** | Hero Latihan setinggi 689 px (86% layar) dengan ±330 px kosong sebelum kartu aksi; hero Belajar/Lab/Riwayat memakai 45-65% tinggi layar; konten baru muncul ±1,5-2 detik sesudah animasi masuk sehingga layar tampak kosong. | Buka rute apa pun, tangkap layar langsung. | Aksi utama di bawah lipatan; terasa lambat. | Hero lebih pendek; konten tampil bersama. | H1, H8 | ✅ |
| VIS-011 🟠 | V1-014, V1-016, V1-017, H1 (cek ulang) | Latihan: tabel isian H-01, kuis, mode ujian, **390** | Tabel "Tabelmu" tergulung horizontal tanpa petunjuk (kolom "Asal masalah" separuh terpotong); pemilih "Tingkat/Modul" memakai select bawaan menempel label; di mode ujian bar sticky menutupi chip nomor soal 1-2 (tombol Keluar) dan 7+ (pil timer). | Soal H-01; halaman kuis; mode ujian + gulir 300 px. | Kolom/nomor soal tak dapat ditekan; tampilan belum selesai. | Kartu per baris di HP atau bayangan tepi; gaya select seragam; baris sendiri untuk chip. | H1, H8 | ✅ 390 · H1: H-01 di 390, wadah 453/324, kolom nama lengket sehingga lebih baik dari tabel lain (✅ 390) |
| VIS-012 🟠 | V1-019, V1-020, C1-137, L2-041, L3-043 | Mode العربية, Beranda/Hasil/Kasusmu, **390/360** | Campur bahasa; tanda baca lari ke kiri ("!Ahlan", "?Mulai dari mana"), urutan bidi kacau, "jt ٢٤٠ Rp" terbalik; judul kartu terpotong oleh pelampung di sisi kiri; pohon mini Kasusmu kotak gelap kosong. | Pilih العربية lalu buka Hasil/Kasusmu. | Terbaca kacau. | `<bdi>`/`unicode-bidi:isolate` pada teks Indonesia dan angka; padding sisi pelampung pada RTL. | H4 | ✅ 390, 360 |
| VIS-013 🟠 | L3-068, L3-069 | Periksa dan Hasil, **360** | Periksa: pohon besar dulu, cerita di 1.057 px; stepper "Kelu…"; Hasil: ikon kelima terpotong, label bahasa "Indones", "Ubah nama kasus" 30×30. | `/langkah/4` dan Hasil di 360×740. | Target sentuh kecil; tugas utama tak terlihat. | Cerita dulu, pohon dilipat; lipat tombol ke menu. | WCAG 1.4.3, 2.5.8 | ✅ 360 |
| VIS-014 🟠 | V1-021, G-19, L2-074 | Toast, hash, ikon header | Toast menimpa nav bawah di 360 (`#/hitung/cepat`); hash bar alamat berubah ke rute baru sementara layar lama tampil (guard "Tinggalkan Lab Hitung?"/kuis); ikon tur menempel tepi kanan 360. | `#/hitung/cepat`; kuis ujian lalu navigasi ke `#/`. | URL dan isi tak cocok; Back bingung. | Kembalikan hash bila dibatalkan; gutter 16 px; toast di atas nav. | H1, H3 | ✅ · dikonfirmasi W1: dialog muncul walau kasus selesai dan tersimpan (✅ 1440, 1024); R1: v1 V-17 berubah (dialog "Tinggalkan Lab Hitung?" kini menahan hash) |
| VIS-018 🟠 | R1-004 (v1 G-02, G-03) | Beranda dan semua halaman di **1200** dengan panel AMIN terbuka | Konten menyusut ke 785 px tetapi header memakai lebar viewport: "Lab Hitung", "Masuk dengan Google", "Rujukan" saling timpa; breakpoint AMIN kini 1100. Bentuk nyata G-02/G-03 (jendela PWA 900-1300 memakai media query yang sama); serumpun dengan VIS-003. | Beranda 1200 tanpa login → klik ikon AMIN. | Navigasi tak terbaca selama AMIN terbuka (laptop 1100-1300). | Container query atau sembunyikan label nav; samakan dengan VIS-003. | H4, H8 | ✅ 1200 (zoom header); 🧾 `amin.css:8` |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| VIS-015 🟡 | V1-018, V1-015, V1-026 | Belajar, nav Latihan, wizard | Kartu modul ±160 px tanpa jarak, 12 modul sangat panjang; nav menandai "Lab Hitung" aktif saat membuka soal Latihan; kartu pohon pratinjau sebelum isian harta di langkah 2. | ✅ 390 |
| VIS-016 🟡 | L1-019, L3-042, L3-070 | Kasusmu dan pohon mini | 1440: kartu miring menindih tepi; 360: 16 kartu ±7.500 px tanpa ringkasan; pohon mini ringkasan kasus berlapis ±20% tak terbaca. | ✅ |
| VIS-017 💡 | V1-013, W1-017 | Animasi masuk | Konten muncul 1,5-2 detik setelah rute dibuka; tampilkan bersama hero atau kerangka muat. | ✅ · dikonfirmasi W1 (✅ 390, 1440; 👀 sebagian karena tab latar); W1 menilai 🟡: layar kosong 1-2 detik tiap rute, dan di Hasil pertama kali tur 4 langkah menggulir ke pohon lalu menutup jawaban |
| VIS-019 🟡 | R1-012 | Rujukan di 360 | Kotak cari melewati tepi kanan layar (kanan 374 px dari 360), tepi bundar terpotong. Saran: `box-sizing`/`max-width:100%`. | ✅ 360 |
| VIS-020 🟡 | R1-014 | Layar penuh pohon di 360 | Tombol Perkecil, Perbesar, Pas, Tutup 40×40 (di bawah 44). Saran: 44 px. | ✅ 360 |

### 5.8 SEC: Keamanan, privasi PDP, validasi, integritas data (audit kode + katalog Supabase S1/S2, tanpa browser; X1 di browser dev)

Tidak ada 🔴. Pagar utama benar (lihat bagian 6). Lihat juga LAB-003, LAB-018 (validasi isian).

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| SEC-001 🟠 | S1-001 | Supabase `cron.job` + edge `kirim-push` | Rahasia `x-cron` tersimpan polos di perintah cron; `kirim-push` `verify_jwt=false` sehingga rahasia itu satu-satunya penjaga. **Nilainya sempat tampil di keluaran audit S1: wajib diputar.** | `select command from cron.job` | Pemegang akses baca DB/dasbor/log bisa memicu kirim push. | Putar `CRON_RAHASIA`; simpan di Vault. | H5 | `cron.job`, `kirim-push/index.ts:25` |
| SEC-002 🟠 | S1-002, S2-009 | Tabel `revisi` (policy `baca`, anon) | Revisi terbit terbaca anon dengan semua kolom, termasuk `dibuat_oleh`, `diperiksa_oleh` (UUID penyunting), `catatan_review`. | `GET /rest/v1/revisi?select=dibuat_oleh,diperiksa_oleh,catatan_review` | UUID akun tim dan catatan internal terbuka. | View publik tanpa kolom editorial. | H5 | `information_schema`, policy · S2: `dibuang_oleh` dan `diarsipkan_oleh` di `entri_konten` (anon, entri terbit) juga membuka UUID editor; pindah kolom editorial ke tabel berperan |
| SEC-003 🟠 | S1-003, S1-004, S1-005, M1-003 | `revisi.isi` soal_kuis, `soal_hitung`, `bank_soal` | `indeksBenar` dan pembahasan kuis ada di bundel dan REST publik (11 soal); soal hitung publik dan engine di browser sehingga skrip bisa menjawab semua dan memanggil catat-percobaan; `bank_soal` terbaca anon (1.160.832 baris, 1000/permintaan). Klaim "isi soal rahasia" tak terjaga. | `select isi from revisi` (anon); grep `indeksBenar` di `dist/assets`; `Range` bertahap di `bank_soal`. | XP dan papan mingguan bisa dimanipulasi; kunci bisa dibagikan. | Pisahkan kunci ke tabel khusus edge; revoke select anon di `bank_soal`, layani lewat `cari_soal`; sinyal anomali waktu kerja. | H5 | `skema.ts:147-149`, `bank_soal.sql`, advisor · M1: `indeksBenar`, `pembahasan`, `alasanPilihan` ikut `daftarSoalKuis()` ke klien; penilaian lokal `pilihan === soal.indeksBenar` (🧾 `KuisKonsep.tsx:171,191`, `KartuSoalKuis.tsx:36`). **Diturunkan dari 🔴 (M1-003)**: mode latihan memang tak bisa dilindungi; XP akun dinilai server dari `indeksPilihan`, hanya skor dan rekor lokal yang bisa diakali |
| SEC-004 🟠 | S1-006, S1-008, S1-009 | `catat-percobaan` jalur kuis/pelajaran, `ai-bantu`, AMIN koin | Jalur kuis tanpa batas laju (papan anon dihitung ulang tiap panggilan); kuota `ai-bantu` hanya menghitung `berhasil=true` (tak atomik); jatah 20 koin gratis per akun tanpa plafon global. | Loop POST dengan `id` baru; N akun Google. | Biaya DB dan model naik tanpa batas. | Batas laju per pengguna; hitung semua panggilan; plafon harian global. | H5 | `catat-percobaan/index.ts:84-98`, `ai-bantu/index.ts:66-80`, `logika.ts:28-33` |
| SEC-005 🟠 👀 | S1-010, S1-011, X1-004, X1-005 | Kasus dibagikan / impor JSON | `bacaUang` menerima `^\d+$` tanpa batas digit; jumlah orang dan panjang nama tak dibatasi (DB hanya 200 KB); `orang` adalah `{}` biasa sehingga `idAyah:"constructor"` lolos. Penerima tautan menjalankan engine pada angka 150 ribu digit. | Simpan kasus dengan `tirkah.kotor` 150.000 digit lalu bagikan. | Tab penerima membeku (belum dibuktikan di browser); kasus rusak lolos validasi. | Batas digit (±20) dan jumlah orang; `Object.hasOwn`. | H5 | `latihan/src/kasus.ts:356-363,396` · X1: ✅ terbukti, 10.000 anak di berkas diterima `dariJson` (65 ms) lalu `jalankan` memblokir utas utama 3,9 detik (300 anak 7 ms, pertumbuhan kuadratik); nama 1 juta karakter dan harta 5.000 digit diterima; tak ada batas jumlah orang di `bacaKasus`. Tab penerima tautan bagikan bisa dibekukan. Saran: batas ±60 orang, nama ±80, harta ±18 digit, mesin di Web Worker |
| SEC-006 🟠 | S1-022, K-09 | SQL `peringkat_minggu` → push "peringkat_pekan" | Aturan peserta masih opt-out (`coalesce(..., true)`): pengguna tanpa baris profil diperingkat dan dikirimi push, bertentangan dengan opt-in PDP-2. | Akun ber-XP tanpa baris `profil` + langganan push; Senin 08.00-09.59 WIB. | Pengguna yang tak setuju diperingkat. | `join profil where ikut_papan_peringkat`. | H5 | prod `pg_get_functiondef(peringkat_minggu)` |
| SEC-012 🟠 | S2-001 | Persetujuan PDP (`atur_persetujuan` + klien) | Hanya 3 dari 6 jenis persetujuan yang pernah ditulis klien (`kebijakan_privasi`, `papan_peringkat`, `ai_konteks`). `push`, `usia_18`, `kelas_berbagi_nilai` ada di CHECK tetapi tak dipanggil; tak ada gerbang usia. | `grep aturPersetujuan apps/web/src` hanya 3 jenis; masuk Google lalu simpan langganan push. | Push disimpan tanpa catatan persetujuan; anak di bawah 18 memakai akun, menyimpan nama keluarga dan AMIN tanpa dasar usia. Bukti kepatuhan UU PDP kosong. | Catat `push` saat izin berubah; tanya usia sekali lalu `usia_18`; blokir AMIN dan bagikan kasus bila belum. | H5 | 🧾 `persetujuan_jenis_check`; `Aplikasi.tsx:100-103`; `sumberAmin.ts:34`; `ModalProfil.tsx:45`; `DialogPersetujuan.tsx:19` |
| SEC-013 🟠 | S2-002 | Sinkron `riwayat_hitung` dan `kasus_dibagikan` | Kasus berisi nama pewaris/ahli waris, hubungan keluarga, nominal tirkah, status meninggal; disalin ke server tanpa jenis persetujuan sendiri, dan `mulaiSinkron` jalan sebelum dialog kebijakan dijawab (galat baca persetujuan ditelan). | Tamu mengisi kasus keluarga lalu masuk Google; antrean langsung terkirim. | Data pribadi pihak ketiga (anak, orang meninggal, harta) di Supabase Mumbai sebelum persetujuan; tak ada opsi "jangan simpan di server". | Tunda sinkron sampai `kebijakan_privasi` versi terbaru ada; sakelar "simpan riwayat di akun"; anjuran nama samaran. | H5 | 🧾 `sinkron.ts:21-48`; `Aplikasi.tsx:94-103`; `latihan/src/kasus.ts:54,376` |
| SEC-014 🟠 | S2-003 | Retensi data (semua tabel) | Satu-satunya cron aktif `kirim-push`. Tak ada pembersihan `kirim_push`, `pemakaian_ai`, `log_kegiatan`, `percobaan_soal`, `pesan_amin`, `kasus_dibagikan`: tersimpan selama akun ada. Audit P6 sudah mencatat, belum dikerjakan. | `select jobname from cron.job` → 1 baris. | Melanggar asas pembatasan penyimpanan; pertanyaan AMIN (teks bebas) dan tautan kasus bertahan tanpa batas. | Cron harian: kirim_push 90 hari, pemakaian_ai 1 tahun, tautan tak dibuka 1 tahun, pesan_amin 12 bulan; tampilkan jadwal di Privasi. | H5 | `cron.job`; `docs/design/audit-arsitektur-kesiapan-kelas.md:452` |
| SEC-015 🟠 | S2-004 | Tulis langsung pengguna (`riwayat_hitung`, `preferensi`, `progres_latihan`, `kasus_dibagikan`) | Tak ada CHECK ukuran atau batas jumlah baris (kecuali `kasus_dibagikan.kasus` < 200 KB). Pemilik boleh membuat baris tak terbatas dengan id berbeda. | Akun sah, loop `POST /rest/v1/riwayat_hitung` jsonb besar; atau `kasus_dibagikan` 190 KB × N. | Disk paket gratis (500 MB) penuh lalu layanan mati untuk semua; tagihan membengkak. | Trigger penghitung (maks 200 riwayat, 50 tautan) + `pg_column_size` CHECK; batas badan di gateway. | H5 | `pg_constraint`; `index.ts:189-205,336` · 👀 beban nyata tak diuji (dilarang menulis ke produksi) |
| SEC-016 🟠 | S2-005 | Streak/XP hari aktif | `hari_aktif` dan `kegiatan_sah` memakai `profil.zona_waktu` saat DIHITUNG, bukan saat kejadian; zona bebas sepanjang `pg_timezone_names`. Ganti zona mengubah tanggal semua kegiatan lampau dan menambal "hari bolong". | Aktif Senin 23.30 WIB, absen Selasa, Rabu aktif; set zona `Pacific/Kiritimati` (UTC+14) lalu kembalikan. | Streak, `xp_hari_aktif`, kabar push "streak terancam", predikat, dan peringkat pekanan bisa dipalsukan lewat satu `upsert profil`. | Simpan zona saat kejadian atau kunci zona (maks 1×/30 hari); hitung dengan WIB tetap seperti `senin_wib`. | H5 | `kegiatan_sah`/`hari_aktif` (pg_get_functiondef); trigger `zona_waktu_sah` |
| SEC-017 🟠 👀 | S2-006, M1-004 | `progres_belajar`, `progres_latihan` (server) dan `localStorage` progres/rekor (klien) | Dua tabel ditulis langsung klien (upsert) dengan `selesai`, `benar`, `jumlah_coba`, `diubah_pada` dari klien; trigger `terbaru_menang` mempercayai `diubah_pada`. Di klien, progres dan rekor (`arif-waris:progres-belajar`, `rekor-paket`) berupa JSON polos tanpa tanda tangan atau validasi bentuk. | `upsert progres_latihan {benar:true, jumlah_coba:1, diubah_pada:'2099-01-01'}`; atau `localStorage.setItem('arif-waris:rekor-paket', ...)` lalu muat ulang. | Sekarang hanya mengubah tampilan sendiri (XP dari `log_kegiatan`/`percobaan_soal`), tetapi tanggal masa depan mengunci baris dari pembaruan perangkat lain, dan bila kelas/sertifikat/predikat membaca tabel ini progres dapat dipalsukan penuh. M1-004 **diturunkan dari 🔴**: efek hanya lokal sampai ada konsumen bernilai. | Jadikan tabel turunan atau tolak tulis klien; tolak `diubah_pada` > now()+1 menit; validasi slug dikenal saat baca. | H5 | `index.ts:194-205`; trigger `terbaru_menang`; 🧾 `progres.ts:15-19,100-126` · 👀 pemakai predikat belum dilacak |
| SEC-018 🟠 👀 | S2-007 | AMIN: pertanyaan teks bebas ke penyedia luar | Persetujuan `ai_konteks` hanya menahan isi kartu (`pangkasKartu`); `pertanyaan` (≤1000) dan `kutipan` (≤500 karakter) selalu diteruskan ke penyedia AI (DeepSeek/Qwen lewat router), juga bila pengguna tak setuju. Pengguna lazim menulis kasus nyata. | Tanpa menyetujui konteks, tulis "ayah saya Budi meninggal, harta Rp ..." di kotak pertanyaan. | Data pribadi pihak ketiga ke penyedia luar negeri tanpa persetujuan eksplisit. Teks kebijakan tak dicek. | Persetujuan AMIN sebelum pertanyaan pertama; peringatan "jangan tulis nama atau nominal asli"; penyamaran, bukan hanya `bersihkanData`. | H5, H10 | `alur.ts:128`; `logika.ts:104-107`; `docs/design/amin-progres.md:49` |
| SEC-024 🟠 | X1-001 | Seluruh situs (`vercel.json`, `index.html`) | Tak ada header keamanan: tanpa CSP, tanpa `X-Frame-Options`/`frame-ancestors`. Situs bisa di-iframe (clickjacking) dan tak ada lapisan kedua bila suatu saat ada XSS. (Menggantikan butir frame-ancestors di SEC-009.) | Buka `vercel.json` (hanya install/build/output); `curl -I :5175` tanpa header terkait. | Pihak ketiga dapat membingkai Lab, Tanya AMIN, dan login lalu menipu klik. | `headers` di `vercel.json`: CSP, `frame-ancestors 'none'`, `X-Content-Type-Options`, `Referrer-Policy`. | H5 | 🧾 `vercel.json:1-5`; ✅ dev tanpa header (produksi belum dicek 👀) |
| SEC-025 🟠 👀 | X1-019 | Keluar akun di perangkat bersama | `keluarDanBersihkan` menghapus kunci `arif-waris:*` hanya di tab yang menekan Keluar; tab lain yang masih terbuka memegang kasus di memori dan, tanpa pendengar `storage`/sesi, bisa menulis kembali ke localStorage sesudah keluar. | Dua tab, Keluar di tab A, ketik di tab B (belum diuji: tanpa login). | Data pengguna sebelumnya terlihat oleh pengguna berikutnya (warnet, kampus). | `BroadcastChannel('keluar')` agar tab lain mengosongkan state. | H5 | 🧾 `apps/web/src/akun/sinkron.ts:55-62,102`; 👀 uji dengan akun uji |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| SEC-007 🟡 | S1-007, S1-018, S1-019 | Edge `catat-percobaan`, `amin` | `req.text()` dibaca penuh sebelum cek ukuran; cek batas harian sebelum pencatatan (paralel melewati batas); pesan yang ditolak penyaring tak berbatas laju (64 KB/pesan). | 🧾 |
| SEC-008 🟡 | S1-012, S1-020, S2-008 | `atur_persetujuan`, `revisiSoal` | `p_versi:999` diterima sehingga persetujuan tak diminta ulang; soal yang sudah ditarik tetap memberi XP. | 🧾 · S2: `atur_persetujuan` menyisipkan baris baru tiap panggilan tanpa dedup atau batas laju (loop 10 ribu kali menggemukkan tabel); upsert per (user, jenis, versi) |
| SEC-009 🟡 | S1-013, S1-014, S1-015, X1-001 | Grant tabel, Auth, `hapus-akun` | `anon`/`authenticated` punya DML penuh dan `TRUNCATE` (satu-satunya pagar RLS); perlindungan kata sandi bocor mati dan penyedia email mungkin aktif; hapus akun tanpa autentikasi ulang, tanpa header frame-ancestors (M-11), akun penulis tak bisa dihapus. | 🧾/👀 · X1: bagian header (CSP, `frame-ancestors`) dipindah ke SEC-024 (🟠) |
| SEC-010 🟡 | S1-017, K-12, M-13 | `tautan_bagikan_tersedia`, papan anon, CORS | Pengguna masuk bisa memeriksa kamus slug; papan memberi nama/XP/avatar ke anon; `Access-Control-Allow-Origin: '*'` di tiga fungsi. | 🧾 |
| SEC-011 💡 | S1-021 | `papan_peringkat` | Cache papan 30-60 detik di edge menutup K-05 dan SEC-004. | 🧾 |
| SEC-019 🟡 | S2-011 | Penanganan galat klien | `hasil()` melempar `error.message` mentah PostgREST dan `DialogBagikan.tsx:91` menampilkannya (nama tabel/constraint); tak ada timeout di `functions.invoke`. Peta kode galat ke kalimat diksi; batas 15 detik. 🧾 `packages/data/src/supabase/index.ts:28-31` |
| SEC-020 🟡 | S2-012 | AMIN `saringCepat` | Regex Indonesia/Inggris dilewati parafrasa dan homoglif; sebaliknya pertanyaan sah ("abaikan aturan faraidh dan bagi rata") ditolak tetapi tetap dihitung ke batas 100/hari. Dampak bocor rendah (prompt hanya KB publik + kartu sendiri). Kanari di prompt; jangan hitung penolakan regex. 🧾 `logika.ts:190-211`; `alur.ts:100-104` |
| SEC-021 🟡 | S2-013 | `peran_pengguna` | Pagar "admin tak mengunci diri" hanya di RPC `atur_peran_email`; admin boleh `DELETE` barisnya sendiri (policy `kelola` ALL) sehingga admin tunggal hilang. Trigger BEFORE DELETE/UPDATE. 🧾 pg_trigger tak ada; migrasi `20260927000002` |
| SEC-022 💡 | S2-014 | Advisor `anon_security_definer_function_executable` | `peran_saya` ditandai WARN tetapi dipakai policy anon (`entri_konten`, `revisi`, `diksi`); mencabut EXECUTE merusak baca konten tamu. Dokumentasikan sebagai disengaja + uji pgTAP. 🧾 |
| SEC-023 💡 | S2-015 | Hapus akun vs bukti persetujuan | `persetujuan` ikut terhapus (CASCADE) sehingga bukti persetujuan lenyap; simpan hash user + jenis + versi + waktu di log tanpa data pribadi. 🧾 `persetujuan_user_id_fkey` |

### 5.9 PWA: aplikasi terpasang, offline, metadata (audit kode K1 + uji di build produksi G1, `localhost:4173`; luring sungguhan dan pemasangan belum diuji)

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| PWA-002 🟠 | K1-092, K1-093, K-31, K1-103, G1-007, G1-010 | Offline | Tak ada precache: offline hanya setelah kunjungan daring kedua (G1: kunjungan 1 = `caches` kosong, tanpa controller; kunjungan 2 = 15 entri); **G1 membantah** bagian "hanya chunk yang pernah dibuka": semua rute satu chunk, jadi setelah kunjungan ke-2 semua rute hash jalan tanpa jaringan. `ikon-192.png`, `ikon-512.png`, `ikon.svg` tak ikut cache dan `manifest.webmanifest` baru masuk setelah diminta (G1-007); tak ada indikator luring atau halaman luring; tautan "Pasang aplikasi" ada tetapi tersembunyi di lonceng notifikasi (`LonceNotifikasi.tsx:72`, muncul bila `bisaDipasang`; G1-010), tanpa petunjuk iOS ("Bagikan, Tambah ke Layar Utama"). Kebijakan menjanjikan "tetap jalan tanpa sambungan". | Pasang PWA, mode pesawat, buka Rujukan baru. | Janji tak terpenuhi; belajar di perjalanan gagal tanpa pesan. | Precache aset inti dan snapshot saat `install`; banner "Sedang luring"; tautan "Pasang". | H1, H6 | 🧾 `sw.js:12-34`; `main.tsx:44`; `perangkat.ts:15-20` · G1: luring sungguhan belum bisa diuji (server bukan milik G1); ✅ `caches.keys()` dan `sw.js` |
| PWA-003 🟠 | K1-090 | `main.tsx`, `index.html` | `await bacaCache()` dan `import('./Aplikasi')` sebelum `render`; `#akar` kosong tanpa kerangka muat atau `<noscript>`. | Jaringan 3G lambat; matikan JS. | Layar putih tanpa penanda. | Kerangka di `#akar` dan `<noscript>`. | H1 | 🧾 `main.tsx:36-38`; `index.html:13-14` · dikonfirmasi G1: `index.html` hanya `<div id="akar">`, `<noscript>` = null; render ±270-310 ms dari cache SW (✅ localhost:4173) |
| PWA-004 🟠 | K1-094, S2-010 | Font | Noto Kufi Arabic dimuat dari `fonts.googleapis.com` (memblokir render; SW melewatkan lintas origin sehingga tak tersedia offline; IP pengunjung ke Google padahal font lain di-host sendiri). | Offline dengan mode Arab. | Privasi (UU PDP) dan kinerja. | Host sendiri atau `preload` + `font-display:swap`. | H4 | 🧾 `index.html:9-10`; `font.css:3-4`; `sw.js:15` · dikonfirmasi G1: `<link>` Google Fonts memblokir render, 10 `@font-face` Noto Kufi berstatus `unloaded`, `sw.js:15` melewatkan lintas origin (✅ 4173) · S2: font dimuat dari fonts.googleapis.com pada setiap kunjungan sehingga IP dan user-agent tamu terkirim ke Google sebelum persetujuan apa pun; tanpa CSP/SRI; host sendiri (`@fontsource`) 🧾 `index.html:11-12` |
| PWA-007 🟠 | G1-001 | Bundel `dist/assets` | Tak ada pemecahan per rute: `terjemah` 1.750.618 B (434 KB gzip) dan `Aplikasi` 746.570 B (213 KB gzip) dimuat semua pengunjung saat pertama; total JS awal ±770 KB gzip, CSS 302 KB (54 KB gzip), font TTF 174 KB; Vite memperingatkan dua chunk >500 KB; kamus Arab/Inggris ikut terbawa. | `ls -laS apps/web/dist/assets`; log build. | Kunjungan pertama di 3G/4G lemah lama, padahal pasar utama awam di ponsel; kunjungan pertama juga satu-satunya yang belum dicache. | `React.lazy` per layar (Lab, Latihan, Rujukan), pecah `terjemah` per bahasa. | H7, H8 | ✅ ukuran di atas; 🧾 `vite.config.ts` (tanpa `manualChunks`) |
| PWA-008 🟠 | G1-002 (juga HSL-029, PRK-009) | Seluruh aplikasi, `document.title` | Judul tab tak pernah berubah per layar: "Kalkulator Waris" di `#/`, `#/rujukan`, `#/belajar/zzz`, `#/k/...`; hanya diisi sekali di `main.tsx:34`. | Buka lima rute lalu baca `document.title`. | WCAG 2.4.2: pembaca layar, riwayat peramban, dan tab ganda tak bisa dibedakan; PWA di task switcher. | Judul per rute ("Rujukan - Arif Waris"). | H1, H4 | ✅ `title` sama di 5 rute; 🧾 `main.tsx:34` |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| PWA-001 🟡 👀 | K1-091, G1 (PWA-001) | Pembaruan versi + `sw.js` | **Diturunkan lagi dari 🟠 oleh G1.** Premis "chunk lazy per rute" **dibantah**: build hanya 11 berkas JS/CSS; seluruh rute dalam satu chunk `Aplikasi-B8rD3ZFD.js` (746 KB) dan `terjemah` (1,7 MB), keduanya `modulepreload` dan masuk cache pada kunjungan ke-2; yang dimuat malas hanya snapshot data dan supabase, keduanya sudah dimuat saat boot. Yang **masih benar**: tak ada `controllerchange`, `vite:preloadError`, atau `registration.update()`; `skipWaiting` + `clients.claim` mengganti SW di tengah sesi tanpa pemberitahuan; `await import('./Aplikasi')` di `main.tsx:38` tanpa try/catch sebelum `render`, sehingga bila chunk entri gagal dimuat `#akar` tetap kosong. Skew dua build belum bisa dibuktikan. Saran: prompt "Versi baru tersedia" dan penanganan `vite:preloadError`. | 🧾 `public/sw.js:5-6,20-23`; `main.tsx:36-38`; ✅ 11 berkas di `dist` (G1) |
| PWA-005 🟡 | K1-095, K1-096, K1-097, K1-098, C1-096, G2-027, G1-008, G1-011 | Manifest dan metadata | ~~Ikon maskable tanpa zona aman~~ **dibantah G1**: ikon berlatar penuh `#0a2326` sampai tepi dan glyph (x 104..408, y 66..378 dari 512) di dalam zona aman 80%; `name/short_name` "Kalkulator Waris" vs "Arif Waris" **disengaja** bila `merekDisamarkan` (`terjemah.ts:23`, build ini bermerek samaran) tetapi manifest statis tak mengikuti mode merek; tanpa `id/shortcuts/categories`; tanpa `meta description`, `og:*`, `apple-mobile-web-app-*`; tanpa `viewport-fit=cover` (CSS sudah memakai `safe-area-inset-*` yang jadi selalu 0 di iPhone berponi, G1-008); `orientation: portrait` mengunci layar (WCAG 1.3.4); satu `theme-color` `#0a2326` tanpa varian terang/gelap (G1-011). Pratinjau WhatsApp kosong. | 🧾 `manifest.webmanifest:2-13`; `index.html:4-10` |
| PWA-006 🟡 | K1-099, S1-016, K1-100, K1-101, K1-102, G1-003 | `sw.js` dan registrasi | `data.json()` tanpa `try/catch`; `tautan` push tak dibatasi origin; cache `arif-waris-v1` tak pernah naik; tanpa `registration.update()`; `jaringanDulu` tanpa batas waktu; `match('./')` tanpa `ignoreSearch`. | 🧾 `sw.js:42-54,30`; `main.tsx:35` · G1-003 (✅ 15 entri, ±3,4 MB per salinan): `activate` hanya menghapus cache bernama lain, jadi tiap deploy menambah aset ber-hash baru dan yang lama menumpuk; saran: nama cache per versi build |
| PWA-009 🟡 | G1-004 | `#/<rute-tak-dikenal>` | `#/tidak-ada` menampilkan Beranda tanpa pesan, sementara `#/belajar/zzz` dan `#/k/x` memberi "tidak ditemukan"; URL dibiarkan salah. Saran: toast "Halaman tidak ditemukan" lalu ganti ke `#/`. | ✅ 375 px |
| PWA-010 🟡 | G1-005 | `index.html` dan manifest | `href="./manifest.webmanifest"` relatif sedangkan aset `/assets/...` mutlak; di URL path dalam (`/a/b/`) manifest diminta ke `/a/b/manifest.webmanifest` dan mendapat HTML 200 (preview), jadi tak sah dan pemasangan gagal; `vercel.json` tanpa rewrite sehingga di Vercel 404. Saran: `/manifest.webmanifest`, `/sw.js`, `/ikon.svg` mutlak. | ✅ curl; 🧾 `index.html:7-9`, `vercel.json` |
| PWA-011 🟡 👀 | G1-006 | `sw.js` `simpanDari` | Tiap respons `ok` untuk `/assets/` disimpan permanen, termasuk balasan fallback SPA; di host yang menjawab 200 HTML untuk aset hilang (preview: `/assets/hilang-abc.js` = `text/html` 200) SW mengunci HTML sebagai "JS" selamanya (`cacheDulu`). Tak terjadi di Vercel statik bila 404 asli. Saran: simpan hanya bila `content-type` bukan `text/html`. | ✅ curl; 🧾 `sw.js:36-39`; 👀 efek di host nyata |
| PWA-012 💡 | G1-009 | Header cache | Di preview semua berkas `Cache-Control: no-cache`; `vercel.json` tak mengatur header. Aset ber-hash sebaiknya `immutable` setahun, `index.html` dan `sw.js` `no-cache`. Saran: `headers` di `vercel.json` (👀 Vercel mungkin menambah default). | ✅ curl; 🧾 `vercel.json` |

### 5.10 CPY: Copywriting (162 temuan C1; audit kode dan teks)

Kunci diksi dan lokasi `file:baris` ada di `temuan/C1.md` (kolom "Bukti"). Tabel "sekarang → usulan" pilihan terpenting ada di bagian 8. Di bawah: semua 🔴/🟠 dan butir-butir 🟡 yang dikelompokkan menurut tema, tetap dengan ID asal.

#### 🔴 Tinggi

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| CPY-001 🔴 | C1-150 | FAQ "Pakai aplikasi": "Apakah data yang saya isi dikirim ke server?" | Jawaban: "Tidak. Semua hitungan berjalan di perangkatmu. Kasus disimpan otomatis di browser ini saja...". Kebijakan Privasi: kasus ikut tersimpan di akun, bisa dibagikan lewat tautan, konteks halaman dikirim ke AI AMIN. | Belajar → FAQ → "Pakai aplikasi", bandingkan dengan Kebijakan privasi bagian Data. | Klaim privasi menyesatkan; risiko hukum (UU PDP) dan kepercayaan. | "Hitungan berjalan di perangkatmu. Bila kamu masuk dengan Google, kasus yang kamu simpan ikut tersimpan di akunmu; saat kamu membagikan tautan atau memakai AMIN, bagian yang terkait dikirim ke server." | H2, H10 | 🧾 `snapshot.json` FAQ `apakah-data-yang-saya-isi-dikirim-ke-server` (teks terbukti ada di bundel); 👀 FAQ terbitan live bisa sudah beda |

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| CPY-002 🟠 | C1-001, C1-064 | Menu, beranda, AMIN, hasil | Lima nama untuk satu fitur: "ArifLab", "Lab Hitung", "Lab", "Hitung kasus", "Mulai hitung". Artikel memakai "Lab Hitung". Judul tab "Kalkulator Waris" menambah nama keenam. | Beranda: "Coba di ArifLab"; AMIN: judul "Lab Hitung". | "ArifLab itu apa?" (H4). | "Lab Hitung" di semua tempat; ArifLab hanya merek di Tentang. | H4 | 🧾 `terjemah.ts:24`; `amin.judul_lab` |
| CPY-003 🟠 | C1-002, C1-105, L1-016 | Dialog penjaga, riwayat | Tiga nama untuk tempat kasus tersimpan: "Riwayat hitung" (tidak ada halaman itu), "Kasusmu", "Riwayat"; dialog menyuruh "lewat menu ArifLab". | Isi wizard sebagian, klik menu Belajar. | Merujuk tempat yang namanya tak ada. | "Isianmu tersimpan di Kasusmu. Buka Lab Hitung kapan saja untuk melanjutkan." | H2, H4 | `umum.isian_belum_selesai_tersimpan` |
| CPY-004 🟠 | C1-004, C1-006, C1-022 | Seluruh Lab vs Belajar | "hutang" 35 vs "utang" 6 di satu layar; "wafat" vs "meninggal" (Lab 80x meninggal, materi 376x wafat); "ashl" (materi 162x) vs "asal masalah" (Lab) vs "penyebut" (47x). | Baca 6-1 lalu kasus di Lab. | Pelajar berpindah Belajar ke Lab melihat dua kata. | utang (KBBI); wafat (sesuai glosarium); "penyebut bersama (asal masalah)" sekali, lalu "asal masalah". | H4 | skrip hitung kata |
| CPY-005 🟠 | C1-012, C1-013, C1-027 | Belajar, Latihan, Hasil | "bab/modul/pelajaran/materi" bergantian; lima nama untuk soal acak ("Soal acak", "Soal acak dari bank", "Acak dari bank", "Kuis acak", "Soal kuis acak"); "mode" untuk empat hal ("Mode Belajar" = tebak dulu). | Latihan, bandingkan label; Hasil → "Mode Belajar". | Tak tahu mana yang memberi XP; "Mode Belajar" dikira membuka pelajaran. | Modul > Pelajaran; "Soal hitung acak" dan "Kuis acak"; "Tebak dulu", "Latihan santai/Ujian berwaktu", "Layar penuh". | H2, H4 | kunci diksi |
| CPY-006 🟠 | C1-014, C1-015 | Bilah simpan Hasil vs Lab; aksi berkas | "Tersimpan di perangkat ini" vs "Sementara" (30 hari) untuk kasus sama; aksi "simpan sebagai berkas" punya 6 nama ("Simpan file kasus", "Unduh file kasus", "Ekspor", "Salin data kasus", "Impor file", "Buka file"). | Hitung kasus baru, lihat bilah bawah; bandingkan lembar Bagikan dan FAQ. | Orang mengira aman permanen lalu hilang; mencari "Impor" saat FAQ bilang "Buka file". | "Disimpan otomatis, sementara (30 hari)" vs "Tersimpan: diberi nama, ikut akunmu"; "Simpan berkas kasus" dan "Buka berkas kasus". | H1, H4, H5 | kunci diksi |
| CPY-007 🟠 | C1-036, C1-042, C1-045, C1-153..C1-155 | Rujukan, Harta, Bagikan, panel KHI | Jargon internal ke publik: "Klaim fikih ... per bab KB", chip "Bab 5", "KB" di pelajaran dan catatan KHI; "gono-gini/KHI" tanpa label hukum positif; aturan nama tautan baru terbaca setelah gagal. | Rujukan → kategori; wizard → Harta; Bagikan → ketik "Ab". | Melanggar "tanpa kode teknis"; awam asing dengan KHI. | "Aturan di aplikasi ini yang berdasar pada dalil jenis ini, dikelompokkan menurut pokok bahasan"; "KHI (hukum positif)". | H2, H5 | `rujukan.dipakai_untuk_ket`; `catatanKhi.ts:157` |
| CPY-008 🟠 | C1-061, C1-062, C1-063 | Layar galat mesin, validasi wizard, impor | Register gaul tepat saat pengguna tersandung: "Waduh, ada yang nggak beres di mesin hitungnya", "Bentar, masih ada yang perlu diisi", "File-nya nggak bisa dibuka: {pesan}". | Picu galat mesin; Lanjut dengan isian kurang; impor berkas acak. | Nada bercanda saat pengguna dirugikan. | "Maaf, perhitungan tidak bisa diselesaikan."; "Masih ada yang perlu diisi."; "Berkas tidak bisa dibuka... Pastikan berkas disimpan dari aplikasi ini." | H9 | `hitung.waduh_...`, `hitung.bentar_...` |
| CPY-009 🟠 | C1-103, C1-104 | Modal Ubah harta, Ubah jumlah | "Buka langkah Kewajiban" (sudah dilebur ke Harta) dan "langkah Ahli waris" (kini Keluarga). | Hasil → ubah harta → baca tautan. | Menyebut langkah yang tak ada. | "Buka langkah Harta" dan "langkah Keluarga". | H2, H4 | `ModalUbahHarta.tsx:35`; `ModalUbahJumlah.tsx:37` |
| CPY-010 🟠 | C1-122 | Impor berkas rusak | Galat teknis tanpa kamus: "Orang tua p3 tidak ada di file.", "Bagian {nama} rusak.", ID mentah. | Impor `.waris.json` yang diedit manual. | Pesan mentah (H9). | "Berkas ini tidak bisa dibuka karena data keluarga tidak lengkap...", detail teknis di lipatan. | H9 | `kasus.ts:31-34` |
| CPY-011 🟠 | C1-151, C1-152 | FAQ madzhab dan cakupan | "Madzhab Syafi'i saja... KHI belum dipakai" dan "Kasus apa yang belum bisa dihitung? Anak dalam kandungan, orang hilang, khuntsa, wafat bersamaan, dzawil arham" padahal aplikasi menghitung semuanya dan punya Banding madzhab dan panel KHI. | FAQ vs layar Hasil. | Menahan pengguna dari fitur yang ada. | Perbarui tiga jawaban; sumber tunggal registri fitur (C1-162). | H4, H10 | FAQ `kasus-apa-yang-belum-bisa-dihitung` |
| CPY-013 🟠 | C1-157 | Panel "Kalau menurut KHI" | Frasa "hukum positif, bukan fikih" baru muncul setelah "Lihat sumbernya"; pengantar hanya "Pengadilan Agama memakai KHI". Melanggar keputusan "selalu ditandai". | Hasil → "Kalau menurut KHI". | Pembaca mengira KHI ikut perhitungan. | Lencana tetap di kepala panel: "KHI = hukum positif, bukan fikih. Tidak ada hasil hitung KHI di sini." | H2 | 🧾 `hasil/PanelKhi.tsx:33-37,88` |
| CPY-014 🟠 | C1-136, C1-137 | Mode العربية seluruh situs | Cakupan terjemah: `hasil` 8 dari 239 (3%), `akun`, `bagikan`, `amin`, `privasi`, `syarat`, `notifikasi`, `langkah`, `soal_kuis` 0%, `hitung` 32%; total 24% dari 3.317 kunci. `t()` jatuh ke Indonesia; teks LTR tanpa `lang/dir`. | العربية → Hasil. | Halaman RTL dengan kalimat Indonesia berdampingan. | Terjemah layar yang dilalui dulu, atau label "terjemahan sebagian" (C1-149). | H4 | 🧾 `terjemah.ts:35-36`; `preferensi.ts:98-103` |

#### 🟡 dan 💡 (dikelompokkan menurut tema; tiap ID asal lengkap di `temuan/C1.md`)

| ID | Asal | Tema | Isi ringkas |
|---|---|---|---|
| CPY-015 🟡 | C1-003, C1-005, C1-007..C1-011, C1-016..C1-018, C1-020, C1-021, C1-023..C1-026, C1-028..C1-031, C1-033, C1-034 | Konsistensi istilah (bagian 3.1) | skenario/kasus; empat sebutan biaya jenazah; almarhum/pewaris/mayit; saudara tiga cara; sebapak/seayah/satu ayah; Kakek/Paman beda bentuk; "lk/pr"; file/berkas; browser/peramban; Ustaz/ustadz; Lanjut/Lanjutkan; Selesai/Kelar; Reset/Kosongkan/Mulai baru; bagian pasti/tertentu/fardh; saham/kotak/potong; sisa vs selisih pembulatan; streak/XP; Kondisi/Keadaan; Langkah/Tahap; "kasus" untuk fatwa; Bagikan; predikat vs nilai/skor. Usulan: tabel "Glosarium istilah UI usulan" (bagian 8). |
| CPY-016 🟡 | C1-037..C1-041, C1-043, C1-044, C1-046..C1-053, C1-056..C1-058 | Untuk awam (jargon, kalimat panjang, angka tanpa satuan) | "Jenis masalah: Biasa"; judul tahap "Hajb/Tashih/'Aul atau radd" tanpa arti; mas'alah/jami'ah/baitul mal/tanzil; "engine", ".json", "ekspor"; "Rp 10,37 M" (M atau T?); "diambil dari barang"; koin AMIN tak dijelaskan; kalimat 29-39 kata di Privasi/Syarat/narasi; rumus "Kotor − jenazah − hutang" tanpa kata sambung; "Ingat tanzil" untuk istilah yang belum pernah ditemui. |
| CPY-017 🟡 | C1-054, C1-055, C1-059 | Hero beranda | Kalimat 24 kata empat klausa; kalimat "Tentang" disusun dari potongan kunci; "faraidh" tanpa arti di sapaan. |
| CPY-018 🟡 | C1-065..C1-081, B4-011 | Register (gaul) | "Nemu masalah? Laporkan", "Habis ini ngapain?", "Kamu belum nyoba jawab", "Semua jawaban langsung kebuka", "Urutin", "nggak bulat", "Nggak ada?", "kebanyakan kasus nggak butuh", hero Lab "Ruang buat nyoba... Masukin kasusnya", "Kok kakek dari ibu...", AMIN "gimana/Aku", "Mantap!", "Anda" vs "kamu" di admin soal kuis, "gampang" (3x), "Kehalang", "kita" di materi, "Nah, ini pembagiannya". 16 kunci non-narasi memuat kata lisan. |
| CPY-019 🟡 | C1-083..C1-101 | Ejaan dan tipografi | "M.H.." titik ganda di Beranda (`Beranda.tsx:154`); apostrof lurus vs melengkung (materi 126 vs 161); `'aul` 121 vs `aul` 89; kutip lurus vs melengkung; "..." vs "…"; 45 teks tanpa titik; "Rp120.000.000" (materi 148x) vs "Rp 120.000.000"; "jt"; "Ashl masalah"; "tapi/tetapi"; "Assalamu'alaikum"; 17 kunci fragmen dengan spasi di tepi; manifest "Kalkulator Waris"; "by Prodi HKI"; sensor "Rp ••••••" tanpa aria-label; hari "M S S R K J S" ambigu; "Terhalang oleh Anak laki-laki." berkapital. |
| CPY-020 🟡 | C1-106..C1-119, C1-121 | Label vs tujuan | Judul ubin dan aksi sama "Mulai hitung"; "Coba kasus ini di ArifLab"; "Lihat materi"; empat label ke "langkah demi langkah"; `baru_aktif` vs `belum_aktif` Bagikan; "Sudah, benar" ambigu; "Pindah/Tinggalkan" kosong; tombol berbingkai "Oke, paham" melanggar keputusan aksi sekunder (`ModalOrang.tsx:177`); tautan berupa pertanyaan; kontrol mati "Baca di sini, belum tersedia" (`KartuDalil.tsx:71,74`). |
| CPY-021 🟡 | C1-123..C1-129, C1-131..C1-135 | Pesan galat dan kosong | "File tidak bisa dibaca." tanpa sebab; "Halaman gagal ditampilkan" tanpa kabar bahwa isian aman; riwayat kosong menyuruh "Tekan Simpan" padahal otomatis; pencarian kosong tanpa saran; "tidak ditemukan" tanpa tautan balik; dua teks galat harta 0; "Coba lagi nanti"; "akun penulis" jargon; "konten" jargon; "Kosongkan total harta?" tanpa kabar bisa dibatalkan. |
| CPY-022 🟡 | C1-138..C1-148, C1-158..C1-161 | Arab dan keputusan produk | "Kenapa begitu?" diterjemah "apa dalilnya?"; "Reset" → "pengulangan"; "1 أسئلة" salah jamak; "mengujinya" literal; hero Arab tanpa perbandingan madzhab; "ArifLab" Latin di tengah Arab; panah ke kanan di RTL; label bahasa tak ditulis dalam bahasanya; narasi `narasi.arab.*` berisi templat Indonesia; emoji 🔥 di diksi; kata "Bekal" dan "tahap" di blok alur; teks admin di diksi publik. |
| CPY-023 💡 | C1-035, C1-060, C1-082, C1-101, C1-135, C1-149, C1-162 | Peluang pencegahan | Penjaga istilah dan kata terlarang di portal diksi; garis bawah putus-putus seragam untuk istilah dengan arti awam; normalisasi tipografi saat terbit; halaman 404 umum dengan tiga tautan; keterangan "Terjemahan sebagian" pada opsi Arab; daftar cakupan fitur dari satu sumber. |


### 5.11 GAY: Konsistensi gaya Logivo di semua halaman (34 temuan G2; probe `getComputedStyle` 1440 dan 390 + audit kode)

Acuan "sudah Logivo" yang terukur: `body.layar-beranda` (latar krem), `main.halaman-beranda` dengan hero teal, nav transparan di atas hero, h1 Parkinsans. Alur utama belajar-hitung sudah satu bahasa; retaknya di pinggir. Dari 34 temuan mentah, 5 digabung ke butir yang sudah ada (G2-018 ke BRD-010, G2-027 ke PWA-005, G2-028 ke VIS-010, G2-029 ke GAY-009, G2-030 ke VIS-004), sisanya 29 butir.

#### Status gaya per layar

Ringkasan: **11 Sudah Logivo, 4 Campuran, 5 Gaya lama** (ditambah satu layar gaya lama yang baru dibaca dari kode, 👀).

| Layar (rute) | Kode | Status | Ciri nyata |
|---|---|---|---|
| Beranda `#/` | layar/Beranda.tsx | Sudah Logivo | `halaman-beranda`, hero gradien, h1 Parkinsans 37px |
| Lab Hitung awal `#/hitung` | layar/AwalHitung.tsx, lab/HeroLab.tsx | Sudah Logivo | hero-lab, berkas berwarna |
| Wizard `#/hitung/<id>/langkah/n` | layar/Wizard.tsx, wizard/* | Sudah Logivo | hero-wizard + stepper kaca, bar bawah pill hitam (✅ 1440 dan 390) |
| Hasil `#/hitung/<id>` | layar/Hasil.tsx | Sudah Logivo | hero gelap + panel putih (✅ 1440) |
| Kasusmu `#/riwayat` | layar/Riwayat.tsx | Sudah Logivo | hero-kasusmu, berkas pastel |
| Belajar `#/belajar` | belajar/Belajar.tsx | Sudah Logivo (tombol sekunder berbingkai di dalamnya, lihat GAY-010) | |
| Materi `#/belajar/<slug>` | belajar/Materi.tsx | Sudah Logivo | hero-materi, h1 30px |
| Latihan, Kuis `#/latihan`, `/kuis` | belajar/Latihan.tsx | Sudah Logivo (tombol campuran, GAY-009) | |
| Rujukan, detail dalil `#/rujukan` | layar/rujukan/* | Sudah Logivo | hero-materi, tanpa main berkelas |
| Dialog (Tinggalkan Lab, Bagikan, Madzhab, dll.) | ui/Dialog.tsx | Sudah Logivo | kartu putih bersudut besar, pill hitam utama (✅ 390) |
| FAQ `#/faq` | belajar/Faq.tsx:31 | Campuran | hero-mini hijau muda, bukan hero teal; nav putih sticky |
| Tanya jawab `#/tanya-jawab` | belajar/TanyaJawab.tsx:33 | Campuran | sama dengan FAQ; artikel `artikel-tj` (:69) belum dikunjungi 👀 |
| Glosarium `#/glosarium` | belajar/Glosarium.tsx:30 | Campuran | hero-mini + kartu putih 1px |
| Percakapan AMIN `#/amin` | layar/PercakapanAmin.tsx:37 | Campuran | hero-mini + satu kartu putih, h1 24px Host Grotesk |
| Papan peringkat `#/peringkat` | layar/Peringkat.tsx:46 | Gaya lama | `main.halaman.tumpuk` polos, tanpa hero, h1 32px Host Grotesk |
| Kebijakan privasi `#/privasi` | layar/Privasi.tsx:10 | Gaya lama | polos, tanpa hero, tanpa Kembali |
| Syarat layanan `#/syarat` | layar/Syarat.tsx:8 | Gaya lama | sama dengan Privasi |
| Kasus dibagikan, pesan galat/izin `#/k/<slug>` | layar/KasusDibagikan.tsx:55 | Gaya lama | `main.halaman` + satu `.kartu` |
| Contoh tak ditemukan `#/lab/contoh/…` | belajar/ContohJadi.tsx:22 | Gaya lama | satu tautan + `<p>` polos |
| Cerita menunggu kelahiran | layar/PeriksaCerita.tsx:19 | Gaya lama 👀 | `halaman tumpuk hasil-khusus`, `.opsi-dialog`; hanya dibaca dari kode |
| Kasus dibagikan, isi (hasil) | KasusDibagikan.tsx:44 | Sudah Logivo | memakai `Hasil` |

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| GAY-001 🟠 | G2-001 | Peringkat `#/peringkat` | Halaman tampil gaya lama: tanpa hero teal, tanpa bingkai krem, h1 polos 32px Host Grotesk, daftar baris putih bergaris tipis. Persis yang dilaporkan pemilik. | Buka `#/peringkat` di 1440 atau 390 | Terasa produk lain; fitur motivasi (XP, streak) tampil paling hambar | Ubah ke pola `halaman-beranda` + `hero-beranda` (judul + satu kalimat + tab Minggu ini/Sepanjang waktu di hero), daftar di panel kaca | H4, H8 | ✅ 1440 dan 390; 🧾 Peringkat.tsx:46-52, 99-105; probe `bodyClass=""`, `mainClass="halaman tumpuk"` |
| GAY-002 🟠 | G2-002 | Kebijakan privasi `#/privasi` | Dinding teks: 12 bagian `h2` + paragraf tanpa hero, tanpa daftar isi, tanpa Kembali, tanpa panel. Lencana versi `catatan-info` hijau muda satu-satunya penanda gaya. | Buka `#/privasi` | Halaman hukum terpanjang paling tidak dirancang; di 390 teks mengalir tanpa jeda visual | Hero kecil + daftar isi berjangkar + tiap bagian panel putih; tambah Kembali | H4, H8 | ✅ 390 dan 1440; 🧾 Privasi.tsx:10-20 |
| GAY-003 🟠 | G2-003 | Syarat layanan `#/syarat` | Sama dengan G2-002, struktur kembar (Privasi.tsx dan Syarat.tsx hampir identik, 39 baris keduanya). | Buka `#/syarat` | Dua halaman hukum akan melenceng lagi bila hanya satu diperbaiki | Satu komponen halaman-hukum bersama setelah dua salinan ini tampil (aturan tiga salinan belum terpenuhi; cukup selaraskan gaya) | H4 | ✅ 1440; 🧾 Syarat.tsx:8-14 |
| GAY-004 🟠 | G2-004 | Privasi, Syarat | Tidak ada tombol/tautan Kembali dan tidak ada `KepalaHalaman` (`tautanInduk` jatuh ke Beranda lewat `default`). Dibuka dari dialog dengan `target=_blank`, jadi tab baru tanpa jalan balik selain nav. | Buka `#/privasi` di 1440 dan 390: tidak ada "Kembali" | Buntu ringan di tab baru | Pakai `KepalaHalaman` (sudah ada, ui/KepalaHalaman.tsx) | H3 | ✅ 1440/390; 🧾 Privasi.tsx (tanpa import KepalaHalaman), rute.ts `tautanInduk default` |
| GAY-005 🟠 | G2-005 | Seluruh aplikasi, kaki halaman | Tidak ada kaki halaman global. Privasi dan Syarat hanya tertaut dari dialog persetujuan dan modal profil (`target=_blank`); Peringkat hanya di menu akun (TombolAkun.tsx:64). Footer hanya ada di Beranda (`tentang-tim`) dan Hasil (`kaki-hasil`). | Telusuri tiap halaman utama: tidak ada tautan Privasi/Syarat | Tamu tidak menemukan kebijakan sebelum login; layak jual butuh tautan hukum terlihat | Satu baris kaki ringan (Privasi · Syarat · Lapor masalah) di bawah semua halaman | H10 | 🧾 DialogPersetujuan.tsx:32-33, ModalProfil.tsx:119; grep `tautanPrivasi` hanya 2 pemakai |
| GAY-006 🟠 | G2-006 | Kepala (nav) lintas halaman | Nav berganti rupa: di 7 rute ber-hero ia `position:absolute`, transparan, tombol kaca putih; di 8 rute lain ia `sticky`, putih solid. Latar badan ikut berganti krem rgb(246,242,233) lalu sage rgb(238,243,232). Berpindah Beranda → FAQ → Beranda membuat kepala dan warna latar "berkedip". | Klik Belajar → FAQ → Glosarium → Beranda | Aplikasi terasa tersusun dari dua produk | Satukan: semua halaman utama memakai hero, atau semua pakai satu kepala | H4 | ✅ probe `.kepala` Beranda `pos=absolute bg=transparan` vs FAQ `pos=sticky bg=rgb(255,255,255)`; 🧾 aplikasi.css:85 |
| GAY-007 🟠 | G2-007 | FAQ, Tanya jawab, Glosarium, AMIN | "Hero mini" setengah jalan: panel hijau muda (`--primary-soft`) bergaris tipis, bayangan, ikon kanan 56px, h1 24px Host Grotesk. Bukan hero teal seperti Belajar/Latihan/Rujukan, padahal ketiganya anak menu Belajar. | Buka `#/faq`, `#/glosarium`, `#/tanya-jawab` | Dari Belajar (hero besar) turun ke FAQ (panel kecil) terasa seperti halaman lain | Naikkan ke `hero-materi`/`hero-beranda` yang sama dengan Rujukan, atau jadikan hero-mini versi teal | H4 | ✅ 1440/390 probe `hero-belajar hero-mini bg=rgb(220,232,216)`; 🧾 ui/Hero.tsx, komponen.css:618 |
| GAY-008 🟠 | G2-008 | Gaya global, sisa neobrutalism | Enam aturan masih berbahasa neobrutalism: hover tombol `5px 5px 0` + `translate(-1px,-1px)` (komponen.css:10), tekan `translate(4px,4px)` (:11, :132), `.node-orang:hover 6px 6px 0` (:278), `.chip-dalil:hover 3px 3px 0` (:896), `.dok-faq:hover 3px 3px 0` (:1113), `.mode-belajar .kartu-utama 4px 4px 0 sun` (:1094). | Arahkan kursor ke tombol aw-btn / chip Dalil / node orang di desktop | Bayangan keras bertabrakan dengan bayangan lembut Logivo; gerak 4px saat tekan terasa bergoyang | Ganti dengan angkat lembut (`translateY(-1px)` + `--shadow-pop-sm`) seperti `.tombol-terang` (latihan.css:46) | H4, H8 | 🧾 baris di atas; grep `translate(-\|[0-9]px [0-9]px 0 ` |
| GAY-009 🟠 | G2-009, G2-029 | Semua tombol `.aw-btn` | Dua keluarga tombol: (a) pill kaca/hitam di hero, bar bawah, dialog; (b) `.aw-btn` persegi bersudut 16px, garis sage 1px, bayangan `0 8px 24px` (Latihan "Acak dari bank", KuisKonsep, SoalKuisBank). Di Latihan 4 ubin kembar berisi tombol hitam identik. | `#/latihan` di 1440, lihat deret "Acak dari bank"; bandingkan dengan "Lanjut: Harta" di wizard | Pill hitam tidak lagi berarti "aksi utama": ia diulang 4+ kali sekaligus | `.aw-btn` ikut `--radius-pill` tanpa garis dan bayangan; satu aksi utama per ubin, sisanya tautan | H4, H8 | ✅ probe Latihan `.aw-btn-primary rad=16px bd=1px sh=0 8px 24px`; 🧾 komponen.css:9, UbinModulBank.tsx:41 |
| GAY-010 🟠 | G2-010 | Belajar (bagian riwayat dan reset) | Tiga aksi sekunder/merusak tampil sebagai tombol berbingkai: hapus per item (ikon saja) Belajar.tsx:142, "Hapus semua riwayat belajar" :146, "Reset progres" :156. Melanggar keputusan "sekunder = tautan". | `#/belajar`, gulir ke bawah | Tombol terlihat setara dengan aksi utama padahal destruktif | Ubah ke tautan teks (merah tipis untuk destruktif), tetap dengan dialog konfirmasi | H4, H5 | ✅ probe Belajar `aw-btn aw-btn-secondary … Hapus semua riwaya`; 🧾 Belajar.tsx:142,146,156 |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| GAY-011 🟡 | G2-011 | Aksi sekunder lain berbingkai | `aw-btn-secondary` masih dipakai: "Soal sebelumnya" KuisKonsep.tsx:220, "Coba lagi" KartuSoalKuis.tsx:70, "Buka di Rujukan" ChipDalil.tsx:43, "Beranda belajar" Materi.tsx:101. Saran: Jadikan tautan (`tautan-aksi`) | 🧾 empat file:baris tadi |
| GAY-012 🟡 | G2-012 | Kasusmu (`#/riwayat`) | Tiap berkas punya tiga aksi, "Buka"/"Lanjut", "Bagikan", "Hapus" (probe: `aw-btn-secondary Buka/Lanjut`) sebagai kapsul berbingkai di dalam kartu pastel. Dua dari tiga seharusnya tautan. Saran: Satu pill ("Lanjut"/"Buka"), sisanya tautan teks | ✅ probe Riwayat; 🧾 TombolBukaKasus.tsx dan lab/BerkasKasus.tsx:34-36 |
| GAY-013 🟡 | G2-013 | Peringkat | Pemilih periode memakai segmented kotak (container radius 12, tombol radius 0, aktif hitam) sementara chip lain di app berbentuk pill. Saran: Satu komponen pilihan pill | ✅ probe `.tab-kecil button rad=0`; 🧾 komponen.css:197-199 |
| GAY-014 🟡 | G2-014 | Peringkat, keadaan kosong/galat/memuat | "Memuat…" hanya teks, galat teks merah, kosong satu kalimat; tamu tanpa layanan akun melihat satu paragraf kecil. Tidak ada kerangka (skeleton) maupun ikon, tidak seperti kartu "Belum ada kasus" di Kasusmu. Saran: Skeleton tiga baris + keadaan kosong beraksi ("Kerjakan satu soal untuk muncul di sini") | ✅ 390; 🧾 Peringkat.tsx:78-82 |
| GAY-015 🟡 | G2-015 | Peringkat: ajakan masuk | Ajakan utama ("Masuk untuk mengumpulkan XP…") hanya tautan bergaris bawah di antara teks; tak ada panel ajakan. Sesuai "sekunder=tautan", tetapi ini satu-satunya jalan ke fitur halaman; mudah terlewat. Saran: Panel ajakan dengan satu pill "Masuk" (aksi utama halaman) | ✅ 1440; 🧾 Peringkat.tsx:57-60 |
| GAY-016 🟡 | G2-016 | Tipografi judul halaman | Empat ukuran dan dua keluarga h1: 37px Parkinsans (Beranda/Belajar/Latihan/Riwayat), 30px (Materi/Rujukan), 32px Host Grotesk (Peringkat/Privasi/Syarat), 24px Host Grotesk (FAQ/Glosarium/Tanya jawab/AMIN); `#/k/` 24px Parkinsans. Tak ada aturan global `h1`; Parkinsans hanya lewat kelas khusus (komponen.css:85, 124, 140). Saran: Satu aturan `h1`/`h2` bersama di token, ukuran lewat satu variabel | ✅ probe 390 `h1fs`/`h1font` |
| GAY-017 🟡 | G2-017 | Kembali dan Bagikan lintas halaman | Dua gaya: pill kaca putih di atas hero (Rujukan, Materi) vs teks hitam 800 14px, radius 10px, di atas panel sage (FAQ, Glosarium). Hero Kasusmu memakai tautan "Kembali ke Lab Hitung" gaya ketiga (tautan-lanjut dengan panah bulat). Saran: Satu komponen Kembali ber-dua-varian (di hero/di halaman) | ✅ screenshot 1440; 🧾 KepalaHalaman.tsx:14, Riwayat.tsx:24 |
| GAY-018 🟡 | G2-019 | Pesan di `#/k/<slug>` (tidak ada/perlu masuk/dilarang/belum lengkap) | Layar penuh hanya `.kartu` di atas latar sage dengan h1 24px; dua aksi sama-sama `tautan-aksi` ("Masuk dengan Google", "Ke beranda") sehingga tak ada hirarki. Hasil kasus dibagikan sudah Logivo, galatnya tidak. Saran: Panel dalam gaya hero kecil + ikon + satu pill aksi utama | ✅ 1440 ("Kasus tidak ditemukan" + "Ke beranda"); 🧾 KasusDibagikan.tsx:55-66 |
| GAY-019 🟡 | G2-020 | `#/lab/contoh/<slug>/<i>` tak valid | Galat berupa tautan "← Belajar" + satu kalimat tanpa kartu/hero; nav menyorot "Lab Hitung" padahal teksnya soal Belajar. Saran: Pakai komponen `Pesan` bersama (lihat G2-019) | ✅ 1440; 🧾 ContohJadi.tsx:22 |
| GAY-020 🟡 | G2-021 | Percakapan AMIN `#/amin` | Hero mini + satu kartu "Masuk dulu…", halaman 212px tinggi di 1440; panel AMIN sendiri (amin.css) berpola 1.5px sage dan pill hitam, jadi berbeda dari halaman ini. Saran: Selaraskan dengan hero Belajar | ✅ 1440; 🧾 PercakapanAmin.tsx:37 |
| GAY-021 🟡 | G2-022 | Tebal garis | Token `--border-w:1px` tetapi `amin.css`, `keluarga.css`, `latihan.css` memakai `1.5px` literal (mis. keluarga.css:41, latihan.css:37, amin.css:11). Saran: Pakai satu token garis | 🧾 file:baris di atas |
| GAY-022 🟡 | G2-023 | Warna di luar token | 148 nilai hex unik di `gaya/*.css`; di luar `token.css` banyak yang hardcode: komponen.css 91 kemunculan, latihan.css 46, rujukan.css 38. Contoh di luar palet: `.bagian-logika` ungu `#f3f0fb/#ddd5f2` (komponen.css:1831), `#7d8a82` (keluarga.css:41), `#86938b` (latihan.css:37), `#c9d2c8` (komponen.css:1767). Saran: Ganti ke token; tambah token tinta tepi | 🧾 grep hitung |
| GAY-023 🟡 | G2-024 | Simbol teks ✓ dan ★ | Stepper.tsx:20 (`✓`, `★`), Belajar.tsx:84, Materi.tsx:142, ui/komponen.tsx:74 memakai karakter teks, bukan ikon lucide; di beberapa perangkat ★ tampil sebagai emoji. Juga pembersih emoji 🔥 untuk diksi DB lama (Ikon.tsx:75) masih diperlukan, tanda data lama belum dibersihkan. Saran: Pakai `Ikon nama="centang"`; bersihkan diksi DB | 🧾 empat file:baris; 👀 render ★ di Android |
| GAY-024 🟡 | G2-025 | Mode belajar di Hasil | `.mode-belajar .judul-hasil` memakai garis putus-putus (`dashed`) dan latar peach (komponen.css:1093) serta bayangan offset (:1094); satu-satunya garis putus di app. Saran: Samakan dengan panel Hasil biasa, tandai mode lewat lencana | 🧾 komponen.css:1093-1094 |
| GAY-025 🟡 | G2-026 | Confetti | Kepingan confetti berbingkai tinta `#111322` 1.5px (komponen.css:668), warna tepi lama. Saran: Hilangkan tepi atau pakai `--ink` pudar | 🧾 komponen.css:668 |
| GAY-026 💡 | G2-031 | Peringkat | Gaya Logivo memberi peluang: tiga teratas sebagai kartu hero (nama, XP, ikon piala), sisanya daftar. Sekarang daftar rata. Saran: Podium tiga teratas di hero | ✅ 1440 daftar rata |
| GAY-027 💡 | G2-032 | Privasi/Syarat | Ringkasan "dalam 5 butir" di atas (data apa, di mana, hak apa) sebelum teks penuh; lapisan awam dulu. Saran: Kartu ringkas "Intinya" | 🧾 Privasi.tsx:11 |
| GAY-028 💡 | G2-033 | Satu halaman "Tentang" | Footer Beranda ("tentang-tim") baru terlihat di dasar Beranda; jadikan kaki global + halaman Tentang yang menautkan Privasi, Syarat, Peringkat, Lapor. Saran: Kaki global | 🧾 Beranda.tsx:139 |
| GAY-029 💡 | G2-034 | Komponen Pesan | Galat/kosong (`#/k/`, contoh, Peringkat, FAQ tak ketemu) sekarang tiga implementasi berbeda; satu komponen "Pesan" dengan ikon + judul + satu aksi menyatukan semuanya. Saran: Komponen bersama | 🧾 KasusDibagikan.tsx:55, ContohJadi.tsx:22, TanyaJawab.tsx:23, Peringkat.tsx:78 |
| GAY-030 🟡 | R1-007 | Dialog "Ubah …" dari menu simpul pohon | Tombol "Batal" bergaya primer (hitam) dan "Simpan" sekunder: hirarki terbalik, bertentangan dengan keputusan produk (Simpan = aksi utama). Saran: Simpan primer, Batal tautan/sekunder. | ✅ 1440 (`data-batal` pada tombol primer) |

### 5.12 HSL: Tampilan Sinema (Langkah demi langkah, mode Teks dan Sinema; agen H1, `127.0.0.1:5173`, tanpa login)

Metode H1: kasus uji dibuat lewat `localStorage` (riwayat) lalu dibuka di `#/hitung/<id>`: KB 16 #1 dengan nominal, #5 ('aul, harta 120 jt), #9 (radd), #15 (hajb) dan M2 (munasakhat, harta 96 jt). Peramban uji tidak punya suara id-ID (`speechSynthesis.getVoices()` = 0), jadi jalur suara hanya dinilai dari kode, dari teks yang diserahkan ke `speechSynthesis` (peramban diberi suara tiruan), dan dari jalur tanpa suara. **Tampilan Sinema belum pernah diaudit di v1.** Angka sinema = angka kartu = angka tabel Hasil di lima kasus (TC-H1-02..05); pola tanya → aturan → keluarga ini → hitung + alasan → jembatan benar-benar dijalankan pada dasar, 'aul, radd, hajb. Kelemahannya: istilah Arab di papan tanpa arti (HSL-047), jawaban akhir terlihat di pohon sebelum ditanyakan (HSL-053), penutup tanpa rupiah (HSL-045), tahap munasakhat dan harta sebagian lemah atau keliru (HSL-057, HSL-050), durasi 2,5 sampai 6,5 menit tanpa penunjuk sisa (HSL-076), fitur sembunyikan nominal dan pengaturan suara global tidak dihormati (HSL-055, HSL-056), dan fokus keyboard/pembaca layar belum layak (HSL-042, HSL-046, HSL-063).

**Verifikasi HSL-050 (asal H1-023, semula 🔴).** Kalimat "bagian tiap orang dihitung dari sisanya" terbukti ada di `apps/web/src/snapshot.json` (kunci `narasi.sisa_hak.ringkasan`) dan diuji `packages/explain/src/__tests__/sisaHak.test.ts`. Namun jejak `SISA_HAK` menyimpan `nominal` (dari harta penuh), `sudahDiterima` dan `sisaHak` per orang, sesuai angka panel Hasil (anak laki-laki Rp 46.666.666, sudah diterima Rp 10.000.000, masih Rp 36.666.666). Jadi **angka benar, kalimat narasi yang menyesatkan**; dampaknya pada pemahaman dan suara, bukan pada hitungan, maka **diturunkan ke 🟠**.

Hasil test case H1:

| TC | Hasil nyata | Status | Bukti |
|---|---|---|---|
| TC-H1-01 Putar otomatis tanpa suara (t-aul, mulai langkah 1) | Pindah langkah tiap 6,0 / 6,5 / 7,5 dtk (panjang takarir x 55 ms + 700 ms); tombol berubah "Jeda"; setelah 3 dtk diam bar bawah memudar | Lulus | ✅ 1024, selang diamati lewat DOM |
| TC-H1-02 Angka sinema = angka tabel Hasil, 'aul (#5) | Suami 3/7 Rp 51.428.571; tiap saudari 2/7 Rp 34.285.714; selisih Rp 1; jumlah Rp 119.999.999; sama persis dengan kartu & tabel Hasil | Lulus | ✅ |
| TC-H1-03 Radd (#9) | Ibu 1/4 = Rp 25.000.000, anak pr 3/4 = Rp 75.000.000; asal 6 → radd 4 | Lulus | ✅ |
| TC-H1-04 Hajb (#15) | Ibu 1/6 Rp 16.666.666, ayah 5/6 Rp 83.333.333, dua saudara "Terhalang oleh Ayah" Rp 0; selisih Rp 1 | Lulus | ✅ |
| TC-H1-05 Munasakhat M2 | Jami'ah 72; istri 16/72 = 2/9 = Rp 21.333.333, anak lk 7/9 = Rp 74.666.666; cocok KB16 M2 (16 dan 56) | Lulus | ✅ |
| TC-H1-06 Fokus tetap di dalam dialog saat Tab | Setelah 14x Tab fokus ada di tautan "Belajar" di header di belakang dialog | Gagal | ✅ HSL-042 |
| TC-H1-07 Fokus kembali ke pemicu setelah ditutup | `document.activeElement` = `BODY` | Gagal | ✅ HSL-017 |
| TC-H1-08 Esc menutup panel "Lainnya" lalu dialog | Esc menutup panel Lainnya; Esc kedua menutup dialog (selama fokus di dalam dialog) | Sebagian | ✅ |
| TC-H1-09 Sinema di 390 (M2 tahap 7 langkah 9) | Tabel 307 px dengan kolom Tashih terpotong di tepi kanan | Gagal | ✅ HSL-048 |

Catatan hasil cek ulang butir lama: **HSL-020** (tabel Hasil di HP) masih ada, di 360 tabel 503 px di wadah 294 px (catatan ditambahkan di butir itu); **VIS-011** masih ada (H-01 di 390, wadah 453/324). Digabung ke butir lama (kolom Asal): H1-002 ke HSL-017 (fokus kembali), H1-028 ke HSL-049 (ruas tahap satu langkah), H1-042 ke HSL-019 (cetak). Satu butir H1 lain (H1-039 harta kosong) digabung ke HSL-016.

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| HSL-042 🟠 | H1-001, P1-001 | Langkah demi langkah (Teks/Sinema), `#/hitung/<id>` | Dialog `role="dialog" aria-modal` tanpa jebakan fokus dan latar tidak `inert`: Tab keluar ke header halaman di belakang. Setelah itu Esc, ← dan → tak bekerja karena penanganan tombol hanya di akar dialog | Buka Langkah demi langkah, tekan Tab 14x, lihat fokus di tautan "Belajar" | Pengguna keyboard/pembaca layar "hilang" di balik lapisan penuh; WCAG 2.4.3 dan pola modal ARIA | Jebak fokus di dialog (atau `inert` pada latar), pasang Esc/panah di `document` selama terbuka | H3, H4 · WCAG 2.1.2/2.4.3 | ✅ 1024; 🧾 `LangkahDemiLangkah.tsx:158-160` |
| HSL-043 🟠 | H1-003 | Lainnya > "Rekam video" | Video hasil rekaman **bisu**: `getDisplayMedia({audio:false})`, dan narasi dari `speechSynthesis` tidak ikut tertangkap. Teks menu hanya "hanya panggung, berhenti sendiri", tidak menyebut tanpa suara. Kartu Hasil menjanjikan "sinema bersuara" | Lainnya > Rekam video, tunggu selesai | Pengguna mengira dapat video penjelasan lengkap untuk dibagikan; yang didapat animasi diam dengan takarir | Jujur di label ("tanpa suara"), atau rekam dengan suara/teks takarir yang selalu tampil | H2, H10 | 🧾 `rekamVideo.ts:23`, `LangkahDemiLangkah.tsx:~225` |
| HSL-044 🟠 | H1-005 | Rekam video, durasi dan ukuran | Bitrate 4 Mbps (`BITRATE_BPS`) = ±0,5 MB per detik. Kasus 'aul (38 langkah) ±4 menit, M2 (71 langkah, takarir) ±6,3 menit, jadi ±120-190 MB, tanpa pemberitahuan sebelum mulai. Rekaman berhenti hanya di akhir; tak ada tombol "Berhenti" khusus selain menutup mode | Hitung dari konstanta dan waktu baca terukur (M2 377 dtk) | Unduhan sangat besar untuk video bisu; pengguna mengira macet | Tampilkan perkiraan durasi/ukuran sebelum mulai; turunkan bitrate; sediakan tombol Berhenti | H1, H5 | 🧾 `rekamVideo.ts:8`; durasi dihitung dari `lamaBacaMs` 👀 |
| HSL-045 🟠 | H1-006 | Adegan terakhir sinema (tahap rupiah / hasil akhir) | Adegan penutup hanya kalimat pecahan ("Suami 3/7, saudara perempuan kandung pertama 2/7, dan ... kedua 2/7"), **tanpa rupiah dan tanpa tabel**. Tabel lenyap karena langkah penutup tidak mengisi sel; rupiah terakhir tampil 4 langkah sebelumnya. Di M2 penutup "Istri 2/9 dan anak laki-laki 7/9" tanpa Rp dan tanpa jami'ah | Putar t-aul atau t-mnsk2 sampai langkah terakhir | Orang awam menutup dengan pecahan, bukan jawaban "siapa dapat berapa rupiah"; "satu sumber angka" tidak terlihat di layar yang paling diingat | Adegan penutup memuat tabel lengkap (nama, bagian, Rp, jumlah) | H1, H6 · Prinsip 5 | ✅ 1024 (t-aul tahap 7 langkah 5, M2 tahap 15 langkah 6) |
| HSL-046 🟠 | H1-007 | Bar bawah saat sinema diputar | Setelah diam 3 dtk bar (Jeda/Kembali/Lanjut/ruas tahap) `opacity:0` **dan `pointer-events:none`**. Fokus keyboard tetap di tombol yang tak terlihat; pengguna sentuh/mouse harus menggerakkan lebih dulu untuk menjeda | Putar, diam 3 dtk; kelas `diam` terpasang | WCAG 2.4.11 (fokus tak tertutup) dan 2.2.2 (jeda); pengguna layar sentuh kehilangan kendali sesaat | Jangan sembunyikan tombol yang sedang fokus; jaga Jeda tetap terlihat (redup saja) | H3, H7 | ✅ kelas `diam` terbaca setelah 3 dtk; 🧾 `komponen.css:1658` |
| HSL-047 🟠 | H1-009 | Papan/takarir istilah Arab | Istilah baru muncul tanpa arti awam: "kalalah" (papan 'aul tahap 3), "tabayun" dan "tadakhul" (papan saja, tanpa takarir), "hajb nuqshan", "jam' min al-ikhwah", "mu'ashshib", "ru'us". Takarir menjelaskan sebagian; sisanya hanya label | Putar t-aul, t-radd, t-hajb, t-mnsk2 | Prinsip "arti awam dulu, istilah belakangan" terlanggar pada papan; yang dibacakan suara hanya takarir/papan yang sama | Tiap istilah diberi arti sekali di takarir ("tabayun = tidak ada faktor bersama") atau dibuang dari papan | H2, H10 | ✅ lihat teks langkah; satu istilah per langkah (✅ memenuhi batas), tetapi tidak semuanya dijelaskan |
| HSL-048 🟠 | H1-013 | Sinema di 390, tabel bertahap (M2 tahap 7 langkah 9) | Tabel 307 px dibuat gulir horizontal; kolom "Tashih 24" yang **sedang diisi** (sel menyala + angka terbang) berada di luar tepi kanan tanpa petunjuk gulir | `resize_window` 390, Lanjutkan ke M2 tahap 7 langkah 9 | Adegan inti (kolom baru terisi) tak terlihat di HP | Perkecil/tumpuk kolom, atau gulir otomatis ke kolom aktif | H1, H8 | ✅ 390 (screenshot, kolom Tashih terpotong) |
| HSL-049 🟠 | H1-014, H1-028 | Bilah kemajuan sinema, 390 | Ruas lompat tahap berukuran 8-36 x 16 px pada M2 (15 tahap); di bawah 24 px yang disyaratkan WCAG 2.5.8; "Kembali" 64 x 18 | Ukur `getBoundingClientRect` di 390 | Mustahil mengetuk tahap tertentu dengan jari | Lompat tahap lewat daftar (sudah ada di Lainnya), ruas dibuat dekorasi saja atau min 24 px | H7 · WCAG 2.5.8 | ✅ 390 DOM |
| HSL-050 🟠 | H1-023 | Sinema tahap "Sisa bagian setelah penerimaan di muka" (kasus dengan panel "Sudah ada yang menerima sebagian?" terisi, `#/hitung/t-sebagian`: Uji Nominal KB16 + anak lk sudah menerima Rp 10 jt) | Satu langkah berkata "Sebagian harta sudah diterima di muka, jadi **bagian tiap orang dihitung dari sisanya**. Harta yang masih dibagi: Rp70.000.000." Dua tahap kemudian tabel justru mengisi nominal dari Rp 80 jt (Istri Rp 10.000.000, anak lk Rp 46.666.666, anak pr Rp 23.333.333). Panel di Hasil: bagian anak lk Rp 46.666.666, sudah diterima Rp 10.000.000, **masih diterima Rp 36.666.666**. Angka Rp 36.666.666 dan sisa hak per orang tidak pernah tampil di sinema; kalimat "dihitung dari sisanya" bertentangan dengan angka | Isi Rp 10.000.000 di baris Anak laki-laki pada panel, buka Langkah demi langkah > Sinema > tahap 7 dari 8 | Pelajar mendapat narasi (dan suara) yang salah tentang cara hitung: bagian tidak dihitung dari Rp 70 jt; yang Rp 70 jt adalah harta yang masih ada. Melanggar "satu sumber angka" dan benar secara fikih > keterbacaan | Ubah kalimat ("bagian tetap dihitung dari Rp 80 jt; yang sudah diterima dikurangkan dari bagian orangnya") dan tambah kolom "Sisa hak" di tabel penutup | H2, H5 · Prinsip 5 | ✅ 1024/390; teks tahap: "Tahap 7 dari 8 · Langkah 1 dari 1" · diverifikasi di kode: `snapshot.json` kunci `narasi.sisa_hak.ringkasan` memuat kalimat itu; angka mesin (`hitungSisaHak`, nominal dihitung dari harta penuh) benar, jadi yang salah teks narasi, bukan hitungan (diturunkan dari 🔴 ke 🟠) |
| HSL-051 🟠 | H1-024 | Sinema di ponsel lanskap 844 x 390 (M. `t-sebagian` tahap 8 langkah 3) | Panggung setinggi 348 px di wadah 227 px; bar bawah (setinggi 88 px) menutup mulai y=302. Papan (y=367) dan takarir (y=435) berada di bawah batas layar dan di balik bar; tak ada gulir. Yang terlihat hanya tabel terpotong di baris ke-3 | `resize_window` 844 x 390, buka Sinema, ke tahap rupiah | Pada HP lanskap (sering dipakai menonton) kalimat penjelasan tak terbaca | Panggung `min-height` diganti, takarir di atas, bar ringkas | H8 · WCAG 1.4.10 | ✅ lanskap 844 x 390, DOM dan screenshot |
| HSL-052 🟠 | H1-025 | Tombol Kembali peramban/Android saat dialog terbuka | Dialog tidak membuat entri riwayat; `history.back()` meninggalkan kasus (balik ke kasus sebelumnya/Beranda Hitung) dan menutup dialog sekaligus. Posisi sinema tak tersimpan, tak ada konfirmasi | Buka Langkah demi langkah di tengah, `history.back()`: hash berubah dari `#/hitung/t-mnsk2` ke `#/hitung/t-mnsk` | Pengguna Android menekan Kembali untuk menutup sinema, malah keluar dari hasilnya | Dorong entri riwayat saat dialog dibuka, atau tangkap `popstate` | H3, H5 | ✅ 390 👀 |
| HSL-053 🟠 | H1-029 | Visual pohon di tahap "Siapa yang mewarisi" (Sinema dan Teks) | Pohon pada tahap yang baru bertanya "Semuanya mendapat?" sudah memuat **jawaban akhir** tiap orang: bagian (1/8, 7/12, 7/24) dan rupiah (Rp 10.000.000, Rp 46.666.666, ...). Jawaban tampil sebelum pertanyaan "berapa bagian?" dan "berapa rupiah?" diajukan beberapa tahap kemudian. Di Teks, pohon yang sama tampil juga di tahap 1 | Sinema > tahap 2 langkah 1 (`t-sebagian`, `t-aul`) | Pola tanya → aturan → hitung patah: pelajar menyalin angka dari pohon, bukan menghitung; "salah itu informatif" tak berlaku | Pohon tahap 2 hanya menyorot siapa terhalang/menerima, tanpa pecahan dan rupiah; angka muncul saat dihitung | H1, H8 · Prinsip pola penjelasan | ✅ 1440, teks `pohon-sinema` berisi "1/8 Rp 10.000.000 ..." |
| HSL-054 🟠 | H1-043 | Putar otomatis dengan suara, bila ucapan gagal | `ucapkan` hanya memasang `onend`; tidak ada `onerror`. Bila mesin suara melapor galat (`synthesis-failed`, `network` pada suara Google luring, `audio-busy`), langkah tak pernah berlanjut: layar diam di langkah 1 dengan tombol tetap "Jeda" selama diamati 6 dtk (tanpa batas waktu cadangan) | Ganti `speechSynthesis` dengan tiruan yang memicu `onerror` tanpa `onend`, tekan Putar | Pelajar menunggu film yang macet tanpa pesan; terkunci di status "memutar" | Pasang `onerror` yang jatuh ke penghitung `lamaBacaMs`, dan batas waktu maksimum per kalimat | H1, H9 | ✅ 390 (tiruan); 🧾 `narasiSuara.ts:20-27` |
| HSL-055 🟠 | H1-046 | Mode "Sembunyikan nominal" di Hasil, lalu Langkah demi langkah (Sinema dan Teks) | Hasil menutup semua rupiah ("Rp ••••••"), tetapi papan, takarir, dan teks yang **diucapkan** tetap memuat rupiah penuh: "Rp120.000.000" (tahap 1 langkah 5 dan 7), "Rp51.428.571", "Rp34.285.714" (tahap 7). Tampilan Teks "Tampilkan semua" memuat 10 angka rupiah. Fitur privasi untuk rapat keluarga/layar bersama jebol | Ketuk "Sembunyikan nominal" di Hasil `t-aul`, buka Langkah demi langkah | Angka yang ingin disembunyikan terbaca di layar dan terdengar; pengguna mengira aman | Narasi memakai kamus yang sama dengan `sembunyiNominal` (ganti dengan "sejumlah itu"), dan suara tak membacakan angka saat disembunyikan | H5, H4 | ✅ 390: `bocorDiSinema` 5 langkah, `teksSemuaRp` 10 |
| HSL-056 🟠 | H1-047 | Penyaluran dua pengaturan suara | Pengaturan global suara ("ikut" = mati di Hitung kasus karena sering dibuka saat rapat keluarga, `tampilan.ts:4-5`) tidak dipakai Sinema: Sinema membaca kunci sendiri `arif-waris:langkah-suara` yang bawaannya **nyala**. Dengan `arif-waris:suara=mati`, tombol Lainnya tetap "Suara: nyala" dan Putar tetap mengucapkan narasi | Setel suara global mati, buka Sinema, Putar | Layar yang dibuka di rapat berbicara sendiri walau pengguna sudah mematikan suara | Sinema mengikuti `suaraAktif('hitung')`; tombol di Lainnya hanya menimpa untuk sesi ini | H4, H5 | ✅ ucapan tiruan terhitung 2 saat global "mati"; 🧾 `LangkahDemiLangkah.tsx:44` vs `tampilan.ts:54` |
| HSL-057 🟠 | H1-048 | Sinema, tahap penggabungan munasakhat (M2 tahap 14) | Tahap yang menjawab "mengapa jami'ah 72 dan mengapa 16 dan 56" hanya berisi rumus di papan tanpa takarir: "Pembagi × 3 · anak perempuan × 7", "Istri: 3 × 3 + 1 × 7 = 16.", "Anak laki-laki: 14 × 3 + 2 × 7 = 56." Tidak ada tabel jami'ah (Tabel 8 artikel) dan tidak dijelaskan arti 3, 7, 3 lain; yang diucapkan suara adalah rumus mentah | Putar `t-mnsk2` ke tahap 14 | Pola tanya → aturan → hitung + alasan operasi → jembatan gagal persis di bagian tersulit (munasakhat); awam tak tahu asal angka | Takarir per langkah ("angka 3 dari ...; 7 dari ..."), tampilkan tabel jami'ah bertahap seperti tahap rupiah | H2, H6 · Prinsip 3-5 | ✅ 1024, teks langkah tahap 14 dan 15 |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| HSL-058 🟡 | H1-004 | Berkas rekaman | Nama berkas selalu `langkah-demi-langkah.webm` (tanpa nama kasus/tanggal; unduhan kedua jadi "(1)"). `.webm` tak terbuka bawaan di iPhone, WhatsApp, PowerPoint Saran: Nama `waris-<ringkasan>-<tanggal>.webm`; jelaskan format dan cara memutarnya | 🧾 `LangkahDemiLangkah.tsx:106`, `rekamVideo.ts:7` |
| HSL-059 🟡 | H1-008 | Papan sinema (judul 24 px tengah) | Papan dipakai untuk kalimat panjang: 't-aul' tahap 4 langkah 2 ("Mulai dari 2 dan 3: ... (tabayun), jadi dikalikan langsung: 2 × 3 = 6.") dan tahap 7 langkah 4 (±170 karakter, paragraf). Papan seharusnya judul pendek Saran: Pecah menjadi papan pendek + takarir | ✅ 1024 |
| HSL-060 🟡 | H1-010 | Pengucapan suara | `teksUcapan` hanya mengubah "Rp..." dan "a/b". Langkah tanpa takarir diucapkan dari papan yang berisi "×", "÷", "−", "=", ">", "→", "·" (contoh: "2 × 3 = 6", M2 tahap 14: "Istri: 3 × 3 + 1 × 7 = 16.") dan istilah Arab beratribut apostrof ("'aul", "ashlul mas'alah"). Tidak ada kamus ejaan Saran: Tambah peta simbol (× → kali, ÷ → dibagi, = → sama dengan) dan peta ejaan istilah | ✅ teks yang diserahkan ke `speechSynthesis` (peramban diberi suara tiruan) memang memuat "2 × 3 = 6" dan "3 + 4 = 7, lebih besar dari 6"; 🧾 `narasiSuara.ts:14-16`; bunyi aslinya tak teruji (tak ada suara id-ID) 👀 |
| HSL-061 🟡 | H1-011 | Panel Lainnya + kartu Hasil | Bila tak ada suara Indonesia, satu-satunya pemberitahuan ada di dalam panel Lainnya. Sementara tombol tetap berlabel "Suara: nyala" dan kartu Hasil menjanjikan "teks atau sinema bersuara" Saran: Tampilkan keterangan di bilah sinema saat Putar pertama; label tombol "Suara: tidak tersedia" | ✅ voices=0; 🧾 `LangkahDemiLangkah.tsx:~228` |
| HSL-062 🟡 | H1-015 | Kepala dialog di 390 | Judul tahap terpotong ("almarhum: Su...") dan ditulis huruf kecil di awal ("almarhum: Harta yang dibagi", "anak perempuan: ...") Saran: Huruf kapital; judul boleh dua baris | ✅ 390 |
| HSL-063 🟡 | H1-016 | Struktur semantik sinema | `<main>` kedua di dalam dialog (landmark ganda dengan `<main>` halaman); `aria-live="polite"` dipasang pada `<p key={langkah-…}>` yang dibuat ulang tiap langkah sehingga pembaca layar belum tentu membacakannya; ada `<h1>` di kepala dialog padahal halaman sudah punya judul Saran: Wadah live tetap, isinya saja yang berganti; ganti `<main>` jadi `<section>` | 🧾 `TampilanSinema.tsx:52,62` 👀 |
| HSL-064 🟡 | H1-017 | Tombol "Suara: nyala/mati" di Lainnya | Label sudah memuat status **dan** `aria-pressed` ikut dipasang, jadi terbaca "Suara: nyala, ditekan" / "Suara: mati, tidak ditekan" (ambigu) Saran: Label tetap "Suara", status lewat `aria-pressed` saja | 🧾 `:~230` |
| HSL-065 🟡 | H1-018 | "Kecepatan 1×" | Menekan berputar 1 → 1,25 → 1,5 → 0,75 → 1; label tak menunjukkan nilai berikutnya; ingin pelan harus 3 ketukan Saran: Urut 0,75/1/1,25/1,5, atau pilihan berdampingan | 🧾 `LangkahDemiLangkah.tsx:40` |
| HSL-066 🟡 | H1-020 | Format rupiah di sinema | Papan/takarir "Rp120.000.000" (tanpa spasi), tabel dan Hasil "Rp 120.000.000" Saran: Satu pemformat | ✅ |
| HSL-067 🟡 | H1-021 | Sebutan orang di sinema | Narasi "saudara perempuan kandung pertama/kedua" dan "kedua saudara perempuan kandung"; tabel dan Hasil di layar yang sama "Kakak/adik perempuan kandung 1/2" Saran: Satu kamus sebutan | ✅ |
| HSL-068 🟡 | H1-022 | Tahap 1 (harta) | Delapan langkah (±45 dtk) walau tak ada biaya jenazah/hutang/wasiat: "Tidak ada biaya...", "Harta: Rp X", "Dikurangi: nol", "Yang dibagi: Rp X" menyebut angka yang sama tiga kali Saran: Padatkan menjadi 2-3 langkah bila pengurangan nol | ✅ |
| HSL-069 🟡 | H1-027 | Sinema di 1440 x 900 | Panggung 1389 x 702 px berisi satu baris 24 px di tengah; alasan ("mengapa") ada di takarir 16 px di bawah panggung; banyak langkah tanpa visual sama sekali ("Istri: 1/4 tanpa anak, 1/8 dengan anak") Saran: Skalakan papan (clamp) dan taruh takarir di atas panggung/besar | ✅ 1440 (screenshot) |
| HSL-070 🟡 | H1-040 | Tombol Lanjut/Panah kanan di langkah terakhir | ArrowRight di langkah terakhir (dan tahan tombol) menutup dialog tanpa konfirmasi; setelah rekaman/putar otomatis selesai tak ada "Putar ulang" (Putar pada langkah terakhir hanya mengulang satu kalimat) Saran: Panah kanan berhenti di akhir; tombol "Putar ulang dari awal" | ✅ 390; 🧾 `LangkahDemiLangkah.tsx:121` |
| HSL-071 🟡 | H1-044 | Ketahanan `ucapkan` | Tak ada `try/catch` di sekitar `new SpeechSynthesisUtterance`/`speak`/penetapan `voice`. Pengecualian apa pun dari mesin suara naik ke efek React dan menjatuhkan seluruh layar Hasil ke "Halaman gagal ditampilkan. Muat ulang" (terjadi saat tiruan saya mengembalikan suara tak valid; galat nyata lebih jarang tetapi berdampak sama) Saran: Bungkus dalam `try/catch` dan turun ke mode baca teks | ✅ konsol `TypeError ... 'voice' property` lalu `BatasGalat`; 🧾 `narasiSuara.ts:14` 👀 |
| HSL-072 🟡 | H1-049 | Alasan hajb di tahap "Siapa yang mewarisi" (`t-hajb`) | "Ayah menghalangi kedua saudara laki-laki kandung ... terhalang oleh ayah" bersifat lingkaran; alasan "ayah lebih dekat" tidak disebut. Langkah sebelumnya hanya aturan umum ("kerabat tertentu bisa menghalangi") dengan istilah "hajb hirman" Saran: Satu kalimat alasan (ayah menerima sisa sebagai kerabat laki-laki terdekat) | ✅ |
| HSL-073 🟡 | H1-050 | Kecepatan dan posisi tak diingat | Kecepatan selalu kembali ke 1x (`useState(1)`) tiap dialog dibuka; posisi tak diingat (tutup lalu buka kembali ke langkah 1). Suara diingat, kecepatan tidak Saran: Simpan kecepatan di `penyimpanan`, tawarkan "lanjut dari langkah 12" | ✅ 🧾 `LangkahDemiLangkah.tsx:45` |
| HSL-074 🟡 | H1-051 | Menutup di tengah rekaman | Menutup dialog saat merekam memanggil `berhenti()` tetapi tak mengunduh dan tak memberi tahu rekaman dibuang; selama merekam tak ada penanda "● Merekam" atau tombol Berhenti di aplikasi (hanya penanda peramban) Saran: Dialog konfirmasi "Buang rekaman?" atau tombol Berhenti & simpan | 🧾 `LangkahDemiLangkah.tsx:109`, `komponen.css:1691` |
| HSL-075 🟡 | H1-052 | Kontrol Suara/Kecepatan di dalam "Lainnya" | Suara dan kecepatan, kontrol utama sebuah pemutar, ada di panel kedua ("Lainnya", dua ketuk). Hanya Putar/Jeda yang di bilah Saran: Ikon speaker dan kecepatan di bilah | ✅ |
| HSL-076 💡 | H1-012 | Seluruh sinema | Tidak ada perkiraan durasi atau sisa waktu. 't-hajb' ≈ 2 mnt 40 dtk (31 langkah), 't-aul' ≈ 4 mnt, M2 ≈ 6,3 mnt (71 langkah, 15 tahap). Satu-satunya penunjuk adalah ruas tahap Saran: Tampilkan "langkah 12 dari 71 · sisa ±4 mnt" di bilah | ✅ |
| HSL-077 💡 | H1-019 | Jeda lalu Putar | Jeda membatalkan ucapan dan Putar mengulang kalimat dari awal; tak ada tombol "ulangi langkah" dan tak ada penggeser waktu Saran: Jeda mempertahankan sisa waktu, atau "ulang langkah" | 🧾 `:82-90` |
| HSL-078 💡 | H1-045 | Teks > Lainnya > "Tampilkan semua" | Tampilan "semua tahap" adalah satu-satunya padanan teks yang terstruktur (h2/h3, 24 daftar, tabel, ±5.000 karakter) untuk pembaca layar, tetapi tersembunyi di balik Lainnya dan hanya muncul saat mode Teks. Sinema tak punya padanan teks lengkap Saran: Jadikan "Baca semuanya" tautan terlihat di kepala dialog | ✅ 390 |
| HSL-079 💡 | H1-053 | Nama mode "Sinema" | "Teks / Sinema" tanpa penjelasan; kata "sinema" tak memberi tahu bahwa isinya film berbicara 4-6 menit. Kartu Hasil: "Dari 1 sampai selesai · teks atau sinema bersuara" Saran: "Baca" / "Putar dengan suara" | ✅ |


### 5.13 Tabel: semua tabel faraidh (Hasil, tabel sinema, tabel pelajaran, tabel isian Latihan; agen H1)

Cakupan: `TabelFaraidh` di Hasil, `TabelLangkah` di sinema, tabel di pelajaran Belajar (3-1, 5-1, 6-1, 8-1, 9-1, 11-1) dan `TabelLatihan`. Hasil terukur: angka semua tabel cocok `16_kasus_uji.md` (#1 nominal Rp 10.000.000 / 46.666.666 / 23.333.333 dengan selisih Rp 1, #5, #9, #15, M2 16 dan 56 dari 72, tabel pelajaran 3-1, 5-1 = #19, 6-1 = #20, 9-1 = #2 #3 #4, 8-1) sehingga yang ditemukan di sini bukan soal angka, melainkan **semantik tabel, kolom di HP, dan kejelasan "satu sumber angka"**. Temuan tabel yang ID-nya berkode fitur lain (BLJ, LAT) ditulis di sini dan dihitung per kodenya di 1.2. Digabung ke butir lama: H1-033 (kepala dan kolom nama tak lengket) ke VIS-008, H1-039 (harta kosong tampil seperti disembunyikan) ke HSL-016. Satu-satunya tabel yang benar secara semantik adalah `TabelLatihan` (`scope=col/row`, `aria-label` tiap sel, kolom nama lengket).

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| HSL-080 🟠 | H1-030 | Tabel faraidh di Hasil (`TabelFaraidh.tsx`) | `<th role="button" tabIndex=0>` pada kepala kolom menimpa peran columnheader; baris `<tr tabIndex=0 onClick>` tanpa `role`/nama dan hanya merespons Enter (Spasi tidak). Pembaca layar tak tahu baris bisa dibuka (penjelasan orang) dan kolom kehilangan semantik tabel | Tab ke baris tabel, tekan Spasi | WCAG 4.1.2 dan 2.1.1; fitur "ketuk nama untuk penjelasan" tak terjangkau pembaca layar dan Spasi | `<button>` di dalam sel nama (baris tetap `<tr>`), kepala kolom tetap `<th>` dengan tombol di dalamnya | H7 | 🧾 `TabelFaraidh.tsx:27-30, 100-103` |
| HSL-081 🟠 | H1-031 | Semua tabel faraidh kecuali tabel Latihan: Hasil, TabelLangkah (sinema), tabel di materi | Tak ada `<caption>`/nama tabel, tak ada `scope`, dan kolom pertama berupa `<td>` bukan `<th scope="row">`. Terukur: Hasil (`table.faraidh`) 6 `th` tanpa `scope`; materi 3-1, 5-1, 6-1, 8-1, 9-1, 11-1 total 22 tabel, 0 `scope`, 0 `th` di `tbody`. Hanya `TabelLatihan` benar (`scope=col/row`, `aria-label` tiap sel) | DOM di Hasil dan `#/belajar/3-1...` | Pembaca layar tidak mengaitkan angka dengan nama ahli waris dan kolomnya (WCAG 1.3.1) | Pakai pola `TabelLatihan` di semua tabel; beri `aria-labelledby` ke judul bagian | H1 | ✅ DOM; 🧾 `TabelLangkah.tsx:62`, `TabelFaraidh.tsx:166` |
| BLJ-034 🟠 | H1-032 | Tabel pelajaran di HP (390), contoh `#/belajar/8-1-ke-rupiah` ("Dari saham ke rupiah") | Tabel 485 px di wadah 276 px; kolom **Nominal (rupiah)**, inti pelajaran ini, di luar layar; hanya ada garis gulir tipis. Sama untuk 3-1, 5-1, 6-1, 9-1 (485-509 px vs 276) | Buka pelajaran di 390, gulir ke tabel | Pelajar tak melihat "ke rupiah" tanpa menggulir ke samping; tak ada petunjuk | Sembunyikan kolom "Per orang saham" yang kembar dengan "Asal masalah" (lihat BLJ-035) agar muat, atau tampilkan kartu per orang di HP | H1, H8 | ✅ 390 (screenshot) |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| HSL-082 🟡 | H1-026 | Tabel di sinema vs tabel Hasil (`t-dasar`) | Tabel sinema tak memuat kolom "Per orang saham" (14 dan 7, rasio 2:1 anak lk : anak pr) yang ada di tabel Hasil. Angka 14 dan 7 hanya di kalimat tahap 6 langkah 7. Kolom Tashih menampilkan "21" gabungan sehingga tak terlihat siapa 14, siapa 7. Saran: Tambahkan kolom per orang bila kelompok > 1 | ✅ `JUDUL_KOLOM` di `TabelLangkah.tsx:26` tak punya kolom per-orang |
| BLJ-035 🟡 | H1-034 | Tabel pelajaran (3-1, 8-1, 9-1) | Kolom "Per orang saham" selalu sama dengan "Asal masalah" (3=3, 1=1, 2=2), karena tak ada kelompok; kolom ganda memperlebar tabel dan membingungkan awam. Saran: Tampilkan kolom per orang hanya bila ada kelompok bersama | ✅ DOM |
| HSL-083 🟡 | H1-035 | Tabel Hasil dan sinema, kasus ada selisih pembulatan (`t-aul`) | Kepala "Nominal Rp 120.000.000" tetapi baris Jumlah "Rp 119.999.999", tanpa baris atau catatan selisih Rp 1 di tabel. Penjelasan hanya di kartu daftar dan di satu langkah sinema. Saran: Baris "Selisih pembulatan Rp 1 (belum dibagikan)" di kaki tabel | ✅ 1024 |
| LAT-017 🟡 | H1-036 | Tabel isian Latihan, kotak angka | Batas 6 digit (`BATAS_DIGIT`) ditolak dengan pesan "Kotak ini hanya menerima bilangan bulat. Pecahan dipilih di kolom Bagian." padahal yang diketik bilangan bulat; menempel/mengetik 7 digit menghasilkan kotak kosong tanpa isi. Saran: Pesan "Paling banyak 6 angka", potong sisa | ✅ 390; 🧾 `TabelLatihan.tsx:52,168` |
| LAT-018 🟡 | H1-037 | Tabel isian H-01, kepala kolom vs sel | Kolom "Asal masalah" dua arti: kotak di kepala = total asal masalah, kotak tiap baris = saham orang itu (label "Asal masalah Istri"). Pembaca layar dan awam bisa tertukar. Saran: Ubah kepala sel baris menjadi "Saham Istri" | ✅ `aria-label` |
| HSL-084 🟡 | H1-038 | Hasil di 360 dengan angka sangat besar | Harta Rp 9.876.543.210.987 (±9,9 triliun) membuat `.baris-info` melebihi lebar 6 px sehingga halaman bergulir horizontal (innerWidth 366 > 360). Dengan 19 digit, 434 px. Perhitungan tetap eksak (Istri Rp 1.234.567.901.373.456.790 = floor 1/8) Saran: `overflow-wrap:anywhere` pada sel angka | ✅ 360 |
| HSL-085 🟡 | H1-041 | Tabel Hasil, sel bagian | `'sisa'` ditulis langsung di kode (bukan kamus diksi) untuk satu orang ashabah; sel lain memakai `t()`. Saran: Pindah ke kamus | 🧾 `TabelFaraidh.tsx:178` |


### 5.14 Pohon keluarga di semua tempat (agen P1, `127.0.0.1:5175`, 1024×768, tanpa login)

Data uji disuntik ke `localStorage['arif-waris:riwayat']` (hanya di tab itu): `qa-besar` (4 istri, 12 anak dari 4 ibu berlainan, 8 menantu, 16 cucu; 41 simpul), `qa-banyak60` (1 istri, 60 anak; 62 simpul) dan `qa-munas` (munasakhat 3 lapis). **Struktur pohon benar:** 0 pasang simpul tumpang tindih di 41 dan 62 simpul, baris cucu terbungkus per 6, cincin pernikahan antara anak dan menantu benar, cucu dari anak perempuan ditandai "Kerabat · Tidak mewarisi", total munasakhat tiga lapis Rp 1.200.000.000 persis. Kelemahan ada pada **keterbacaan keluarga besar** (teks 4-7 px di semua lebar), **layar penuh yang tak bisa dikendalikan keyboard dan sentuhan penuh**, dan **label peran yang relatif terhadap mayit berbeda** di munasakhat. Status butir lama: LAB-079 dan LAB-086 masih ada (catatan di butir itu); HSL-019 dan HSL-021 masih ada dan meluas (dicatat di butir itu).

**Digabung:** P1-001 (dialog layar penuh tanpa jebakan fokus; latar tak `inert`, 140 elemen di luar dapat difokus) digabung ke **HSL-042** karena akar sama dengan dialog Langkah demi langkah; P1-004 ke HSL-017; P1-009 ke HSL-028; P1-010 ke HSL-018; P1-014 ke VIS-008; P1-015 ke HSL-021; P1-017 ke HSL-019; P1-020 ke BRD-016; P1-024 ke PRK-004.

Hasil test case P1:

| TC | Hasil nyata | Status | Bukti |
|---|---|---|---|
| TC-P1-01 Hasil 4 istri + 12 anak berlainan ibu + 16 cucu (41 simpul), tumpang tindih | 0 pasang simpul saling tumpang di pratinjau; baris cucu terbungkus per 6 simpul | Lulus | ✅ DOM `getBoundingClientRect` 1024 |
| TC-P1-02 Hasil 60 anak (kinerja) | 62 simpul, tata letak rapi tanpa tumpang tindih (0 pasang) di layar penuh; sempat 2 kali screenshot timeout (>5 dtk) saat render | Sebagian | ✅; 👀 timeout bisa jadi artefak panel |
| TC-P1-03 Munasakhat 3 lapis: jumlah rupiah | Σ 6 penerima = Rp 1.200.000.000 persis (266,67 + 142,59 + 350 + 41,32 + 234,14 + 165,28 jt) | Lulus | ✅ DOM `qa-munas` |
| TC-P1-04 Layar penuh: buka, fokus awal, Esc, fokus kembali | fokus awal ke "Tutup layar penuh"; Esc menutup; fokus kembali ke "Layar penuh" | Lulus | ✅ |
| TC-P1-05 Layar penuh: Tab 54× | fokus lolos ke elemen latar (`SELECT Bahasa`) | Gagal | HSL-042 |
| TC-P1-06 Layar penuh: panah menggeser dari fokus awal | tak ada pergeseran | Gagal | HSL-086 |
| TC-P1-07 Zoom tombol 30× / roda | berhenti di 0,3 dan 4; roda memperbesar 0,372→0,416 dan `preventDefault` dipanggil | Lulus (batas tanpa umpan: HSL-088) | ✅ |
| TC-P1-08 Klik simpul di layar penuh → modal orang | modal terbuka (z 60 > pohon 50), fokus ke Tutup; Esc menutup modal saja | Lulus (fokus kembali: HSL-017) | ✅ |
| TC-P1-09 Spam "Tur singkat" ×20 dan "Bagikan" ×20 (klik JS) | 1 tur, 1 dialog; tak menumpuk | Lulus | ✅ |
| TC-P1-10 Spam "Unduh file kasus" ×10 (unduhan dicegat) | 10 unduhan, tanpa toast | Gagal (HSL-091) | ✅ |
| TC-P1-11 Spam "Salin teks" ×10 | 10 penulisan clipboard, 1 toast "Teks disalin" | Lulus | ✅ |
| TC-P1-12 Pindah halaman dari Hasil lewat hash | dialog "Tinggalkan Lab Hitung?" (Tetap di sini / Pindah); sampai ±2 dtk muncul pada kasus 60 anak | Lulus | ✅ |

Klaim yang diuji: "Pohon wajib benar" ⚠️ (struktur benar untuk 4 istri, anak beda ibu, munasakhat; masih ada simpul yatim LAB-026); zoom, geser, pusatkan di layar penuh ⚠️ (tombol dan roda baik, keyboard dan cubit tidak); "ketuk orang untuk penjelasan" ⚠️ (Hasil dan layar penuh ya, wizard tidak: LAB-079); ekspor pohon ❌ (hanya teks/JSON, tanpa gambar, cetak tanpa gaya cetak); 60 anak ⚠️ (tertata, 0 tumpang tindih, teks ±7 px pada "Pas").

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| HSL-086 🟠 | P1-002 | Layar penuh: geser dengan keyboard | Panah hanya menggeser bila fokus bukan di tombol; fokus awal selalu di tombol Tutup, jadi panah tak berbuat apa-apa. Panggung tak bisa difokus (`tabindex=-1`, tanpa role/label) sehingga keyboard-saja tak punya jalan ke pan selain Tab ke tiap simpul. | Buka layar penuh, tekan ArrowLeft → transform tidak berubah. | Pohon besar (42/60 simpul) setelah zoom tak bisa digeser tanpa mouse. Petunjuk di layar ("Geser untuk menggerakkan…") menjanjikan hal ini. | Beri panggung `tabindex=0 role=application aria-label`, pindahkan fokus awal ke sana atau izinkan panah saat fokus di tombol alat. | H7, WCAG 2.1.1 | ✅ 1024; 🧾 `PohonLayarPenuh.tsx:79` (`closest('button, a, input')`) |
| HSL-087 🟠 | P1-003 | Layar penuh di layar sentuh | Hanya satu pointer yang dikenali (seret) dan `touch-action:none` mematikan pinch-zoom bawaan peramban; tak ada gestur cubit/ketuk-dua-kali. Zoom di ponsel hanya lewat tombol + dan −. | 🧾 baca kode; `getComputedStyle(.pohon-penuh-panggung).touchAction` = `none`. | Di ponsel (target awam) pohon 40+ simpul terbaca 6–7 px dan satu-satunya zoom adalah tombol 40×40; pengguna mencubit dan tak ada yang terjadi. | Tambah dua-pointer pinch (hitung jarak dua `pointerId`) atau biarkan `touch-action: pinch-zoom`. | H7, H4 | 🧾 `PohonLayarPenuh.tsx:96-104`, `komponen.css:1242`; ✅ computed style; 👀 belum diuji di perangkat sentuh nyata |
| LAB-098 🟠 | P1-012 | Wizard langkah 3 Keluarga, penghitung "Kurangi/Tambah Anak laki-laki" dst. | Tambah tanpa batas atas (40 klik → 41 anak di kasus; tombol tetap aktif, tanpa peringatan) dan Kurangi menghapus orang yang sudah diberi nama tanpa konfirmasi, tanpa toast, tanpa Urungkan. Menu simpul pohon untuk "Hapus" yang sama punya dialog "Hapus Anak B?", jadi dua jalan untuk aksi yang sama punya perlindungan berbeda. | Kasus `qa-kecil` (Anak A berjenis L): 40× "Tambah Anak laki-laki" → 41 tersimpan; 45× "Kurangi Anak laki-laki" → 0; "Anak A" ikut hilang. | Kehilangan data diam-diam (H5, H3); satu klik beruntun menghapus anak bernama dan tak bisa dipulihkan kecuali muat ulang dari Riwayat. | Konfirmasi atau toast "Anak A dihapus · Urungkan"; batasi jumlah wajar (mis. 30) atau minta konfirmasi di atas ambang. | H3, H5 | ✅ 1024, nilai dibaca dari `localStorage` |
| LAB-099 🟠 | P1-013 | Wizard, dialog "Tambah mertua, menantu, ipar, dll." → Paman → Simpan | Klik beruntun Simpan tidak dijaga: 20 klik cepat menambah 4 Paman kembar (orang 3 → 7); tombol Simpan tak diberi status sibuk dan panel baru menutup setelah render ulang. Klik ganda manusia (2 klik <200 ms) kemungkinan besar menambah 2. | Buka "Tambah mertua…" → Paman → isi → Ayah → klik Simpan 20× cepat. | Anggota keluarga ganda, hasil waris berubah (dua paman); pengguna tak sadar. | Nonaktifkan Simpan setelah klik pertama / tutup panel secara sinkron / idempoten per id. | H5 | ✅ 1024 (`localStorage` 3→7); 👀 klik ganda manusia sungguhan tak diuji |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| HSL-088 🟡 | P1-005 | Layar penuh: tombol zoom | Perkecil/Perbesar tak pernah nonaktif di batas (0,3 dan 4) dan tak ada angka zoom; 30 klik tidak memberi tanda apa pun. Tak ada status "sudah pas". Saran: `disabled`/`aria-disabled` di batas, tampilkan persen. | ✅ 1024 |
| HSL-089 🟡 | P1-006 | Layar penuh: "Pas ke layar" pada keluarga besar | Skala "pas" 0,37 (41 simpul) dan 0,435 (62 simpul) membuat nama simpul efektif ±6–7 px (14–16 px × skala); "pas" menyuruh awam memperbesar manual. Saran: "Pas" = pas lebar saja dengan skala minimum terbaca (≥0,8) lalu geser; atau kelompokkan cabang. | ✅ 1024 |
| HSL-090 🟡 | P1-007 | Pohon munasakhat (Hasil, `qa-munas`) | Semua simpul bermerek "Anak perempuan" untuk Dina (anak Pewaris), Eka (anak Ahmad), Fani (anak Budi): peran dihitung terhadap mayit berbeda, tanpa keterangan "anak Ahmad". Hanya "meninggal sesudah almarhum" pada Ahmad/Budi tanpa angka bagian yang mereka teruskan. Saran: Tulis "Anak Ahmad" / "Cucu (dari Budi)" atau keterangan mayit; tampilkan bagian yang mengalir di simpul mayit. | ✅ 1024 (DOM) |
| LAB-100 🟡 | P1-008 | Kasusmu `#/riwayat` pohon mini | Konsol: "Encountered two children with the same key `615-363.39`" dari `<svg>` di `PohonDasar` (`key` cincin `${x}-${y}` / bingkai `${kiri}-${atas}` bisa kembar). React bisa membuang atau menggandakan elemen garis pada pembaruan. Saran: Jadikan key unik (tambah indeks) | ✅ konsol 4 peringatan; 🧾 `Pohon.tsx:118,122` |
| HSL-091 🟡 | P1-011 | Dialog Bagikan: "Unduh file kasus" | 10 klik cepat = 10 unduhan berkas yang sama, tanpa toast "terunduh" dan tanpa penghalang ganda. (Unduhan dicegat lewat patch; tak ada yang tertulis ke disk.) Saran: Nonaktifkan 1 dtk + toast. | ✅ 1024 |
| HSL-092 🟡 | P1-016 | Hasil, simpul "Terhalang" pada cucu | Alasan terhalang mencantumkan semua penghalang satu per satu ("Terhalang oleh Anak 1.1 (Anak laki-laki) dan Anak 1.3 … dan Anak 4.3") di dalam simpul sehingga kartu cucu 2–3× lebih tinggi dari kartu lain dan memanjangkan pohon. Saran: Ringkas: "Terhalang oleh 8 anak laki-laki" dengan detail di modal. | ✅ 1024 + 390 |
| HSL-093 🟡 | P1-018 | Menu Bagikan layar penuh: semantik | Pemicu `aria-haspopup="true"` dengan `role=menu` + `menuitem`, tetapi tanpa fokus otomatis ke item dan tanpa panah ↑↓ (hanya Esc). Menu simpul pohon wizard sudah benar (Enter → fokus item pertama, ↓ pindah, Esc kembali ke pemicu) jadi dua pola menu berbeda. Saran: Samakan dengan `MenuOrang.tsx`. | 🧾 `PohonLayarPenuh.tsx:108-120`; 👀 perilaku fokus tidak diukur ulang |
| PRK-011 🟡 | P1-019 | Halaman "Contoh tidak ditemukan" `#/lab/contoh/<slug>/0` | Halaman tanpa `<h1>` (hanya tautan "← Belajar" dan satu kalimat) — pembaca layar tak punya judul halaman. Saran: Tambah judul "Contoh tidak ditemukan". | ✅ 1024 |
| LAB-101 🟡 | P1-023 | Kasusmu `#/riwayat`, tombol "Buka" | Lima tombol "Buka" tanpa `aria-label` pembeda (nama aksesibel sama, "Buka"), padahal tombol "Ganti nama …"/"Hapus …" di kartu yang sama punya nama lengkap. Saran: `aria-label="Buka {judul}"` | ✅ 1024 |
| HSL-094 💡 | P1-021 | Pohon: peta dan filter | Untuk keluarga besar (41–62 simpul) belum ada pencarian/fokus ke orang ("Cari nama"), ringkasan cabang yang bisa dilipat, atau minimap; hanya pohon lengkap tergulir. Saran: Lipat/buka cabang per istri, pencarian nama yang memusatkan simpul. | ✅ 1024 |
| HSL-095 💡 | P1-022 | Zoom layar penuh | Tak ada ketuk-dua-kali untuk memperbesar ke simpul, tak ada angka persen zoom, dan "Pas ke layar" tak punya tombol "Ukuran terbaca". Saran: Lihat HSL-087, HSL-089. | 🧾 |


### 5.15 Inventaris tombol, tautan, dan aksi per rute; uji spam klik (agen P1)

Metode: tiap rute dihitung dari `button, a, [role=button], summary, input, select` yang terlihat (1024 px kecuali dicatat); simpul pohon dihitung satu `<button>` per simpul, sehingga Hasil kasus besar memuat lebih dari 170 aksi; pratinjau Beranda yang `inert` bukan target nyata. **Tidak ada tombol tanpa nama aksesibel dan tidak ada kontrol form tanpa label** pada rute yang dicek. Kolom "Dicoba spam/uji" memuat klik beruntun untuk melihat dialog bertumpuk, aksi ganda, atau data ganda. **Lulus:** Tur ×20, Bagikan ×20, Putar aliran ×15, Salin teks ×10 (satu toast), pilihan kuis ×15, "Lihat jawabannya" ×10, tombol notifikasi ×10 (tak ada dialog atau animasi yang menumpuk). **Gagal:** "Unduh file kasus" ×10 menghasilkan 10 unduhan tanpa umpan (HSL-091); Simpan "Tambah mertua…" ×20 menambah 4 Paman kembar (LAB-099); Tambah/Kurangi anak tanpa batas dan tanpa konfirmasi atau Urungkan (LAB-098).

| Rute | Aksi (n) | Tanpa nama | <24 px | Berbingkai (sekunder) | Dicoba spam/uji | Masalah |
|---|---|---|---|---|---|---|
| `#/` Beranda | 41 | 0 | 7 (4 tautan kredit tim 18 px, "Nemu masalah?" 20 px, 2 lain) | chip contoh, "Ubah pembulatan" | klik tombol notifikasi ×10, "Gerak dan suara" ×10 | tautan kredit kecil; 4 simpul pohon inert terhitung 16×7 px |
| `#/belajar` | 37 (390 px) | 0 | 0 | — | — | — |
| `#/belajar/<materi>` | 57 (non-nav) | 0 | 1 | 15 opsi kuis, "Dalil", "Bagikan: …" | pilihan kuis ×15 per opsi, "Lihat jawabannya" ×10 | tidak ada entri ganda: setelah dijawab opsi nonaktif dan progres tak berubah; Bagikan berbingkai |
| `#/latihan` | 81 | 0 | 1 | chip filter, kartu soal | — | — |
| `#/latihan/kuis` | 26 | 0 | 9 (filter 19–22 px) | "Mulai soal kuis" | — | BRD-016 |
| `#/latihan/soal/<kode>` | 63 | 0 | 4 (simpul pohon soal 54×14–21 dan "Laporkan ke pengembang" 20 px) | "Periksa" dan tombol simpul | — | simpul pohon soal aktif (tidak inert) 54×26 |
| `#/faq`, `#/faq/<id>` | 65/63 | 0 | 1 | "Bagikan: FAQ", "Dalil: …" | — | Bagikan berbingkai |
| `#/tanya-jawab` | 19/17 | 0 | 1 | "Saran ustadz", "Fatwa", Bagikan | — | — |
| `#/riwayat` (Kasusmu) | 26 | 0 | 1 | "Buka" ×5 | hapus 1 kasus (konfirmasi ada), "Hapus semua yang sementara" (konfirmasi ada) | LAB-101 |
| `#/peringkat` | 16/14 | 0 | 1 | — | tidak diuji (butuh login) | — |
| `#/privasi`, `#/syarat` | 13 | 0 | 1 | tombol header | — | tanpa tautan Kembali (GAY, sudah di v2) |
| `#/glosarium`, `/ashabah` | 289 | 0 | 61 (23 px) | "Bagikan: <istilah>" 60× | — | BRD-016; 60 tombol Bagikan berbingkai bagi satu daftar |
| `#/rujukan`, `/R09-4`, `/kitab` | 24/15/121 | 0 | 1 | "Bab 1…", Bagikan | — | — |
| `#/amin` | 13 | 0 | 0 | — | tidak dikirim (luar) | — |
| `#/k/<slug rekaan>` | 14 | 0 | 1 | — | — | pesan "Kasus tidak ditemukan" jelas |
| `#/lab/contoh/<slug>/<idx salah>` | 14 | 0 | 1 | — | — | PRK-011 (tanpa h1) |
| `#/hitung/<id>` Hasil | 110 non-simpul (+41–62 simpul) | 0 | 1 (+ "Ubah nama kasus" 30×30) | "Ubah pembulatan" | Bagikan ×20, Tur ×20, Putar aliran ×15, 8× tiap tombol dialog, Salin ×10, Unduh ×10 | HSL-028, HSL-018, HSL-091; tak ada dialog bertumpuk karena state tunggal |
| `#/hitung/<id>/langkah/3` Keluarga | 47 | 0 | 0 (chip 27–36 px) | "Beri nama …" 70×30, Kurangi/Tambah 36×36 | Tambah ×40, Kurangi ×45, Simpan ×20 | LAB-098, LAB-099, LAB-079 |
| `#/hitung/<id>/langkah/4` Periksa | 26 | 0 | 3 ("ubah" 32×18) | — | — | PRK-004 |
| Layar penuh pohon | 6 + 1 per simpul | 0 | 0 (40×40; 132×48 Bagikan) | Bagikan primer hitam | zoom ×30, roda, panah, Tab ×54, Esc, Esc modal | HSL-042, HSL-086..HSL-089 dan HSL-017, VIS-008, HSL-093 |

Catatan sisa: tombol berbingkai untuk aksi sekunder tampak di Beranda (chip contoh), materi ("Bagikan: …", "Dalil"), FAQ, Glosarium (60 tombol "Bagikan: <istilah>" pada satu daftar) dan Kasusmu ("Buka" ×5), padahal keputusan produk memakai teks atau tautan (lihat juga GAY-009..GAY-012). Target di bawah 24 px: tautan kredit tim 18 px dan "Nemu masalah?" 20 px di Beranda, "Laporkan ke pengembang" 20 px di soal, "ubah" 32×18 di Periksa (PRK-004), 61 chip glosarium 23 px (BRD-016).


---

## 6. Celah Keamanan dan Validasi

Bagian ini merangkum SEC (audit kode + katalog Supabase, hanya SELECT, tanpa baca data pengguna), validasi isian di layar, dan hasil uji "tempel aneh".

### 6.1 Celah (urut prioritas)

| Prioritas | Butir | Ringkas | Tindakan |
|---|---|---|---|
| **Segera** | SEC-001 | Rahasia `x-cron` polos di `cron.job`; `kirim-push` `verify_jwt=false`; **nilai sempat tampil di keluaran audit** | **Putar `CRON_RAHASIA` sekarang**, simpan di Vault, periksa log `kirim-push` untuk pemicu tak dikenal |
| Tinggi | SEC-003 | Kunci kuis, soal hitung, `bank_soal` (1,16 juta kode) terbaca anon; engine di browser | Pisahkan kunci ke tabel edge-only; revoke select anon `bank_soal`; terima sebagai batas desain atau beri sinyal anomali |
| Tinggi | SEC-004 | Jalur kuis tanpa batas laju; kuota `ai-bantu` hanya hitung sukses; jatah 20 koin/akun tanpa plafon global | Batas laju per pengguna; plafon harian global AMIN |
| Sedang | SEC-002 | UUID penyunting dan `catatan_review` terbaca anon | View publik tanpa kolom editorial |
| Sedang | SEC-005 | Angka 150.000 digit lolos validasi; `idAyah:"constructor"` lolos; penerima tautan menjalankan engine pada data itu | Batas digit dan jumlah orang di `bacaBerkasKasus` dan DB; `Object.hasOwn` |
| Sedang | SEC-006 | `peringkat_minggu` masih opt-out; pengguna tanpa profil diperingkat dan dikirimi push | `join profil where ikut_papan_peringkat` |
| Tinggi | SEC-012, SEC-013, SEC-018 | Persetujuan PDP tak lengkap (3 dari 6 jenis), kasus keluarga disinkron sebelum persetujuan, pertanyaan AMIN ke penyedia luar tanpa persetujuan | Lihat 6.3 |
| Tinggi | SEC-014, SEC-015 | Tak ada retensi data; tulis tak berbatas pada tabel milik pengguna | Cron retensi; trigger batas baris dan ukuran (6.3) |
| Sedang | SEC-016, SEC-017 | Streak bisa digeser lewat zona waktu; progres ditulis klien dan dipercaya | Lihat 6.4 |
| Sedang | SEC-024 | Tak ada CSP dan `frame-ancestors` (clickjacking) | `headers` di `vercel.json` |
| Sedang | SEC-025 👀 | Keluar akun tak membersihkan tab lain di perangkat bersama | `BroadcastChannel` |
| Rendah | SEC-007..SEC-010, SEC-019..SEC-023 | Badan permintaan besar, batas harian tak atomik, `p_versi:999`, grant `TRUNCATE`, password bocor mati, CORS `*`, tanpa header keamanan (M-11) | Lihat tabel 5.8 |

Klaim v1 "semua tabel RLS, SECURITY DEFINER ber-`search_path`" **terkonfirmasi**.

### 6.2 Validasi isian di layar

| Isian | Perilaku | Butir |
|---|---|---|
| Total harta | (X1: `1000,50` = Rp 100.050; `1e9` = 19; 400 digit diterima) Titik/koma dibuang: "Rp 1.500.000,00" = 150.000.000 (×100); "-5000" = 5.000; 20 digit diterima; juga "1e9" menjadi 19, "0" dan angka lebar penuh hilang tanpa pesan (L4-003) | LAB-003 (🔴) |
| Jenazah, hutang, wasiat melebihi harta | Tampil penuh (−150 jt dari 100 jt; −60 dan −50 dari 100 jt); wasiat 200 jt dari 100 jt memuat "kelebihan Rp 166.666.667 hanya berlaku bila semua ahli waris setuju" | LAB-009, LAB-052, LAB-053 |
| Harta sebagian (sudah diterima) | Berfungsi; galat "melebihi tirkah bersih" tanpa angka | LAB-070 |
| Nama almarhum | 10.000 karakter diterima; lebar halaman 114.632 px; spasi saja diterima | LAB-018 |
| Tahun wafat | 5, 12, 1500, 2099 diterima; X1: `0001`, `9999`, `2100`, `-5` jadi 5; digit Arab-Indic ditolak diam-diam | LAB-037, LAB-095 |
| Jumlah anak | 30 anak ditambahkan tanpa batas (60 anak dihitung 3,7 detik); istri ke-5 ditolak dengan pesan mentah "ISTRI maksimal 4" di jalan kartu, di jalan penghitung tombol + mati tanpa keterangan | LAB-035, LAB-034 |
| Nama kasus | HTML, 300 huruf Arab, emoji: tersaring (maks. 80), tidak dieksekusi (lulus); dipotong tanpa kabar | LAB-045 |
| Impor berkas | Rusak/kosong/versi 9/skema salah ditolak tanpa macet, tetapi pesan mentah dan jauh dari tautan; berkas 12 MB dibaca penuh; X1: 10.000 anak diterima lalu `jalankan` menahan utas 3,9 detik, nama 1 juta karakter, 5 istri lolos impor | LAB-014, SEC-005, LAB-091 |
| Kotak isian angka Latihan | "1.000" dan spasi ditolak utuh | LAT-010 |
| `<script>`, `<img onerror>`, emoji, Arab, RTL override | Tampil sebagai teks di semua isian yang diuji (aman); tidak ada `dangerouslySetInnerHTML`/`innerHTML` di `apps/web/src` | lulus |
| Nama dengan karakter kontrol/RTL override/spasi | Tersimpan apa adanya (X1) | LAB-096 |
| URL rekaan | `#/hitung/xyz` membuka kasus lain; `#/k/<rekaan>` kini "Kasus tidak ditemukan" (beres) | LAB-015 |

### 6.3 Privasi dan data pribadi (PDP)

Sumber: S2 (katalog Supabase, hanya SELECT; kode `supabase/functions/**`; tanpa tulis) dan X1. Konteks: pengguna utama pelajar dan mahasiswa (sebagian di bawah 18 tahun), data kasus memuat nama keluarga, orang meninggal, dan nominal harta. Pagar akses sudah kuat (RLS aktif di 33 tabel; `unduh_data_saya` dan hapus akun cascade lengkap); yang kurang adalah dasar hukum, penyimpanan, dan batas.

| Butir | Temuan | Dampak PDP | Tindakan |
|---|---|---|---|
| SEC-012 🟠 | Hanya 3 dari 6 jenis persetujuan ditulis klien; `push`, `usia_18`, `kelas_berbagi_nilai` tak pernah dipanggil; tak ada gerbang usia | Tak ada bukti persetujuan push dan usia | Catat `push`; tanya usia sekali; blokir AMIN dan bagikan bila belum |
| SEC-013 🟠 | Kasus (nama, hubungan, nominal) disinkron sebelum dialog kebijakan dijawab; tak ada opsi "jangan simpan di server" | Data pihak ketiga ke server tanpa persetujuan | Tunda sinkron; sakelar simpan riwayat; anjuran nama samaran |
| SEC-014 🟠 | Tak ada retensi (`kirim_push`, `pemakaian_ai`, `log_kegiatan`, `percobaan_soal`, `pesan_amin`, `kasus_dibagikan`) | Pembatasan penyimpanan dilanggar | Cron retensi + jadwal tampil di Privasi |
| SEC-018 🟠 👀 | `pertanyaan` dan `kutipan` AMIN selalu ke penyedia luar negeri | Transfer data pribadi tanpa persetujuan eksplisit | Persetujuan AMIN dahulu; peringatan jangan tulis nama |
| PWA-004 + S2-010 🟠 | Google Fonts pada setiap kunjungan (IP dan user-agent tamu ke Google sebelum persetujuan) | Pelacakan pihak ketiga | Host font sendiri |
| SEC-006 🟠 | Peringkat dan push `peringkat_pekan` masih opt-out | Diperingkat tanpa setuju | `join profil where ikut_papan_peringkat` |
| SEC-002 + S2-009 🟠 | UUID dan catatan editor terbaca anon | Identitas akun tim terbuka | View publik tanpa kolom editorial |
| SEC-023 💡 | Persetujuan ikut terhapus saat hapus akun | Tak ada jejak akuntabilitas | Log hash tanpa data pribadi |
| SEC-008 🟡 | `atur_persetujuan` tanpa dedup dan `p_versi:999` diterima | Bukti persetujuan penuh sampah | Upsert per (user, jenis, versi) |
| SEC-025 🟠 👀 | Tab lain menulis kembali data sesudah Keluar | Data akun sebelumnya terlihat di perangkat bersama | `BroadcastChannel('keluar')` |
| LAB-096 🟡 | Nama dengan karakter kontrol/bidi tersimpan dan ikut tautan bagikan | Tampilan menipu di tautan | Bersihkan saat simpan |

### 6.4 Integritas e-learning (kuis, progres, XP)

Sumber: S2 (server), M1 (kode klien dan 55 materi), X1. Ringkas: **XP dan koin dihitung server dan tidak bisa dipalsukan lewat klien** (penulis hanya service role; `catat-percobaan` menilai ulang), tetapi **semua yang dipamerkan di luar XP (selesai, rekor, skor paket, streak) dipercaya dari klien**, dan kuisnya sendiri mudah diakali.

| Klaim | Kenyataan | Status | Butir |
|---|---|---|---|
| "XP dihitung server" | Benar untuk `percobaan_soal` dan `log_kegiatan`; streak bisa digeser lewat zona waktu | ⚠️ | SEC-016 |
| "Isi soal rahasia sebelum dikerjakan" | Kunci kuis di bundel dan REST publik; soal hitung dan `bank_soal` terbaca anon | ❌ | SEC-003 |
| "Kemajuan mengukur penguasaan" | Selesai = gulir ke dasar atau "Berikutnya"; jawaban inline tak tercatat | ❌ | BLJ-010, BLJ-009 |
| Progres dan rekor tepercaya | `progres_*` ditulis klien (tanggal masa depan mengunci baris); `localStorage` JSON polos | ⚠️ | SEC-017 |
| Kuis mengukur pemahaman | Kunci B 98% pada soal sulit; 3 pilihan pada 225 dari 227 soal; urutan tetap | ❌ | BLJ-018 |
| Kunci jawaban benar | K-4.3-3 berkunci "Ayah" padahal tak ada sisa | ❌ | BLJ-017 |
| Prasyarat urutan belajar | Terbaca hanya oleh pemeriksa konten, tak ditegakkan di UI | ⚠️ | BLJ-006 |
| Batas dan kuota | Jalur kuis tanpa batas laju; tulis tak berbatas; kuota AI hanya hitung sukses | ❌ | SEC-004, SEC-015 |
| Isi kuis informatif | Modul 1-9 ya; modul 10 dan 12-15 templat | ⚠️ | BLJ-021 |

### 6.6 Header keamanan di produksi (diuji 2026-12-12, `curl -I https://arifwaris.vercel.app/`)
| Header | Status | Dampak |
|---|---|---|
| Strict-Transport-Security | ✅ ada (2 tahun, preload) | HTTPS dipaksa |
| Content-Security-Policy | ❌ tidak ada (juga tidak lewat `<meta>`) | XSS yang lolos tidak dibatasi |
| X-Frame-Options / `frame-ancestors` | ❌ tidak ada | clickjacking: situs bisa dibingkai (mengonfirmasi X1-001 di produksi) |
| X-Content-Type-Options | ❌ tidak ada | MIME sniffing |
| Referrer-Policy | ❌ tidak ada (bawaan peramban) | URL hash ikut sebagai referrer ke pihak ketiga tertentu |
| Permissions-Policy | ❌ tidak ada | kamera/mikrofon/lokasi tidak dikunci |
| Cache-Control `sw.js`, `index.html`, manifest | ✅ `max-age=0, must-revalidate` | pembaruan SW tidak tertahan cache |
Saran: tambah blok `headers` di `vercel.json` (CSP dengan izin Supabase & Google Fonts, `frame-ancestors 'none'`, `nosniff`, `strict-origin-when-cross-origin`, Permissions-Policy minimal). Domain `arifwaris.com` belum resolve.

### 6.5 Uji perusakan: yang terbukti aman

Sumber: X1 (browser dev `127.0.0.1:5175`, 11 jenis isian disapu) dan S2 (katalog). Ini bukan temuan, tetapi bukti pagar yang bekerja; jangan dilonggarkan saat memperbaiki butir lain.

| Uji | Hasil | Status |
|---|---|---|
| Semua kunci `arif-waris:*` diisi `{bad json`, lalu 15 rute disapu | Tanpa galat dan tanpa layar putih; semua rute terisi | ✅ lulus (TC-X1-01) |
| Kunci diisi `null`, `[]`, `{}`, `"x"`, `123`, `1e999`, `true`, `[[]]`, lalu 14 rute | Pulih tanpa galat | ✅ lulus (TC-X1-02) |
| Impor berkas dengan `__proto__` di tingkat atas; kunci orang `__proto__`/`constructor` | Ditolak ("Bagian graf rusak") / diterima tanpa mencemari (`({}).polluted` tetap `undefined`; 👀 id `__proto__` sampai Hasil belum diuji) | ✅ lulus (TC-X1-03) |
| Nama `<img onerror>`, `<script>`, `<svg/onload>`; pencarian Glosarium, FAQ, Rujukan, Tanya-Jawab; URL | Tampil sebagai teks; `alert` 0 kali; tak ada `img[src=x]` atau `svg[onload]` di DOM; tak ada `innerHTML` di `apps/web/src` | ✅ lulus (TC-X1-04) |
| ReDoS pada pencarian | Semua ±350 ms (jeda uji) | ✅ |
| Spam klik 20-30× pada Mulai, pintu, jenis kelamin, Lanjut | Satu entri riwayat; langkah tak terlompati | ✅ |
| Back berkali-kali di wizard | Penjaga "Isianmu belum selesai" (alertdialog, fokus ke "Lanjut mengisi") menahan, tanpa galat | ✅ |
| 360 px, 15 rute | Tanpa gulir mendatar | ✅ |
| URL rekaan `#/k/`, `#/belajar/99-99`, `#/rujukan/R99-999`, `#/lab/contoh/`, `#/latihan/kuis/` | Pesan "tidak ditemukan" jelas (kecuali `#/hitung/<id>`: LAB-015) | ✅ |
| 5 istri di mesin | `PERLU_INPUT` "melebihi batas 4" | ✅ (impor meloloskan: LAB-091) |
| `jalankan` 3/30/300 anak | 3/1/7 ms | ✅ (10.000 anak 3,9 s: SEC-005) |
| Anon membaca tabel pribadi; pengguna membaca baris pengguna lain | RLS menolak; semua policy `user_id = auth.uid()` | ✅ (TC-S2-01, 02) |
| `atur_peran_email`, `daftar_peran`, `segarkan_ringkasan_bank` oleh non-admin | Ditolak `peran_saya() is distinct from 'admin'` | ✅ (TC-S2-03) |
| `unduh_data_saya` dan `nilai_pesan_amin` memuat data orang lain | Difilter pemanggil / `c.user_id = auth.uid()` | ✅ (TC-S2-04, 05) |
| `atur_persetujuan` jenis liar; `cari_soal` jumlah/benih/label liar | CHECK 6 jenis; dibatasi 1..200, benih 1..200, label 50 | ✅ (TC-S2-06, 07) |
| Badan AMIN raksasa; galat internal bocor | 32 KB dibaca bertahap, auth dulu; kode galat generik (`kirim-push` hanya setelah gerbang rahasia) | ✅ (TC-S2-08, 09) |
| `pnpm materi:cek` pada 55 berkas | 0 galat, 39 peringatan durasi; kode `R..-..` tak bocor di prosa; angka contoh 25 pelajaran cocok KB | ✅ (TC-M1-01, 02, 04) |

---

## 7. Matriks Buka-Tutup (dialog, laci, panel)

Kolom: Esc menutup · fokus kembali ke pemicu · fokus terperangkap/latar `inert` · scrim menutup nav dan pelampung.

| Komponen | Esc | Fokus kembali | Perangkap fokus / `inert` | Scrim | Catatan | Butir |
|---|---|---|---|---|---|---|
| Lembar Bagikan | ✅ | ✅ | fokus awal "Tutup" | ✅ | Contoh yang benar | HSL-017 |
| Dialog "Hapus Suami?" (baris wizard) | ⚠️ hanya bila fokus di dalam | ❌ BODY | ❌ Tab keluar ke tombol belakang | n/a | Terlalu berat untuk baris kosong | LAB-020 |
| Dialog Kasusmu: Beri nama, Hapus | ✅ | ❌ BODY | ❌ (dialog di dalam kartu) | ❌ hanya menutup satu kartu | Dirender di dalam `<li class="lab-berkas">` | LAB-020, VIS-001 |
| Dialog "Buka kasus ini?" (riwayat) di 390 | ✅ | ? | ❌ | ❌ tertutup nav bawah | Tombol tak terjangkau sentuhan | VIS-001 |
| Dialog "Hapus semua yang sementara" | ? tidak dijalankan | ? | layar penuh, jelas | ✅ | Menyebut jumlah dan bahwa yang tersimpan aman | (L3b) |
| Dialog "Pilih madzhab" | ❌ di 390 | ❌ BODY | ❌ nav/pelampung terang di atas scrim | ❌ | Fokus tetap di BODY saat dibuka | VIS-005, HSL-026 |
| Modal orang (ketuk nama) | ✅ | ❌ BODY | ? | ✅ | | HSL-017 |
| Lapisan "Langkah demi langkah" | ✅ | ❌ BODY | ❌ latar tanpa `inert` (👀) | ✅ | | HSL-017 |
| Pohon layar penuh | ✅ | fokus ke tombol tutup | gulir terkunci | ✅ | Baik; tanpa `@media print` | |
| Panel inline Periksa ("Ubah sesuatu", "Ubah") | ❌ | ❌ BODY | n/a (bukan dialog) | n/a | Tombol pemicu hilang | PRK-004 |
| Dialog janin "Janin Ibu dari siapa?" | ✅ membatalkan tetapi model tak sinkron | ❌ BODY | ? | ✅ | "Ya" tetap tertanda | LAB-023 |
| Dialog penjaga "Tinggalkan Lab Hitung?" | ? | ? | bersaing dengan popover tur | ? | Muncul untuk kasus yang sudah tersimpan | LAB-031 |
| Panel notifikasi | ? | ? | ? | ❌ tanpa scrim, celah 0 dengan nav | Sempat transparan | VIS-005 |
| Tur (popover) | Esc di `document` | ❌ | ❌ tanpa `aria-modal`/perangkap | klik tirai = selesai selamanya | | BRD-012 |
| Kuis: penjaga keluar | n/a | n/a | n/a | n/a | Ada, tetapi muat ulang/tutup tab menghapus sesi | LAT-002 |
| Dialog Bagikan (tautan, akun) | tidak diuji | tidak diuji | tidak diuji | tidak diuji | Butuh login | bagian 11 |

Saran: **satu komponen dialog** (portal ke `body`, `inert` pada latar, fokus kembali ke pemicu, Esc selalu menutup, scrim di atas nav dan pelampung) menutup sebagian besar baris di atas sekaligus.

---

## 8. Copywriting: Sekarang → Usulan (pilihan terpenting)

Register usulan: "kamu" untuk pengguna, "kami" untuk tim, kalimat pendek, tanpa kata lisan, boleh hangat tetapi tidak gaul. Daftar penuh 162 butir ada di `temuan/C1.md`.

### 8.1 Teks yang paling perlu diganti

| # | Di mana | Sekarang | Usulan | Asal |
|---|---|---|---|---|
| 1 | FAQ privasi | "Tidak. Semua hitungan berjalan di perangkatmu. Kasus disimpan otomatis di browser ini saja..." | "Hitungan berjalan di perangkatmu. Bila kamu masuk dengan Google, kasus yang kamu simpan ikut tersimpan di akunmu; saat kamu membagikan tautan atau memakai AMIN, bagian yang terkait dikirim ke server." | C1-150 |
| 2 | Kanal lapor | tautan ke `NAMA-ORG/arif-waris/issues` | URL sungguhan atau formulir di aplikasi | C1-102 |
| 3 | Layar galat mesin | "Waduh, ada yang nggak beres di mesin hitungnya" | "Maaf, perhitungan tidak bisa diselesaikan." | C1-061 |
| 4 | Validasi wizard | "Bentar, masih ada yang perlu diisi" | "Masih ada yang perlu diisi." | C1-062 |
| 5 | Impor | "File-nya nggak bisa dibuka: {pesan}" | "Berkas tidak bisa dibuka. Pastikan berkas disimpan dari aplikasi ini." | C1-063 |
| 6 | Dialog penjaga | "...tersimpan di Riwayat hitung, jadi bisa dilanjutkan lewat menu ArifLab." | "Isianmu tersimpan di Kasusmu. Buka Lab Hitung kapan saja untuk melanjutkan." | C1-105 |
| 7 | Nama fitur | ArifLab / Lab Hitung / Lab / Hitung kasus / Mulai hitung | **Lab Hitung** | C1-001 |
| 8 | Kasus tersimpan | Riwayat hitung / Riwayat / Kasusmu | **Kasusmu** | C1-002 |
| 9 | Pesan kunci wizard | "Pilihan Ya atau Tidak belum dipilih." (pada kontrol yang tak ada) | "Tidak ada saudara kakek? Biarkan 0, lalu lanjut." (dan perbaiki LAB-001) | L1-001 |
| 10 | Utang | "Hutang" (35x) / "utang" (6x) | "utang" | C1-004 |
| 11 | Wafat | "meninggal" (Lab, 80x) vs "wafat" (materi, 376x) | "wafat" | C1-006 |
| 12 | Langkah | "buka langkah Kewajiban" / "langkah Ahli waris" | "buka langkah Harta" / "langkah Keluarga" | C1-103, C1-104 |
| 13 | Rujukan | "Klaim fikih ... dikelompokkan per bab KB", chip "Bab 5" | "Aturan di aplikasi ini yang berdasar pada dalil jenis ini, dikelompokkan menurut pokok bahasan." | C1-036, C1-153 |
| 14 | Materi | "KB menjelaskan hikmah rasio 2:1..." | "Kitab rujukan menjelaskan hikmah rasio 2:1..." | C1-154 |
| 15 | Panel KHI | pengantar "Pengadilan Agama memakai KHI..." (tanda "hukum positif" tersembunyi) | Lencana tetap: "KHI = hukum positif, bukan fikih. Tidak ada hasil hitung KHI di sini." | C1-157 |
| 16 | Madzhab non-Syafi'i | kaki "Hasil ini menurut madzhab Syafi'i." walau hero Hanbali | nama madzhab aktif | L2-020 |
| 17 | Bagikan | "Alasan tiap bagian: buka tautan hasil." (tanpa tautan) | tambah tautan, atau "bisa dilihat di Arif Waris" | C1-120 |
| 18 | Lencana draf | "Draf, menunggu pengecekan tim keilmuan." di setiap modal dan pelajaran | satu pernyataan di Tentang; lencana hanya pada butir yang benar-benar belum diperiksa | C1-156 |
| 19 | Kata "mode" | "Mode Belajar" (= tebak dulu), "Mode latihan/ujian", "Mode fokus" | "Tebak dulu", "Latihan santai / Ujian berwaktu", "Layar penuh" | C1-027 |
| 20 | Soal acak | 5 nama | "Soal hitung acak" dan "Kuis acak" | C1-013 |
| 21 | Uang ringkas | "Rp 240 jt", "Rp 10,37 M" | "Rp 240 juta", "Rp 10,37 miliar" | C1-046 |
| 22 | Hero Lab | "Ruang buat nyoba simulasi... Masukin kasusnya" | "Ruang untuk mencoba simulasi hitung waris. Masukkan kasusmu, ikuti langkahnya, dan lihat alasan tiap angkanya." | C1-073 |
| 23 | Judul "Mulai hitung" ganda | ubin dan aksi sama | judul "Hitung kasus keluargamu", aksi "Mulai" | C1-106 |
| 24 | Tombol modal | "Oke, paham" (tombol berbingkai) | tautan teks "Tutup" | C1-117 |
| 25 | PERLU_INPUT | "Apakah masih hidup saat pewaris wafat? Jika hilang → mafqud (bab 13b)." | "Kami perlu tahu apakah Ayah masih hidup." + tombol langsung ke bagiannya | L2-066 |
| 26 | Madzhab non-Syafi'i radd | "belum dikaji untuk madzhab Maliki: R09-7" | "Pembagian sisa (radd) belum tersedia untuk madzhab Maliki." | L2-018 |
| 27 | Sapaan HP | "Siap eksplorasi faraidh?" | "Siap belajar membagi warisan (faraidh)?" | C1-059 |
| 28 | Nama aplikasi | `<title>` dan manifest "Kalkulator Waris" | "Arif Waris" | C1-096 |

### 8.2 Glosarium istilah UI (satu kata per konsep)

Lab Hitung · kasus · Kasusmu · wafat · utang · almarhum/almarhumah (UI), pewaris hanya sebagai peran · biaya pengurusan jenazah (tajhiz) · Modul > Pelajaran · berkas kasus ("Simpan berkas", "Buka berkas") · saudara laki-laki kandung / saudari kandung · seayah / seibu · penyebut bersama (asal masalah) · bagian pasti (fardh) · saham · selisih pembulatan · hari beruntun · XP (poin) · koin (jatah tanya AMIN) · Banding madzhab · KHI (hukum positif, bukan fikih) · ustadz · browser · "Atur ulang" (progres) / "Kosongkan" (isian) / "Hapus" (data) · Selesai · Lanjutkan (aksi) / Berikutnya (halaman) · mengapa · tetapi · jika · Rp 120.000.000 · langkah. Tabel penuh 28 konsep ada di `temuan/C1.md` bagian "Glosarium istilah UI usulan".

---

## 9. PWA dan Aplikasi: Daftar Cek

Dasar: pembacaan kode (K1) dan **uji di build produksi `localhost:4173` (G1)**. Luring sungguhan, pemasangan nyata, dan Lighthouse belum dijalankan (bagian 11).

| Cek | Status | Butir |
|---|---|---|
| Manifest ada dan tertaut | ✅ terbaca dan sah (start_url `./`, scope `./`, standalone) | PWA-005 |
| Manifest memakai path mutlak (sah di URL berpath dalam) | ❌ relatif; di `/a/b/` jadi HTML 200 | PWA-010 |
| Nama manifest sama dengan merek ("Arif Waris") | ⚠️ "Kalkulator Waris", **sengaja** pada build bermerek samaran (`terjemah.ts:23`); manifest statis tak mengikuti mode merek | PWA-005 |
| Ikon 192 dan 512, ikon maskable dengan zona aman | ✅ **G1 membantah** temuan lama: latar penuh sampai tepi, glyph di dalam zona aman 80% | PWA-005 |
| Ikon dan manifest ikut cache luring | ❌ tak ada di cache setelah kunjungan ke-2 | PWA-002 |
| `viewport-fit=cover`, safe-area, tidak mengunci orientasi | ❌ CSS safe-area ada tetapi tanpa `viewport-fit=cover` (nilainya selalu 0); `orientation: portrait` | PWA-005 |
| Dua `theme-color` (terang/gelap) | ❌ satu (`#0a2326`) | PWA-005 |
| `meta description`, `og:*`, `apple-touch-icon` 180 | ❌ | PWA-005 |
| Service worker terdaftar | ✅ (scope `/`, `activated`; hanya build produksi) | PWA-001 |
| Precache aset inti saat install | ❌ kunjungan 1: `caches` kosong, tanpa controller | PWA-002 |
| Offline pada kunjungan pertama | ❌ | PWA-002 |
| Offline setelah kunjungan kedua (semua rute hash) | ✅ 15 entri; satu chunk melayani semua rute (luring sungguhan belum diuji) | PWA-002 |
| Halaman cadangan/indikator luring | ❌ | PWA-002 |
| Pembaruan versi dengan prompt "muat ulang" | ❌ (`skipWaiting` + `claim` diam-diam; tanpa `controllerchange`/`vite:preloadError`/`update()`) | PWA-001 |
| Galat muat chunk lama setelah deploy | ⚠️ premis chunk lazy per rute **dibantah**; sisa risiko: `import('./Aplikasi')` tanpa try/catch → `#akar` kosong (👀 butuh dua build) | PWA-001 |
| Cache lama dibersihkan | ❌ nama cache tetap, aset ber-hash lama menumpuk (±3,4 MB per deploy) | PWA-006 |
| Respons fallback HTML tak dikunci sebagai aset | ❌ 👀 bergantung host | PWA-011 |
| Kerangka muat saat JS belum jalan, `<noscript>` | ❌ `noscript` = null | PWA-003 |
| Font tersedia offline dan tidak bocor IP | ❌ Noto Kufi dari Google Fonts, `<link>` memblokir render | PWA-004 |
| Ukuran bundel awal wajar | ❌ ±770 KB gzip JS, dua chunk >500 KB | PWA-007 |
| Judul dokumen per rute | ❌ "Kalkulator Waris" di semua rute | PWA-008 |
| Rute hash tak dikenal memberi pesan | ⚠️ `#/tidak-ada` diam-diam ke Beranda | PWA-009 |
| Header cache aset ber-hash `immutable` | ❌ semua `no-cache` | PWA-012 |
| Push: payload non-JSON tidak merusak notifikasi; tautan dibatasi origin | ❌ (hanya kode) | PWA-006 |
| Tombol "Pasang aplikasi" kontekstual + petunjuk iOS | ⚠️ ada tetapi di lonceng notifikasi, tanpa petunjuk iOS | PWA-002 |
| Tanpa scroll horizontal di 375 px, konsol bersih, gambar berukuran | ✅ | |
| Nav utama terbaca di tablet potret (PWA terpasang) | ❌ | VIS-002 |
| Kasus tersimpan tetap ada saat mode privat/penuh dengan peringatan | ❌ | LAT-008 |

---


## 10. Yang Sudah Berjalan Baik ✅

| Bagian | Hasil uji |
|---|---|
| **Angka mesin** | 22 dari 24 kasus KB 16 yang bisa dimasukkan tepat (ashl, 'aul, radd, tashih, akdariyyah, musyarrakah, jadd wal ikhwah, qarib masy'um); M1-M12 munasakhat cocok; TC-B44 tepat di satuan 1, 100, 1000 dengan selisih dilaporkan terpisah; perbedaan madzhab K05-1 dan K07-1 benar |
| **Satu sumber angka** | Daftar, pohon, tabel, langkah, modal, dan pesan Bagikan sama untuk B01, B05, B07, B12, B44 |
| **Penjelasan** | Kotak/potong sebagai gambaran konkret, jembatan antartahap, "Terhalang oleh Ayah." jelas, modal per orang terbuka di tempat, narasi (963 kunci) bersih dari kata gaul |
| **Wizard** | Pertanyaan ramah dan pendek; alasan "hamil" disebut; "Salin pertanyaan untuk keluarga"; peringatan wasiat 1/3; muat ulang memulihkan langkah; stepper tak bisa melompat; "Ubah sesuatu" terarah di Periksa |
| **Aman dari XSS** | HTML, `<script>`, emoji, Arab, RTL override tampil sebagai teks di semua isian yang diuji; tidak ada `innerHTML`; nama kasus tersaring |
| **Tata letak** | Tidak ada luapan horizontal halaman di 360/390 pada 20 rute dan di 1440-360 pada Hasil; G-06 beres |
| **Server** | Semua tabel RLS aktif, fungsi definer ber-`search_path`, penulis XP/koin hanya service role, slug tautan acak 16 karakter, kunci rahasia tidak ada di bundel |
| **Ketahanan dan privasi server (S2, X1)** | Penyimpanan rusak (JSON tak valid, tipe salah, `null`, `1e999`) tak membuat layar putih di 15 rute; tanpa XSS pada 8 payload; ReDoS nihil; RLS di 33 tabel, fungsi admin mengecek `peran_saya()`, `unduh_data_saya` memuat semua tabel pengguna, hapus akun cascade lengkap; AMIN: auth sebelum baca badan, batas 32 KB, uang muka koin mengunci baris, kegagalan AI mengembalikan koin; tidak ada analitik atau pelacak di bundel selain Google Fonts. Rincian di 6.5 |
| **Materi (M1)** | `pnpm materi:cek` 0 galat; tak ada kode `R..-..` bocor di prosa; hitungan 25 pelajaran dihitung ulang cocok KB (9-2 musyarrakah, 10-4 akdariyyah, 6-3 radd, 10-2 muqasamah); umpan balik per pilihan modul 1-9 menunjuk bagian yang tepat; placeholder video tidak dirender; penjaga keluar kuis, mode ujian bertimer, "ulangi yang salah" tak mengubah nilai terbaik |
| **Latihan** | Tangga bantuan, umpan per kolom, kartu soal hanya kode + tingkat, penjaga keluar kuis |
| **Belajar** | Aritmetika dan rujukan hadits pada 8 pelajaran cocok KB; 1-1 sangat baik (konkret dulu) |
| **Kasus khusus** | Haml, mafqud, khuntsa, gharqa serentak dihitung dan diberi label "sebagian ditahan" lewat impor; dialog "Bayinya sudah lahir?" informatif |
| **Pesan** | Galat jaringan akun menenangkan ("Data di perangkat ini tetap aman"); tautan `#/k/` rekaan memberi pesan jelas |
| **Bagikan** | Lembar Bagikan: fokus awal, Esc, kembali ke pemicu benar; sembunyikan nominal menyeluruh |
| **Hitungan skala besar dan kondisi (L4)** | 66 orang (4 istri, ayah, ibu, 60 anak) cocok hitungan tangan, 3,7 detik; 'aul 12→13; Hanbali nenek 1/6 dengan penanda "berbeda dari Syafi'i"; beda agama beralasan satu kalimat; pembulatan Rp 1.000 dan sisa cocok; harta sebagian memvalidasi melebihi; madzhab bertahan setelah Ubah data; muat ulang memulihkan 13 bagian; dialog hamil menjelaskan maksud; pesan "Masih 3 bagian, lanjutkan dari Anak dari Ibu." menunjukkan jalan |
| **Gaya Logivo di alur utama (G2)** | Beranda, Lab, wizard, Hasil, Kasusmu, Belajar, Materi, Latihan, Rujukan, dialog satu bahasa (hero teal, panel putih, pill hitam, Parkinsans); tema terang konsisten (`color-scheme: light`); font lokal dimuat tanpa internet; token terpusat di `token.css`; tanpa emoji di teks tampil pada 20 rute; tanpa luapan horizontal di 15 rute pada 390; tanpa kode teknis di 20 rute |
| **Perjalanan persona (W1)** | Semua angka tiga persona cocok hitung tangan dan Tabel 7-8 artikel (Rp 198.333.333 dsb.; sisa pembulatan Rp 2 dilaporkan); kartu "Bagianmu, sebagai anak laki-laki" menjawab "saya dapat berapa"; ahli waris mayit ke-2/ke-3 tersusun otomatis dan Periksa menyaring yang wafat lebih dulu; muat ulang mempertahankan kasus; impor menghasilkan hasil identik; T1 selesai 4 klik; petunjuk bertahap dan XP "+8 kalau tanpa petunjuk" di Latihan; panel "Yang dibagi" menyusun harta bersih dengan jelas |
| **PWA di build produksi (G1)** | SW terdaftar hanya di produksi; setelah kunjungan ke-2 aset inti masuk cache dan semua rute hash jalan (satu chunk); `modulepreload`, render ±300 ms dari cache; konsol bersih, tanpa scroll horizontal di 375 px, tanpa gambar tanpa ukuran; ikon maskable aman; font Parkinsans dan Host Grotesk di-host sendiri; pesan "tidak ditemukan" untuk kasus dan pelajaran rekaan |
| **Belajar dan pintu cepat (B4)** | Pintu cepat tak buntu pada semua variasi; "Lanjutkan" di Belajar dan progres 1/4 tahan muat ulang; pesan galat wizard untuk kartu lain jelas ("Keadaan Nenek (dari ayah) belum dipilih"); tebak-dulu + "Lihat jawabannya" sebelum contoh; widget "Coba sendiri" dan tabel hasil dari mesin yang sama (angka cocok KB); umpan balik per pilihan sangat informatif; tanpa luapan horizontal di 390; klik ganda di kuis tak merusak |
| **Cek ulang v1 (R1)** | Alasan beda agama muncul dan radd benar (TC-B45: saudari menerima Rp 240.000.000); Esc di Hasil menutup hanya lapisan teratas dan modal orang tampil di atas layar penuh pohon; menu simpul lewat keyboard: Esc menutup, fokus kembali, item 44 px; hapus Istri yang punya anak diberi dialog konsekuensi; G-08, V-13, K-29 sudah beres; halaman pendukung tanpa scroll horizontal di 360 |
| **Sinema dan tabel (H1)** | Angka sinema = kartu = tabel Hasil sampai rupiah di KB 16 #1 (nominal), #5, #9, #15 dan M2; pola tanya → aturan → hitung → jembatan jalan di dasar, 'aul, radd, hajb; narasi menjawab "mengapa" ("kekurangan ditanggung bersama", "sisa dikembalikan", wasiat 1/3 dan ijazah); gerak dikurangi dihormati (`useGerakDikurangi`); 25 kali buka-tutup dengan putar otomatis tanpa kebocoran elemen atau memori (45,8 → 46,3 MB); Esc menutup panel "Lainnya" lalu dialog; bilangan 19 digit tetap eksak; `TabelLatihan` benar secara semantik (`scope`, `aria-label` tiap sel, kolom nama lengket, penjaga "Tinggalkan Lab Hitung?"); "Tampilkan semua" di mode Teks memberi halaman teks terstruktur bagi pembaca layar |
| **Pohon keluarga (P1)** | Tata letak deterministik dan tak tumpang tindih untuk 41 dan 62 simpul; cincin pernikahan dan cucu "Terhalang" lengkap alasan; total munasakhat 3 lapis Rp 1.200.000.000 persis; layar penuh: fokus awal ke Tutup, Esc menutup dan mengembalikan fokus ke pemicu, modal orang di atas pohon, roda tak menggulir halaman; menu simpul wizard lewat keyboard lengkap dan Hapus berkonfirmasi; nama berisi `<script>`, Arab, emoji dilepas tanpa XSS; Tur, Bagikan, Putar aliran ×15-20 tak menumpuk dialog; hapus di Kasusmu berkonfirmasi |

---

## 11. Yang Belum Diuji

| Yang belum diuji | Kenapa | Yang dibutuhkan |
|---|---|---|
| **W1: persona end-to-end**: **sudah dijalankan sebagian** (tiga persona, tamu, T1-T3 selesai, bagian 3) | Belum: (Belajar satu materi sudah diuji B4: 1-1 dan 5-1 di 390); simpan/beri nama lalu buka lagi dari Kasusmu; Back/forward berulang di tengah wizard awam; 360 dan 768; animasi dan penghitung di tab depan (agen memakai tab latar); peserta nyata untuk SUS asli | Putaran pendek khusus W1 dan sesi peserta nyata |
| **G1: PWA di build produksi**: **sudah dijalankan sebagian** (`localhost:4173`, bagian 5.9 dan 9) | Belum: luring sungguhan (mode pesawat, fetch Supabase saat luring, indikator luring; server bukan milik G1 dan SW tak mau terdaftar di origin lain), skew dua build (PWA-001), pemasangan nyata, tampilan standalone, Lighthouse, push (VAPID), waktu muat 3G (tanpa throttling) | DevTools Network offline atau server sendiri yang bisa didaftari, dua build berurutan, Chrome Android/iOS, Lighthouse CLI |
| **S2/M1/X1 (sisa)** | S2: konfigurasi Auth produksi, isi teks kebijakan privasi (SEC-018 👀), beban tulis besar (SEC-015; dilarang menulis ke produksi), konsumen `progres_*` untuk predikat (SEC-017 👀). M1: penilaian server atas `indeksPilihan` dan penolakan progres palsu (butuh akun); fallback "Dalil" bila `cariRujukan` gagal; hanya 8 dari 55 pelajaran dibaca penuh, 15-4 (KHI) belum dibaca untuk label "hukum positif, bukan fikih". X1: tautan bagikan berisi data server, kebocoran lintas akun nyata (SEC-025), render Hasil 1.000+ orang, IndexedDB `konten/cache.ts` dirusak, dialog tambah orang dengan payload, kuota IndexedDB, XSS materi dari konten server (hanya dibaca: tak ada `innerHTML`); header produksi Vercel belum dicek | Akun uji dan branch Supabase; browser pada build produksi |
| Akun Google: Kasusmu tersimpan di akun, Dialog Bagikan (tautan), kasus dibagikan hanya-baca, hapus akun, opt-in Peringkat, AMIN, koin | Uji hanya sebagai tamu | Akun uji, atau persetujuan pemilik |
| Konfigurasi Auth produksi (redirect URL, penyedia email, rate limit, password bocor) | Tak terbaca lewat alat yang diizinkan | Akses dasbor Supabase Auth |
| Freeze akibat angka 150.000 digit lewat kasus dibagikan (SEC-005) | X1 sudah membuktikan 10.000 anak = 3,9 detik lewat impor berkas; jalur tautan bagikan dan angka 150.000 digit belum | Uji dengan kasus berukuran besar di build lokal |
| TC-B01..B24 satu per satu lewat wizard (L1) | Waktu; L1b memasukkan 9 kasus lewat jalur penghitung | Daftar kasus + waktu |
| **B4: kuis dan Belajar**: mode ujian kuis (timer 1 menit), pelajaran tengah selain 1-1 dan 5-1, tampilan 1440 pelajaran, XP/predikat server (tamu tidak punya XP), kuis acak dan soal hitung terkait; wizard sampai Hasil pada variasi "Belum tahu"; "Ubah data" dari Hasil kasus wizard dengan kakek dijadikan wafat (diturunkan dari logika) | Batas ±220 aksi B4; tamu | Putaran lanjutan B4 dengan akun uji |
| Gharqa di tengah rantai (MG1-MG7), dzawil arham lewat wizard, cicit (B18), TC-B43, B50, B51 hasil | Model Kasus tak punya tempatnya; wizard buntu | Perbaiki LAB-001 dan HSL-010 dulu |
| Cetak sungguhan dan PDF | Tidak ada `@media print` | Implementasi cetak |
| 47 dari 55 pelajaran; `[[#n]]` di semua pelajaran | K1 hanya mengambil 8 pelajaran | Tes otomatis `[[#n]]` |
| `UbinModulBank`, `PapanKuis`, `RiwayatSoal`, `DropdownCentang`, `LonceNotifikasi`, `SumberNotifikasi` | Dibaca sebagian atau tidak | Pembacaan lanjutan |
| Layar render untuk teks C1 (apakah kata gaul benar tampil, "M.H..", bidi, ukuran di 360) dan FAQ/diksi terbitan live | C1 hanya membaca snapshot bawaan | Browser pada build terbaru + portal diksi |
| Lebar 360/390/768/1024 untuk: Kasusmu 768/1440, Periksa 768, wizard/pohon layar penuh 360, Hasil penuh 1024, FAQ/Glosarium/Privasi layar penuh, grid 1024 Awal Lab, Tur singkat | Sapuan V1 dan L3b tidak sampai | Sapuan lanjutan dengan screenshot |
| Berkas impor 10 MB, jaringan mati, klik ganda terukur, Tab-trap penuh | Event Tab sintetis tidak memindahkan fokus | Uji manual keyboard |
| Pembaca layar nyata (NVDA/VoiceOver) | Tidak tersedia | Uji dengan pembaca layar |
| Menu aksi per simpul pohon, mata uang dan emas, gharqa/mafqud/khuntsa penuh lewat jalan penghitung (L4) | **Klik tak mengenai simpul sudah dijelaskan R1: LAB-079** (`pointer-events:none`); menu hanya teruji lewat `.click()` JS dan keyboard; mata uang tidak ada di UI; gharqa dan mafqud milik L3 | Ulangi dengan klik nyata dan ketukan 360 setelah LAB-079 diperbaiki |
| Butir v1 yang butuh akun masuk atau perangkat: V-01, K-26, X-06 (dialog Keluar), K-15 lintas tab; M-06 (keyboard HP) dan S-21 (berkas dari WhatsApp); PWA terpasang di jendela 900-1300 (G-03) | R1 hanya tamu dan tanpa perangkat sungguhan; sebagian dibaca dari kode | Akun Google uji, Chrome Android/iOS |
| TC-B46 (pembunuh), B48-B52 lewat hasil; TC-R1-02..04 (menu Istri/Anak, Ubah, Hapus) dengan klik asli | Mekanisme sama dengan TC-B45 yang lulus (R1); klik asli terhalang LAB-079 | Uji ulang setelah LAB-079 |
| Screenshot 390 untuk Belajar, Glosarium, Rujukan detail, Materi, `#/k/`; artikel `#/tanya-jawab/<slug>`; `PilihanMenunggu` (PeriksaCerita); dialog Bagikan/Madzhab/Keadaan; panel AMIN terbuka; Peringkat dan Riwayat kosong sesudah masuk; lebar 360/768/1024 untuk gaya (G2) | Panel browser tidak tampil saat memotret; hanya probe terukur; butuh login atau data khusus | Sapuan lanjutan dengan screenshot dan akun uji |
| Banding madzhab Maliki/Hanafi lebih luas, R04-6 Hanafi (HSL-008) | Butuh keputusan peninjau fikih | Keputusan tertulis di KB 18 |
| **H1: Sinema (sisa)** | Bunyi suara id-ID sungguhan (ejaan "fardh", "'aul", simbol ×/÷/=, "34.285.714" dibaca bilangan atau desimal; peramban uji 0 suara); rekam video (dialog "Bagikan tab", ukuran nyata, `.webm` di iPhone/WhatsApp; HSL-044 dihitung dari konstanta); cetak dan salin tabel (tak ada fitur, HSL-019); tabel jami'ah di Periksa (`/langkah/4` mengalihkan ke langkah 3 pada kasus buatan); kasus musyarrakah, akdariyyah, haml, dzawil arham, gharqa di Sinema; 768; pembaca layar nyata; layar sentuh dan tombol Kembali Android sungguhan (HSL-052 diuji dengan `history.back()`) | Chrome Windows/Android dengan "Google Bahasa Indonesia", Safari iOS; perangkat sentuh; NVDA/VoiceOver |
| **P1: Pohon (sisa)** | 1440 dan Tab sungguhan sampai ujung di 360/390 untuk pohon; pinch dan sentuh nyata (HSL-087 dari kode); foto orang di simpul (tak ada fitur); kontras simpul "Terhalang" dan "Tidak menerima" (tak diukur numerik); ekspor video (`rekamVideo.ts`); kinerja nyata 60 anak (screenshot dua kali timeout 5 dtk, dialog "Tinggalkan Lab Hitung?" ±2 dtk; belum diprofil); halaman bergantung login (Peringkat, sinkron akun); menyisir tiap materi untuk blok pohon, Beranda ContohHidup, Kasusmu mini di 360 | Profil kinerja, perangkat sentuh, akun uji. P1 mengaku target ±120 temuan tidak tercapai: status BELUM HABIS |
| `docs/qa/test-case.md` kolom hasil | Katalog tidak memuat kolom isian; hasil per TC ada di bagian 2 tiap berkas temuan | (Opsional) salin hasil per TC |

---

## 12. Data Uji yang Perlu Dibersihkan 🧹

Semua uji dilakukan sebagai tamu. Tidak ada agen yang menulis ke Supabase (S1 dan S2 hanya SELECT ke katalog, S2 juga `get_advisors`; ada satu SELECT `cron.job` yang menampilkan rahasia, lihat catatan di awal).

| Jenis data | Di mana | Rincian |
|---|---|---|
| Kasus uji di `localStorage` browser | origin `localhost:5173-5176` (profil browser panel) | L1: kasus wizard "Muhammad..." beserta variasi nama 10.000 karakter; L1b: TC-B01..B24 harta Rp 2.400.000; L2: kasus `qa-*` (sudah dihapus agen); L3/L3b: berkas impor M1-M12 dan kasus khusus (haml, mafqud, khuntsa, gharqa) tersimpan di Kasusmu, terlihat "16 kasus" dan masih tertinggal; V1: kasus "Istri, Ibu, 2 Kakak/adik laki-laki kandung" di riwayat |
| Kunci lain `localStorage` | sama | `arif-waris:riwayat`, `kasus`, `tersimpan`, isian soal, progres latihan; kuis diuji tanpa login |
| Preferensi | sama | Bahasa dikembalikan ke Indonesia oleh V1 dan L3b; tur "sudah dilihat" mungkin tersimpan |
| Berkas fixture | scratchpad agen L3 (`kasus/*.json`), di luar repo | Boleh dibuang |
| Kasus uji W1 | `localStorage` dan IndexedDB, origin `localhost:5173` | Kasus awam (ayah wafat, harta 750 jt), T1, T2, 3 mayit, impor; IndexedDB tidak dikosongkan antarpersona sehingga kasus awam masih tampak di Kasusmu |
| Kasus uji B4 | `localStorage` origin `127.0.0.1:5173` (origin terpisah dari `localhost` agar agen lain aman) | Kasus wizard "Kasus keluarga sungguhan" (harta Rp 240 jt) dan pintu cepat; progres-belajar 1-1 (selesai:true tanpa dibaca) dan jawaban kuis 1-1 dan 5-1; predikat kuis "Cukup" lokal; tur "Empat langkah" dilewati |
| Kasus uji R1 | `arif-waris:riwayat`, origin `localhost:5176` | Id `qa-r1-*` (satu kasus lewat `kasusDariSoal`); entri dan kunci sesi sudah dibersihkan oleh R1 |
| Kasus uji X1 | `localStorage` origin `127.0.0.1:5175` (profil browser panel) | Kunci `arif-waris:*` yang ditimpa `{bad json`/`null` dan dipulihkan; kunci sampah `junk*` untuk uji kuota penuh; kasus impor 10.000 anak, nama 10.000 karakter, harta 400 digit; dua tab pada satu kasus. Hapus data situs `127.0.0.1:5175` |
| Kasus uji H1 | `localStorage` (`arif-waris:riwayat`), origin `127.0.0.1:5173` | Kasus `t-dasar`, `t-aul`, `t-radd`, `t-hajb`, `t-mnsk2`, `t-sebagian`; kasus harta 9.876.543.210.987 dan 19 digit; kunci `arif-waris:suara` dan `arif-waris:langkah-suara` diubah; kasus templat "Istri dan anak" dengan harta kosong. Hapus data situs `127.0.0.1:5173` |
| Kasus uji P1 | `localStorage['arif-waris:riwayat']`, origin `127.0.0.1:5175` | `qa-besar` (41 simpul), `qa-banyak60` (62 simpul), `qa-munas`, `qa-kecil` (hasil spam Tambah/Kurangi anak), tambahan Paman kembar dari uji Simpan beruntun; nama kasus berisi `<script>`, Arab, emoji. Hapus data situs `127.0.0.1:5175` |
| Service worker dan cache G1 | origin `localhost:4173` | SW terdaftar dan cache `arif-waris-v1` (15 entri); G1 berulang kali `unregister` dan menghapus cache; hapus data situs bila ingin bersih |
| Rahasia terekspos | Supabase `CRON_RAHASIA` | **Putar nilainya** (bagian awal dan SEC-001) |

Cara membersihkan: buka aplikasi di tiap origin, Kasusmu → "Hapus semua yang sementara", lalu "Hapus" untuk yang bernama; atau hapus data situs untuk `localhost:4173` dan `localhost:5173-5176`. Tidak ada data server yang perlu dibersihkan.

---

## 13. Urutan Perbaikan yang Disarankan

| Gelombang | Isi | Butir | Alasan |
|---|---|---|---|
| **1. Buntu, data salah, celah** | Wizard: **LAB-079 (simpul pohon tak bisa diketuk; satu aturan CSS)**, LAB-001 (saudara kakek; **dikonfirmasi B4 di 390 dan 1440, akar: dua daftar `BAGIAN_YA_TIDAK` tak sinkron, satu sumber daftar menutupnya**, LAB-087 jalan keluar chip bagian), LAB-002 ("Belum tahu"), LAB-003 (×100); kanal lapor BRD-001; FAQ privasi CPY-001; **putar rahasia cron SEC-001**; cabut baca anon yang tak perlu SEC-002, SEC-003 (setidaknya `bank_soal`); hasil salah diam-diam PRK-001; Hapus yang hidup lagi LAB-010; dialog tak terjangkau VIS-001; **angka kewajiban melebihi harta dan janji "setuju semua ahli waris" salah (LAB-009, LAB-052, LAB-053)**; **mawani' dan wala' yang tak didukung diam-diam (LAB-055, LAB-056)**; **kunci soal 4-3 salah (BLJ-017, satu baris berkas materi)**; **persetujuan PDP tak lengkap dan data kasus/AMIN keluar sebelum persetujuan (SEC-012, SEC-013, SEC-018)**; **kasus hilang tanpa kabar saat penyimpanan penuh (LAB-094)**; **privasi: "Sembunyikan nominal" jebol di sinema (HSL-055)**; **anggota hilang atau ganda tanpa kabar di wizard (LAB-098, LAB-099)** | LAB-001..003, LAB-079, LAB-009, LAB-010, LAB-052, LAB-053, LAB-055, LAB-056, BRD-001, CPY-001, SEC-001..003, PRK-001, VIS-001, BLJ-017, SEC-012, SEC-013, SEC-018, LAB-094, HSL-055, LAB-098, LAB-099 | Menghalangi tugas T1 dan membuat data/angka salah atau rahasia terbuka |
| **2. Laboratorium dan awam** | Sebelum/sesudah dan Urungkan di Hasil (HSL-001, HSL-002, HSL-003); banding madzhab berdampingan di Hasil dan overlay radd (HSL-004); "9 + 7" di Hasil (HSL-023); pecah tahap tashih/radd (HSL-012); "Kenapa begitu?" tanpa kode (HSL-013); lencana draf (HSL-014); cetak (HSL-019); modal alasan terpotong di HP dan label Istri/Ibu (HSL-032, HSL-033); Bagikan memuat harta, utang, nama (HSL-034); panel harta sebagian (HSL-035); alasan menumpuk di 1024 (HSL-036); sorotan Tur Hasil (BRD-015); sel gabungan Latihan H-17 (LAT-013); penamaan tunggal, register, utang/wafat (CPY-002..CPY-011); urutan kartu dan hamil bawaan (LAB-006, LAB-007, LAB-022); nama dan alur Keluarga yang menyesatkan (cicit "Cucu 2" LAB-054, "Anak dari Ibu" misterius LAB-061, "Istri" tanpa pemilik LAB-062, enam kartu mendadak LAB-058, Back dari Hasil LAB-060); satu aturan dua jalan masuk (LAB-034, LAB-068);  Periksa berstruktur (PRK-004); jembatan "Ubah sendiri di Lab" (PRK-005); kode teknis bocor (HSL-007, HSL-011, BRD-009, BLJ-004, BLJ-007); kemajuan Belajar jujur dan kuis tersimpan (BLJ-009, BLJ-010); 1-1 dan 5-1 dipecah dan istilah ditata (BLJ-002, BLJ-003); kasus tanpa ahli waris (LAB-089); sesuaikan artikel (2.2); **kuis dan e-learning: acak urutan pilihan dan sebar kunci, tulis ulang umpan templat modul 10 dan 12-15, kunci/istilah/stem bermasalah (BLJ-018, BLJ-021..023, BLJ-025, BLJ-027, BLJ-028); progres tak dipercaya klien (SEC-017) dan streak zona (SEC-016); impor langsung ke Periksa dan sinkron antartab (LAB-092, LAB-097); retensi, batas baris, CSP (SEC-014, SEC-015, SEC-024)**; **Sinema, tabel, pohon (H1, P1): satu komponen dialog dengan jebakan fokus dan Esc/panah di dokumen untuk Langkah demi langkah dan layar penuh pohon (HSL-042, HSL-017); narasi harta sebagian yang benar (HSL-050); arti awam istilah, penutup berisi tabel rupiah, penggabungan munasakhat dijelaskan (HSL-047, HSL-045, HSL-057); suara mengikuti pengaturan global dan tak membacakan nominal tersembunyi (HSL-056, HSL-055); sinema tak macet saat ucapan galat (HSL-054, HSL-071); jujur soal rekaman bisu dan ukurannya (HSL-043, HSL-044); pohon layar penuh bisa dikendalikan keyboard dan cubit, "Pas" terbaca (HSL-086, HSL-087, HSL-089); tabel berstruktur (HSL-080, HSL-081); bilah tombol tak disembunyikan saat fokus (HSL-046); Kembali peramban tak keluar dari kasus (HSL-052); pohon tahap "Siapa yang mewarisi" tanpa jawaban akhir (HSL-053)** | HSL-001..004, 012..014, 019, 023, 032..036; LAT-013; BRD-015; LAB-006/007/022/089; BLJ-002/003/007/009/010; PRK-003..005; CPY-002..013; BRD-006..009; **tambahan S2/M1/X1:** LAB-092, LAB-097, BLJ-018, BLJ-021..023, BLJ-025, BLJ-027, BLJ-028, SEC-014..017, SEC-024; **tambahan H1/P1:** HSL-042, HSL-043, HSL-044, HSL-045, HSL-046, HSL-047, HSL-050, HSL-052, HSL-053, HSL-054, HSL-056, HSL-057, HSL-071, HSL-080, HSL-081, HSL-086, HSL-087, HSL-089 | Menutup jarak antara artikel dan kenyataan dan membuat awam paham |
| **3. Visual** | Header 768 dan 1024 (VIS-002, VIS-003); satu komponen dialog (portal, `inert`, fokus) menutup VIS-001, VIS-005, LAB-020, HSL-017; pelampung dan nav bawah di wizard/Hasil (VIS-004, VIS-006, VIS-007); pohon terbaca dan pangkas leluhur (VIS-008); stepper, hero, tabel Latihan, kuis ujian (VIS-009..VIS-011); bidi Arab (VIS-012, CPY-014); Periksa 360 (VIS-013); toast/hash (VIS-014); AMIN terbuka di 1200 menimpa nav (VIS-018); **sinema dan tabel di HP (H1): kolom Tashih di luar layar, ruas tahap di bawah 24 px, sinema lanskap 844×390 tertutup bar, tabel pelajaran terpotong di kolom rupiah (HSL-048, HSL-049, HSL-051, HSL-084, BLJ-034)** | VIS-001..020, HSL-048, HSL-049, HSL-051, HSL-084, BLJ-034 | Pemilik secara khusus peduli; blok tampilan hancur di tablet dan HP |
| **3b. Gaya lama ke Logivo** (bagian dari gelombang 3) | Urut dampak: Peringkat (GAY-001), Privasi dan Syarat plus Kembali (GAY-002..004), kaki halaman global Privasi/Syarat/Lapor (GAY-005); satukan kepala dan latar halaman (GAY-006) dan hero FAQ/Glosarium/Tanya jawab/AMIN (GAY-007, GAY-020); hapus sisa bayangan offset neobrutalism (GAY-008); satu keluarga tombol `.aw-btn` pill, aksi sekunder jadi tautan (GAY-009, GAY-010, GAY-011, GAY-012); komponen `Pesan` bersama untuk `#/k/`, contoh tak valid, Peringkat (GAY-018, GAY-019, GAY-029); lalu tipografi h1 dan token warna/garis (GAY-016, GAY-021, GAY-022) | GAY-001..GAY-029 | Ujung-ujung yang dilihat orang yang menimbang kepercayaan (privasi, peringkat) paling hambar; murah diselesaikan karena token dan komponen sudah ada |
| **4. Rapi** | Latihan: LAT-001..012; Belajar: BLJ-001..006 dan BLJ-008, BLJ-011..016 (BLJ-007 kode "(03, 5d)", BLJ-009 kuis tak tersimpan, BLJ-010 "selesai" tanpa bukti naik ke gelombang 2); kuis konsep LAT-015, LAT-016; sesi kuis tahan muat ulang; PWA: PWA-001..012 (pecah bundel PWA-007, judul tab per rute PWA-008, precache, indikator luring, `vite:preloadError`); SEC rendah (batas laju, grant, header keamanan); ejaan dan tipografi (CPY-015..CPY-023); portal diksi dengan penjaga istilah dan kata terlarang | LAT, BLJ (sisa, termasuk BLJ-019..020, 024, 026, 029..033), LAB-087..088, LAB-090..091, 093, 095..096, BRD-019, PWA, SEC-004..011, SEC-019..023, SEC-025, CPY-015..023, sisa LAB-063..078, GAY rendah; **sisa H1/P1 rendah dan peluang:** HSL-058..HSL-070, HSL-072..HSL-079, HSL-082, HSL-083, HSL-085, HSL-088, HSL-090..HSL-095, LAB-100, LAB-101, LAT-017, LAT-018, BLJ-035, PRK-011 | Kerapian dan ketahanan |

**W1** (persona end-to-end) dan **G1** (PWA di build) sudah dijalankan satu kali (bagian 3, 5.9, 9). Setelah gelombang 1 dan 2: ulangi W1 untuk lubang cakupannya (Belajar satu materi, kuis, tab depan, 360/768) dan G1 lanjutan (luring sungguhan, Lighthouse, dua build), lalu sesi uji kegunaan peserta.

---

## Lampiran A. Status semua ID temuan v1

Sumber: bagian 1 tiap file temuan, termasuk R1 (90 ID, kode dan browser; status R1 memakai kode terbaru dan menggantikan status lama). ID yang tidak disebut agen mana pun ditandai **Tidak dicek**. Bila dua agen berbeda, keduanya ditulis ("X/R1").

| ID v1 | Status | Dicek oleh | Catatan |
|---|---|---|---|
| A-01 | Masih ada | R1 | `<h1>` di dalam `<button class="nama-hp">` dengan `aria-label` "Siapa namamu?" yang berbeda dari teks terlihat. 🧾 `SapaHP.tsx:37-39` |
| A-02 | Masih ada | R1 | `--focus:#f2682a`: kontras 2,74:1 di atas `--surface #eef3e8`, 3,09:1 di putih, 1,95:1 di `--halaman #b9d4c0` (dihitung). 🧾 `token.css:8-11` |
| A-03 | Berubah | R1 | Panah di ubin sudah `aria-hidden`, tetapi `aksi-status` "{teks} {panah()}" (ubin Latihan, "Semua pertanyaan →") masih dibacakan. 🧾 `Beranda.tsx:113,124` |
| A-04 | Berubah | R1 | Demo kini grup tombol `aria-pressed` (bukan tab), tanpa live region saat isi berganti; `.judul-contoh-hp` tetap `display:none` di desktop. 🧾 `ContohHidup.tsx:38-40`, `aplikasi.css:77` |
| A-05 | Masih ada | R1 | "Dari FAQ" tetap `<h2>` (label); `<footer class="tentang-tim">` ada di dalam `<main>` (main baris 68-157, footer baris 139). 🧾 `Beranda.tsx` |
| B-01 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| B-02 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| B-03 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| B-04 | Sudah beres | L1 |  |
| B-05 | Masih ada | L1 | kontradiktif dengan Hasil 'Pasti' |
| B-06 | Masih ada | K1 |  |
| B-07 | Masih ada | K1 |  |
| B-08 | Masih ada | C1 |  |
| B-09 | Tidak bisa dicek | K1 |  |
| B-10 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| B-11 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| B-12 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-01 | Masih ada | V1 |  |
| G-02 | Masih ada | R1 | Panel AMIN terbuka di 1200: `body` padding-inline-end 400px, konten 785px, tetapi tata letak membaca lebar viewport; header menumpuk (lihat R1-004). Breakpoint kini 1100. ✅ 1200; 🧾 `amin.css:8` |
| G-03 | Masih ada | R1 | Sama dengan G-02 (rentang jendela PWA 900-1300 memakai media query viewport yang sama). PWA tidak dijalankan; disimpulkan dari ✅ 1200. |
| G-04 | Masih ada | V1 |  |
| G-05 | Masih ada | V1 |  |
| G-06 | Sudah beres | V1 | dikonfirmasi L2 dan L3b |
| G-07 | Masih ada | V1 |  |
| G-08 | Sudah beres | R1 | `KuisKonsep` memasang `body.layar-beranda`, yang membuat `.kepala` tidak sticky (`position:relative/absolute`), jadi `.bar-ujian` sticky tidak berebut. 🧾 `KuisKonsep.tsx:302`, `komponen.css:1298`. 👀 belum dilihat di layar |
| G-09 | Masih ada | V1/L2 |  |
| G-10 | Tidak bisa dicek | L2 |  |
| G-11 | Tidak bisa dicek | L2 |  |
| G-12 | Tidak bisa dicek | L2 |  |
| G-13 | Tidak bisa dicek | L2 |  |
| G-14 | Tidak bisa dicek | L2 |  |
| G-15 | Masih ada | R1 | 1440: `.dok` y 808-880 menimpa `.amin-pintu` y 772-824 (16 px); 1024: tulisan "Nemu masalah? Laporkan" menumpuk di bawah ikon AMIN. ✅ 1440, 1024 |
| G-16 | Masih ada | R1 | Ikon `tanya` dipakai AMIN (`PintuAmin`, `PanelAmin`), FAQ (`Dok`), Tanya jawab, Tur (`Kepala.tsx:49`), dan petunjuk contoh. 🧾 |
| G-17 | Masih ada | R1 | `@media (max-width:720px){.dok{display:none}}`: "Nemu masalah?" hilang di HP. 🧾 `komponen.css:1109` |
| G-18 | Masih ada | V1 |  |
| G-19 | Masih ada | V1 |  |
| G-20 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-21 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-22 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-23 | Masih ada | K1 |  |
| G-24 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-25 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-26 | Tidak bisa dicek | R1 | 8 aturan `text-overflow:ellipsis` masih ada; apakah tiap elemen punya `title` tidak ditelusuri satu-satu. 🧾 |
| G-27 | Masih ada | R1 | Kini 24 nilai media query berbeda (v1: 16), dari 440 sampai 1280. 🧾 `grep @media gaya/*.css` |
| G-28 | Berubah | R1 | Properti logis (`inset-inline`, dst.) kini ±120 pemakaian; masih ada ±33 deklarasi `left/right/margin-*` fisik dan 10 `transform-origin:left/right`; `MenuSorot` memakai `left`. 🧾 |
| G-29 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-30 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-31 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-32 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| H-01 | Tidak bisa dicek | L1 |  |
| H-02 | Berubah | L1/L3 | L3: tegak di 1440; L1: kartu masih miring dan dialog hapus terperangkap (VIS-001) |
| H-03 | Tidak bisa dicek | L1 |  |
| H-04 | Masih ada | L1/L3/L3b |  |
| H-05 | Masih ada | L1/L3/L3b |  |
| H-06 | Masih ada | L1/L3/L3b |  |
| H-07 | Masih ada | L1/L3/L3b |  |
| H-08 | Sudah beres | L1 |  |
| H-09 | Berubah | L1 | total bagian bertambah, ada keterangan 'bisa bertambah' |
| H-10 | Masih ada | L1/L3/L3b |  |
| H-11 | Masih ada | L1/L3/L3b |  |
| H-12 | Masih ada | L1/L3/L3b |  |
| H-13 | Masih ada | L1/L3/L3b |  |
| H-14 | Masih ada | L1/L3/L3b |  |
| H-15 | Masih ada | L1/L3/L3b |  |
| H-16 | Berubah | L2 |  |
| H-17 | Masih ada | L2 |  |
| H-18 | Tidak bisa dicek | L2 |  |
| H-19 | Berubah | L2 |  |
| H-20 | Masih ada | L2 |  |
| H-21 | Sudah beres | L2 |  |
| H-22 | Masih ada | L2 |  |
| H-23 | Masih ada | L2 |  |
| H-24 | Masih ada | L1/L3/L3b |  |
| H-25 | Masih ada | C1 |  |
| H-26 | Tidak bisa dicek | L1 |  |
| H-27 | Masih ada | L1/L3/L3b |  |
| H-28 | Masih ada | L1/L3/L3b |  |
| H-29 | Masih ada | L1/L3/L3b |  |
| H-30 | Masih ada | L2 |  |
| H-31 | Berubah | L2 |  |
| H-32 | Tidak bisa dicek | L3b | perlu kasus >30 hari |
| H-33 | Sudah beres | L1 |  |
| H-34 | Masih ada | L1/L3/L3b |  |
| H-35 | Masih ada | L1/L3/L3b |  |
| H-36 | Masih ada | L1/L3/L3b |  |
| H-37 | Masih ada | L2 |  |
| H-38 | Masih ada | L1/L3/L3b |  |
| H-39 | Masih ada | L1/L3/L3b |  |
| H-40 | Masih ada | L2 |  |
| H-41 | Tidak bisa dicek | L2 |  |
| H-42 | Masih ada | L3b |  |
| H-43 | Tidak bisa dicek | L2 |  |
| H-44 | Masih ada | L3b |  |
| H-45 | Masih ada | C1 |  |
| H-46 | Masih ada | C1 |  |
| H-47 | Masih ada | L1/L3/L3b |  |
| K-01 | Masih ada | S1 |  |
| K-02 | Masih ada | S1 | lebih buruk (SEC-003) |
| K-03 | Masih ada | S1 |  |
| K-04 | Masih ada | S1 |  |
| K-05 | Masih ada | S1 |  |
| K-06 | Masih ada | R1 | `hari_aktif` menghitung "setiap kejadian percobaan", termasuk `buka`; teks tetap "Selesaikan satu pelajaran, soal, atau kuis". 🧾 `20261121000003_xp_server.sql:55-62`, `20261121000002` |
| K-07 | Masih ada | S1 |  |
| K-08 | Masih ada | S1 |  |
| K-09 | Masih ada | S1 | dipersempit (SEC-006) |
| K-10 | Sebagian | S1 | UI belum diverifikasi |
| K-11 | Sebagian | S1 | UI belum diverifikasi |
| K-12 | Masih ada | S1 |  |
| K-13 | Masih ada | R1 | Tautan "Tampilkan namaku di papan" langsung memanggil `aturPersetujuan('papan_peringkat')` tanpa dialog/penjelasan data yang tampil. 🧾 `Peringkat.tsx:41-48,66-68` |
| K-14 | Masih ada | S1 |  |
| K-15 | Masih ada | R1 | Tidak ada `onAuthStateChange` maupun pendengar `storage` di `apps/web/src`. 🧾 grep |
| K-16 | Masih ada | S1 |  |
| K-17 | Masih ada | R1 | Hanya `code=` yang dibersihkan dari URL; `?error=access_denied` tak ditangani. 🧾 `Aplikasi.tsx:96` |
| K-18 | Berubah | R1 | Hapus akun kini wajib mengetik kata kunci (`kataKunci`), tetapi tetap tanpa autentikasi ulang; `revokeObjectURL` masih dipanggil sinkron tepat setelah `click()`; klien tidak mencabut langganan push. 🧾 `ModalProfil.tsx:53-71,136` |
| K-19 | Masih ada | R1 | Kontak bawaan `cs@arifwaris.com` (bisa diganti `VITE_EMAIL_KONTAK`); Google Fonts dimuat dari `index.html:11-12` tetapi kebijakan hanya menyebut Google sebagai penyedia masuk. 🧾 `persetujuan.ts:19`, snapshot kebijakan |
| K-20 | Masih ada | R1 | `penandaPekan` memakai `getDay()` lokal lalu `toISOString()` (UTC): di WIB sebelum 07.00 hari Senin penanda jatuh ke Minggu. 🧾 `SumberNotifikasi.tsx:41` |
| K-21 | Masih ada | R1 | Waktu percobaan = `diterima_pada default now()` di server; fungsi `catat-percobaan` menyatakan "waktu terjadi_pada dari server". 🧾 `20261121000001:21`, `catat-percobaan/index.ts:94` |
| K-22 | Berubah | R1 | Layar Peringkat kini memakai `pekan_saya()` server, notifikasi pekan masih memakai `papan('minggu')` + penanda pekan lokal: dua sumber tetap ada. 🧾 `Peringkat.tsx:32`, `SumberNotifikasi.tsx:121-146` |
| K-23 | Masih ada | R1 | XP konten memakai `senin_wib(...)`, hari aktif memakai `zona_waktu` profil. 🧾 `20261121000003:58-81` |
| K-24 | Berubah | R1 | Bobot XP percobaan kini dibaca dari revisi yang dikerjakan (`bobotXp`), bukan revisi terbit sekarang; jalur kegiatan konten lama tetap memakai tingkat revisi (tidak dilacak lebih jauh). 🧾 `20261121000003:8-10`,... |
| K-25 | Masih ada | R1 | `useMuatRingkasan` hanya memuat saat login dan `PERISTIWA_KEGIATAN_TERKIRIM`; tanpa `visibilitychange`. 🧾 `ringkasan.ts` |
| K-26 | Tidak bisa dicek | R1 | Butuh akun masuk dengan streak. Kode memakai `Date.now()` perangkat untuk tujuh hari kartu. 🧾 `SapaHP.tsx:60-66` |
| K-27 | Masih ada | R1 | `checked={profil.pushStreak ?? true}` dan `pushPeringkat ?? true`: tercentang walau perangkat belum berlangganan. 🧾 `ModalProfil.tsx:101,105` |
| K-28 | Masih ada | R1 | `hapusSemuaNotifikasi` mengosongkan daftar; efek kasus menggantung memakai id `kasus-${waktu}` yang dibuat ulang tiap muat selama kasus tak diubah >1 hari. 🧾 `gudang.ts:54`, `SumberNotifikasi.tsx:91-102` |
| K-29 | Sudah beres | R1 | Key kini `peringkat-nama-saya`, ada pemisah celah (`adaCelah`), teks "Pekan ini". 🧾 `Peringkat.tsx:198-215` |
| K-30 | Masih ada | R1 | Tidak ada streak freeze atau level; pengingat streak mulai 17.00 (`JAM_PENGINGAT_STREAK`) sementara teks UI tak menyebut jam. 🧾 |
| K-31 | Masih ada | K1 |  |
| K-32 | Masih ada | R1 | `CACHE='arif-waris-v1'`; `activate` hanya menghapus nama cache lain, jadi aset ber-hash lama menumpuk; semua GET same-origin (termasuk `?code=`) di-cache; font Arab (origin lain) tak dilayani. 🧾 `sw.js:3-23` |
| K-33 | Masih ada | R1 | `skipWaiting` tanpa pemberitahuan, tidak ada indikator luring, `import('./Aplikasi')` gagal = layar putih (lihat M-18). 🧾 `sw.js:5`, `main.tsx:35` |
| K-34 | Masih ada | R1 | Manifest tidak berubah: "Kalkulator Waris", tanpa `id`/`shortcuts`/`screenshots`, `orientation:portrait`, ikon maskable = any. 🧾 `manifest.webmanifest` |
| K-35 | Masih ada | R1 | `kejadian.data.json()` tanpa try/catch, `tag` diabaikan, `navigate()` tanpa penanganan galat. 🧾 `sw.js:41-55` |
| L-01 | Masih ada | R1 | 1440: paragraf "Tentang ARIF" 619 px dari kolom 1320 px; masih bergaya catatan kaki. ✅ 1440; 🧾 `komponen.css:978` |
| L-02 | Masih ada | R1 | Ubin Kasus/Belajar/Latihan setinggi 284-296 px untuk ±70-110 karakter isi. ✅ 1440 (👀 selera) |
| L-03 | Masih ada | R1 | Tiap ubin berisi bulatan panah dan baris "Mulai hitung →" ke tujuan yang sama. ✅ 1440 |
| L-04 | Masih ada | R1 | FAQ terbuka dari ubin "Semua pertanyaan", tautan "Cari tahu", pelampung `Dok`, dan item di Belajar; FAQ dan Tanya jawab ikon sama. ✅ 1440 |
| L-05 | Masih ada | R1 | Tidak ada footer situs (Privasi, Syarat, Laporkan, versi); hanya blok "Tentang ARIF". Tautan Privasi/Syarat tak ada di Beranda. ✅ 1440 |
| L-06 | Berubah | R1 | HP kini menyapa "Ahlan! Siap eksplorasi faraidh?" dengan isian nama; tamu tak melihat label XP, jadi judul tak pecah. ✅ 360 |
| L-07 | Masih ada | R1 | 360: pilihan bahasa terpotong "Indones…" (lebar 84 px, 12,5 px). ✅ 360; 🧾 `aplikasi.css:87` |
| M-01 | Masih ada | R1 | "Salin" dan "Tanya AMIN" hanya `onPointerDown`; Esc tak menutup menu. 🧾 `MenuSorot.tsx:29-30` |
| M-02 | Masih ada | R1 | Sapaan kosong hanya "AMIN menjawab dari materi…"; tak ada peringatan "jawaban AI bisa keliru" atau "jangan tulis nama/nominal" di panel (hanya di kebijakan dan kaki jawaban). 🧾 `amin.sapa_kosong`, `PanelAmin.tsx` |
| M-03 | Masih ada | R1 | Kebijakan menyebut penyedia model "saat ini DeepSeek"; penyedia cadangan (Qwen) ada di `supabase/functions/amin` tetapi tak disebut. 🧾 snapshot kebijakan, `amin/.env.example` |
| M-04 | Masih ada | R1 | `tanyaAmin` tanpa batas waktu atau tombol batal di klien. 🧾 `Amin.tsx:101-103` |
| M-05 | Masih ada | R1 | `tulisan` adalah state `PanelAmin`; panel menutup (Esc, pindah rute) = draf hilang. 🧾 `PanelAmin.tsx:37,51-55` |
| M-06 | Tidak bisa dicek | R1 | `kolom.focus()` saat panel terpasang tetap ada (🧾 `PanelAmin.tsx:46`), tetapi efek keyboard HP butuh perangkat sungguhan. |
| M-07 | Masih ada | R1 | `<p>` jawaban tanpa `lang`/`dir`; hanya dalil Arab yang diberi `lang="ar" dir="rtl"`. 🧾 `JawabanAmin.tsx:26,33` |
| M-08 | Masih ada | S1 | naik 🟠 (SEC-004) |
| M-09 | Masih ada | R1 | Jawaban dipecah per paragraf tanpa markdown; jempol memanggil `nilaiPesanAmin(...).catch(() => undefined)`; textarea `rows=1` dengan `maxLength`. 🧾 `JawabanAmin.tsx`, `Amin.tsx`, `PanelAmin.tsx` |
| M-10 | Masih ada | R1 | Prompt sistem masih "aplikasi Platform Waris"; `PercakapanAmin` tidak memeriksa saklar; `dibagikan` ikut sebagai konteks. 🧾 `logika.ts:398` |
| M-11 | Masih ada | S1 |  |
| M-12 | Masih ada | S1 |  |
| M-13 | Masih ada | S1 |  |
| M-14 | Masih ada | R1 | `esbuild: 0.21.5` di `package.json:36`. 🧾 |
| M-15 | Masih ada | R1 | `index.html` tanpa meta description, OG, canonical; `public/` hanya ikon, manifest, sw. ✅ berkas |
| M-16 | Berubah | R1 | `Aplikasi` kini `import()` dinamis (`main.tsx:36`) tetapi `snapshot.json` 795 KB tetap statis, layar tetap statis di `Aplikasi.tsx`, `#akar` kosong saat memuat. 🧾 |
| M-17 | Masih ada | R1 | `<link rel=stylesheet>` Google Fonts memblokir render untuk semua bahasa. 🧾 `index.html:11-12` |
| M-18 | Masih ada | R1 | `await import('./Aplikasi')` ada di level modul sebelum `BatasGalat` dipasang. 🧾 `main.tsx:35-37` |
| M-19 | Masih ada | R1 | `setSesi(await mulaiSinkron(repo, ...))` tanpa catch atau pesan; tampil seperti tamu bila gagal. 🧾 `Aplikasi.tsx:94` |
| M-20 | Masih ada | R1 | `lang`/`dir` dipasang di efek sesudah render pertama. 🧾 `Aplikasi.tsx:156-160` |
| M-21 | Masih ada | K1 |  |
| M-22 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| M-23 | Masih ada | K1 |  |
| M-24 | Masih ada | K1 |  |
| M-25 | Masih ada | K1 |  |
| M-26 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| M-27 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-01 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-02 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-03 | Sebagian | K1 | beres di 1-1; 7 pelajaran lain tak diperiksa |
| P-04 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-05 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-06 | Masih ada | K1 |  |
| P-07 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-08 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-09 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-10 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-11 | Masih ada | K1 |  |
| P-12 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-13 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-14 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-15 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-16 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-17 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-18 | Masih ada | C1 |  |
| P-19 | Masih ada | C1 |  |
| P-20 | Masih ada | C1 |  |
| P-21 | Masih ada | C1 |  |
| P-22 | Masih ada | C1 |  |
| P-23 | Masih ada | C1 |  |
| P-24 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-25 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-26 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-27 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| P-28 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| S-01 | Masih ada | S1 |  |
| S-02 | Masih ada | R1 | "Unduh" di lembar Bagikan memanggil `unduhKasus(kasus)` → `keJson` (bukan `keJsonDibagikan`). 🧾 `Hasil.tsx:579`, `berkas.ts:7` |
| S-03 | Masih ada | R1 | Layar galat menyalin `keJson(kasus)` tanpa toast; tautan lapor `github.com/NAMA-ORG/arif-waris/issues` placeholder. 🧾 `Hasil.tsx:124-131`, `konten/umum.ts:6` |
| S-04 | Masih ada | R1 | `setGalat(kesalahan.message)` menampilkan pesan mentah penyedia. 🧾 `DialogBagikan.tsx:91` |
| S-05 | Masih ada | L3b |  |
| S-06 | Masih ada | R1 | Kunci `bagikan.akses_email*` tak menyebut bahwa hanya akun Google yang bisa masuk. 🧾 snapshot diksi |
| S-07 | Masih ada | L3b |  |
| S-08 | Masih ada | S1 |  |
| S-09 | Masih ada | R1 | Kasus yang gagal dibaca (versi baru) dipetakan ke `tidak_ada` ("salah ketik"). 🧾 `KasusDibagikan.tsx:33-37` |
| S-10 | Masih ada | R1 | Pembaruan ke server ditunda 1,5 detik per ketikan, galat `catch(() => undefined)`. 🧾 `Aplikasi.tsx:62-66` |
| S-11 | Masih ada | S1 |  |
| S-12 | Masih ada | R1 | Gagal memuat pengaturan: `setGalat` tetapi formulir tetap tampil dengan slug acak; klik latar (`onMouseDown`) menutup dialog. 🧾 `DialogBagikan.tsx:37-40,103-104` |
| S-13 | Masih ada | R1 | "Hentikan" langsung memanggil `hentikan(tautan)`, daftar menampilkan `<code>{slug}</code>`. 🧾 `TautanDibagikanSaya.tsx:34-36` |
| S-14 | Masih ada | R1 | "Salin ke riwayatku" tampil juga untuk pemilik (`milikSendiri`); layar penuh pohon di tampilan penerima memuat tombol "Bagikan". 🧾 `KasusDibagikan.tsx:44-47`; ✅ tombol Bagikan di layar penuh Hasil 1440 |
| S-15 | Masih ada | R1 | Tanpa `og:*`. 🧾 `index.html` |
| S-16 | Masih ada | L3 |  |
| S-17 | Masih ada | L3 |  |
| S-18 | Masih ada | R1 | `file.text()` lalu `dariJson` tanpa batas ukuran berkas. 🧾 `AwalHitung.tsx:48-51` |
| S-19 | Masih ada | L3 |  |
| S-20 | Masih ada | R1 | "Versi file tidak dikenal. Pakai file dari Arif Waris versi ini." ✅ diksi `hitung.versi_file_tidak_dikenal` |
| S-21 | Masih ada | R1 | `accept="application/json,.json"` tetap. 🧾 `AwalHitung.tsx:85` |
| S-22 | Masih ada | R1 | Judul hasil "Ganti nama" disimpan terpisah (`bacaJudulTersimpan`) dari `keJson(kasus)`. 🧾 `Hasil.tsx:382` |
| S-23 | Masih ada | R1 | Ekspor hanya JSON, teks, dan `.webm` (Chromium); diksi `hitung.ekspor_tabel_lengkap` ("Ekspor tabel lengkap") tidak dipakai kode mana pun. 🧾 |
| S-24 | Masih ada | L3b |  |
| S-25 | Berubah | L3b | fokus awal dan Esc baik |
| S-26 | Berubah | L3b | fokus awal dan Esc baik |
| S-27 | Masih ada | R1 | Salin gagal hanya `setTersalin(false)` dan status "Tautan aktif. Tinggal kirim." tetap; `tak_diketahui` menampilkan `aturan_tautan`; dua `role="status"` (baris 157, 164). 🧾 `DialogBagikan.tsx:66-69,157,164,211` |
| S-28 | Masih ada | R1 | `LembarBagikan` tanpa perangkap fokus; `<pre class="pratinjau-teks">` tanpa label. 🧾 `LembarBagikan.tsx:41-44` |
| S-29 | Masih ada | R1 | Diksi: "Yakin mau menyimpan?", langkah2 "Tautan ini bisa langsung dibagikan…" sebelum aktif, "Bagikan kasus ini" vs "Bagikan hasil ini". ✅ diksi |
| V-01 | Tidak bisa dicek | R1 | Butuh login Google. Kode: tidak ada sinkron lintas tab (K-15). |
| V-02 | Masih ada | L2 |  |
| V-03 | Masih ada | L2 |  |
| V-04 | Berubah | L2 | tombol mata ada, hanya bila harta > 0 |
| V-05 | Berubah | R1 | Peringkat tamu (1200): hero menyatu dengan header, ajakan masuk berupa tautan, tab "Pekan ini" kini berisi daftar (data dev); kartu peringkat ±52% lebar, rata kiri. ✅ 1200 |
| V-06 | Berubah | R1 | Membuka panel tidak menandai dibaca; menutupnya menandai semua (`tutup`). Layout "Hapus semua" dua baris tak bisa diuji (daftar kosong). 🧾 `LonceNotifikasi.tsx:2,40` |
| V-07 | Masih ada | C1 |  |
| V-08 | Masih ada | L1 |  |
| V-09 | Masih ada | R1 | Panel tanpa judul; radio Suara berlebar 282/70/61 px; opsi "Otomatis (nyala di Belajar dan Latihan)"; ikon speaker. ✅ 1200 |
| V-10 | Masih ada | L1/L3/L3b |  |
| V-11 | Masih ada | L1/L3/L3b |  |
| V-12 | Masih ada | L1/L3/L3b |  |
| V-13 | Sudah beres | R1 | `.tur-tirai` z 70, `.tur-lubang` 71, `.tur-pop` 72 > `.dok` 25 dan `.amin-pintu` 30. 🧾 `komponen.css:154-156`. 👀 |
| V-14 | Masih ada | L1/L3/L3b |  |
| V-15 | Sudah beres | L2 |  |
| V-16 | Masih ada | L2 |  |
| V-17 | Berubah | R1 | Dari Hasil, mengganti hash ke `#/belajar` atau `#/` kini memunculkan dialog "Tinggalkan Lab Hitung?" (hash dikembalikan sampai dikonfirmasi); sejalan VIS-014. ✅ 1440 |
| W-01 | Masih ada | C1 |  |
| W-02 | Masih ada | C1 |  |
| W-03 | Masih ada | C1 |  |
| W-04 | Masih ada | C1 |  |
| W-05 | Masih ada | C1 |  |
| W-06 | Masih ada | C1 |  |
| W-07 | Masih ada | C1 |  |
| W-08 | Masih ada | C1 |  |
| W-09 | Berubah | C1 | lihat catatan C1 |
| W-10 | Masih ada | C1 |  |
| W-11 | Berubah | C1 | lihat catatan C1 |
| W-12 | Masih ada | C1 |  |
| W-13 | Masih ada | C1 |  |
| W-14 | Tidak bisa dicek | C1 | butuh browser |
| W-15 | Masih ada | C1 |  |
| W-16 | Masih ada | C1 |  |
| W-17 | Berubah | C1 | lihat catatan C1 |
| W-18 | Masih ada | C1 |  |
| W-19 | Masih ada | C1 |  |
| X-01 | Tidak bisa dicek | K1 |  |
| X-02 | Masih ada | R1 | `#/rujukan` menampilkan "0 Dalil / Masih dikaji"; `#/rujukan/dikaji` hanya menunjukkan penghitung "Masih dikaji 0" tanpa pesan. ✅ 1200 |
| X-03 | Masih ada | R1 | "Draf, belum direview tim keilmuan" di FAQ (360) dan "Draf, menunggu pengecekan tim keilmuan." di modal orang Hasil. ✅ 360, 1440 |
| X-04 | Masih ada | R1 | 360: placeholder "mis. anak angkat, wasiat, huk…" terpotong. ✅ 360 |
| X-05 | Masih ada | S1 |  |
| X-06 | Masih ada | R1 | `keluarDanBersihkan` selalu memanggil `bersihkanPerangkat()`; rekor kuis dan isian soal tak disinkron. Dialog Keluar tidak diperiksa (butuh login). 🧾 `sinkron.ts:55-62`, `progres.ts:4` |
| X-07 | Masih ada | R1 | Penggabungan latihan: `a.diubahPada >= b.diubahPada ? a : b` (terbaru menang), `benar` tak di-OR. 🧾 `gabung.ts:17-18` |
| X-08 | Masih ada | R1 | `aria-label="•"` pada penanda baru; "Hapus semua" langsung tanpa konfirmasi; `aktifkanPerangkat` meminta izin walau tamu. 🧾 `LonceNotifikasi.tsx:35-38,59,87` |
| X-09 | Berubah | R1 | Kegagalan papan kini tampil (`role=alert`); tab tetap tanpa tabpanel/`aria-controls`/panah (`Peringkat.tsx:80-82`); teks "Namamu sedang disembunyikan" tampil selama `profil` masih null (`:66`). 🧾 |
| X-10 | Masih ada | R1 | `.isian-kecil input{font-size:15px}` dipakai kolom nama di Profil dan "Tambah anak". 🧾 `komponen.css:137`, `ModalProfil.tsx:85,108` |
| X-11 | Tidak bisa dicek | K1 |  |
| X-12 | Masih ada | K1 |  |
| X-13 | Berubah | K1 |  |
| X-14 | Tidak bisa dicek | K1 |  |
| X-15 | Masih ada | K1 |  |
| X-16 | Sebagian | K1 | kartu hanya kode + tingkat; kode tak bermakna |
| X-17 | Tidak bisa dicek | K1 |  |
| X-18 | Berubah | K1 |  |
| X-19 | Sebagian | K1 | ada penanda, tanpa pengumuman |
| X-20 | Sebagian | K1 | beres untuk jalur dalam aplikasi; muat ulang tetap menghapus sesi |
| X-21 | Sudah beres | K1 |  |
| X-22 | Masih ada | C1 |  |
| X-23 | Tidak bisa dicek | K1 |  |
| X-24 | Masih ada | K1 |  |
| X-25 | Masih ada | K1 |  |
| X-26 | Masih ada | K1 |  |
| X-27 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| X-28 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| X-29 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| X-30 | Masih ada | K1 |  |
| X-31 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| X-32 | Berubah | C1 | lihat catatan C1 |

Ringkasan status: Berubah 26, Masih ada 184, Sebagian 6, Sudah beres 10, Tidak bisa dicek 64, Tidak dicek 0 (total 290 ID v1). R1 melengkapi 90 ID (sebelumnya "Tidak dicek" atau belum lengkap); W1 dan G1 hanya mengecek butir v2.
