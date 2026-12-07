# Panduan dan outline artikel: ARIF Waris
*Research guide and article outline*

Tanggal: 2026-12-08 · Status: konsep, belum ada naskah · Riset pustaka dan novelty lengkap ada di `blueprint-jurnal-arif-waris.md`

**Judul / Title**
*ARIF Waris: A Multi-Representation Web Platform for Islamic Inheritance (Faraidh) as an Interactive Digital Laboratory*

Isi dokumen: (1) konsep; (2) draf abstrak; (3) langkah peneliti; (4) outline tiap bagian beserta data yang
dibutuhkan; (5) instrumen dan analisis; (6) rekap data; (7) rambu-rambu.

---

## 1. Konsep / *Concept*

**Benang merah: dari "berapa" ke "mengapa".**
Faraidh sulit dipelajari bukan karena kaidahnya banyak, tetapi karena pelajar jarang melihat mengapa sebuah
angka muncul. ARIF Waris mengubah faraidh dari hitungan yang dihafal menjadi laboratorium yang bisa dicoba.
*From "how much" to "why": ARIF Waris turns faraidh from memorized computation into a laboratory.*

| | Indonesia | English |
|---|---|---|
| Masalah | Belajar faraidh sulit; media statis dan kalkulator hanya memberi angka akhir | Learning faraidh is hard; existing media only show final shares |
| Solusi | Laboratorium: satu kasus, lima representasi (silsilah, tabel faraidh, langkah demi langkah, banding madzhab, latihan), bisa dicoba-coba | A laboratory: one case, five linked representations, open to experimentation |
| Bukti | Uji fungsi, validasi ahli materi & media, respon mahasiswa | Functional testing, expert validation, student response |

- **Jenis penelitian:** R&D, model ADDIE.
- **Jalur jurnal:** teknologi pendidikan atau informatika terapan, SINTA 2–3.
- **Panjang:** ±5.000–6.000 kata (8–12 halaman). Cek panduan penulis jurnal sasaran.

**Tiga tujuan** (kalimatnya dipakai sama di Pendahuluan, Hasil, Kesimpulan):
- T1. Mengembangkan ARIF Waris sebagai laboratorium faraidh multi-representasi.
- T2. Mengetahui kelayakan ARIF Waris menurut ahli materi dan ahli media.
- T3. Mengetahui respon mahasiswa terhadap ARIF Waris.

**Novelty** (sejauh penelusuran; cek ulang sebelum submit):
1. Multi-representasi tersinkron: lima tampilan berasal dari satu sumber hitung, jadi angkanya selalu sama. Dasar teori: DeFT (Ainsworth).
2. Laboratorium, bukan kalkulator: ubah keluarga, lihat dampak dan alasannya.
3. Setiap keputusan bisa ditelusuri ke rujukan kitab, dan perbedaan madzhab ditampilkan berdampingan.
4. Sasaran mahasiswa, dengan kasus kompleks (munasakhat, gharqa, dzawil arham).

---

## 2. Draf abstrak / *Draft abstract*

> **DRAF, bukan teks final.** Gunanya menunjukkan bentuk dan alur. Angka dalam [kurung siku] diisi setelah
> data terkumpul. Kalimat boleh diubah bebas.

**Indonesia**
> Ilmu faraidh sulit dipelajari karena perhitungannya bertahap dan saling bergantung, sedangkan media yang
> tersedia umumnya hanya menampilkan bagian akhir tanpa menjelaskan alasannya. Penelitian ini bertujuan
> mengembangkan ARIF Waris (Aplikasi Representasi Ilmu Faraidh), sebuah laboratorium waris digital berbasis web
> yang menampilkan satu kasus dalam beberapa representasi yang saling terhubung: pohon silsilah, tabel faraidh,
> penjelasan langkah demi langkah, perbandingan madzhab, dan latihan soal. Pengguna dapat mengubah susunan ahli
> waris dan langsung melihat dampaknya beserta alasan dan rujukannya. Penelitian menggunakan metode penelitian
> dan pengembangan model ADDIE. Kelayakan produk dinilai oleh [n] ahli materi dan [n] ahli media, kemudian
> diujicobakan kepada [n] mahasiswa. Hasil validasi menunjukkan aspek materi memperoleh [x]% dan aspek media
> [y]% dengan kategori [sangat layak]. Respon mahasiswa mencapai [z]% dengan kategori [sangat baik]
> [dan skor SUS [s]]. ARIF Waris layak digunakan sebagai media pembelajaran faraidh di perguruan tinggi.
>
> **Kata kunci:** ilmu faraidh; multi-representasi; laboratorium digital; media pembelajaran interaktif; ADDIE

