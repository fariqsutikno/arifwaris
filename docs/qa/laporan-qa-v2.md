# Laporan QA v2: Arif Waris (kalkulator dan laboratorium faraidh)

| | |
|---|---|
| **Aplikasi** | `apps/web` (Arif Waris), dijalankan lokal di `localhost:5173-5176` |
| **Tanggal uji** | 11 Desember 2026 |
| **Penguji** | Sebelas agen: C1 (copywriting, kode), K1 (Latihan, Belajar, Beranda, PWA, kode), L1 dan L1b (Lab: pintu dan wizard), L2 (Hasil), L3 dan L3b (Periksa, kasus khusus, Kasusmu, Bagikan, contoh), S1 (keamanan, kode + katalog Supabase), V1 (sapuan visual), **G2** (konsistensi gaya Logivo, probe `getComputedStyle` 1440 dan 390 + kode), **L4** (Lab Hitung menyeluruh: 22 jenis ahli waris, kondisi, harta, kombinasi, 1024×768) |
| **Cara uji** | Sebagai **tamu** (tanpa login). Browser untuk L1, L1b, L2, L3, L3b, L4, G2, V1; **tanpa browser** (hanya kode dan teks) untuk C1, K1, S1. Bukti: ✅ terlihat di layar, 🧾 `file:baris`, 👀 belum pasti |
| **Dasar angka fikih** | Hanya `docs/kb/16_kasus_uji.md` dan `docs/kb/18_matriks_khilaf.md` |
| **Bahan pembanding** | `laporan-qa-v1.md`, `_artikel-v3.2.md` (klaim laboratorium), `_brief-agen.md` |
| **Penyusun** | Penggabungan sebelas berkas `docs/qa/temuan/*.md`; duplikat antaragen digabung dan ID asal disebut |

> **Catatan keamanan penting.** Rahasia `x-cron` untuk pengiriman push pernah tampil di keluaran audit S1 (hasil `select command from cron.job`). Anggap **sudah terekspos**: putar (rotasi) `CRON_RAHASIA` di Supabase, perbarui jadwal cron dan fungsi `kirim-push`, lalu simpan nilainya di Vault. Lihat SEC-001 dan bagian 6. Laporan ini tidak memuat nilainya.

---

## 1. Ringkasan Singkat

### 1.1 Jumlah temuan

Sebelum digabung ada **±604 temuan mentah** dari sebelas agen. Setelah duplikat antaragen digabung dan butir 🟡/💡 yang sejenis dikelompokkan, laporan ini memuat **236 butir** (🔴 dan 🟠 hampir semuanya satu baris sendiri; 🟡/💡 sering mewakili beberapa temuan mentah, ID asalnya tercatat di kolom "Asal").

| Prioritas | Artinya | Jumlah butir |
|---|---|---|
| 🔴 **Tinggi** | Rusak, data salah, menyesatkan, celah, atau buntu. Perbaiki lebih dulu. | **10** |
| 🟠 **Sedang** | Mengganggu alur, ada jalan keluar. | **129** |
| 🟡 **Rendah** | Kurang rapi atau kurang nyaman. | **81** |
| 💡 **Peluang UX** | Bukan bug; saran dengan alasan perilaku pengguna. | **16** |

Verifikasi 🔴: dari **18 temuan 🔴 mentah**, **10 tetap 🔴**, **4 digabung** ke butir lain (L1-051, L3-023, L3-073 ke LAB-001; L2-005 ke LAB-003), dan **4 diturunkan** karena bukti kode tidak sekuat klaim: K1-091 (PWA-001, 👀 belum dibuktikan), L3-001 (PRK-001, hanya terbukti pada berkas impor; wizard punya pertanyaannya), L2-001 (HSL-003, ada jalan lewat wizard), L2-004 (HSL-004, banding madzhab ada di mode Belajar).

**Penambahan G2 dan L4 (11 Desember 2026, sore):** dua agen tambahan menyumbang 68 temuan mentah (G2 konsistensi gaya Logivo 34, L4 Lab Hitung menyeluruh 34; tidak ada 🔴). Sebanyak 12 digabung ke butir lama (tercatat di kolom Asal), sehingga **56 butir baru**: 🟠 21, 🟡 29, 💡 6. L4 menambah 27 butir LAB-052..LAB-078 (bagian 5.1); G2 menambah 29 butir GAY-001..GAY-029 (bagian 5.11).

### 1.2 Jumlah per fitur

| Fitur | Kode | 🔴 | 🟠 | 🟡 | 💡 | Total |
|---|---|---|---|---|---|---|
| Lab Hitung (pintu, wizard, Kasusmu, impor) | LAB | 3 | 37 | 34 | 4 | 78 |
| Hasil dan penjelasan | HSL | 2 | 22 | 6 | 1 | 31 |
| Periksa, kasus khusus, contoh jadi | PRK | 0 | 6 | 3 | 1 | 10 |
| Latihan | LAT | 0 | 9 | 2 | 1 | 12 |
| Belajar / materi | BLJ | 0 | 4 | 1 | 1 | 6 |
| Beranda, Peringkat, FAQ, Rujukan, Tur | BRD | 1 | 8 | 4 | 1 | 14 |
| **Tampilan rusak (360/390/768/1024)** | VIS | 3 | 11 | 2 | 1 | 17 |
| Keamanan dan validasi | SEC | 0 | 6 | 4 | 1 | 11 |
| PWA dan offline | PWA | 0 | 4 | 2 | 0 | 6 |
| Copywriting | CPY | 1 | 12 | 8 | 1 | 22 |
| **Konsistensi gaya Logivo** | GAY | 0 | 10 | 15 | 4 | 29 |
| **Jumlah** | | **10** | **129** | **81** | **16** | **236** |

### 1.3 Vonis

**Siap uji kegunaan penelitian (think aloud + SUS, tugas T1-T3)? BELUM, tetapi dekat.** Mesinnya benar: 22 dari 24 kasus KB 16 yang bisa dimasukkan tepat sampai ke rupiah; M1-M12 munasakhat cocok; pembulatan eksak. Yang menghalangi bukan angka, melainkan tiga hal:
1. **Peserta bisa buntu di pintu masuk.** LAB-001 (kartu "saudara kakek" menolak Lanjut pada hampir setiap keluarga yang kakek-neneknya sudah wafat) menghalangi T1 dan semua kasus nyata; LAB-002 ("Belum tahu" dijanjikan boleh, ternyata tak menghasilkan apa pun); LAB-003 (angka ×100 diam-diam).
2. **Artikel menjanjikan lebih dari yang ada.** "Bisa dicoba dengan perbandingan sebelum dan sesudah" tidak ada (HSL-001), "kembalikan susunan awal" tidak ada dan percobaan menimpa kasus tersimpan (HSL-002), banding madzhab berdampingan hanya di mode Belajar (HSL-004), jembatan materi ke Lab satu arah (PRK-005). Bagian klaim ini harus diubah atau fiturnya ditambah (bagian 2.2).
3. **Tampilan di tablet dan HP rusak untuk navigasi dan dialog** (VIS-001..003), dan kanal laporan masalah mengarah ke URL placeholder (BRD-001), padahal peserta akan memakainya.

Syarat minimum sebelum sesi peserta pertama: LAB-001, LAB-002, LAB-003, HSL-002, VIS-001, VIS-002, VIS-003, BRD-001, CPY-001 beres, dan bagian artikel "bisa dicoba / banding madzhab" disesuaikan dengan kenyataan.

**Layak jual? BELUM.** Selain syarat di atas: (a) lencana "Draf, belum direview tim keilmuan" di hampir setiap layar (HSL-014) membuat produk tampak belum resmi; (b) tautan tim masih "PLACEHOLDER (tebakan)" (BRD-002); (c) klaim privasi di FAQ bertentangan dengan Kebijakan Privasi (CPY-001) dan "isi soal rahasia" tak terjaga di server (SEC-003); (d) offline belum memenuhi janji (PWA-002); (e) mode Arab baru 24% terjemah dan tampak rusak (CPY-014, VIS-012); (f) tak ada cetak (HSL-019); (g) gaya Logivo belum merata: Peringkat, Kebijakan Privasi, Syarat, dan pesan galat `#/k/` masih bergaya lama dan halaman hukum tak punya tautan Kembali atau kaki halaman (GAY-001..005); (h) angka kewajiban yang tak masuk akal (jenazah/hutang/wasiat melebihi harta) tampil tanpa peringatan (LAB-052, LAB-053, LAB-009) dan wala', riqq, murtad, li'an tak punya tempat serta tak disebut "belum didukung" (LAB-055, LAB-056). Nilai jual utamanya (hasil benar, penjelasan berlapis, banding madzhab, munasakhat) kuat; yang kurang adalah kerapian dan kejujuran klaim.

---

## 2. Kesiapan Laboratorium vs Artikel

### 2.1 Klaim artikel → kenyataan

Skor: ✅ terbukti · ⚠️ sebagian atau dengan syarat · ❌ tidak terbukti.

