# Audit halaman Latihan (`#/latihan`) — 2026-12-12

Status: **tahap 1–4 (pahami pengguna → JTBD → HMW → audit)**. Mockup menunggu konfirmasi pemilik.
Bukti: dilihat langsung di browser (1440 dan 375, `localhost:5173`) + laporan QA v2 bagian 5.4 (LAT-001..025).

## 1. Pengguna (asumsi, mohon dicek)

| Persona | Kapan buka Latihan | Yang dicari |
|---|---|---|
| **Pelajar faraidh** (utama; santri/mahasiswa syariah) | Setelah selesai satu pelajaran, atau menjelang ujian | "Soal untuk bab yang barusan kupelajari", lalu tahu sudah paham atau belum |
| Awam penasaran | Iseng dari Beranda | "Coba satu soal gampang" |
| Pengajar (nanti, fitur Kelas) | Menyiapkan tugas | Kode soal yang bisa disebut ke murid |

Kosakata pengguna → hindari: "soal bab Hajb" (bukan "modul"), "gampang/sedang/susah" atau "Dasar/Menengah/Sulit" (sudah dipakai, oke),
"nomor soal" (bukan "G1-B-J0060CG000000000"), "lanjutkan" (bukan "riwayat"), "kuis" (oke). Hindari "engine", "bank", "generator" di layar.

## 2. JTBD

1. **Setelah belajar satu bab**, aku ingin langsung mengerjakan soal bab itu, supaya yakin sudah paham. *Ukuran: dari Latihan ke soal pertama ≤ 2 ketukan.*
2. **Saat waktu sempit**, aku ingin "kasih aku satu soal" tanpa memilih apa-apa. *≤ 1 ketukan.*
3. **Setelah beberapa hari**, aku ingin melanjutkan soal yang setengah jalan dan melihat bab mana yang masih lemah.
4. **Menjelang ujian**, aku ingin menguji konsep (kuis) bab tertentu dan melihat nilai terbaikku.
5. **Saat bertanya ke guru**, aku ingin menyebut soal dengan nomor pendek.

## 3. Audit (masalah saja)

### a. Cocok dengan alur belajar
- **A1 🔴 Pintu masuk terlalu banyak.** Di tab Soal hitung ada ≥ 4 jalan "acak": kotak "Soal acak" (23 soal kurasi), 11 ubin modul × 4 chip tingkat + "Acak dari bank" (55 pilihan), cuplikan "Acak lagi", lalu riwayat. 68 tombol/tautan di satu halaman. Tak ada jawaban untuk "mulai dari mana" (LAT-009).
- **A2 🟠 Tidak terhubung dengan Belajar.** Latihan tidak tahu bab apa yang terakhir dipelajari; akhir pelajaran tak menautkan ke soal bab itu (BLJ-015, LAT-016). JTBD 1 tak punya jalan pendek.
- **A3 🟠 "Lanjutkan" tersembunyi.** Riwayat soal ada di paling bawah, di bawah tab.

### b. Beban kognitif
- **B1 🔴 Tab Soal hitung/Kuis konsep ada di bawah.** Di HP 375 tab muncul di y ≈ 3.957 dari 4.123 px: orang harus menggulir seluruh bank untuk tahu ada kuis.
- **B2 🟠 Angka besar tanpa guna bagi pelajar.** "1.155.240 soal hitung berbeda" jadi elemen terbesar di halaman; angka berubah (1.155.240 vs 1.174.330 di teks yang sama saat dimuat) karena animasi hitung. Ini kebanggaan pembuat, bukan kebutuhan pelajar.
- **B3 🟠 Hero berganti isi per tab** (Soal acak ↔ rekomendasi paket kuis); di 375 tab `#/latihan` sempat menampilkan isi kuis. Orang tak punya titik tetap.
- **B4 🟡 "Belum ada yang kamu kerjakan" diulang 11 kali** di keadaan kosong (melanggar "keadaan kosong sesedikit mungkin").

### c. Bahasa
- **C1 🟠 Kode mentah** "G1-B-J0060CG000000000" di cuplikan (LAT-014); tak bisa disebut ke guru (JTBD 5).
- **C2 🟡** "Tiap soal punya kode unik, kunci jawabannya dihitung engine" — kata "engine".
- **C3 🟡** "Soal acak" (23 soal) vs "Soal acak dari bank" (1,18 juta): dua hal berbeda bernama hampir sama.

### d. Data dan status
- **D1 🟠** Topik bocor di pratinjau soal acak (LAT-005) — melanggar "isi soal rahasia".
- **D2 🟠** Sesi kuis & keadaan bantuan hilang saat muat ulang (LAT-002, LAT-006); kemajuan per bab tak terlihat di satu tempat.