**English**
> Learning Islamic inheritance (faraidh) is difficult because its computation is sequential and
> interdependent, while existing tools usually show only the final shares without explaining why. This study
> developed ARIF Waris, a web-based digital inheritance laboratory that presents a single case through several
> linked representations: a family tree, a faraidh table, a step-by-step explanation, a cross-madhhab
> comparison, and practice problems. Users can modify the set of heirs and immediately see the effect, together
> with its reasoning and sources. The study followed the ADDIE research and development model. The product was
> evaluated by [n] content experts and [n] media experts, then tried out with [n] university students. Content
> validation scored [x]% and media validation [y]% ([very feasible]). Student response reached [z]%
> ([very good]) [, with a SUS score of [s]]. ARIF Waris is feasible as a learning medium for faraidh in higher
> education.
>
> **Keywords:** faraidh; multiple representations; digital laboratory; interactive learning media; ADDIE

---

## 3. Langkah peneliti / *What the researcher does*

Urutan kerja, ±9 minggu. Tiap langkah menghasilkan data untuk bagian tertentu di artikel.

| # | Langkah | Keluaran | Dipakai di |
|---|---|---|---|
| 1 | Pilih jurnal sasaran, baca panduan penulis | Template, batas kata, gaya sitasi | Semua |
| 2 | Susun instrumen (bagian 5), minta 1–2 dosen menilai instrumennya | Instrumen final | Metode |
| 3 | Wawancara 2–3 dosen faraidh; sebar angket kebutuhan ke ±30 mahasiswa | Transkrip, rekap angket | Pendahuluan, Hasil 4.1 |
| 4 | Kumpulkan jejak rancangan dari repo (spec, mockup, KB, riwayat git) | Bahan gambar rancangan | Hasil 4.2 |
| 5 | Uji fungsi black-box ±15 skenario | Tabel uji fungsi | Hasil 4.3 |
| 6 | Validasi ahli tahap 1 (materi + media) | Skor, catatan | Hasil 4.3 |
| 7 | Revisi aplikasi; validasi ulang kalau ada aspek < 81% | Tabel revisi, skor akhir | Hasil 4.3, 4.5 |
| 8 | Uji coba ke ±30 mahasiswa (sesi terpandu ±60–90 menit) + angket respon | Skor, komentar | Hasil 4.4 |
| 9 | Olah data, buat tabel dan grafik | Tabel hasil | Hasil, Pembahasan |
| 10 | Tulis naskah: Metode → Hasil → Pembahasan → Kajian pustaka → Pendahuluan → Kesimpulan → Abstrak | Draf | – |
| 11 | Review pembimbing, cek plagiasi, submit | Naskah final | – |

Catatan kejujuran: aplikasi sudah berjalan sebelum analisis kebutuhan formal. Tulis apa adanya bahwa analisis
dilakukan untuk menguatkan dasar pengembangan. Jangan menulis seolah-olah urutannya berbeda.

---

## 4. Outline tiap bagian / *Section outline*

Tiap bagian berisi: **gambaran**, **poin wajib**, **data yang dibutuhkan**, dan **ruang bebas**.

