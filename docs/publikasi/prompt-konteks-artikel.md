# Prompt konteks: artikel jurnal ARIF Waris

Salin seluruh teks di bawah garis ke percakapan baru (AI lain atau sesi baru).

---

Kamu membantu saya menyusun artikel jurnal tentang aplikasi saya, **ARIF Waris**. Berikut konteks lengkapnya. Jawab dalam bahasa Indonesia yang santai tapi jelas; istilah fikih pakai transliterasi baku (hajb, 'aul, radd, tashih, ashabah, munasakhat).

## Tentang aplikasinya
- **ARIF Waris** = *Aplikasi Representasi Ilmu Faraidh*. Positioning: **Laboratorium Waris Digital**, bukan sekadar kalkulator waris.
- "Representasi" berarti satu kasus waris ditampilkan dalam banyak bentuk yang saling terhubung: **pohon silsilah, tabel faraidh, penjelasan langkah demi langkah beserta rujukan kitab, perbandingan madzhab, dan latihan soal**. Semuanya berasal dari satu sumber hitung, jadi angkanya selalu sama di semua tampilan.
- Fitur yang sudah ada: ubah susunan keluarga lalu langsung lihat dampak dan alasannya (siapa terhalang, mengapa asal masalah naik); langkah demi langkah; munasakhat dengan linimasa per babak; banding madzhab (Syafi'i default, plus Hanbali, Hanafi, Maliki); panel informasi KHI (hanya pembanding, bukan kalkulator); latihan soal dengan umpan balik per kolom dan tangga bantuan; bank soal ±1,18 juta kasus yang kunci jawabannya dari mesin yang sama; kasus khusus (gharqa, dzawil arham, dll.).
- Mesin hitungnya: pecahan eksak (tanpa pembulatan di jalur hitung), deterministik, tiap keputusan punya rujukan ke basis pengetahuan fikih. Aturan yang tidak ada sumbernya tidak ditebak.
- **AMIN** = AI pendamping (cerita keluarga → kasus). **Masih dalam pengembangan**, jadi hanya boleh muncul di bagian saran/pengembangan lanjutan.
- Aplikasi web, dikembangkan sejak September 2026.

## Keputusan yang sudah diambil
- **Judul Inggris (pilihan saya):** *ARIF Waris: A Multi-Representation Web Platform for Islamic Inheritance (Faraidh) as an Interactive Digital Laboratory*
- **Judul Indonesia (kandidat):**
  - *ARIF Waris: Pengembangan Aplikasi Representasi Ilmu Faraidh sebagai Laboratorium Waris Digital Interaktif Berbasis Web* (condong ke ini karena cocok dengan R&D)
  - *ARIF Waris: Platform Web Multi-Representasi Ilmu Faraidh sebagai Laboratorium Waris Digital Interaktif*
- **Metode:** Penelitian dan Pengembangan (R&D), model **ADDIE**.
- **Jalur jurnal:** teknologi pendidikan atau informatika terapan, target **SINTA 2–3** (kandidat: JOIN – Jurnal Online Informatika UIN SGD, Jurnal RESTI; cek peringkat terbaru di portal SINTA).
- **Benang merah artikel:** *dari "berapa" ke "mengapa"*. Faraidh sulit bukan karena kaidahnya banyak, tapi karena pelajar jarang melihat mengapa sebuah angka muncul.
- Artikel ditulis dengan abstrak dua bahasa (ID + EN).
- Pengumpulan data dari mahasiswa dan dosen: **bisa dilakukan**.

## Tiga tujuan penelitian
- T1. Mengembangkan ARIF Waris sebagai laboratorium faraidh multi-representasi.
- T2. Mengetahui kelayakan ARIF Waris menurut ahli materi dan ahli media.
- T3. Mengetahui respon mahasiswa terhadap ARIF Waris.

## Novelty (sejauh penelusuran, wajib dicek ulang sebelum submit)
1. Multi-representasi tersinkron dari satu sumber hitung, dengan dasar teori **DeFT (Ainsworth, 2006)**: representasi berfungsi melengkapi, membatasi tafsir, dan membangun pemahaman.
2. Laboratorium, bukan kalkulator: pengguna mengubah keluarga dan melihat dampak plus alasannya.
3. Bisa ditelusuri ke rujukan kitab; perbedaan madzhab ditampilkan berdampingan.
4. Sasaran mahasiswa, dengan kasus kompleks (munasakhat, gharqa, dzawil arham).

Penelitian terdahulu yang ditemukan umumnya kalkulator/sistem pakar waris (JOIN 2017 – Minarni dkk.; Query UINSU 2017 – Zufria & Azhari; JURIKOM 2019 – Harmen dkk.; Jurnal Satya Informatika 2024), media tingkat MA (i-Waris, Tarbawiyah 2025; video faraidh, Tadabbur 2025), dan pendekatan algoritmik (Al-Kharaj 2026 – kerangka modular; Abdelwahab 2026 – formalisasi model-teoretik, arXiv). Benchmark LLM (Bouchekif dkk. 2025; MAWARITH 2026) menunjukkan AI masih sering salah di 'aul dan radd, alasan mesin hitung dibuat deterministik (opsional disebut di pembahasan).

## Struktur artikel (ringkas)
1. **Pendahuluan** (pola corong): pentingnya faraidh → bukti sulit → sumber kesulitan (urutan hajb → furudh/ashabah → asal masalah → 'aul/radd → tashih, kasus berlapis, khilaf) → kekurangan media → tawaran laboratorium → T1–T3.
2. **Kajian pustaka:** multi-representasi (DeFT); lab virtual/belajar lewat simulasi; aplikasi waris terdahulu + tabel perbandingan; rumusan celah.
3. **Metode:** tabel ADDIE (Analysis: wawancara dosen + angket kebutuhan; Design: rancangan fitur, jejak spec/mockup/riwayat git; Development: bangun, uji fungsi black-box ±15 skenario, validasi ahli materi & media, revisi; Implementation: uji coba ±30 mahasiswa; Evaluation: revisi). Subjek, instrumen Likert 1–5, analisis persentase, etika.
4. **Hasil:** per tahap ADDIE. Jantungnya: gambar *satu kasus dalam lima representasi* dan 1–2 eksperimen diceritakan penuh (tambah ayah → saudara terhalang; tambah ahli waris → asal masalah naik/'aul). Tabel uji fungsi, validasi, revisi, respon.
5. **Pembahasan:** tafsir, bukan mengulang angka; kaitkan dengan DeFT; bedanya lab vs kalkulator; posisi terhadap penelitian terdahulu; kelemahan.
6. **Kesimpulan:** jawab T1–T3, keterbatasan, saran (uji efektivitas pre/post-test, AMIN, fitur kelas).

## Instrumen dan analisis
- Pedoman wawancara dosen (6–8 pertanyaan); angket kebutuhan mahasiswa (10–12 butir); validasi materi (±20 butir: ketepatan hukum, rujukan, kelengkapan, keruntutan, bahasa, latihan); validasi media (±20 butir: tampilan, navigasi, interaktivitas, konsistensi antar-representasi, kinerja, aksesibilitas); angket respon mahasiswa (±20 butir + SUS 10 butir).
- Subjek: 2–3 ahli materi (dosen faraidh), 2 ahli media/IT, ±30 mahasiswa HKI/PAI.
- P = (Σ skor / Σ skor maksimum) × 100%. Kategori: 81–100 sangat layak, 61–80 layak, 41–60 cukup, 21–40 kurang, 0–20 tidak layak (sitasi satu buku rujukan). Syarat lolos tiap aspek ≥ 61%, target ≥ 81%. Pelengkap: SUS, Cronbach's alpha.

## Rambu-rambu (penting)
- Jangan klaim "pertama di dunia"; tulis "sejauh penelusuran kami".
- AMIN hanya di saran.
- Yang diukur **kelayakan dan respon**, bukan efektivitas belajar.
- Pendapat Hanbali/Hanafi/Maliki bersumber sekunder; Syafi'i default yang terverifikasi ke teks primer. KHI hanya informasi pembanding.
- Aplikasi sudah jadi sebelum analisis kebutuhan formal: tulis jujur bahwa analisis dilakukan untuk menguatkan dasar pengembangan. Jangan mengarang tahap yang tidak dilakukan.
- Jangan mengutip dalil, hadis, atau angka dari ingatan; semua angka hasil harus dari data.

## Status sekarang
- Sudah ada: konsep, outline, draf abstrak (angka masih placeholder), riset pustaka awal.
- Belum: instrumen final, data analisis kebutuhan, validasi ahli, uji coba mahasiswa, naskah.

## Yang saya minta darimu selanjutnya
[Tulis permintaan di sini, misalnya: "susun butir angket validasi materi", "tulis draf Pendahuluan", "carikan rujukan kesulitan belajar faraidh".]