### e. Visual / heuristik
- **E1 🟠 Kuis: `select` bawaan tanpa gaya**, label menempel ("Tingkat[select]Modul[select]"), tak sejajar dengan gaya Logivo.
- **E2 🟡** Hero gelap tinggi (≈ 40% layar di 1440) hanya berisi judul + satu kotak.

## 4. Referensi (pola, bukan untuk ditiru visualnya)

| Produk | Pola yang relevan |
|---|---|
| Duolingo — Practice hub | Satu kartu besar "Latihan pribadi" (sistem memilihkan), baru di bawahnya pilihan khusus. |
| Khan Academy — Course / unit | Latihan menempel di unit materi; tiap unit punya tingkat penguasaan (Familiar → Proficient → Mastered). |
| Brilliant | "Lanjutkan" selalu di posisi paling atas; daftar bab dengan progres sebagai baris. |
| Anki / Quizlet | Satu angka yang berguna: "12 kartu perlu diulang hari ini", bukan jumlah total kartu. |
| LeetCode | Nomor soal pendek dan stabil (#1, #217) untuk dibicarakan; tingkat ditandai warna + kata. |

## 5. HMW (diskor: Paham / Dampak / Usaha; 1–3)

1. **HMW pelajar mulai berlatih tanpa memilih?**
   a. Satu tombol "Beri aku soal" yang memilih bab terakhir dipelajari + tingkat yang cocok (3/3/2) ← **pilih**
   b. Kuis penempatan dulu (2/2/1)
   c. Tetap pilihan bebas, beri label "Mulai di sini" pada ubin Dasar (3/1/3)
2. **HMW latihan menyambung dengan Belajar?**
   a. Daftar **per bab** (urutan sama dengan Belajar): tiap baris = soal hitung + kuis bab itu + kemajuan (3/3/2) ← **pilih**
   b. Tautan "Latih bab ini" di akhir pelajaran saja (3/2/3) ← **ikut dipasang**
   c. Gabungkan Latihan ke dalam halaman Belajar (2/3/1)
3. **HMW soal hitung & kuis terlihat sejajar?**
   a. Hapus tab; tiap baris bab punya dua aksi "Soal hitung" dan "Kuis" (3/3/2) ← **pilih**
   b. Pindah tab ke atas (3/2/3)
4. **HMW jumlah 1,18 juta tetap jujur tapi tak mengganggu?**
   a. Satu baris kecil "Soal tak habis-habis: 1,18 juta soal" di bawah daftar (3/2/3) ← **pilih**
5. **HMW soal bisa disebut?** Alias pendek "Soal 4821" dari kode (butuh keputusan teknis, 2/2/2).

**Prinsip desain turunan:** satu aksi utama di atas · Lanjutkan selalu di paling atas bila ada · struktur = struktur Belajar (bab) · keadaan kosong ringkas · isi soal tetap rahasia (kode + tingkat saja).

## 6. Keputusan pemilik (2026-12-13) dan perubahan mockup

Masukan: pengguna harus bisa memilih tingkat dan lainnya; harus bisa melihat riwayat per bab; boleh multi-halaman;
"Beri aku soal" bisa diatur lebih rinci; "belum selesai" jadi bagian sendiri di atas pilihan bab; informasi dipoles.

Mockup `mockup-latihan-per-bab.html` (3 halaman, gaya Logivo):
- **Latihan**: hero dengan 3 angka (soal benar, bab dikuasai, perlu diulang) + "Beri aku soal" (jenis, tingkat, bab; "Pilihan lain": utamakan, jumlah, bantuan/mode) dengan kalimat ringkasan hasil pilihan. Bagian **Belum kamu selesaikan** (soal hitung + sesi kuis, progres, kapan terakhir, Tutup). **Pilih bab sendiri**: status kata + batang per tingkat.
- **Halaman bab**: saran langkah berikut, kartu per tingkat (benar dari dicoba, tanpa petunjuk, Kerjakan), kuis (terbaik, percobaan, mode latihan/ujian), soal pilihan tim, riwayat bab.
- **Riwayat**: saring bab, tingkat, hasil.

Hasil soal memakai 4 kata: Benar sendiri · Benar dengan petunjuk · Melihat jawaban · Belum selesai.
**Asumsi yang perlu diputuskan:** aturan "Dikuasai" (≥3 benar sendiri di Menengah/Sulit + kuis ≥70%); pemetaan bab ↔ modul bank; nomor pendek "Soal 4821"; menyimpan sesi kuis setengah jalan (sekarang hilang, LAT-002).