### Abstrak / *Abstract* (±200 kata, ID + EN)
- **Gambaran:** artikel versi 200 kata. Pembaca yang hanya membaca abstrak tahu masalah, produk, cara uji, dan hasil.
- **Poin wajib:** masalah → apa yang dibuat → metode → hasil (angka) → arti hasil. Lihat draf di bagian 2.
- **Data:** semua skor akhir.
- **Ruang bebas:** kalimat pembuka.

### 1. Pendahuluan / *Introduction* (±800 kata)
- **Gambaran:** seperti corong. Dari hal yang disepakati semua orang (faraidh penting), turun ke masalah spesifik, berakhir di tawaran dan tujuan.
- **Poin wajib:**
  1. Pentingnya faraidh, dengan dalil yang dirujuk benar (ambil dari KB bab 01, jangan dari ingatan).
  2. Bukti faraidh sulit: penelitian terdahulu + temuan analisis kebutuhan sendiri.
  3. Sumber kesulitan: langkah berurutan (hajb → furudh/ashabah → asal masalah → 'aul/radd → tashih), kaidah banyak, kasus berlapis, khilaf madzhab.
  4. Kekurangan media: buku statis; kalkulator dan sistem pakar menjawab "berapa", tidak "mengapa".
  5. Tawaran laboratorium multi-representasi, lalu T1–T3.
- **Data:** 2–3 penelitian tentang kesulitan belajar mawaris; ringkasan temuan wawancara/angket kebutuhan.
- **Ruang bebas:** pembuka dari kisah sengketa waris, dalil, atau data.

### 2. Kajian pustaka / *Literature review* (±1.000 kata)
- **Gambaran:** menjawab "teorinya apa?" dan "bedanya dengan yang sudah ada apa?". Kelompokkan, jangan meringkas makalah satu per satu.
- **Poin wajib:**
  - 2.1 **Multi-representasi (DeFT):** tiga fungsi representasi (melengkapi, membatasi tafsir, membangun pemahaman). Petakan ke lima representasi ARIF dalam satu tabel kecil.
  - 2.2 **Lab virtual / belajar lewat simulasi:** memahami dengan mengubah variabel lalu melihat akibatnya.
  - 2.3 **Aplikasi waris terdahulu:** kalkulator & sistem pakar (JOIN 2017, JURIKOM 2019, Satya Informatika 2024), media tingkat MA (i-Waris 2025), pendekatan algoritmik (Al-Kharaj 2026).
  - **Tabel perbandingan:** kolom menunjukkan langkah / silsilah visual / multi-madzhab / kasus kompleks / latihan / sasaran.
  - **Celah**, satu kalimat tegas.
- **Data:** ±15–20 rujukan untuk bagian ini (daftar awal di blueprint bagian 10).
- **Ruang bebas:** sudut tambahan seperti *cognitive load*, gamifikasi, atau kesalahan umum pelajar.

### 3. Metode / *Method* (±900 kata)
- **Gambaran:** cukup jelas untuk diulang orang lain. Tulang punggungnya tabel tahapan ADDIE.
- **Poin wajib:**
  - Desain: R&D ADDIE, alasan singkat (rujuk Branch; Sugiyono).
  - Tabel tahapan:

    | Tahap | Kegiatan | Instrumen | Data |
    |---|---|---|---|
    | Analysis | Wawancara dosen, angket kebutuhan | Pedoman wawancara, angket kebutuhan | Kualitatif, persentase |
    | Design | Peta materi, alur fitur, mockup | – | Dokumen rancangan |
    | Development | Bangun, uji fungsi, validasi ahli, revisi | Skenario uji, lembar validasi | Lulus/gagal, skor, catatan |
    | Implementation | Uji coba mahasiswa | Angket respon (+ SUS) | Skor, komentar |
    | Evaluation | Rekap dan revisi | – | Tabel revisi |

  - Subjek: ahli materi, ahli media, mahasiswa, cara memilih (purposive), tempat dan waktu.
  - Instrumen: skala Likert 1–5, kisi-kisi singkat (bagian 5).
  - Analisis: rumus persentase dan tabel kategori (bagian 5).
  - Etika: persetujuan responden, identitas disamarkan.
- **Data:** kisi-kisi instrumen, profil singkat validator dan responden.
- **Ruang bebas:** tambahan SUS, uji reliabilitas (Cronbach's alpha), atau validitas instrumen (Aiken's V).

### 4. Hasil / *Results* (±1.300 kata)
- **Gambaran:** produk "dipamerkan" dan dibuktikan. Urut tahap ADDIE. Development paling panjang.
- **Poin wajib:**
  - 4.1 Analysis: topik tersulit, media yang dipakai, fitur yang dibutuhkan (tabel) + rangkuman wawancara.
  - 4.2 Design: gambar alur (isian keluarga → mesin hitung → jejak keputusan → lima representasi) dan peta fitur.
  - 4.3 Development:
    - **Gambar satu kasus dalam lima representasi.** Ini jantung artikel.
    - **Satu atau dua eksperimen** diceritakan penuh: kondisi awal → yang diubah → yang berubah → penjelasan aplikasi. Arah: tambah ayah → saudara terhalang (hajb); tambah ahli waris → asal masalah naik ('aul).
    - Tabel uji fungsi, tabel skor validasi per aspek, tabel revisi.
  - 4.4 Implementation: respon mahasiswa per aspek (tabel/grafik), skor SUS bila ada, 3–5 kutipan komentar.
  - 4.5 Evaluation: revisi akhir dan status kelayakan.
- **Data:** semua data dari langkah 3–9; tangkapan layar (lima representasi, dua eksperimen, banding madzhab).
- **Ruang bebas:** pilih eksperimen yang paling meyakinkan; munasakhat atau banding madzhab juga boleh jadi contoh.

### 5. Pembahasan / *Discussion* (±1.000 kata)
- **Gambaran:** bagian penentu mutu. Hasil menjawab "apa", pembahasan menjawab "mengapa" dan "lalu apa artinya". Jangan mengulang angka.
- **Poin wajib:**
  - Mengapa aspek tertentu tinggi/rendah.
  - Representasi mana yang paling dihargai, dikaitkan dengan DeFT (mis. silsilah untuk hajb, tabel untuk 'aul).
  - Bedanya laboratorium dengan kalkulator, dirujuk ke eksperimen.
  - Posisi terhadap penelitian terdahulu (kembali ke tabel perbandingan).
  - Kelemahan dari data dan tindak lanjutnya.
- **Data:** hasil bagian 4 + komentar terbuka responden.
- **Ruang bebas:** implikasi luas, misalnya pemakaian di kelas, masyarakat awam memeriksa pembagian keluarganya, atau pola yang sama untuk media fikih lain.

### 6. Kesimpulan / *Conclusion* (±400 kata)
- **Gambaran:** pendek dan jujur.
- **Poin wajib:** jawab T1–T3 (satu kalimat masing-masing); keterbatasan (satu kampus, tanpa kelompok kontrol, sebagian pendapat madzhab bersumber sekunder); saran (uji efektivitas pre/post-test, AMIN, fitur kelas).
- **Ruang bebas:** kalimat penutup kembali ke benang merah, "dari berapa ke mengapa".

---

## 5. Instrumen dan analisis / *Instruments and analysis*

**Instrumen** (skala Likert 1–5; butir disusun peneliti dari aspek ini):

| Instrumen | Responden | Aspek yang diukur | ±Butir |
|---|---|---|---|
| Pedoman wawancara | 2–3 dosen | Kesulitan mahasiswa, media yang dipakai, fitur yang diharapkan | 6–8 pertanyaan |
| Angket kebutuhan | ±30 mahasiswa | Pengalaman belajar, topik tersulit, media, kebutuhan fitur | 10–12 |
| Validasi materi | 2–3 ahli faraidh | Ketepatan hukum, ketepatan rujukan, kelengkapan, keruntutan, kejelasan bahasa, kesesuaian latihan | ±20 |
| Validasi media | 2 ahli media/IT | Tampilan, navigasi, interaktivitas, konsistensi antar-representasi, kinerja, aksesibilitas | ±20 |
| Angket respon | ±30 mahasiswa | Kemudahan, kemenarikan, bantuan memahami konsep, latihan, wawasan madzhab, niat pakai | ±20 (+ SUS 10) |
| Skenario uji fungsi | Peneliti | Kasus dasar, hajb, 'aul, radd, tashih, kasus khusus, munasakhat, ganti madzhab, konsistensi angka antar-tampilan, data kurang | ±15 |

Skenario uji fungsi diambil dari kasus uji KB bab 16 (`docs/kb/16_kasus_uji.md`) supaya jawaban harapannya punya rujukan.

**Analisis**
- Persentase kelayakan: **P = (Σ skor diperoleh / Σ skor maksimum) × 100%**
- Kategori (sesuaikan dan sitasi satu buku rujukan, mis. Riduwan atau Arikunto):
  81–100% sangat layak · 61–80% layak · 41–60% cukup · 21–40% kurang · 0–20% tidak layak.
- Syarat lolos: tiap aspek ≥ 61%; target ≥ 81%. Aspek di bawah syarat direvisi lalu divalidasi ulang.
- Komentar terbuka: dikelompokkan per tema, ambil kutipan yang mewakili.
- Pelengkap: SUS (tafsir dengan skala Bangor dkk.), Cronbach's alpha ≥ 0,70.

---

## 6. Rekap data yang dibutuhkan / *Data checklist*

| Data | Dari | Untuk |
|---|---|---|
| Rujukan kesulitan belajar faraidh | Google Scholar/Garuda | Pendahuluan |
| ±25–35 rujukan (teori, penelitian terdahulu, metode) | Pustaka; daftar awal di blueprint | Kajian pustaka, Metode |
| Transkrip wawancara dosen | Langkah 3 | Hasil 4.1 |
| Rekap angket kebutuhan | Langkah 3 | Hasil 4.1 |
| Dokumen rancangan (spec, mockup, KB, riwayat git) | Repo | Hasil 4.2 |
| Hasil uji fungsi | Langkah 5 | Hasil 4.3 |
| Skor dan catatan validasi ahli (tahap 1 dan 2) | Langkah 6–7 | Hasil 4.3 |
| Daftar revisi | Langkah 7 | Hasil 4.3, 4.5 |
| Skor angket respon (+ SUS) dan komentar | Langkah 8 | Hasil 4.4, Pembahasan |
| Tangkapan layar: lima representasi, dua eksperimen, banding madzhab | Aplikasi | Hasil 4.3 |
| Profil validator dan responden (disamarkan) | Langkah 6, 8 | Metode |
| Formulir persetujuan responden | Langkah 2 | Metode (etika) |

**Gambar/tabel inti** (±8–10 di naskah utama): alur sistem; satu kasus lima representasi; eksperimen hajb;
eksperimen 'aul; grafik respon mahasiswa; tabel perbandingan penelitian; tabel ADDIE; tabel kriteria;
tabel validasi; tabel respon. Sisanya (kisi-kisi, uji fungsi, revisi) bisa masuk lampiran.

---

## 7. Rambu-rambu / *Guardrails*

- Klaim "belum ada" ditulis "sejauh penelusuran kami" dan dicek ulang sebelum submit.
- AMIN hanya muncul di saran; masih dikembangkan.
- Yang diukur adalah **kelayakan dan respon**, bukan efektivitas belajar. Efektivitas butuh pre/post-test dengan kelompok kontrol.
- Pendapat Hanbali/Hanafi/Maliki disebut bersumber sekunder; KHI hanya panel informasi.
- Angka contoh eksperimen harus dicocokkan dengan keluaran aplikasi sebelum masuk naskah.
- Semua angka di naskah berasal dari data, tidak ada sisa [kurung siku].