| Klaim artikel v3.2 | Kenyataan | Skor | Butir |
|---|---|---|---|
| **Empat ruang** (Tabel 6): Lab Hitung, Periksa, Banding madzhab, Latihan | Ruang ada. Nama di UI: "ArifLab", "Lab Hitung", "Bandingkan madzhab" (beda dengan artikel) | ⚠️ | CPY-002 |
| **Lab Hitung**: "menyusun keluarga ... lalu mengubah anggota dan mengamati dampaknya" | Menyusun keluarga bisa, tetapi buntu pada keluarga yang kakek-neneknya wafat; mengubah anggota di Hasil hanya jumlah jenis yang sudah ada | ⚠️ | LAB-001, HSL-003 |
| **Periksa**: cerita per babak "di atas pohon" | Ada kisah per babak di `/langkah/4`, tetapi tanpa linimasa/heading, halaman 5.474 px untuk 5 babak; di 360 pohon dulu, cerita di 1.057 px | ⚠️ | PRK-004 |
| **Banding madzhab**: empat madzhab berdampingan, perbedaan disorot | Hasil biasa hanya membuka dialog "pilih satu"; tabel berdampingan hanya di mode Belajar; kasus radd di Hanbali/Hanafi/Maliki TIDAK_DIDUKUNG | ❌ | HSL-004 |
| **Latihan**: umpan balik per kolom, bantuan bertahap | Ada (kolom ditandai, petunjuk setelah 2 usaha); keadaan bantuan hilang saat muat ulang | ✅ | LAT-006, LAT-007 |
| **Prinsip 1 Berlapis** (siapa dapat berapa, alasan satu kalimat, langkah/tabel/rujukan) | Ketiga lapis ada; lapis 3 padat; "Kenapa begitu?" hanya judul rujukan + kode mentah | ⚠️ | HSL-012, HSL-013 |
| **Prinsip 2 Bisa dicoba** ("ditambah, dihapus, diubah langsung dari hasil ... perbandingan sebelum dan sesudah") | Hanya jumlah jenis yang ada; jenis baru pindah ke wizard; **tak ada** sebelum/sesudah | ❌ | HSL-001, HSL-003 |
| **Prinsip 3 Arti awam dulu, maks. satu istilah baru per langkah** | Arti awam di kalimat ya; batas satu istilah dilanggar di tashih, radd, bagian awal, mafqud, 1-1, 7-2 | ⚠️ | HSL-012, BLJ-003 |
| **Prinsip 4 Salah itu informatif** | Latihan ✅; kuis mode langsung membocorkan jawaban tanpa kesempatan kedua; wizard menulis "Pilihan Ya atau Tidak belum dipilih" pada kontrol yang tak ada | ⚠️ | LAT-004, LAB-001 |
| **Prinsip 5 Satu sumber angka** (pohon, tabel, langkah, banding madzhab, kunci soal) | Daftar, pohon, tabel, langkah, modal, Bagikan sama untuk 22 kasus. Selisih: haml Rp 2 tak dilaporkan; beranda memakai dua sumber (23 soal vs bank); teks Bagikan M2 tak menyebut kasus berlapis | ⚠️ | HSL-024, BRD-003, HSL-023 |
| **Pola papan tulis** (tanya → aturan → keluarga ini → hitung+alasan → jembatan) | Konsisten di tahap 1-3 dan 5; tashih dan radd menumpuk 3-6 ide | ⚠️ | HSL-012 |
| **Percobaan 1** (istri, ibu, 2 saudara kandung; ashl 12 → tashih 24; lalu tambah ayah) | Kondisi awal: angka tepat (6/4/7/7), tashih dijelaskan ✅. "Tambah ayah" tidak langsung dari Hasil dan tanpa sebelum/sesudah; wizard bisa buntu | ❌ (angka ✅) | HSL-001, HSL-003, LAB-001 |
| **Percobaan 2** (munasakhat M2: 24 lalu 3, jami'ah 72, istri 16 = 9 + 7) | Angka cocok KB; penurunan 72 tersaji, tetapi "9 + 7" tidak ditulis di Hasil dan alasan tabayun tidak berarti awam | ⚠️ | HSL-023, PRK-003 |
| **T1** (menambah ayah di Lab) | Berisiko gagal: jalur wizard buntu bila kakek wafat (L1: TC-A14 Gagal) | ❌ (disimpulkan) | LAB-001 |
| **T2** (Periksa, "berapa bagian ibu, dari siapa") | 16 terlihat di daftar, dua sumbernya hanya setelah membuka dialog dan menghitung sendiri (TC-A15 Sebagian); Periksa tak berstruktur | ⚠️ | PRK-004, HSL-023 |
| **T3** (satu soal Latihan) | Alur ada; hanya dibaca dari kode (tanpa uji browser) | ⚠️ (disimpulkan) | LAT-* |
| **Tabel 9** cakupan uji fungsi (dasar, 'aul, radd; munasakhat; gharqa; dzawil arham; haml; input tak lengkap) | Dasar/'aul/radd ✅. Munasakhat ✅ (M1-M12). Gharqa serentak ✅ (impor); gharqa tengah rantai tak bisa dimasukkan. Dzawil arham ✅ mesin, **tak ada pintu di wizard** (B24). Haml ✅ angka masuk akal, selisih Rp 2. **Input tak lengkap: "aplikasi bertanya, tidak menebak" tidak sepenuhnya**: hamil bawaan "Tidak", Sebelum/Sesudah dianggap lengkap, "Belum tahu" tak menghasilkan | ⚠️ | HSL-010, LAB-007, LAB-022, LAB-002, PRK-001 |
| **Tabel 4 (JTBD)**: tiga kelompok pengguna | Lihat bagian 3 | ⚠️ | |
| **Orang awam memasukkan kasusnya, semua kerabat tercakup** (L4) | 22 jenis + menu hubungan jauh; wala', riqq, murtad, li'an tak ada; dzawil arham (Bibi) dapat ditambah tetapi tidak dihitung; cicit tampil sebagai "Cucu 2"; mawani' hanya beda agama dan pembunuhan | ⚠️ | LAB-054, LAB-055, LAB-056, HSL-010 |
| **Angka kewajiban** (jenazah, hutang, wasiat) (L4) | Benar bila masuk akal; bila melebihi harta tampil tak masuk akal tanpa peringatan; kalimat "kelebihan hanya berlaku bila semua ahli waris setuju" muncul juga saat sisa 0 | ⚠️ | LAB-009, LAB-052, LAB-053 |
| **Gaya Logivo di seluruh aplikasi** (keputusan 2026-10-01) (G2) | 11 dari 20 layar penuh; 4 campuran; 5 gaya lama (Peringkat, Privasi, Syarat, `#/k/` galat, contoh tak ditemukan); 9 tombol sekunder masih berbingkai; 6 aturan hover masih neobrutalism | ⚠️ | GAY-001..GAY-010 |
| **Tabel 1**, kolom ARIF: hasil, dalil, alasan terhalang, langkah, munasakhat, ubah keluarga, latihan | Hasil ✅, dalil ⚠️ (kode mentah), terhalang ✅, langkah ✅, munasakhat ✅, "ubah keluarga dan lihat dampak" ❌ setengah, latihan ✅ | ⚠️ | HSL-013 |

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
| **Lab Hitung (wizard)** | ⚠️ Layak dengan syarat | Bahasa ramah dan pertanyaan pendek (pujian C1 dan L1), tetapi buntu pada keluarga yang kakek-neneknya wafat (LAB-001) dan "Belum tahu" tak menghasilkan (LAB-002). Di HP pertanyaan di bawah lipatan (VIS-004). Awam tak akan sampai Hasil. |
| **Hasil** | ✅ Layak, dengan perbaikan | Angka benar, alasan terhalang satu kalimat, modal per orang di tempat, sembunyikan nominal. Kekurangan: "bisa dicoba" tak lengkap; tahap tashih/radd terlalu padat; kode mentah di "Kenapa begitu?". |
| **Periksa (munasakhat)** | ⚠️ Layak untuk konsultan, berat untuk awam | Angka benar, "Ubah sesuatu" terarah; istilah (jami'ah, tabayun, mas'alah) tanpa arti awam; halaman panjang. |
| **Banding madzhab** | ❌ Belum | Tak ada tampilan berdampingan di Hasil; radd tak didukung; kode internal bocor di madzhab non-Syafi'i. |
| **Latihan** | ✅ Layak | Tangga bantuan dan umpan per kolom ada; kelemahan: empat pintu "acak" membingungkan, sesi kuis hilang saat muat ulang, topik soal acak bocor. |
| **Belajar** | ✅ Layak (pelajaran 1-1 sangat baik) | Konkret sebelum abstrak. 5-1 dan 7-2 melompat ke banyak istilah; durasi tak jujur; prasyarat sebagian tak logis; jargon "KB". |
| **Mode Arab** | ❌ Tidak layak | 24% terjemah, bidi kacau, pohon Kasusmu kosong. |

---

## 3. Perjalanan Pengguna Kunci per JTBD (Tabel 4 artikel)

Status: **Berhasil / Tersendat / Gagal**. "(diuji)" = ada agen yang menjalankannya di browser. "(disimpulkan)" = disimpulkan dari temuan atau kode, belum diuji langsung. Uji end-to-end dengan persona (W1) **belum dijalankan** (bagian 11).

| Pengguna | JTBD (Saat ... ingin ...) | Status | Yang terjadi | Butir |
|---|---|---|---|---|
| Pelajar | Salah soal, ingin tahu langkah yang salah | **Berhasil** (disimpulkan dari kode) | Kolom salah ditandai, kolom benar disebut, petunjuk setelah 2 usaha. Tersendat kecil: hanya satu kolom ditunjuk, bantuan hilang saat muat ulang | LAT-006, LAT-007 |
| Pelajar | Sudah hafal aturan, ingin lihat dalam kasus utuh | **Tersendat** (diuji) | Contoh jadi dari pelajaran ada tetapi hanya-baca, kadang menulis "Belum ada ahli waris" di atas dua penerima, tanpa "ubah sendiri" | PRK-005 |
| Konsultan | Hasil dipertanyakan, ingin tunjukkan pecahan, langkah, rujukan | **Tersendat** (diuji) | Pecahan dan langkah ada; rujukan tampil sebagai kode mentah; tak ada cetak/PDF untuk dibawa | HSL-013, HSL-019 |
| Konsultan | Kasus berlapis, ingin periksa hitungan sendiri cepat | **Tersendat** (diuji) | M1-M12 lewat impor cocok KB; lewat wizard puluhan klik; M3 jami'ah 93.312 tanpa ikhtishar; gharqa tengah rantai tak bisa dimasukkan | LAB-050, PRK-003 |
| Umum | Rapat keluarga, ingin tahu tiap orang berapa rupiah | **Gagal** pada keluarga umum (diuji), **Berhasil** bila kakek-nenek masih hidup | Wizard buntu bila kakek/nenek wafat (LAB-001). Bila lolos, hasil benar; di HP angka pertama di balik bar bawah (HSL-020) | LAB-001, HSL-020 |
| Umum | "Kok saya tidak dapat?", ingin alasan satu kalimat | **Berhasil** di layar (diuji), **Tersendat** saat dibagikan | "Terhalang oleh Ayah." jelas; pesan Bagikan tidak memuat yang tak dapat bagian dan tak ada tautan | HSL-018 |
| Semua | Ragu satu angka, ingin tahu mengapa tanpa kehilangan tempat | **Berhasil** (diuji) dengan catatan | Modal per orang terbuka di tempat; "Langkah demi langkah" menutup layar penuh; tahap tashih terlalu padat | HSL-012 |
| Semua | Ingin tahu "bagaimana kalau" | **Tersendat** (diuji) | Tidak ada sebelum/sesudah, tidak ada kembali ke awal, coba-coba menimpa kasus tersimpan | HSL-001, HSL-002 |

---

## 4. Peta Temuan per Bagian

Jumlah butir per severity (🔴 / 🟠 / 🟡 / 💡). Satu butir bisa menyentuh beberapa rute; di sini dihitung di bagian pemiliknya.

| Bagian | Rute / layar | 🔴 | 🟠 | 🟡 | 💡 | Butir utama |
|---|---|---|---|---|---|---|
| Lab Hitung: pintu, Awal Lab, wizard (Almarhum, Harta, Keluarga, Periksa), Kasusmu, Impor | `#/hitung`, `#/hitung/<id>/langkah/1..4`, `#/riwayat` | 3 | 37 | 34 | 4 | LAB-001..LAB-078 |
| Hasil, penjelasan, Bagikan, Cetak | `#/hitung/<id>` | 2 | 22 | 6 | 1 | HSL-001..HSL-024 |
| Periksa, kasus khusus, contoh jadi | `/langkah/4`, `#/lab/contoh/...`, `#/k/<slug>` | 0 | 6 | 3 | 1 | PRK-001..PRK-010 |
| Latihan | `#/latihan`, `#/latihan/soal/..`, `#/latihan/kuis` | 0 | 9 | 2 | 1 | LAT-001..LAT-012 |
| Belajar | `#/belajar`, pelajaran | 0 | 4 | 1 | 1 | BLJ-001..BLJ-006 |
| Beranda, Peringkat, FAQ, Rujukan, Tur | `#/`, `#/peringkat`, `#/faq`, `#/rujukan` | 1 | 8 | 4 | 1 | BRD-001..BRD-014 |
| Header, dialog, pelampung, hero | semua halaman | 3 | 11 | 2 | 1 | VIS-001..VIS-017 |
| Supabase, edge function, SQL | server | 0 | 6 | 4 | 1 | SEC-001..SEC-011 |
| Service worker, manifest | PWA | 0 | 4 | 2 | 0 | PWA-001..PWA-006 |
| Teks di semua layar | seluruh situs | 1 | 12 | 8 | 1 | CPY-001..CPY-023 |
| Konsistensi gaya Logivo | `#/peringkat`, `#/privasi`, `#/syarat`, `#/faq`, `#/glosarium`, `#/tanya-jawab`, `#/amin`, `#/k/<slug>`, tombol dan token global | 0 | 10 | 15 | 4 | GAY-001..GAY-029 |

---

## 5. Temuan per Fitur

Urutan di tiap fitur: 🔴 → 🟠 → 🟡 → 💡. **Bagian visual (5.7 VIS) diletakkan menonjol** dengan peta cepat per lebar layar. ID baru per fitur; "Asal" berisi ID di berkas agen (`temuan/<agen>.md`). ID v1 (G-, H-, V-, X-...) di kolom Asal berarti temuan v1 yang masih ada.

### 5.1 LAB: Lab Hitung (pintu, wizard, Kasusmu, impor)

Butir L4 (LAB-052..LAB-078) ditambahkan di akhir tabel severity masing-masing; tujuh temuan L4 yang sudah ada digabung ke butir lama dan tercatat di kolom Asal (LAB-003, LAB-005, LAB-009, LAB-034, LAB-038, LAB-042, HSL-010). Hasil test case L4: TC-L4-01 (66 orang, 4 istri + ayah + ibu + 60 anak, harta 240 jt; istri 1/32, ayah dan ibu 1/6, anak 13/1440) **Lulus** dan tampil ±3,7 detik; TC-L4-04 (ganti madzhab lalu Ubah data) dan TC-L4-05 (muat ulang di langkah Keluarga, 13 bagian pulih) **Lulus**; TC-L4-03 (harta sebagian) **Lulus** fungsi, copy bermasalah (LAB-070); TC-L4-02 (cicit) dan TC-B44 varian (wasiat/hutang/jenazah melebihi harta) **Sebagian** (LAB-052, LAB-053, LAB-054); TC-B49 (5 istri) **Sebagian**; TC-B45/B46 (beda agama, membunuh) **Sebagian** (LAB-055); wala' **Gagal** (LAB-056).

Kolom: ID · Asal (ID agen) · Di bagian mana · Masalahnya · Cara memunculkan · Dampak · Saran · Heuristik · Bukti. Bukti: ✅ terlihat di layar, 🧾 file:line, 👀 belum pasti.

#### 🔴 Tinggi

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| LAB-001 🔴 | L1-001, L1-051, L3-023, L3-073, L3-076, V1-026 | Wizard langkah Keluarga, kartu "Saudara laki-laki Kakek dari ayah" (`#/hitung/<id>/langkah/3`) | **Jalan buntu.** Kartu hanya punya penghitung 0/0, tanpa Ya/Tidak, tetapi tombol Lanjut menolak dengan "Pilihan Ya atau Tidak belum dipilih." Muncul begitu seorang kakek/nenek dicatat "Sudah meninggal" (juga pada kasus biasa Istri + Anak). Satu-satunya jalan: mengarang seorang paman, atau mengubah fakta. | Kasus keluarga sungguhan, Ayah wafat sebelum, Kakek "Sudah meninggal", Lanjut dengan 0/0. | Hampir setiap keluarga nyata (kakek-nenek sudah wafat) tidak bisa sampai Hasil. Kasus "tanpa ahli waris" (TC-B52), mafqud dan banyak kasus KB 16 tidak bisa dimasukkan lewat UI. Tugas T1 di artikel bisa buntu. | Anggap 0/0 sebagai jawaban "Tidak", atau tampilkan Ya/Tidak dulu; lewati bagian yang tak memengaruhi hasil. | H1, H3, H5, H9 | ✅ 1440 dan 1024 (diulang beberapa agen); 🧾 `layar/keluarga/KanvasKeluarga.tsx:34` (`BAGIAN_YA_TIDAK` tak memuat `saudaraKakek`) vs `kelompok.ts:174` (`kekuranganBagian` mewajibkan `sudahDijawab`) |
| LAB-002 🔴 | L1-024 | Wizard Keluarga → Periksa (`/langkah/4`), orang "Belum tahu" | **Janji palsu + buntu.** Kartu berkata "Tidak apa-apa, pertanyaan ini muncul lagi di Periksa", Periksa berkata "hasil ditampilkan sebagai beberapa kemungkinan". Padahal satu orang "Belum tahu" membuat hasil tak bisa dihitung; satu-satunya tombol utama "Pastikan" hanya menggulir ke pertanyaan. | Ayah wafat sebelum, Ibu "Belum tahu", Kakek hidup, lanjut ke Periksa, klik "Pastikan" tiga kali. | Orang awam yang sungguh tidak tahu (alasan pintu "kasus keluarga sungguhan") tidak pernah mendapat hasil. Teks menjanjikan hal yang tidak ada. | Hitung per kemungkinan (mesin sudah bisa), atau ubah teks jujur ("perlu dijawab dulu") dan beri jalan "tanyakan ke keluarga". | H1, H2, H5 | ✅ 1440; 🧾 `belumPasti.ts` (`bisaDihitungDenganKemungkinan` false bila ada `tidakDiketahui`, dengan komentar bahwa ini belum didukung) dan `statusPeriksa.ts:25` |
| LAB-003 🔴 | L1-009, L2-005, L4-003 | Wizard langkah Harta, kotak "Total harta peninggalan"; sama di modal "Ubah harta" di Hasil | **Angka salah 100× diam-diam.** Semua non-angka dibuang: tempel "Rp 1.500.000,00" menjadi 150.000.000; "1,5" menjadi 15; "-5000" menjadi 5.000; 20 digit diterima. | Ketik atau tempel nilai itu di kotak harta. | Nominal seluruh ahli waris salah 100× tanpa peringatan; melanggar prinsip "eksak" dan "satu sumber angka". Salin dari rekening/Excel sangat lazim. | Tafsirkan koma sebagai desimal atau tolak dengan pesan; tolak minus; batas digit; tampilkan terbilang ("seratus lima puluh juta") sebagai pembaca terbalik. | H5, H9 | ✅ 1440 (dua agen); 🧾 `layar/wizard/IsianUang.tsx:51` (`value.replace(/\D/g,'')`) |

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| LAB-004 🟠 | L1-002, L3-008 | Wizard Keluarga, kartu Istri | Istri sudah "Ya" tetapi jumlah masih 0; pesan yang tampil "Pilihan Ya atau Tidak belum dipilih" padahal Ya sudah dipilih. | Istri Ya, Lanjut tanpa menekan +. | Orang mencari tombol yang sudah ia tekan. | "Isi jumlah istri (minimal 1), atau pilih Tidak." Atau mulai dari 1. | H5, H9 | ✅ 1440 |
| LAB-005 🟠 | L1-003, L3-074, L4-014 | Penghitung "Paman kandung ayah" | Nama aksesibel tombol −/+ "Tambah/Kurangi Kakak/adik laki-laki kandung" padahal teks terlihat "Paman kandung ayah". | Baca `aria-label` di kartu saudara kakek. | Pembaca layar menyebut kerabat yang salah (WCAG 2.5.3). | Pakai sebutan kartu yang sama. | H4 | ✅ DOM; 🧾 `PenghitungOrang.tsx:22,52` |
| LAB-006 🟠 | L1-004, L1-025, L3-030, L3-075 | Wizard Keluarga, urutan dan relevansi kartu | Kerabat paling jauh ditanya sebelum yang dekat (saudara kakek, anak paman sebelum kakak/adik). Kakek-nenek, kakak-adik dan kerabat jauh tetap ditanya walau Ayah hidup dan jelas menghalangi mereka; janin "dari suami lain" juga memicu kartu tak relevan. | Istri + Ayah hidup: ada 8 kartu berurutan. | Alur panjang, jawaban asal, dan jalan masuk ke LAB-001. | Tanya kakak/adik dulu; sembunyikan bagian yang tak memengaruhi hasil di semua kemungkinan. | H2, H7, H8 | ✅ 1440 dan 1024 |
| LAB-007 🟠 | L1-005, L1-026, L3-009 | Kartu orang "Sudah meninggal" | Sebelum/Sesudah tidak dijawab tetapi dianggap lengkap: "Bagian ini sudah lengkap" muncul, Lanjut aktif, dan pohon mini menulis "meninggal sebelum almarhum". | Ayah/Kakek → Sudah meninggal, jangan pilih Sebelum/Sesudah. | Asumsi diam-diam atas fakta yang menentukan siapa mewarisi; melanggar "data kurang, tanya". | Wajibkan pilihan, atau tulis "belum dipilih" di pohon. | H1, H5 | ✅ 1440 |
| LAB-008 🟠 | L1-007 | Kartu "Kamu" (langkah 3 akhir) | Berlabel "Tidak wajib / boleh kosong" tetapi Selesai ditolak "Pilihan Kamu belum dijawab". | Klik Selesai tanpa memilih. | Wajib atau tidak, bingung. | Pilihan "Lewati" yang jelas. | H4, H5 | ✅ 1440 |
| LAB-009 🟠 | L1-008, L4-004 | Wizard langkah Harta | Utang Rp 150 jt > harta Rp 100 jt tampil "Hutang −Rp 150.000.000", "Untuk ahli waris Rp 0" tanpa peringatan; Lanjut tetap aktif; pesan wasiat menyesatkan. | Harta 100 jt, utang 150 jt, wasiat 50 jt. | Hasil Rp 0 tanpa penjelasan. | Peringatan "utang melebihi harta"; batasi potongan pada sisa. | H5, H9 | ✅ 1440 |
| LAB-010 🟠 | L1-010, L3-038 | Awal Lab dan Kasusmu, Hapus kasus yang sedang berjalan | Kasus yang dihapus muncul lagi lewat "Lanjutkan" di `#/hitung` dan kembali ke daftar. Janji "tidak bisa dikembalikan" dilanggar. | Buat kasus, kembali ke Lab, Hapus dari Kasusmu, lihat hero "Lanjutkan". | Penghapusan tidak benar-benar menghapus. | Hapus juga sesi aktif bila id sama. | H1, H5 | ✅ 1440, 1024; 🧾 `BerkasKasus.tsx:48` vs `Aplikasi.tsx` |
| LAB-011 🟠 | L1-012 | Awal Lab, 6 tombol kartu dan tombol "Buka" | Tombol "Lanjutkan", "Mulai dari nol", 4 templat, dan "Buka" tidak punya nama aksesibel. | `read_page` interaktif di `#/hitung`. | Pembaca layar hanya membaca "tombol" (WCAG 4.1.2, 2.5.3). | `aria-label` berisi judul kartu. | H4 | ✅ 1440 |
| LAB-012 🟠 | L1-013, L1-018 | Awal Lab, templat "Istri dan anak" dan "Ibu dan saudara" | Kasus dari templat tampil "Lanjutkan, data belum lengkap" sedangkan Hasilnya berstatus "Pasti" dengan harta Rp 0; Ayah/Ibu tidak pernah ditanya padahal bisa menghijab. Ubin tidak menyebut isinya (berapa anak/saudara apa). | Templat → langsung Hasil → kembali ke Lab. | Dua layar bertentangan; Hasil "Pasti" bisa salah. | Templat membuka wizard di Harta dan menanyakan Ayah/Ibu, atau tandai Hasil "perlu data". Sebut rincian templat. | H1, H4, H6 | ✅ 390 dan 1440 |
| LAB-013 🟠 | L1-014 | Awal Lab, Kasusmu | Kasus yang hanya dibuka otomatis berlabel "Tersimpan" (permanen, ikut akun), padahal teks bilang "tersimpan otomatis 30 hari (Sementara)". Satu label, dua arti. | Buka templat, lihat Kasusmu. | Orang tak tahu mana yang akan hilang. | "Sementara" sampai pengguna menyimpan. | H1, H2 | ✅ 1440 |
| LAB-014 🟠 | L1-015, L3-011 | Awal Lab, Impor file | Berkas rusak: pesan Inggris teknis ("Expected property name or '}' in JSON...") dengan register gaul, muncul ±970 px di bawah tautan (di luar layar); memilih berkas bernama sama tak memicu apa pun; berkas 12 MB dibaca penuh tanpa batas. | Impor berkas `{bukan json`, kosong, `[]`, 12 MB. | Orang menekan Impor lalu tidak melihat apa pun. | Pesan awam di dekat tautan, batas ukuran, kamus untuk semua galat. | H1, H9 | ✅ 1440; 🧾 `kasus.ts:31-34,154-157` |
| LAB-015 🟠 | L1-021, L2-056 | URL rekaan `#/hitung/xyz`, `/langkah/99`, `#/asdf` | Membuka kasus lain yang terakhir dipakai dengan URL tetap `xyz`, hanya toast; `#/asdf` berubah diam-diam ke kasus terakhir; langkah 99 dan −1 membuka Hasil tanpa memperbaiki URL. | Ketik URL-nya. | Orang melihat kasus lain di bawah alamat yang salah; tautan tersalin menyesatkan. | Halaman "tidak ditemukan" dengan jalan ke Lab; normalkan URL. | H4, H9 | ✅ 1440 |
| LAB-016 🟠 | L1-022, L2-055, L3-061 | Seluruh wizard dan "Ubah data" | Langkah memakai `history.replaceState`: Back dari langkah 3 keluar dari Lab; "Ubah data" lalu Back tidak kembali ke Hasil; `/cerita` dan `/langkah/4` dua alamat untuk layar berbeda. | Selesaikan beberapa langkah, tekan Back. | Pengguna HP (Back sistem) kehilangan tempat. | `pushState` per langkah. | H3, H4 | ✅ `history.length`; 🧾 `Aplikasi.tsx:166-172` |
| LAB-017 🟠 | L1-023, L1-044 | Pintu Lab ("Belajar atau latihan soal" / "Kasus keluarga sungguhan") | Dua `role=radio` tanpa nama aksesibel, `aria-checked` tetap false, dua-duanya `tabindex=0`, panah tak memindahkan fokus; bertingkah seperti tombol. Pintu tidak menjelaskan mulai dari mana dan namanya bercampur dengan menu Belajar/Latihan. | `read_page` di pintu. | Pembaca layar: "radio" kosong; awam bingung memilih pintu. | Tombol biasa atau radio benar; ganti kata menjadi "Coba kasus rekaan" vs "Kasus keluargamu". | H2, H4 | ✅ DOM; 🧾 `PintuLab.tsx:27-30` |
| LAB-018 🟠 | L1-037 | Langkah 1, nama almarhum | Nama 10.000 karakter diterima; lebar halaman menjadi 114.632 px; nama panjang menembus ke semua kalimat. Nama hanya spasi diterima. | Ketik 10.000 karakter. | Tata letak rusak. | `maxLength` 60, trim, `overflow-wrap:anywhere`. | H5 | ✅ 1440 |
| LAB-019 🟠 | L1-040 | Langkah Harta, mode "Rinci per jenis" | Galat harta 0 tampil dua kali dengan kalimat berbeda; harta Rp 0 ditolak di wizard tetapi templat masuk Hasil dengan harta 0. Pengguna yang hanya ingin pecahan dipaksa mengarang angka. | Rinci → Lanjut dengan 0. | Aturan tak konsisten. | Izinkan "lewati harta, tampilkan pecahan saja". | H4, H5 | ✅ 1440 |
| LAB-020 🟠 | L1-041, L3-035 | Dialog "Hapus Suami?", dialog Kasusmu (Beri nama, Hapus) | Fokus tidak terjebak, setelah Esc fokus jatuh ke BODY, elemen lain tidak `inert`. Dialog untuk baris kosong terlalu berat. | Tambah Suami → Hapus → Tab/Esc. | Pengguna keyboard kehilangan posisi (WCAG 2.4.3). | Pengikat fokus, kembalikan fokus, tanpa dialog untuk baris kosong. | H3 | ✅ 1440, 1024 |
| LAB-021 🟠 | L1-043 | Wizard, kartu Anak setelah Istri hamil | Janin muncul sebagai "Anak laki-laki 1" dengan Ya terpilih dan pilihan keadaan biasa; pohon menggambar janin sebagai anak; salah klik "Sudah meninggal" membuat cabang "Anak dari Anak laki-laki". | Istri Ya → hamil Ya → Belum lahir → Lanjut ke Anak. | Awam mengira ia mengisi anak yang sudah ada; jenis kelamin janin diasumsikan. | Tampilkan "Janin (belum lahir)" dan jangan bawa ke kartu Anak. | H2, H5 | ✅ 1440, 👀 baris itu janin |
| LAB-022 🟠 | L3-027, L1-030 | Pertanyaan "apakah Ibu/Istri sedang hamil?" | "Tidak" sudah terpilih sebelum menjawab, padahal wizard lain sengaja tanpa jawaban bawaan; 4 istri = 4 pertanyaan hamil. | Ibu/Istri masih hidup. | Kehamilan yang tak diketahui tercatat "Tidak" diam-diam (prinsip "data kurang, tanya"). | Tanpa pilihan awal; tanya sekali per keluarga. | H5 | ✅ 1024, 1440 |
| LAB-023 🟠 | L3-028, L3-029 | Dialog "Janin Ibu dari siapa?" | Dibatalkan (Esc/Batal) tetapi pilihan "Ya" tetap tertanda dan ringkasan tetap "Kondisi khusus: Tidak ada". Satu-satunya pilihan "Suami lain"; Ayah tidak ada tanpa penjelasan. | Hamil Ya → Esc. | Tampilan dan model tak sinkron. | Kembalikan ke jawaban lama; tulis alasan atau tampilkan Ayah. | H2, H3 | ✅ 1024 (👀 mungkin disengaja) |
| LAB-024 🟠 | L3-078, L1-032, L3-082 | Khuntsa dan wafat bersamaan via wizard | "Kelaminnya belum jelas" sejajar "Masih hidup/Sudah meninggal/Belum tahu" (dua hal berbeda dalam satu pertanyaan), tanpa istilah dan alasan; lalu "Sudah dewasa (baligh)?" tanpa alasan. Wafat bersamaan (gharqa) tidak punya pintu (hanya Sebelum/Sesudah). | Anak → Kelaminnya belum jelas. | Kasus khusus hanya terjangkau lewat impor JSON. | Pertanyaan terpisah + satu kalimat alasan; opsi "Bersamaan". | H2, H7 | ✅ 1024; 🧾 `keadaanOrang.ts` |
| LAB-025 🟠 | L3-024 | Pertanyaan "Ada yang hilang tanpa kabar?" → daftar Ayah/Ibu | Dua kotak centang bernama aksesibel "on", tanpa teks "Siapa yang hilang?". | `read_page`. | Pembaca layar tak tahu siapa. | Beri label dan pertanyaan. | H6 | ✅ |
| LAB-026 🟠 | L3-026, L1-031 | Pohon mini Keluarga | Setelah Ayah dikembalikan "Masih hidup" atau paman dihapus, pohon tetap menggambar "Ayah/Ibu dari kakek dari ayah" dan "Kerabat 1/2/3" yang tak pernah dimasukkan. | LAB-001 lalu Ubah Orang tua. | Pohon tidak benar (aturan "pohon wajib benar"). | Bersihkan simpul yatim. | H5 | ✅ 1440, 1024 |
| LAB-027 🟠 | L3-007 | Navigasi Lab Hitung | Saat ada kasus berjalan, "Lab Hitung" dan "Kembali ke Lab Hitung" membuka Hasil kasus itu (URL `#/hitung`); beranda Lab hanya lewat "Reset skenario". | Selesaikan kasus, klik Lab Hitung. | Buntu; "Reset" menakutkan. | Beranda Lab selalu terjangkau. | H3, H7 | ✅ |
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
| LAB-060 🟠 | L4-023 | Navigasi Back dari Hasil | Back dari Hasil sebuah kasus tidak kembali ke wizard kasus itu, melainkan membuka Hasil kasus yang dibuka sebelumnya (id lain). Forward kembali lagi. Riwayat berisi kasus, bukan langkah. (Beda dari L1-022 yang mencatat Back keluar dari Lab.) | Buat 3 kasus berurutan; di Hasil kasus ke-3 tekan Back dua kali. | Orang yang menekan Back untuk "ubah yang tadi" masuk ke kasus orang lain; risiko mengubah data yang salah. | Back dari Hasil ke langkah Periksa kasus yang sama. | H3, H4 | ✅ 1024 `#/hitung/<id>` → `history.back()` ×2 menampilkan id berbeda |
| LAB-061 🟠 | L4-032 | Wizard "Kasus keluarga", kartu "Anak dari Ibu" (sesudah Ibu "Sudah meninggal → Sesudah") | Kartu terbuka dengan jawaban "Ya" dan satu "Anak laki-laki 1 (Sudah meninggal, Sebelum Ibu)" yang belum pernah diisi pengguna, dengan tombol Hapus yang berkata "masih punya keturunan di pohon". Identitas jelas bukan Almarhum (almarhum tak bisa dihapus), tetapi tak diberi keterangan siapa; kemungkinan anak lk almarhum yang ikut tertarik ke Ibu. 👀 | Kasus: istri, anak lk wafat sebelum + anak pr + cucu, Ayah hidup, Ibu wafat sesudah; Lanjut sampai "Anak dari Ibu". | Pengguna menghapus orang yang dikira salah, memutus garis keturunan. | Cantumkan "(almarhum sendiri)" atau jangan tampilkan. | H1, H5 | ✅ 1024 `#/hitung/mxitj483-n23i6/langkah/3` |
| LAB-062 🟠 | L4-033 | Kartu "Anak dari Ibu" | Pertanyaan hamil: "Waktu Ibu meninggal, apakah Istri atau Nenek (dari ibu) sedang hamil?" Memakai "Istri" untuk kartu milik Ibu (maksudnya istri almarhum) dan menumpuk dua orang berbeda dalam satu pertanyaan Ya/Tidak. | Sama dengan L4-032. | Awam tidak tahu "Istri" siapa; jawaban tunggal untuk dua orang. | Satu pertanyaan per orang dengan nama lengkap ("Istri almarhum"). | H2, H5 | ✅ 1024 |

#### 🟡 Rendah dan 💡 Peluang (satu baris: bagian · masalah · saran)

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| LAB-030 🟡 | L1-006, L3-025 | Tombol Lanjut, peta bagian | "Saudara kakek Kakek dari ayah": kata Kakek dobel tanpa pemisah. Tulis "Saudara laki-laki kakek". | ✅ |
| LAB-031 🟡 | L1-016, L1-045, L3-016, L3-058, L3-072 | Dialog penjaga dan "Reset skenario" | "Riwayat hitung" (istilah lama) vs Kasusmu; "skenario" vs kasus; tombol "Reset" menakutkan padahal data disimpan. Dialog "Tinggalkan Lab Hitung?" juga muncul pada kasus yang sudah tersimpan dan bersaing dengan tur. Satu istilah, "Mulai kasus baru (yang ini tetap di Kasusmu)". | ✅ |
| LAB-032 🟡 | L1-019 | Kasusmu di 1440 | Kartu miring saling menindih; avatar "I A A" terbaca sebagai nama tombol. | ✅ |
| LAB-033 🟡 | L1-027 | Kartu "Hal lain" | Dua hal digabung (beda agama, terlibat kematian), kata "terlibat" terasa menuduh, 7 nama menjadi 14 kotak, dan ringkasan Periksa tidak menyebutnya. Pisahkan dan tampilkan di Periksa. | ✅ |
| LAB-034 🟡 | L1-028, L4-016 | Penghitung Istri | Istri ke-5: pesan mentah "ISTRI maksimal 4", tombol + tidak dinonaktifkan, pesan basi. "Istri paling banyak empat (aturan fikih)". | ✅ |
| LAB-035 🟡 | L1-029 | Penghitung anak | Tanpa batas atas (30 anak dalam 1,8 detik). Batas wajar atau "tambah banyak sekaligus". | ✅ |
| LAB-036 🟡 | L1-033, L1-046 | Kartu dan nama orang | Tiga gaya jawaban (Ya/Tidak, penghitung, 3-4 tombol); kolom nama tanpa label; "Saudara lk kandung 1" vs "Kakak/adik laki-laki kandung 1". Satu pola dan satu sebutan. | ✅ |
| LAB-037 🟡 | L1-038 | Tahun wafat | 5, 12, 1500, 2099 diterima; "-5" menjadi 5. Rentang 1900 sampai tahun ini. | ✅ |
| LAB-038 🟡 | L1-039, L4-001 | Jawaban "Sudah pernah dibagi" | Tak ada cara menyatakan sebagian/seluruhnya; pesan galat membocorkan alasan desain. Pertanyaan lanjutan + alasan bertanya. | ✅ |
| LAB-039 🟡 | L1-042 | Semua langkah | Fokus tetap di tombol Lanjut; kartu baru beranimasi menggeser ±50 px sehingga klik berikutnya meleset (data salah mungkin). Fokus ke judul, tunda interaksi. | ✅ |
| LAB-040 🟡 | L1-047 | Stepper dan tur | Centang pada "Periksa" yang belum terjawab; tur "Empat langkah" vs stepper 5 titik. Samakan hitungan. | ✅ |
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

### 5.2 HSL: Hasil dan penjelasan (inti laboratorium)

Angka layar Hasil dicocokkan dengan `docs/kb/16_kasus_uji.md`: 22 dari 24 kasus bisa dimasukkan dan semuanya tepat. Temuan di bawah bukan soal angka, melainkan **janji "laboratorium"** (bisa dicoba, bandingkan, kembalikan) dan **kejelasan penjelasan**.

#### 🔴 Tinggi

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| HSL-001 🔴 | L2-002 | Hasil setelah "Ubah jumlah" | **Tidak ada perbandingan sebelum/sesudah.** Artikel (Tabel 5 dan 7) menjanjikan "lengkap dengan perbandingan sebelum dan sesudah". Nyatanya setelah "+" pada Istri daftar langsung berubah (1/8 → 1/16) tanpa sorotan; satu-satunya tanda adalah "Tersimpan di perangkat ini". | Buka kasus Istri + Anak, Ubah jumlah Istri "+", Selesai. | Inti "ubah, amati, simpulkan" bergantung pada ingatan pengguna. Klaim artikel tidak terbukti. | Simpan "susunan awal" dan tampilkan strip selisih per orang (1/8 → 1/16, Rp 30 jt → 15 jt) dengan kalimat "yang berubah karena ...". | H1, H6 | ✅ 1440 |
| HSL-002 🔴 | L2-003 | Hasil, "Ubah jumlah" dan "Reset skenario" | **Coba-coba menimpa kasus tersimpan tanpa Urungkan.** Tidak ada "kembalikan susunan awal" (artikel Tabel 14 no. 4 menyatakan sudah ditambah). "Reset skenario" tidak mengembalikan, melainkan membuka kasus baru dan menyimpan isian sekarang sebagai "data belum lengkap". | Buka kasus, tambah satu istri, tutup, muat ulang: kasus asli hilang, tersimpan versi 2 istri. | Kasus nyata keluarga rusak karena coba-coba; pelajar tak bisa kembali. Mengancam keselamatan data. | Dua mode: "Coba-coba" (salinan sementara dengan "Kembali ke awal") dan "Ubah kasus"; atau tombol Urungkan di toast. | H3, H5 | ✅ 1440; 🧾 `Hasil.tsx` (kaki), teks konfirmasi Reset |

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| HSL-003 🟠 | L2-001 | Hasil, modal orang "Ubah jumlah" | Artikel menjanjikan anggota "ditambah, dihapus, atau diubah langsung dari hasil". Nyatanya hanya jumlah jenis yang sudah ada; menambah jenis baru (mis. ayah di Percobaan 1) memaksa ke wizard langkah 3. Diturunkan dari 🔴: ada jalan keluar lewat wizard, tetapi pelajar kehilangan konteks angka sebelumnya. | Kasus Istri + Ibu + 2 saudara, ketuk Ibu → "Ubah jumlah". | "Bagaimana kalau" tidak terjadi di satu layar. | Tombol "Coba tambah/kurangi" untuk seluruh jenis, langsung menghitung ulang. | H3, H7 | ✅ 1440; 🧾 `ModalUbahJumlah.tsx:34`, `Hasil.tsx` |
| HSL-004 🟠 | L2-004, L2-021, L2-087 | Hasil, kartu "Bandingkan madzhab" | Ruang "Banding madzhab" (artikel Tabel 6) tidak ada di Hasil biasa: kartu membuka dialog pilih satu. Tabel berdampingan hanya di mode Belajar sesudah jawaban terbuka, hanya baris yang nominalnya berbeda, tanpa sumber. Semua kasus radd (B09-B11) di Hanbali/Hanafi/Maliki berujung TIDAK_DIDUKUNG (K09-1 belum punya overlay). Diturunkan dari 🔴: bandingan ada di mode Belajar. | Buka kasus B14, tekan "Bandingkan madzhab". | Khilaf tak terlihat berdampingan; untuk anak perempuan + ibu saja perbandingan gagal. | Tabel 4 kolom di semua kasus dengan sel beda disorot dan sumber; isi overlay radd. | H6, H7 | ✅ 1440; 🧾 `Hasil.tsx:486-489`, `BandingMadzhab.tsx:1-4` |
| HSL-005 🟠 | L2-006, L2-007 | Tabel faraidh, akdariyyah (B12) dan jadd wal ikhwah (B14) | Baris kakek berlabel "2/3 bagian tertentu" (sebenarnya bagian gabungan kakek + saudari) dan "1/4 bagian tertentu" (sebenarnya 1/3 dari sisa). | Buka B12 dan B14. | Awam mengira kakek punya fardh 2/3 atau 1/4. | Label sel gabungan "Kakek + saudari: 2/3 (dibagi 2 : 1)"; "1/3 dari sisa (= 1/4 harta)". | H2, H4 | ✅ |
| HSL-006 🟠 | L2-008, L2-009, L2-010 | Qarib masy'um (B17) | Dua saudara sebapak yang menerima 0 dihitung "Penerima 5 orang"; tahap 2 menulis "Tidak ada yang terhalang" lalu tahap 3 mereka "tidak mendapat bagian"; modal berjudul "MENERIMA BAGIAN" dengan pertanyaan "Kenapa mendapat sisa?". | Buka B17. | Tiga pernyataan saling bertentangan. | Pindahkan ke "Tidak mendapat bagian" dengan alasan khusus; modal bentuk "tidak mendapat". | H2, H4, H9 | ✅ |
| HSL-007 🟠 | L2-011, L2-012, L2-023 | Madzhab Hanbali, musyarrakah (B13) | Modal menampilkan teks mesin "Rujukan K07-1 belum tersedia di KB." dan "Urutan ashabah menurut [SYF]"; tahap 2 kontradiksi ("tidak digabung" lalu "5 orang mewarisi"); beda dengan Syafi'i (tasyrik) tak dikatakan; "tiap titik menyebut sumbernya" tak terlihat. | B13 → Hanbali → ketuk saudara kandung → Langkah demi langkah. | Kasus khilaf paling edukatif tanpa penjelasan; kode teknis bocor. | Isi rujukan overlay dan sembunyikan kode; satu kalimat "Syafi'i menggabungkan ...; Hanbali tidak". | H2, H9, H10 | ✅ 🧾 `refs.ts:271` |
| HSL-008 🟠 | L2-013 | Hasil Hanafi (B04, B12) | 👀 Hanafi menghitung "suami, ibu, kakek" sama dengan Syafi'i dan berstatus "Pasti"; KB 18.4 menandai R04-6 [HNF] belum dikaji; `bagian.ts:218` memberi pengecualian. Perlu keputusan peninjau fikih. | B04 → Hanafi. | Bila keliru, hasil Hanafi salah berlabel pasti. | Putuskan tertulis di KB 18. | H2 | ✅ 1440; 🧾 `rulesets/berlaku.ts:6`, `stages/bagian.ts:218` |
| HSL-009 🟠 | L2-014, L2-020 | Hero Hasil dan kaki halaman, madzhab non-Syafi'i | Chip tetap "Pasti" padahal sumber sekunder (Lahim, Ithraa); kaki halaman tetap "Hasil ini menurut madzhab Syafi'i." walau hero "Menurut madzhab Hanbali". | B13 → Hanbali, gulir ke bawah. | Dua pernyataan bertentangan; "Pasti" melebih-lebihkan keyakinan. | Nama madzhab aktif di kaki; chip "Sesuai Hanbali (sumber sekunder)". | H1, H4 | ✅ 🧾 `Hasil.tsx:541` |
| HSL-010 🟠 | L2-015, L2-016, L4-024 | Lab Hitung → Hasil, dzawil arham dan cicit (B24, B18) | Kasus khalah + 'ammah dan cicit tidak bisa dimasukkan lewat checklist (`adaAhliWaris` hanya menghitung checklist). Teks FAQ bilang dzawil arham "belum dihitung" padahal mesin mendukung. | Muat kasus dari kode soal; cari cicit di wizard. | Kasus uji wajib B18/B24 tak bisa direproduksi pelajar. | Tambah bagian kerabat jauh atau samakan teks. | H4, H6 | ✅ 🧾 `layar/wizard/validasi.ts:55`, `grafAhliWaris.ts:24` |
| HSL-011 🟠 | L2-018, L2-066 | Kartu TIDAK_DIDUKUNG dan PERLU_INPUT | Kode internal tampil: "belum dikaji untuk madzhab Maliki: R09-7"; PERLU_INPUT: "Jika hilang → mafqud (bab 13b)" tanpa menyebut siapa dan "Ubah data" selalu ke langkah 1. | B09 → Maliki; kasus ayah "tidak diketahui". | Melanggar keputusan produk (tanpa kode teknis); orang tak tahu apa yang harus diisi. | "Pembagian sisa (radd) belum tersedia untuk madzhab Maliki"; tunjuk "Ayah" dan lompat ke bagiannya. | H2, H9 | ✅ |
| HSL-012 🟠 | L2-024, L2-025, L2-026, L2-027, L2-097 | Langkah demi langkah: tashih, bagian awal, radd, mafqud | Satu tahap memuat 3-6 ide dan 3-5 istilah baru (tabayun, ru'us, tashih; fardh, hajb nuqshan, ashabah, kalalah; mauquf, taqdir, jami'ah). Visual radd menulis "2 kotak kosong dibuang (radd)". Melanggar "maks. satu istilah baru per langkah, dua kalimat". | B01 tahap 6; B10 tahap 5; B09 tahap 5. | Beban kognitif tertinggi tepat di tahap tersulit; konsep radd keliru terbawa. | Pecah tashih jadi 3 tahap; pisahkan radd dan tashih; "dikembalikan ke ahli waris". | H2, H8, H10 | ✅ |
| HSL-013 🟠 | L2-030, L2-084 | "Kenapa begitu?" | Tombol berjanji alasan tetapi yang terbuka hanya judul rujukan dan kode mentah ("shamela:499/2350", "hadits:bukhari:2742"). | Tahap 1 atau 6 → "Kenapa begitu?". | "Mengapa" tak terjawab; identitas teknis bocor. | Satu alasan awam dulu; sumber di ketukan kedua tanpa kode. | H2, H10 | ✅ 1440 |
| HSL-014 🟠 | L2-032, C1-156 | Modal orang, pelajaran, FAQ, glosarium | Lencana "Draf, menunggu pengecekan tim keilmuan" muncul di setiap modal, pelajaran, FAQ, kuis. | Ketuk siapa pun. | Status internal tampil ke publik; merusak kepercayaan dan menyulitkan klaim "terverifikasi". | Satu pernyataan di Tentang; lencana hanya pada butir yang benar-benar belum diperiksa. | H2, H8 | ✅ 🧾 `materiSementara.ts:9`, `Faq.tsx:33`, `Glosarium.tsx:47`, `ModalOrang.tsx:120` |
| HSL-015 🟠 | L2-040, L2-041, L2-042, L2-043 | Mode العربية, Hasil dan Langkah | Separuh teks Hasil dan seluruh narasi langkah tetap Indonesia; "Langkah {n} dari {total}" dan tombol tur tak lewat `t()`. | Ganti ke العربية → B07. | Klaim "penjelasan langkah berbahasa Arab" tak terpenuhi. | Selesaikan terjemah atau beri catatan "sebagian". | H2, H4 | ✅ 1440 |
| HSL-016 🟠 | L2-054 | Hero Hasil, chip "Pasti" | "Pasti" tampil walau harta 0 (nominal ••••••) dan bagian keluarga belum dijawab (templat). | Muat kasus harta 0. | Awam mengira nominal disembunyikan demi privasi, bukan karena belum diisi. | "Isi harta untuk melihat rupiah", status "Menunggu harta". | H1 | ✅ |
| HSL-017 🟠 | L2-057, L2-102, L3-055 | Tutup modal orang, Bagikan, Pilih madzhab, lapisan Langkah | Fokus kembali ke BODY, bukan ke pemicu; latar tidak `inert`. (Lembar Bagikan sudah benar.) | Ketuk Suami → Esc. | WCAG 2.4.3. | Satu komponen dialog yang mengembalikan fokus. | H3 | ✅ |
| HSL-018 🟠 | L2-067, L2-068, L3-053, V-02 | Dialog Bagikan (tamu) | "Alasan tiap bagian: buka tautan hasil." tanpa tautan; orang yang tak dapat bagian tidak muncul; tombol merah "Hapus kasus ini" di dalam Bagikan dengan "dari akunmu" untuk tamu. | Tamu, B15 → Bagikan. | Menjanjikan yang tak ada; hapus di tempat tak terduga; "kok saya tidak dapat?" tak terjawab. | Hapus kalimat bila tak ada tautan; cantumkan "Saudara: terhalang oleh ayah"; pindahkan Hapus. | H2, H5 | ✅ 1440, 1024 |
| HSL-019 🟠 | L2-070, L3-057, L3-054 | Cetak dan Unduh | Tidak ada `@media print`; "Cetak" hanya di menu pohon layar penuh; unduh selalu `kasus-waris.json` tanpa umpan. Belajar menjanjikan "ringkasan satu halaman untuk dicetak". | grep `@media print` kosong. | Konsultan tak bisa membawa hasil ke musyawarah (TC-F03). | Gaya cetak untuk Hasil; nama berkas memuat judul/tanggal. | H7, H10 | 🧾 `PohonLayarPenuh.tsx:124` |
| HSL-020 🟠 | L2-071, L2-072, L2-073 | Hasil di HP 390/360 | Hero memakan ±580 px; baris jawaban pertama di y=742 dari 844, di balik bar bawah; tabel 482 px di wadah 324 px; "0 tidak mendapat" tampil walau nol. | Buka B07 di 390. | Di rapat keluarga tak satu angka pun terlihat di layar pertama (TC-F05). | Daftar di atas, hero ringkas, kolom nama lengket. | H1, H8 | ✅ 390 |
| HSL-021 🟠 | L2-075 | Pohon pratinjau Hasil | Teks simpul 6,5 px dan nominal 5,6 px di semua lebar; hanya layar penuh (13 px) terbaca. | B07 di tiap lebar. | Ikon utama lab tak terbaca. | Batas bawah skala 11 px dan gulir. | H1, H8 | ✅ 6 lebar |
| HSL-022 🟠 | L2-092, L2-095, L2-096 | Hasil gharqa (TC-B37, B38) | Dua almarhum bernama sama "Anak laki-laki" tanpa nomor ("dari Anak laki-laki dan Anak laki-laki"); enam kolom rupiah dengan judul identik. | Muat `qa-G1`, `qa-G2`. | Kasus berlapis tak terbaca. | Nomor otomatis dan kolom bernomor. | H2, H4, H6 | ✅ 1440 |
| HSL-023 🟠 | L2-104, L3-052, L3-003 | Hasil munasakhat M2, modal Istri dan teks Bagikan | Janji artikel "16 = 9 + 7" tidak ditulis; modal hanya "3 bagian (3/24)" dan "1 bagian (1/3)"; teks Bagikan hanya Istri dan Anak lk (tanpa menyebut kasus berlapis) sehingga penerima bingung 1/8 vs 2/9. | Muat M2, ketuk Istri; Bagikan. | Aliran harta (nilai jual utama) tak terlihat. | Baris "9 (istri, 3×3) + 7 (ibu, 1×7) = 16"; satu kalimat "Anak perempuan wafat sebelum harta dibagi". | H1, H2, H6 | ✅ |
| HSL-024 🟠 | L3-080 | Hasil haml (TC-B50) | Jumlah cair 13.333.333 + 17.777.777 + 17.777.777 = 48.888.887 dan ditahan 71.111.111 = 119.999.998; selisih Rp 2 tidak ditulis. | Impor kasus anak dalam kandungan, 120 jt. | Angka tak menutup tanpa penjelasan (prinsip engine #2). | Tampilkan "selisih pembulatan Rp 2". | H1 | ✅ 👀 |

#### 🟡 Rendah dan 💡 Peluang

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| HSL-025 🟡 | L2-017, L2-079, L2-080 | Daftar dan tabel | "Sisa pembulatan [Rp 1] ... Rp 2" (pil satuan dibaca sebelum nilai); sel "Jumlah" berisi "-"; "Penerima 3 orang" dan "Diterima 3 penerima" ganda. | ✅ |
| HSL-026 🟡 | L2-019, L2-022 | Kartu TIDAK_DIDUKUNG dan dialog madzhab | Satu-satunya jalan keluar tautan kecil "hitung menurut Syafi'i"; dialog madzhab: fokus di BODY, tiga keterangan identik. | ✅ |
| HSL-027 🟡 | L2-028, L2-029, L2-036, L2-037, L2-038, L2-039, L2-044, L2-045, L2-046 | Langkah demi langkah | Kalimat dan chip duplikat; chip istilah Arab tanpa arti; asal angka 2, 6, 3 tak dijelaskan; tahap kosong "Pas" di 17 dari 24 kasus; "tahap" vs "langkah"; "Tampilkan semua" tersembunyi di "Lainnya"; kalimat akdariyyah berbelit; "8 ÷ 8 = 1 kotak" tanpa "1/8 = satu dari delapan". | ✅ |
| HSL-028 🟡 | L2-031, L2-033, L2-034, L2-035, L2-049, L2-050, L2-051, L2-063, L2-064 | Modal, daftar, kontrol | Judul rujukan Arab tanpa arti; satu orang bernama lima cara; "Kakak/adik" menyiratkan usia; "Fardh" menampilkan pecahan akhir; "Putar aliran" tak jelas; "Mayit/Biasa/'adilah"; kapitalisasi tombol; delapan pintu "ubah" tersebar. | ✅ |
| HSL-029 🟡 | L2-047, L2-048, L2-058, L2-059, L2-060, L2-061, L2-062, L2-076, L2-077, L2-065 | A11y dan struktur | `th role=button` hanya Enter; judul tab selalu "Kalkulator Waris"; dua `nav` bernama sama, tanpa skip link; H1 tak memuat kasus, loncat H2 ke H4; `aria-pressed` ganda; label "Rp 1" menutupi nilai; tautan "‹ Periksa" ambigu; "Ubah jumlah" tanpa umpan; modal "Ubah harta" merujuk langkah Kewajiban dan input tanpa nama. | ✅ DOM |
| HSL-030 🟡 | L2-052, L2-053, L2-069, L2-074, L2-078, L2-081, L2-093, L2-094, L2-098..L2-101, L2-103, L2-105, L2-106 | Lain-lain | utang/hutang; register gaul; pesan Bagikan tanpa sisa pembulatan; ikon tur 360 menempel tepi; KHI panel sama untuk semua kasus; tur dimulai dari pohon; ringkasan hero urutan beda; istilah mauquf, khuntsa, "Jenis kasus" tanpa arti awam; dua angka untuk Istri di munasakhat; modal tanpa `inert`. | ✅/👀 |
| HSL-031 💡 | L2-082, L2-083, L2-085, L2-086, L2-088, L2-089, L2-090, L2-091 | Peluang | Chips "Coba: kalau ada ayah? kalau istri 2?"; tombol "Bandingkan dengan awal"; "Bagikan alasan" per orang; Cetak/PDF ringkas; kartu "Tahap tersulit"; kalimat per orang di baris daftar; chip "beda di Hanbali"; terbilang di modal harta. | - |

### 5.3 PRK: Periksa (munasakhat), kasus khusus, contoh jadi dari materi

#### 🟠 Sedang (tidak ada 🔴 setelah verifikasi)

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| PRK-001 🟠 | L3-001 | Hasil munasakhat M9 (anak lahir sesudah wafat) | Angka salah diam-diam (67/701, bukan 75/693) bila `dikandungSetelahWafat` tak diisi. Diturunkan dari 🔴: jalur wizard punya pertanyaannya (`keadaanOrang.ts:139`, `silsilah.ts:44`); yang terbukti hanya berkas impor tanpa kolom itu. Tetap serius karena prinsip "data kurang, tanya". | Impor M9 tanpa kolom itu. | Angka salah tampak benar. | Mesin kembalikan PERLU_INPUT bila ada anak dari pernikahan baru. | H5 | ✅ (impor); 👀 jalur wizard |
| PRK-002 🟠 | L3-002, L3-065, L3-079 | Daftar penerima dan Periksa kasus berlapis | Peran tanpa "dari siapa": "Ayah", "Ibu 1..3", "Kerabat"; M1 "Anak laki-laki" ialah anak suami; kasus 5 babak: tiga "Ibu". Khuntsa/mafqud/janin tampil "Anak laki-laki" biasa. | Impor M1/M8; kasus ≥3 babak. | Pembaca tak bisa memeriksa "apakah ceritanya benar". | "(ayah Istri 1)"; "(belum jelas kelaminnya)". | H2, H6 | ✅ 1440, 1024 |
| PRK-003 🟠 | L3-004, L3-005, L3-006, L3-003, L3-013 | Tabel munasakhat, dialog Istri, M3, M10-M12 | "× 7", "lama × 3", "tabayun" tanpa arti awam; dialog Istri memuat banyak istilah (far'u warits, hajb nuqshan); M3 jami'ah 93.312 dengan 11 kolom tanpa ikhtishar; dzawil arham berlabel "Sisa (ashabah)". | Impor M2, M3, M12. | Prinsip artikel dilanggar tepat di Percobaan 2. | Arti dulu, satu istilah per langkah; jalan pintas ikhtishar. | H2, H8 | ✅ 1440 |
| PRK-004 🟠 | L3-065, L3-066, L3-067, L3-068, L3-070 | Periksa `/langkah/4` | Babak bukan heading/daftar (0 `<ol>`), 5.474 px untuk 5 babak, lima tombol "Ubah" tanpa nama pembeda; Esc tak menutup panel dan fokus jatuh ke BODY; di 360 pohon dulu, cerita baru di 1.057 px; pohon mini tak terbaca. Artikel Tabel 6: "cerita per babak di atas pohon". | Impor kasus 5 babak. | T2 bisa tersendat (artikel sendiri mencatat peserta tak menemukan babak kedua). | Linimasa `<ol>` dengan heading per babak, "Ubah <nama babak>", cerita dulu pohon dilipat. | H6, WCAG 1.3.1, 2.4.3, 4.1.2 | ✅ 360, 1024 |
| PRK-005 🟠 | L3-046, L3-047, L3-048, L3-049, L3-050, TC-F02 | Contoh jadi `#/lab/contoh/<pelajaran>/<n>` | Contoh 12-1 menulis "Belum ada ahli waris" di atas dua penerima "Kerabat 1/2" tanpa hubungan; contoh 15-1 murtad menampilkan Istri + Anak biasa; pita "bagian 5" (indeks internal); jembatan satu arah (hanya hanya-baca, tanpa "Ubah sendiri di Lab"); slug sah tapi indeks salah hanya tautan "← Belajar". | Buka tautan dari pelajaran 12.1, 15.1. | TC-F02 "dan sebaliknya" tak terpenuhi; jembatan materi-lab tak mengajarkan inti pelajaran. | Tulis kerabat; tombol "Ubah sendiri di Lab"; nama bagian. | H2, H7, H9 | ✅ 1024 |
| PRK-006 🟠 | L3-023 (sub-kasus mafqud) | Mafqud via wizard | Ayah hilang memaksa 8 bagian dan terhenti di LAB-001. | Lihat LAB-001. | Kasus khusus tak bisa dimasukkan lewat wizard jujur. | Perbaiki LAB-001. | H1 | ✅ |

#### 🟡 Rendah dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| PRK-007 🟡 | L3-014, L3-015, L3-063, L3-081 | Penamaan dan istilah | "Kakak/adik laki-laki kandung" vs "Saudara lk kandung"; "Kerabat 1..5" vs "Kakek dari ayah"; Ringkasan "Tidak ada" padahal wafat sebelum; "Jenis kasus: munasakhat/gharqa" huruf kecil tanpa arti; tab bocor di teks tabel. | ✅ |
| PRK-008 🟡 | L3-018, L3-019, L3-020 | Status simpan dan "Ubah data" | "Tersimpan di perangkat ini · 01.01" berubah tiap dibuka, tanpa tanggal; satu kasus disimpan tiga kali di localStorage; "Ubah data" selalu ke Langkah 1. | ✅ |
| PRK-009 🟡 | L3-056, L3-059, L3-060, L3-061, L3-069, L3-071 | Lain-lain | Salin gagal tanpa pilih otomatis; `#/k/<slug>` pesan sama untuk tak-ada dan tak-berhak; judul tab tetap "Kalkulator Waris"; `/cerita` menampilkan Hasil; Hasil 360: ikon kelima terpotong, "Indones"; Periksa mode Arab separuh Indonesia. | ✅ |
| PRK-010 💡 | L3-021 | Periksa | "Ubah sesuatu" 2 langkah dan "Kembali ke Periksa" bagus. Pertahankan. | ✅ |

### 5.4 LAT: Latihan (soal hitung, kuis konsep)

Seluruh bukti 🧾 (K1 hanya membaca kode; belum ada uji di browser). Visual Latihan: lihat VIS.

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| LAT-001 🟠 | K1-001, K1-020 | Kuis konsep, mode ujian, "Selesaikan" | Aktif di soal terakhir yang terjawab walau soal lain kosong; tanpa konfirmasi "n soal belum dijawab"; tak ada "tandai untuk dicek". | Mode ujian, lompat ke soal terakhir, jawab, Selesaikan. | Soal kosong dihitung salah dan tercatat; nilai terbaik paket rusak. | Dialog ringkas "3 soal belum dijawab. Selesaikan?". | H5 | 🧾 `KuisKonsep.tsx:136,181-182,194-195` |
| LAT-002 🟠 | K1-002 | Sesi kuis, muat ulang | Sesi hanya di memori: F5 atau tab ditutup menghapus jawaban, timer, dan (paket acak) mengundi soal lain. `usePenjaga` hanya menjaga navigasi dalam aplikasi. | Jawab 5 soal, F5. | Kerja hilang; di HP, browser sering membuang tab. | Simpan draf sesi; `beforeunload`. | H3, H5 | 🧾 `KuisKonsep.tsx:77-97` |
| LAT-003 🟠 | K1-003, K1-004 | Kuis mode ujian, hasil | Peringatan waktu hanya warna ≤30 detik, tanpa pengumuman pembaca layar atau waktu tambahan (WCAG 2.2.1); `aria-label` timer berubah tiap 250 ms; hasil tak memindahkan fokus, `aria-live` di elemen yang baru dipasang; "Nilai" tanpa `%`. | Mode ujian dengan pembaca layar. | Pengguna lambat/berkebutuhan khusus kehilangan nilai. | `aria-live` terbatas di 60/30/10 detik; fokus ke judul skor; tambah `%`. | H1, WCAG 2.2.1, 4.1.3 | 🧾 `KuisKonsep.tsx:47,123-126,243-249` |
| LAT-004 🟠 | K1-006, K1-021 | Kuis mode "langsung" | Jawaban final satu klik (tombol `disabled`), tanpa undo di HP; pesan "Belum tepat, jawabannya huruf X" langsung membocorkan jawaban tanpa kesempatan kedua (prinsip "salah itu informatif"). | Ketuk pilihan keliru. | Nilai dan catatan salah oleh ketukan tak sengaja. | Undo 3 detik atau tombol "Periksa"; mode "dua kesempatan" dengan petunjuk. | H3, H5 | 🧾 `KartuSoalKuis.tsx:60-79` |
| LAT-005 🟠 | K1-008 | Soal acak (pratinjau) | Pratinjau menampilkan `judulTopik(terpilih.bab)` sebelum soal dikerjakan. Melanggar keputusan "isi soal rahasia sebelum dikerjakan (kartu hanya kode + tingkat)". | Latihan → Soal hitung → "Acak soal". | Petunjuk topik bocor (mis. "'Aul dan radd"). | Kode + tingkat saja. | Keputusan produk | 🧾 `SoalAcak.tsx:60-62` |
| LAT-006 🟠 | K1-010, K1-011, K1-014 | Soal hitung, tangga bantuan | Keadaan bantuan (usaha, salah, kolom dibuka) hanya di state; F5 mengembalikannya ke nol sementara isian kembali; penanda XP "bonus mandiri" tetap tampil; klik ganda "Periksa" menaikkan `usaha` dan `salah` dua kali (bonus hangus); draf dibuang diam-diam bila soal direvisi. | Buka petunjuk, F5; klik ganda Periksa. | Informasi XP menyesatkan; kerja hilang. | Simpan keadaan bantuan; abaikan Periksa bila isian tak berubah; tawarkan pulihkan draf. | H1, H3, H5 | 🧾 `TabelLatihan.tsx:106-130`; `bantuanSoal.ts:9`; `isianSoal.ts:38-41` |
| LAT-007 🟠 | K1-012 | Umpan balik salah | Pesan sama ("kolom X belum tepat") hanya menunjuk kolom pertama; salah di dua kolom hanya terlihat satu; terasa "tebak-tebakan". | Isi dua kolom salah, Periksa. | Frustrasi. | "Mungkin ada kolom lain" atau hitung kolom salah tanpa menyebutnya. | H9 | 🧾 `TabelLatihan.tsx:127,390`; `tanggaBantuan.ts:19-21` |
| LAT-008 🟠 | K1-016 | Penyimpanan progres | `catatLatihan` dan `tandaiPelajaranSelesai` mengabaikan nilai balik `simpanMentah`; mode privat/penuh: progres hilang diam-diam. | Mode privat Safari, selesaikan pelajaran, tutup tab. | Progres hilang tanpa kabar. | Pita peringatan satu kali. | H1, H9 | 🧾 `progres.ts:41,61`; `penyimpanan.ts:17-26` |
| LAT-009 🟠 | K1-018, K1-025 | Latihan, jalur "acak" dan kode soal | Empat jalur acak/rekomendasi di satu layar tanpa panduan "mulai dari mana" (X-12); kartu hanya menampilkan kode generator tanpa nomor yang bisa disebut. | Buka Latihan sebagai pemula. | Beban kognitif tinggi; sulit membahas soal ke guru. | Satu pintu "Latih aku"; nomor ringkas "Soal 4821". | H2, H8 | 🧾 `Latihan.tsx:43-53`; `SoalBankCuplikan.tsx:40` |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| LAT-010 🟡 | K1-005, K1-007, K1-013, K1-015, K1-017, K1-019, K1-022, K1-023, K1-024 | Kuis dan kotak isian | Pilihan pecahan dibacakan kosong; "Ulangi yang salah" menaikkan `jumlahCoba` tanpa batas; "1.000" ditolak utuh, pesan jauh dari kotak; peta isian satu kunci ditulis ulang tiap ketikan dan tak dipangkas; entri rusak lolos validasi; tab di bawah hero panel; "Kerjakan lagi" hanya bila semua benar; mode terakhir tak terlihat; durasi ujian bisa berbeda dari janji. | 🧾 |
| LAT-011 🟡 | K1-009 | Beranda ubin "Lanjutkan soal" | Topik tampil bila soal sudah dimulai (aman); satukan aturan dengan LAT-005. | 🧾 |
| LAT-012 💡 | K1-026 | Soal hitung | Tak ada mode "satu kolom" untuk pemula; mulai dari kolom sasaran satu per satu. | 🧾 |

### 5.5 BLJ: Belajar dan materi (8 pelajaran dari 55 disampling)

Angka aritmetika 1-1, 4-1, 5-1, 6-2, 7-2, 11-1 dicocokkan ke KB: semua cocok (TC-K1-10 lulus).

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| BLJ-001 🟠 | K1-030, K1-031, K1-046 | Prasyarat 12-1, 11-1, 6-3 | 12-1 meminta 11-5 (munasakhat) padahal dzawil arham bergantung pada radd/baitul mal; 11-1 meminta 10-4 akdariyyah (kasus langka); 6-3 hanya meminta 6-2. Prasyarat tampaknya urutan modul, bukan kebutuhan konsep. | Buka frontmatter. | Jalur belajar menyesatkan; pemula mengira harus menguasai akdariyyah. | 12-1: 6-3 dan 2-3; 11-1: 8-3; 6-3: 6-1. | H2 | 🧾 `modul-12/12-1…md:9,15-16`; `modul-11/11-1…md:9,15`; `modul-06/6-3…md:9` |
| BLJ-002 🟠 | K1-032, K1-033 | Durasi dan panjang 5-1 | `durasi: 20` untuk ±3.400 kata (6-2: 15 menit untuk ±2.550; 1-1: 10 menit untuk ±1.760); 5-1 memuat nuqshan, hirman, 6 yang tak gugur dalam sekali baca. | Bandingkan `durasi` dengan `wc -w`. | Janji waktu tak jujur; banyak pelajar berhenti. | Hitung durasi dari kata + aktivitas; pecah 5-1. | H2, beban kognitif | 🧾 `modul-05/5-1-hajb.md` |
| BLJ-003 🟠 | K1-034, K1-041, K1-037 | 1-1, 7-2, 12-1 | Pelajaran pembuka memuat fardh, tirkah, kalalah, ashabah, fardhu kifayah, dha'if; 7-2 memuat inkisar, tashih, ru'us, FPB, tabayun, wafq; 12-1 membenturkan "tanpa radd" dengan "dilengkapi radd" tanpa jembatan. | Baca ketiganya. | Melanggar "maks. satu istilah baru per langkah"; awam kewalahan. | Tunda kalalah dan dha'if; `[[wafq]]` dan arti sehari-hari; satu kalimat tanzil. | Prinsip 3 artikel | 🧾 `1-1…md:49-80`; `7-2…md:60-73`; `12-1…md:77,123-125` |
| BLJ-004 🟠 | C1-154, K1-047 | Pelajaran 4-3, 12-3 | "KB menjelaskan hikmah rasio 2:1...", "Contoh KB ialah...": jargon internal tampil ke pelajar. | Baca 4-3 baris 93; 12-3 baris 92, 146. | Melanggar "tanpa kode teknis". | "Kitab rujukan". | Keputusan produk | 🧾 `4-3…md:93`; `12-3…md:92,146` |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| BLJ-005 🟡 | K1-035, K1-036, K1-038..K1-040, K1-042..K1-045, K1-048..K1-051 | Materi 1-1, 5-1, 6-2, 7-2, 11-1, 12-1 | "Kakak laki-laki" (23 kali) menyiratkan usia; 1/4 tanpa pengingat; tiga kotak "dasar" identik; tujuan 12-1 tak terukur; istilah "garis atas" sebelum contoh; `singgung:` kosong di 7-2; 6-2 sejarah khilaf sebelum mekanisme; soal "ashl 8" hafalan; 11-1 `harapan: lihat berkas`; hadits "laki-laki terdekat" sebelum ashabah didefinisikan; tak ada uji otomatis `[[#n]]`. | 🧾 |
| BLJ-006 💡 | K1-052 | Prasyarat dan "Lanjutkan" | UI tak memperingatkan "belum membaca 4-2"; tampilkan "Sebelum ini: 3 pelajaran (belum 1)". | 🧾 |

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

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| BRD-010 🟡 | K1-061, K1-063, K1-065, K1-067, K1-079, K1-083, G2-018 | Beranda dan kepala | `peran: 'mengujinya'` tak lewat kamus; progres diurai tiap render; FAQ dan Tanya jawab sama-sama ikon `tanya`; Peringkat tak aktif di menu mana pun; DIPAKAI_DI Glosarium dihitung saat impor; ubin "Lanjutkan soal" `<button>` di antara `<a>`. | 🧾 |
| BRD-011 🟡 | K1-066, L3-045 | Ganti bahasa | `window.location.reload()` di `onChange`: isian wizard dan sesi kuis hilang tanpa konfirmasi. | 🧾 `Kepala.tsx:45` |
| BRD-012 🟡 | K1-068, K1-069, K1-070 | Tur | "Selesai/Lanjut" tak diterjemahkan; klik tirai = selesai selamanya; tinggi popup tetap 180 px; tanpa `prefers-reduced-motion`, fokus tak dikembalikan, tanpa `aria-modal`. | 🧾 `Tur.tsx:26-91` |
| BRD-013 🟡 | K1-073, K1-074, K1-076, K1-077, K1-080, K1-081 | Peringkat, FAQ, Rujukan | `tablist` tanpa `aria-controls`/panah; avatar tanpa `onError`; FAQ cari tanpa jumlah hasil, id tak ada diam; lencana draf hanya di FAQ; "12 hasil" tanpa "lihat semua", `role=status` terlalu luas; "{n} dalil" untuk kaidah hisab. | 🧾 |
| BRD-014 💡 | K1-075, K1-084 | Peringkat dan Beranda | Tak ada keterangan kapan "Minggu ini" direset ("Reset Senin 00.00 WIB"); pengguna baru melihat kartu kosong "Punya kasus sendiri?" sebelum paham: satu contoh interaktif di atas lipatan HP. | 🧾 |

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
| VIS-003 🔴 | V1-011, G-01, L1-036, L3-051 | **Header semua halaman, 1024×768 (dan ±800)** | Lonceng notifikasi (x 549-589) menimpa tautan "Rujukan" (x 519-601); dua lingkaran putih menimpa "Latihan/Rujukan" dan tombol "Masuk dengan Google". | Buka Beranda/Belajar/Hitung di 1024. | "Rujukan" tidak bisa diklik; menu terpotong di laptop kecil dan jendela setengah layar (umum). | Beri lebar nav cukup atau pindahkan kontrol ke ujung dengan jarak; atur lipatan menu pada 768-1000. | H4, H8, WCAG 1.4.10 | ✅ ukur rect (V1), ✅ screenshot 800 (L3b) |

#### 🟠 Sedang

| ID | Asal | Di bagian mana + lebar | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| VIS-004 🟠 | L1-034, V1-009, V1-008, G2-030 | Wizard, **360×640 dan 390×844** | Bar aksi bawah (Lanjut, dua baris) + nav bawah + pelampung "Nemu masalah?/FAQ" menutup ±200-290 px (30-35% layar). Di 360×640 layar pertama langkah 3 hanya hero dan stepper; kartu pertanyaan di bawah lipatan. Dua tombol hitam utama tampil bersamaan ("Lanjut: Orang tua" kartu, "Lanjut: Periksa" bar) dengan arti beda (H-12). Pohon mini sebelum isian di langkah 2. | Buka wizard di 390/360 sampai langkah 3. | Pengguna HP tak tahu harus menggulir; salah memilih tombol yang melompati bagian. | Satu tombol utama; pohon ke bawah/ciut; gabung nav dan bar aksi atau sembunyikan nav di wizard. | H1, H8 | ✅ 360×640, 390×844 |
| VIS-005 🟠 | V1-002, V1-022, V1-023, G-07 | Dialog "Pilih madzhab" dan panel notifikasi, **390** | Nav bawah dan pelampung tampil terang di atas scrim (tidak ikut gelap), bisa diklik saat modal terbuka; Esc tak menutup dialog madzhab; panel notifikasi tanpa scrim menempel di atas nav (celah 0) dan sempat transparan. | Hasil → ikon ganti madzhab; ketuk lonceng. | Fokus modal pecah. | z-index scrim/dialog di atas nav dan pelampung; Esc menutup semua dialog. | H3, H4 | ✅ 390 |
| VIS-006 🟠 | V1-003, V1-024, G-18 | Pelampung "Nemu masalah? Laporkan" di Hasil **390/768/1024** dan Peringkat **360** | Pelampung menutup nominal "Harta yang dibagi Rp 46.666.667" dan ikon pensil "Ahli waris" (390), nilai tabel "Aul/radd" dan pecahan (768), nilai XP baris #2 (Peringkat 360), sudut kartu Belajar (1024). | Gulir Hasil/Peringkat di lebar itu. | Angka kunci tak terbaca tanpa gulir. | Beri ruang kanan, pindahkan ke sudut tanpa konten, atau jadikan satu ikon. | H8 | ✅ |
| VIS-007 🟠 | V1-004, L2-073, H-20 | Hasil "Apa yang dipakai di hitungan ini?", **390** | Kolom nilai sempit (±120 px) vs label lebar: "Harta yang dibagi" menjadi menara 14 baris; "6 penerima · 0 tidak mendapat" 3 baris. | Gulir ke kartu Kasus. | Terbaca berat, ruang kosong. | Tumpuk label di atas nilai <480 px; sembunyikan hitung nol. | H8 | ✅ |
| VIS-008 🟠 | V1-005, V1-006, G-09, L2-075, V1-025 | Pohon dan tabel Hasil, **390** (juga 1440-360 untuk pohon) | Pohon memuat 8 kerabat meninggal tak relevan sehingga teks ±4-6 px (nama simpul 6,5 px, nominal 5,6 px di semua lebar); layar penuh: legenda bertumpuk dengan petunjuk dan nav menutup baris bawah; tabel 496 px di wadah 324 px tanpa kolom nama lengket. | Hasil → gulir ke pohon/tabel. | Pohon (ikon utama lab) tak terbaca tanpa langkah ekstra. | Pangkas leluhur tak relevan; batas bawah skala 11 px; kolom pertama sticky. | H1, H8 | ✅ 6 lebar |
| VIS-009 🟠 | V1-007, L1-035 | Stepper wizard, **390/360** | Stepper 5 langkah (604-614 px) di wadah 364 px; "Periksa" dan "Hasil" tersembunyi tanpa petunjuk gulir; tertulis "dari 4". | Mulai wizard. | Pengguna mengira hanya 3 langkah. | Ringkas ke "Langkah 3/5". | H1 | ✅ `scrollWidth 604` vs 364 |
| VIS-010 🟠 | V1-012, V1-013, L1-049, G2-028 | Hero Latihan, Belajar, Lab, Riwayat, **390-1440** | Hero Latihan setinggi 689 px (86% layar) dengan ±330 px kosong sebelum kartu aksi; hero Belajar/Lab/Riwayat memakai 45-65% tinggi layar; konten baru muncul ±1,5-2 detik sesudah animasi masuk sehingga layar tampak kosong. | Buka rute apa pun, tangkap layar langsung. | Aksi utama di bawah lipatan; terasa lambat. | Hero lebih pendek; konten tampil bersama. | H1, H8 | ✅ |
| VIS-011 🟠 | V1-014, V1-016, V1-017 | Latihan: tabel isian H-01, kuis, mode ujian, **390** | Tabel "Tabelmu" tergulung horizontal tanpa petunjuk (kolom "Asal masalah" separuh terpotong); pemilih "Tingkat/Modul" memakai select bawaan menempel label; di mode ujian bar sticky menutupi chip nomor soal 1-2 (tombol Keluar) dan 7+ (pil timer). | Soal H-01; halaman kuis; mode ujian + gulir 300 px. | Kolom/nomor soal tak dapat ditekan; tampilan belum selesai. | Kartu per baris di HP atau bayangan tepi; gaya select seragam; baris sendiri untuk chip. | H1, H8 | ✅ 390 |
| VIS-012 🟠 | V1-019, V1-020, C1-137, L2-041, L3-043 | Mode العربية, Beranda/Hasil/Kasusmu, **390/360** | Campur bahasa; tanda baca lari ke kiri ("!Ahlan", "?Mulai dari mana"), urutan bidi kacau, "jt ٢٤٠ Rp" terbalik; judul kartu terpotong oleh pelampung di sisi kiri; pohon mini Kasusmu kotak gelap kosong. | Pilih العربية lalu buka Hasil/Kasusmu. | Terbaca kacau. | `<bdi>`/`unicode-bidi:isolate` pada teks Indonesia dan angka; padding sisi pelampung pada RTL. | H4 | ✅ 390, 360 |
| VIS-013 🟠 | L3-068, L3-069 | Periksa dan Hasil, **360** | Periksa: pohon besar dulu, cerita di 1.057 px; stepper "Kelu…"; Hasil: ikon kelima terpotong, label bahasa "Indones", "Ubah nama kasus" 30×30. | `/langkah/4` dan Hasil di 360×740. | Target sentuh kecil; tugas utama tak terlihat. | Cerita dulu, pohon dilipat; lipat tombol ke menu. | WCAG 1.4.3, 2.5.8 | ✅ 360 |
| VIS-014 🟠 | V1-021, G-19, L2-074 | Toast, hash, ikon header | Toast menimpa nav bawah di 360 (`#/hitung/cepat`); hash bar alamat berubah ke rute baru sementara layar lama tampil (guard "Tinggalkan Lab Hitung?"/kuis); ikon tur menempel tepi kanan 360. | `#/hitung/cepat`; kuis ujian lalu navigasi ke `#/`. | URL dan isi tak cocok; Back bingung. | Kembalikan hash bila dibatalkan; gutter 16 px; toast di atas nav. | H1, H3 | ✅ |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| VIS-015 🟡 | V1-018, V1-015, V1-026 | Belajar, nav Latihan, wizard | Kartu modul ±160 px tanpa jarak, 12 modul sangat panjang; nav menandai "Lab Hitung" aktif saat membuka soal Latihan; kartu pohon pratinjau sebelum isian harta di langkah 2. | ✅ 390 |
| VIS-016 🟡 | L1-019, L3-042, L3-070 | Kasusmu dan pohon mini | 1440: kartu miring menindih tepi; 360: 16 kartu ±7.500 px tanpa ringkasan; pohon mini ringkasan kasus berlapis ±20% tak terbaca. | ✅ |
| VIS-017 💡 | V1-013 | Animasi masuk | Konten muncul 1,5-2 detik setelah rute dibuka; tampilkan bersama hero atau kerangka muat. | ✅ |

### 5.8 SEC: Keamanan, validasi, integritas data (audit kode + katalog Supabase, tanpa browser)

Tidak ada 🔴. Pagar utama benar (lihat bagian 6). Lihat juga LAB-003, LAB-018 (validasi isian).

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| SEC-001 🟠 | S1-001 | Supabase `cron.job` + edge `kirim-push` | Rahasia `x-cron` tersimpan polos di perintah cron; `kirim-push` `verify_jwt=false` sehingga rahasia itu satu-satunya penjaga. **Nilainya sempat tampil di keluaran audit S1: wajib diputar.** | `select command from cron.job` | Pemegang akses baca DB/dasbor/log bisa memicu kirim push. | Putar `CRON_RAHASIA`; simpan di Vault. | H5 | `cron.job`, `kirim-push/index.ts:25` |
| SEC-002 🟠 | S1-002 | Tabel `revisi` (policy `baca`, anon) | Revisi terbit terbaca anon dengan semua kolom, termasuk `dibuat_oleh`, `diperiksa_oleh` (UUID penyunting), `catatan_review`. | `GET /rest/v1/revisi?select=dibuat_oleh,diperiksa_oleh,catatan_review` | UUID akun tim dan catatan internal terbuka. | View publik tanpa kolom editorial. | H5 | `information_schema`, policy |
| SEC-003 🟠 | S1-003, S1-004, S1-005 | `revisi.isi` soal_kuis, `soal_hitung`, `bank_soal` | `indeksBenar` dan pembahasan kuis ada di bundel dan REST publik (11 soal); soal hitung publik dan engine di browser sehingga skrip bisa menjawab semua dan memanggil catat-percobaan; `bank_soal` terbaca anon (1.160.832 baris, 1000/permintaan). Klaim "isi soal rahasia" tak terjaga. | `select isi from revisi` (anon); grep `indeksBenar` di `dist/assets`; `Range` bertahap di `bank_soal`. | XP dan papan mingguan bisa dimanipulasi; kunci bisa dibagikan. | Pisahkan kunci ke tabel khusus edge; revoke select anon di `bank_soal`, layani lewat `cari_soal`; sinyal anomali waktu kerja. | H5 | `skema.ts:147-149`, `bank_soal.sql`, advisor |
| SEC-004 🟠 | S1-006, S1-008, S1-009 | `catat-percobaan` jalur kuis/pelajaran, `ai-bantu`, AMIN koin | Jalur kuis tanpa batas laju (papan anon dihitung ulang tiap panggilan); kuota `ai-bantu` hanya menghitung `berhasil=true` (tak atomik); jatah 20 koin gratis per akun tanpa plafon global. | Loop POST dengan `id` baru; N akun Google. | Biaya DB dan model naik tanpa batas. | Batas laju per pengguna; hitung semua panggilan; plafon harian global. | H5 | `catat-percobaan/index.ts:84-98`, `ai-bantu/index.ts:66-80`, `logika.ts:28-33` |
| SEC-005 🟠 👀 | S1-010, S1-011 | Kasus dibagikan / impor JSON | `bacaUang` menerima `^\d+$` tanpa batas digit; jumlah orang dan panjang nama tak dibatasi (DB hanya 200 KB); `orang` adalah `{}` biasa sehingga `idAyah:"constructor"` lolos. Penerima tautan menjalankan engine pada angka 150 ribu digit. | Simpan kasus dengan `tirkah.kotor` 150.000 digit lalu bagikan. | Tab penerima membeku (belum dibuktikan di browser); kasus rusak lolos validasi. | Batas digit (±20) dan jumlah orang; `Object.hasOwn`. | H5 | `latihan/src/kasus.ts:356-363,396` |
| SEC-006 🟠 | S1-022, K-09 | SQL `peringkat_minggu` → push "peringkat_pekan" | Aturan peserta masih opt-out (`coalesce(..., true)`): pengguna tanpa baris profil diperingkat dan dikirimi push, bertentangan dengan opt-in PDP-2. | Akun ber-XP tanpa baris `profil` + langganan push; Senin 08.00-09.59 WIB. | Pengguna yang tak setuju diperingkat. | `join profil where ikut_papan_peringkat`. | H5 | prod `pg_get_functiondef(peringkat_minggu)` |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| SEC-007 🟡 | S1-007, S1-018, S1-019 | Edge `catat-percobaan`, `amin` | `req.text()` dibaca penuh sebelum cek ukuran; cek batas harian sebelum pencatatan (paralel melewati batas); pesan yang ditolak penyaring tak berbatas laju (64 KB/pesan). | 🧾 |
| SEC-008 🟡 | S1-012, S1-020 | `atur_persetujuan`, `revisiSoal` | `p_versi:999` diterima sehingga persetujuan tak diminta ulang; soal yang sudah ditarik tetap memberi XP. | 🧾 |
| SEC-009 🟡 | S1-013, S1-014, S1-015 | Grant tabel, Auth, `hapus-akun` | `anon`/`authenticated` punya DML penuh dan `TRUNCATE` (satu-satunya pagar RLS); perlindungan kata sandi bocor mati dan penyedia email mungkin aktif; hapus akun tanpa autentikasi ulang, tanpa header frame-ancestors (M-11), akun penulis tak bisa dihapus. | 🧾/👀 |
| SEC-010 🟡 | S1-017, K-12, M-13 | `tautan_bagikan_tersedia`, papan anon, CORS | Pengguna masuk bisa memeriksa kamus slug; papan memberi nama/XP/avatar ke anon; `Access-Control-Allow-Origin: '*'` di tiga fungsi. | 🧾 |
| SEC-011 💡 | S1-021 | `papan_peringkat` | Cache papan 30-60 detik di edge menutup K-05 dan SEC-004. | 🧾 |

### 5.9 PWA: aplikasi terpasang, offline, metadata (audit kode; belum diuji di browser)

#### 🟠 Sedang

| ID | Asal | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| PWA-001 🟠 👀 | K1-091 | Pembaruan versi + `sw.js` | Diturunkan dari 🔴: belum dibuktikan. Setelah deploy, tab lama yang membuka chunk lazy bernama hash lama bisa mendapat 404 bila belum ada di cache SW; `skipWaiting` + `clients.claim` mengganti SW di tengah sesi tanpa pemberitahuan; tak ada penanganan kegagalan `import()` (`BatasGalat` membungkus `Aplikasi`, tetapi galat muat chunk dinamis perlu `vite:preloadError`). Asetnya `cacheDulu` (hanya berkas yang pernah dibuka tersimpan). | Buka app, deploy baru, buka pelajaran yang belum pernah dimuat. | Halaman putih atau galat tak jelas di sesi PWA yang terbuka berhari-hari. | Tangani `vite:preloadError` dengan prompt muat ulang; "Versi baru tersedia". | H9 | 🧾 `public/sw.js:5-6,20-23`; `main.tsx:36-38` |
| PWA-002 🟠 | K1-092, K1-093, K-31, K1-103 | Offline | Tak ada precache: offline hanya setelah kunjungan daring kedua dan hanya untuk chunk yang pernah dibuka; tak ada indikator luring atau halaman luring; tombol "Pasang aplikasi" tak terlihat di Beranda dan tanpa petunjuk iOS. Kebijakan menjanjikan "tetap jalan tanpa sambungan". | Pasang PWA, mode pesawat, buka Rujukan baru. | Janji tak terpenuhi; belajar di perjalanan gagal tanpa pesan. | Precache aset inti dan snapshot saat `install`; banner "Sedang luring"; tautan "Pasang". | H1, H6 | 🧾 `sw.js:12-34`; `main.tsx:44`; `perangkat.ts:15-20` |
| PWA-003 🟠 | K1-090 | `main.tsx`, `index.html` | `await bacaCache()` dan `import('./Aplikasi')` sebelum `render`; `#akar` kosong tanpa kerangka muat atau `<noscript>`. | Jaringan 3G lambat; matikan JS. | Layar putih tanpa penanda. | Kerangka di `#akar` dan `<noscript>`. | H1 | 🧾 `main.tsx:36-38`; `index.html:13-14` |
| PWA-004 🟠 | K1-094 | Font | Noto Kufi Arabic dimuat dari `fonts.googleapis.com` (memblokir render; SW melewatkan lintas origin sehingga tak tersedia offline; IP pengunjung ke Google padahal font lain di-host sendiri). | Offline dengan mode Arab. | Privasi (UU PDP) dan kinerja. | Host sendiri atau `preload` + `font-display:swap`. | H4 | 🧾 `index.html:9-10`; `font.css:3-4`; `sw.js:15` |

#### 🟡 dan 💡

| ID | Asal | Bagian | Masalah dan saran singkat | Bukti |
|---|---|---|---|---|
| PWA-005 🟡 | K1-095, K1-096, K1-097, K1-098, C1-096, G2-027 | Manifest dan metadata | Ikon maskable memakai berkas yang sama tanpa zona aman; `name/short_name` "Kalkulator Waris" vs "Arif Waris"; tanpa `id/shortcuts/categories`; tanpa `meta description`, `og:*`, `apple-mobile-web-app-*`; tanpa `viewport-fit=cover`; `orientation: portrait` mengunci layar (WCAG 1.3.4); satu `theme-color`. Pratinjau WhatsApp kosong. | 🧾 `manifest.webmanifest:2-13`; `index.html:4-10` |
| PWA-006 🟡 | K1-099, S1-016, K1-100, K1-101, K1-102 | `sw.js` dan registrasi | `data.json()` tanpa `try/catch`; `tautan` push tak dibatasi origin; cache `arif-waris-v1` tak pernah naik; tanpa `registration.update()`; `jaringanDulu` tanpa batas waktu; `match('./')` tanpa `ignoreSearch`. | 🧾 `sw.js:42-54,30`; `main.tsx:35` |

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
| CPY-018 🟡 | C1-065..C1-081 | Register (gaul) | "Nemu masalah? Laporkan", "Habis ini ngapain?", "Kamu belum nyoba jawab", "Semua jawaban langsung kebuka", "Urutin", "nggak bulat", "Nggak ada?", "kebanyakan kasus nggak butuh", hero Lab "Ruang buat nyoba... Masukin kasusnya", "Kok kakek dari ibu...", AMIN "gimana/Aku", "Mantap!", "Anda" vs "kamu" di admin soal kuis, "gampang" (3x), "Kehalang", "kita" di materi, "Nah, ini pembagiannya". 16 kunci non-narasi memuat kata lisan. |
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
| Rendah | SEC-007..SEC-010 | Badan permintaan besar, batas harian tak atomik, `p_versi:999`, grant `TRUNCATE`, password bocor mati, CORS `*`, tanpa header keamanan (M-11) | Lihat tabel 5.8 |

Klaim v1 "semua tabel RLS, SECURITY DEFINER ber-`search_path`" **terkonfirmasi**.

### 6.2 Validasi isian di layar

| Isian | Perilaku | Butir |
|---|---|---|
| Total harta | Titik/koma dibuang: "Rp 1.500.000,00" = 150.000.000 (×100); "-5000" = 5.000; 20 digit diterima; juga "1e9" menjadi 19, "0" dan angka lebar penuh hilang tanpa pesan (L4-003) | LAB-003 (🔴) |
| Jenazah, hutang, wasiat melebihi harta | Tampil penuh (−150 jt dari 100 jt; −60 dan −50 dari 100 jt); wasiat 200 jt dari 100 jt memuat "kelebihan Rp 166.666.667 hanya berlaku bila semua ahli waris setuju" | LAB-009, LAB-052, LAB-053 |
| Harta sebagian (sudah diterima) | Berfungsi; galat "melebihi tirkah bersih" tanpa angka | LAB-070 |
| Nama almarhum | 10.000 karakter diterima; lebar halaman 114.632 px; spasi saja diterima | LAB-018 |
| Tahun wafat | 5, 12, 1500, 2099 diterima | LAB-037 |
| Jumlah anak | 30 anak ditambahkan tanpa batas (60 anak dihitung 3,7 detik); istri ke-5 ditolak dengan pesan mentah "ISTRI maksimal 4" di jalan kartu, di jalan penghitung tombol + mati tanpa keterangan | LAB-035, LAB-034 |
| Nama kasus | HTML, 300 huruf Arab, emoji: tersaring (maks. 80), tidak dieksekusi (lulus); dipotong tanpa kabar | LAB-045 |
| Impor berkas | Rusak/kosong/versi 9/skema salah ditolak tanpa macet, tetapi pesan mentah dan jauh dari tautan; berkas 12 MB dibaca penuh | LAB-014 |
| Kotak isian angka Latihan | "1.000" dan spasi ditolak utuh | LAT-010 |
| `<script>`, `<img onerror>`, emoji, Arab, RTL override | Tampil sebagai teks di semua isian yang diuji (aman); tidak ada `dangerouslySetInnerHTML`/`innerHTML` di `apps/web/src` | lulus |
| URL rekaan | `#/hitung/xyz` membuka kasus lain; `#/k/<rekaan>` kini "Kasus tidak ditemukan" (beres) | LAB-015 |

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

Dasar: pembacaan kode (K1); **belum ada Lighthouse atau uji pasang** (bagian 11).

| Cek | Status | Butir |
|---|---|---|
| Manifest ada dan tertaut | ✅ | PWA-005 |
| Nama manifest sama dengan merek ("Arif Waris") | ❌ "Kalkulator Waris" | PWA-005 |
| Ikon 192 dan 512, ikon maskable dengan zona aman | ⚠️ berkas sama dengan `any` | PWA-005 |
| `viewport-fit=cover`, safe-area, tidak mengunci orientasi | ❌ `orientation: portrait` | PWA-005 |
| Dua `theme-color` (terang/gelap) | ❌ satu | PWA-005 |
| `meta description`, `og:*`, `apple-touch-icon` 180 | ❌ | PWA-005 |
| Service worker terdaftar | ✅ | PWA-001 |
| Precache aset inti saat install | ❌ | PWA-002 |
| Offline pada kunjungan pertama | ❌ (butuh kunjungan daring kedua) | PWA-002 |
| Halaman cadangan/indikator luring | ❌ | PWA-002 |
| Pembaruan versi dengan prompt "muat ulang" | ❌ (`skipWaiting` + `claim` diam-diam) | PWA-001 |
| Galat muat chunk lama setelah deploy | 👀 belum diuji (butuh dua build) | PWA-001 |
| Kerangka muat saat JS belum jalan, `<noscript>` | ❌ | PWA-003 |
| Font tersedia offline dan tidak bocor IP | ❌ Noto Kufi dari Google Fonts | PWA-004 |
| Push: payload non-JSON tidak merusak notifikasi; tautan dibatasi origin | ❌ | PWA-006 |
| Tombol "Pasang aplikasi" kontekstual + petunjuk iOS | ❌ | PWA-002 |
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
| **Latihan** | Tangga bantuan, umpan per kolom, kartu soal hanya kode + tingkat, penjaga keluar kuis |
| **Belajar** | Aritmetika dan rujukan hadits pada 8 pelajaran cocok KB; 1-1 sangat baik (konkret dulu) |
| **Kasus khusus** | Haml, mafqud, khuntsa, gharqa serentak dihitung dan diberi label "sebagian ditahan" lewat impor; dialog "Bayinya sudah lahir?" informatif |
| **Pesan** | Galat jaringan akun menenangkan ("Data di perangkat ini tetap aman"); tautan `#/k/` rekaan memberi pesan jelas |
| **Bagikan** | Lembar Bagikan: fokus awal, Esc, kembali ke pemicu benar; sembunyikan nominal menyeluruh |
| **Hitungan skala besar dan kondisi (L4)** | 66 orang (4 istri, ayah, ibu, 60 anak) cocok hitungan tangan, 3,7 detik; 'aul 12→13; Hanbali nenek 1/6 dengan penanda "berbeda dari Syafi'i"; beda agama beralasan satu kalimat; pembulatan Rp 1.000 dan sisa cocok; harta sebagian memvalidasi melebihi; madzhab bertahan setelah Ubah data; muat ulang memulihkan 13 bagian; dialog hamil menjelaskan maksud; pesan "Masih 3 bagian, lanjutkan dari Anak dari Ibu." menunjukkan jalan |
| **Gaya Logivo di alur utama (G2)** | Beranda, Lab, wizard, Hasil, Kasusmu, Belajar, Materi, Latihan, Rujukan, dialog satu bahasa (hero teal, panel putih, pill hitam, Parkinsans); tema terang konsisten (`color-scheme: light`); font lokal dimuat tanpa internet; token terpusat di `token.css`; tanpa emoji di teks tampil pada 20 rute; tanpa luapan horizontal di 15 rute pada 390; tanpa kode teknis di 20 rute |

---

## 11. Yang Belum Diuji

| Yang belum diuji | Kenapa | Yang dibutuhkan |
|---|---|---|
| **W1: persona end-to-end** (pelajar, konsultan, umum dari Beranda ke selesai, tanpa petunjuk, T1-T3) | Tidak ada agen yang menjalankannya; bagian 3 sebagian disimpulkan | Satu sesi agen/peserta nyata dengan skrip T1-T3 setelah gelombang 1 |
| **G1: PWA di build yang tidak dijalankan** (Lighthouse, installability, offline sesudah deploy, galat chunk lama) | K1 hanya membaca kode; tidak ada build produksi atau dua versi | `vite build` + serve (`preview`), Lighthouse PWA, dua build berurutan, mode pesawat |
| Akun Google: Kasusmu tersimpan di akun, Dialog Bagikan (tautan), kasus dibagikan hanya-baca, hapus akun, opt-in Peringkat, AMIN, koin | Uji hanya sebagai tamu | Akun uji, atau persetujuan pemilik |
| Konfigurasi Auth produksi (redirect URL, penyedia email, rate limit, password bocor) | Tak terbaca lewat alat yang diizinkan | Akses dasbor Supabase Auth |
| Freeze akibat angka 150.000 digit (SEC-005) | Butuh browser dan kasus dibagikan | Uji dengan kasus berukuran besar di build lokal |
| TC-B01..B24 satu per satu lewat wizard (L1) | Waktu; L1b memasukkan 9 kasus lewat jalur penghitung | Daftar kasus + waktu |
| Gharqa di tengah rantai (MG1-MG7), dzawil arham lewat wizard, cicit (B18), TC-B43, B50, B51 hasil | Model Kasus tak punya tempatnya; wizard buntu | Perbaiki LAB-001 dan HSL-010 dulu |
| Cetak sungguhan dan PDF | Tidak ada `@media print` | Implementasi cetak |
| 47 dari 55 pelajaran; `[[#n]]` di semua pelajaran | K1 hanya mengambil 8 pelajaran | Tes otomatis `[[#n]]` |
| `UbinModulBank`, `PapanKuis`, `RiwayatSoal`, `DropdownCentang`, `LonceNotifikasi`, `SumberNotifikasi` | Dibaca sebagian atau tidak | Pembacaan lanjutan |
| Layar render untuk teks C1 (apakah kata gaul benar tampil, "M.H..", bidi, ukuran di 360) dan FAQ/diksi terbitan live | C1 hanya membaca snapshot bawaan | Browser pada build terbaru + portal diksi |
| Lebar 360/390/768/1024 untuk: Kasusmu 768/1440, Periksa 768, wizard/pohon layar penuh 360, Hasil penuh 1024, FAQ/Glosarium/Privasi layar penuh, grid 1024 Awal Lab, Tur singkat | Sapuan V1 dan L3b tidak sampai | Sapuan lanjutan dengan screenshot |
| Berkas impor 10 MB, jaringan mati, klik ganda terukur, Tab-trap penuh | Event Tab sintetis tidak memindahkan fokus | Uji manual keyboard |
| Pembaca layar nyata (NVDA/VoiceOver) | Tidak tersedia | Uji dengan pembaca layar |
| Menu aksi per simpul pohon ("Buka menu almarhum" tergulir keluar layar), mata uang dan emas, gharqa/mafqud/khuntsa penuh lewat jalan penghitung (L4) | Klik tak mengenai bar di sesi 1024; mata uang tidak ada di UI; gharqa dan mafqud milik L3 | Sesi lanjutan di 1024 dengan menu simpul |
| Screenshot 390 untuk Belajar, Glosarium, Rujukan detail, Materi, `#/k/`; artikel `#/tanya-jawab/<slug>`; `PilihanMenunggu` (PeriksaCerita); dialog Bagikan/Madzhab/Keadaan; panel AMIN terbuka; Peringkat dan Riwayat kosong sesudah masuk; lebar 360/768/1024 untuk gaya (G2) | Panel browser tidak tampil saat memotret; hanya probe terukur; butuh login atau data khusus | Sapuan lanjutan dengan screenshot dan akun uji |
| Banding madzhab Maliki/Hanafi lebih luas, R04-6 Hanafi (HSL-008) | Butuh keputusan peninjau fikih | Keputusan tertulis di KB 18 |
| `docs/qa/test-case.md` kolom hasil | Katalog tidak memuat kolom isian; hasil per TC ada di bagian 2 tiap berkas temuan | (Opsional) salin hasil per TC |

---

## 12. Data Uji yang Perlu Dibersihkan 🧹

Semua uji dilakukan sebagai tamu. Tidak ada agen yang menulis ke Supabase (S1 hanya SELECT ke katalog; ada satu SELECT `cron.job` yang menampilkan rahasia, lihat catatan di awal).

| Jenis data | Di mana | Rincian |
|---|---|---|
| Kasus uji di `localStorage` browser | origin `localhost:5173-5176` (profil browser panel) | L1: kasus wizard "Muhammad..." beserta variasi nama 10.000 karakter; L1b: TC-B01..B24 harta Rp 2.400.000; L2: kasus `qa-*` (sudah dihapus agen); L3/L3b: berkas impor M1-M12 dan kasus khusus (haml, mafqud, khuntsa, gharqa) tersimpan di Kasusmu, terlihat "16 kasus" dan masih tertinggal; V1: kasus "Istri, Ibu, 2 Kakak/adik laki-laki kandung" di riwayat |
| Kunci lain `localStorage` | sama | `arif-waris:riwayat`, `kasus`, `tersimpan`, isian soal, progres latihan; kuis diuji tanpa login |
| Preferensi | sama | Bahasa dikembalikan ke Indonesia oleh V1 dan L3b; tur "sudah dilihat" mungkin tersimpan |
| Berkas fixture | scratchpad agen L3 (`kasus/*.json`), di luar repo | Boleh dibuang |
| Rahasia terekspos | Supabase `CRON_RAHASIA` | **Putar nilainya** (bagian awal dan SEC-001) |

Cara membersihkan: buka aplikasi di tiap origin, Kasusmu → "Hapus semua yang sementara", lalu "Hapus" untuk yang bernama; atau hapus data situs untuk `localhost:5173-5176`. Tidak ada data server yang perlu dibersihkan.

---

## 13. Urutan Perbaikan yang Disarankan

| Gelombang | Isi | Butir | Alasan |
|---|---|---|---|
| **1. Buntu, data salah, celah** | Wizard: LAB-001 (saudara kakek), LAB-002 ("Belum tahu"), LAB-003 (×100); kanal lapor BRD-001; FAQ privasi CPY-001; **putar rahasia cron SEC-001**; cabut baca anon yang tak perlu SEC-002, SEC-003 (setidaknya `bank_soal`); hasil salah diam-diam PRK-001; Hapus yang hidup lagi LAB-010; dialog tak terjangkau VIS-001; **angka kewajiban melebihi harta dan janji "setuju semua ahli waris" salah (LAB-009, LAB-052, LAB-053)**; **mawani' dan wala' yang tak didukung diam-diam (LAB-055, LAB-056)** | LAB-001..003, LAB-009, LAB-010, LAB-052, LAB-053, LAB-055, LAB-056, BRD-001, CPY-001, SEC-001..003, PRK-001, VIS-001 | Menghalangi tugas T1 dan membuat data/angka salah atau rahasia terbuka |
| **2. Laboratorium dan awam** | Sebelum/sesudah dan Urungkan di Hasil (HSL-001, HSL-002, HSL-003); banding madzhab berdampingan di Hasil dan overlay radd (HSL-004); "9 + 7" di Hasil (HSL-023); pecah tahap tashih/radd (HSL-012); "Kenapa begitu?" tanpa kode (HSL-013); lencana draf (HSL-014); cetak (HSL-019); penamaan tunggal, register, utang/wafat (CPY-002..CPY-011); urutan kartu dan hamil bawaan (LAB-006, LAB-007, LAB-022); nama dan alur Keluarga yang menyesatkan (cicit "Cucu 2" LAB-054, "Anak dari Ibu" misterius LAB-061, "Istri" tanpa pemilik LAB-062, enam kartu mendadak LAB-058, Back dari Hasil LAB-060); satu aturan dua jalan masuk (LAB-034, LAB-068);  Periksa berstruktur (PRK-004); jembatan "Ubah sendiri di Lab" (PRK-005); kode teknis bocor (HSL-007, HSL-011, BRD-009, BLJ-004); sesuaikan artikel (2.2) | HSL-001..004, 012..014, 019, 023; LAB-006/007/022; PRK-003..005; CPY-002..013; BRD-006..009 | Menutup jarak antara artikel dan kenyataan dan membuat awam paham |
| **3. Visual** | Header 768 dan 1024 (VIS-002, VIS-003); satu komponen dialog (portal, `inert`, fokus) menutup VIS-001, VIS-005, LAB-020, HSL-017; pelampung dan nav bawah di wizard/Hasil (VIS-004, VIS-006, VIS-007); pohon terbaca dan pangkas leluhur (VIS-008); stepper, hero, tabel Latihan, kuis ujian (VIS-009..VIS-011); bidi Arab (VIS-012, CPY-014); Periksa 360 (VIS-013); toast/hash (VIS-014) | VIS-001..017 | Pemilik secara khusus peduli; blok tampilan hancur di tablet dan HP |
| **3b. Gaya lama ke Logivo** (bagian dari gelombang 3) | Urut dampak: Peringkat (GAY-001), Privasi dan Syarat plus Kembali (GAY-002..004), kaki halaman global Privasi/Syarat/Lapor (GAY-005); satukan kepala dan latar halaman (GAY-006) dan hero FAQ/Glosarium/Tanya jawab/AMIN (GAY-007, GAY-020); hapus sisa bayangan offset neobrutalism (GAY-008); satu keluarga tombol `.aw-btn` pill, aksi sekunder jadi tautan (GAY-009, GAY-010, GAY-011, GAY-012); komponen `Pesan` bersama untuk `#/k/`, contoh tak valid, Peringkat (GAY-018, GAY-019, GAY-029); lalu tipografi h1 dan token warna/garis (GAY-016, GAY-021, GAY-022) | GAY-001..GAY-029 | Ujung-ujung yang dilihat orang yang menimbang kepercayaan (privasi, peringkat) paling hambar; murah diselesaikan karena token dan komponen sudah ada |
| **4. Rapi** | Latihan: LAT-001..012; Belajar: BLJ-001..006; sesi kuis tahan muat ulang; PWA: PWA-001..006 (precache, indikator luring, `vite:preloadError`); SEC rendah (batas laju, grant, header keamanan); ejaan dan tipografi (CPY-015..CPY-023); portal diksi dengan penjaga istilah dan kata terlarang | LAT, BLJ, PWA, SEC-004..011, CPY-015..023, sisa LAB-063..078, GAY rendah | Kerapian dan ketahanan |

Setelah gelombang 1 dan 2: jalankan **W1** (persona end-to-end) dan **G1** (PWA di build), lalu sesi uji kegunaan peserta.

---

## Lampiran A. Status semua ID temuan v1

Sumber: bagian 1 tiap file temuan. ID yang tidak disebut agen mana pun ditandai **Tidak dicek**. Bila dua agen berbeda, keduanya ditulis.

| ID v1 | Status | Dicek oleh | Catatan |
|---|---|---|---|
| A-01 | Tidak dicek | - |  |
| A-02 | Tidak dicek | - |  |
| A-03 | Tidak dicek | - |  |
| A-04 | Tidak dicek | - |  |
| A-05 | Tidak dicek | - |  |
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
| G-02 | Tidak dicek | - |  |
| G-03 | Tidak dicek | - |  |
| G-04 | Masih ada | V1 |  |
| G-05 | Masih ada | V1 |  |
| G-06 | Sudah beres | V1 | dikonfirmasi L2 dan L3b |
| G-07 | Masih ada | V1 |  |
| G-08 | Tidak dicek | - |  |
| G-09 | Masih ada | V1/L2 |  |
| G-10 | Tidak bisa dicek | L2 |  |
| G-11 | Tidak bisa dicek | L2 |  |
| G-12 | Tidak bisa dicek | L2 |  |
| G-13 | Tidak bisa dicek | L2 |  |
| G-14 | Tidak bisa dicek | L2 |  |
| G-15 | Tidak dicek | - |  |
| G-16 | Tidak dicek | - |  |
| G-17 | Tidak dicek | - |  |
| G-18 | Masih ada | V1 |  |
| G-19 | Masih ada | V1 |  |
| G-20 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-21 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-22 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-23 | Masih ada | K1 |  |
| G-24 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-25 | Tidak bisa dicek | K1 | butuh render atau di luar sampel kode |
| G-26 | Tidak dicek | - |  |
| G-27 | Tidak dicek | - |  |
| G-28 | Tidak dicek | - |  |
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
| K-06 | Tidak dicek | - |  |
| K-07 | Masih ada | S1 |  |
| K-08 | Masih ada | S1 |  |
| K-09 | Masih ada | S1 | dipersempit (SEC-006) |
| K-10 | Sebagian | S1 | UI belum diverifikasi |
| K-11 | Sebagian | S1 | UI belum diverifikasi |
| K-12 | Masih ada | S1 |  |
| K-13 | Tidak dicek | - |  |
| K-14 | Masih ada | S1 |  |
| K-15 | Tidak dicek | - |  |
| K-16 | Masih ada | S1 |  |
| K-17 | Tidak dicek | - |  |
| K-18 | Tidak dicek | - |  |
| K-19 | Tidak dicek | - |  |
| K-20 | Tidak dicek | - |  |
| K-21 | Tidak dicek | - |  |
| K-22 | Tidak dicek | - |  |
| K-23 | Tidak dicek | - |  |
| K-24 | Tidak dicek | - |  |
| K-25 | Tidak dicek | - |  |
| K-26 | Tidak dicek | - |  |
| K-27 | Tidak dicek | - |  |
| K-28 | Tidak dicek | - |  |
| K-29 | Tidak dicek | - |  |
| K-30 | Tidak dicek | - |  |
| K-31 | Masih ada | K1 |  |
| K-32 | Tidak dicek | - |  |
| K-33 | Tidak dicek | - |  |
| K-34 | Tidak dicek | - |  |
| K-35 | Tidak dicek | - |  |
| L-01 | Tidak dicek | - |  |
| L-02 | Tidak dicek | - |  |
| L-03 | Tidak dicek | - |  |
| L-04 | Tidak dicek | - |  |
| L-05 | Tidak dicek | - |  |
| L-06 | Tidak dicek | - |  |
| L-07 | Tidak dicek | - |  |
| M-01 | Tidak dicek | - |  |
| M-02 | Tidak dicek | - |  |
| M-03 | Tidak dicek | - |  |
| M-04 | Tidak dicek | - |  |
| M-05 | Tidak dicek | - |  |
| M-06 | Tidak dicek | - |  |
| M-07 | Tidak dicek | - |  |
| M-08 | Masih ada | S1 | naik 🟠 (SEC-004) |
| M-09 | Tidak dicek | - |  |
| M-10 | Tidak dicek | - |  |
| M-11 | Masih ada | S1 |  |
| M-12 | Masih ada | S1 |  |
| M-13 | Masih ada | S1 |  |
| M-14 | Tidak dicek | - |  |
| M-15 | Tidak dicek | - |  |
| M-16 | Tidak dicek | - |  |
| M-17 | Tidak dicek | - |  |
| M-18 | Tidak dicek | - |  |
| M-19 | Tidak dicek | - |  |
| M-20 | Tidak dicek | - |  |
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
| S-02 | Tidak dicek | - |  |
| S-03 | Tidak dicek | - |  |
| S-04 | Tidak dicek | - |  |
| S-05 | Masih ada | L3b |  |
| S-06 | Tidak dicek | - |  |
| S-07 | Masih ada | L3b |  |
| S-08 | Masih ada | S1 |  |
| S-09 | Tidak dicek | - |  |
| S-10 | Tidak dicek | - |  |
| S-11 | Masih ada | S1 |  |
| S-12 | Tidak dicek | - |  |
| S-13 | Tidak dicek | - |  |
| S-14 | Tidak dicek | - |  |
| S-15 | Tidak dicek | - |  |
| S-16 | Masih ada | L3 |  |
| S-17 | Masih ada | L3 |  |
| S-18 | Tidak dicek | - |  |
| S-19 | Masih ada | L3 |  |
| S-20 | Tidak dicek | - |  |
| S-21 | Tidak dicek | - |  |
| S-22 | Tidak dicek | - |  |
| S-23 | Tidak dicek | - |  |
| S-24 | Masih ada | L3b |  |
| S-25 | Berubah | L3b | fokus awal dan Esc baik |
| S-26 | Berubah | L3b | fokus awal dan Esc baik |
| S-27 | Tidak dicek | - |  |
| S-28 | Tidak dicek | - |  |
| S-29 | Tidak dicek | - |  |
| V-01 | Tidak dicek | - |  |
| V-02 | Masih ada | L2 |  |
| V-03 | Masih ada | L2 |  |
| V-04 | Berubah | L2 | tombol mata ada, hanya bila harta > 0 |
| V-05 | Tidak dicek | - |  |
| V-06 | Tidak dicek | - |  |
| V-07 | Masih ada | C1 |  |
| V-08 | Masih ada | L1 |  |
| V-09 | Tidak dicek | - |  |
| V-10 | Masih ada | L1/L3/L3b |  |
| V-11 | Masih ada | L1/L3/L3b |  |
| V-12 | Masih ada | L1/L3/L3b |  |
| V-13 | Tidak dicek | - |  |
| V-14 | Masih ada | L1/L3/L3b |  |
| V-15 | Sudah beres | L2 |  |
| V-16 | Masih ada | L2 |  |
| V-17 | Tidak dicek | - |  |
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
| X-02 | Tidak dicek | - |  |
| X-03 | Tidak dicek | - |  |
| X-04 | Tidak dicek | - |  |
| X-05 | Masih ada | S1 |  |
| X-06 | Tidak dicek | - |  |
| X-07 | Tidak dicek | - |  |
| X-08 | Tidak dicek | - |  |
| X-09 | Tidak dicek | - |  |
| X-10 | Tidak dicek | - |  |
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

Ringkasan status: Berubah 14, Masih ada 113, Sebagian 6, Sudah beres 7, Tidak bisa dicek 60, Tidak dicek 90 (total 290 ID v1).
