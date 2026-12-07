# Konsep dan outline artikel: ARIF Waris
*Article concept and outline*

Tanggal: 2026-12-08 · Status: konsep, belum ada naskah · Pelengkap `blueprint-jurnal-arif-waris.md` (riset pustaka dan novelty)

**Judul / Title**
*ARIF Waris: A Multi-Representation Web Platform for Islamic Inheritance (Faraidh) as an Interactive Digital Laboratory*
ARIF Waris: Platform Web Multi-Representasi Ilmu Faraidh sebagai Laboratorium Waris Digital Interaktif

---

## 1. Gambaran besar / *The big picture*

**Satu kalimat inti / One-sentence story**
> Faraidh sulit dipelajari karena hitungannya berlapis dan medianya hanya memberi angka akhir. Kami membangun
> laboratorium waris digital yang menampilkan satu kasus dalam banyak representasi yang saling terhubung,
> lalu membuktikan kelayakannya lewat validasi ahli dan uji mahasiswa.
>
> *Faraidh is hard to learn because its computation is layered and existing media only show the final answer.
> We built a digital inheritance laboratory that presents one case through multiple linked representations,
> and validated it with experts and students.*

**Tiga pertanyaan yang dijawab artikel / Three questions the article answers**

| | Indonesia | English |
|---|---|---|
| Masalah | Belajar faraidh sulit; media statis dan kalkulator tidak menjelaskan *mengapa* | Learning faraidh is hard; static media and calculators don't explain *why* |
| Solusi | Laboratorium: satu kasus, lima representasi, bisa dicoba-coba | A laboratory: one case, five representations, open to experimentation |
| Bukti | Validasi ahli materi & media, respon mahasiswa, uji fungsi | Content & media expert validation, student response, functional testing |

**Jenis penelitian / Research type:** Penelitian dan Pengembangan (R&D), model ADDIE.
*Research and Development (R&D) using the ADDIE model.*

**Jalur jurnal / Target track:** teknologi pendidikan atau informatika terapan (SINTA 2–3).
Jalur ini cocok dengan desain R&D dan data validasi. *Educational technology or applied informatics journals (SINTA 2–3).*

---

## 2. Novelty: kenapa ini bukan "aplikasi waris biasa" / *Why this is not "just another inheritance app"*

Penelitian terdahulu umumnya berupa **kalkulator atau sistem pakar** (JOIN 2017, JURIKOM 2019, Satya Informatika 2024)
atau **media belajar tingkat MA** (i-Waris 2025, video faraidh 2025). Celah yang diisi ARIF:

1. **Multi-representasi yang tersinkron.** Satu kasus tampil sebagai tabel faraidh, langkah demi langkah,
   pohon silsilah, perbandingan madzhab, dan soal latihan. Semuanya dari satu sumber hitung, jadi angkanya
   selalu sama di semua tampilan. Dasar teorinya: kerangka DeFT (Ainsworth, 2006).
   *Synchronized multiple representations derived from a single computation, grounded in DeFT.*
2. **Laboratorium, bukan kalkulator.** Pengguna mengubah keluarga dan langsung melihat dampaknya beserta
   alasannya: siapa terhalang, mengapa asal masalah naik, dan sebagainya.
   *A laboratory, not a calculator: change the family, see the effect and the reason.*
3. **Bisa ditelusuri ke sumber.** Setiap keputusan punya rujukan kitab, dan perbedaan madzhab ditampilkan berdampingan.
   *Every decision is traceable to its source; madhhab differences are shown side by side.*
4. **Untuk mahasiswa, dengan kasus kompleks.** Munasakhat, gharqa, dan dzawil arham, bukan hanya kasus dasar.
   *Targets university students with complex cases.*

Klaim "belum ada" harus ditulis "sejauh penelusuran kami" dan dicek ulang di Google Scholar/Garuda sebelum submit.
AMIN (AI pendamping) **tidak** dijadikan klaim utama karena masih dikembangkan. Taruh di saran pengembangan.

---

## 3. Outline per bagian / *Section-by-section outline*

Panjang total ±5.000–6.000 kata (8–12 halaman). Cek batas di panduan penulis jurnal sasaran.

### Abstrak / *Abstract* (±200 kata, ditulis paling akhir)
Dua bahasa (ID + EN), sesuai syarat jurnal Indonesia.
Isi: masalah → tujuan → metode (R&D ADDIE, n validator, n mahasiswa) → hasil (skor kelayakan) → kesimpulan.
**Kata kunci / Keywords:** faraidh; Islamic inheritance; multiple representations; digital laboratory; ADDIE.

### 1. Pendahuluan / *Introduction* (±800 kata, 5 paragraf)
1. Faraidh wajib dipelajari, tapi sedikit yang menguasainya. *Faraidh is obligatory yet rarely mastered.*
2. Kesulitannya: urutan langkah, banyak kaidah (hajb, 'aul, radd, tashih), kasus berlapis (munasakhat), dan khilaf madzhab.
   *Difficulty: sequential steps, many rules, layered cases, juristic disagreement.*
3. Media yang ada: buku statis dan kalkulator yang hanya memberi angka akhir. *Existing media show answers, not reasoning.*
4. Tawaran: laboratorium multi-representasi. *Proposed: a multi-representation laboratory.*
5. Tujuan: (a) mengembangkan ARIF Waris, (b) menguji kelayakannya menurut ahli, (c) mengetahui respon mahasiswa.
   *Aims: develop, validate, and evaluate student response.*

### 2. Kajian pustaka / *Literature review* (±1.000 kata)
- 2.1 Kesulitan belajar faraidh / *Difficulties in learning faraidh*
- 2.2 Multi-representasi dan kerangka DeFT / *Multiple representations and DeFT*
- 2.3 Laboratorium virtual dan belajar lewat simulasi / *Virtual labs and simulation-based learning*
- 2.4 Aplikasi waris terdahulu / *Prior inheritance applications*. Tutup dengan **tabel perbandingan**
  (kalkulator vs sistem pakar vs media MA vs ARIF) dan rumusan celah. *End with a comparison table and the gap.*

### 3. Metode / *Method* (±900 kata)
- 3.1 Desain: R&D model ADDIE / *Design: R&D, ADDIE*
- 3.2 Tahapan / *Stages*:

| Tahap / Stage | Kegiatan / Activity | Data |
|---|---|---|
| Analysis | Wawancara 2–3 dosen faraidh, angket kebutuhan ±30 mahasiswa | Kualitatif + persentase |
| Design | Peta materi, alur fitur, mockup | Dokumen rancangan (sudah ada: `docs/design/`, spec, mockup) |
| Development | Membangun aplikasi; uji fungsi; validasi ahli materi & media | Hasil uji fungsi, skor validasi, catatan revisi |
| Implementation | Mahasiswa memakai aplikasi pada kasus yang ditentukan | Angket respon, komentar |
| Evaluation | Analisis dan revisi | Tabel revisi, kesimpulan kelayakan |

- 3.3 Subjek / *Participants*: 2–3 ahli materi (dosen faraidh), 2 ahli media/IT, ±30 mahasiswa yang belum mahir faraidh.
- 3.4 Instrumen / *Instruments*: lembar validasi materi, lembar validasi media, angket respon (skala Likert 1–5),
  skenario uji fungsi (black-box).
- 3.5 Analisis data / *Data analysis*: persentase kelayakan dan kategori (pakai satu rujukan kategori yang jelas,
  mis. Arikunto atau Riduwan), plus analisis tematik untuk komentar.

### 4. Hasil / *Results* (±1.300 kata), satu subbagian per tahap ADDIE
- 4.1 Analysis: temuan kesulitan dan kebutuhan / *Needs findings*
- 4.2 Design: arsitektur dan alur / *Architecture and flow* (gambar: alur hitung → lima representasi)
- 4.3 Development: produk dan **dua studi kasus laboratorium** (lihat bagian 4), hasil uji fungsi, skor validasi, tabel revisi
- 4.4 Implementation: respon mahasiswa per aspek / *Student response by aspect*
- 4.5 Evaluation: revisi akhir / *Final revisions*

Bentuk tabel (angka masih contoh / *illustrative numbers*):

| Aspek / Aspect | Penilai / Rater | Skor | Kategori |
|---|---|---|---|
| Materi (ketepatan, kelengkapan, urutan) | Ahli faraidh | contoh 88% | Sangat layak |
| Media (tampilan, navigasi, interaktivitas) | Ahli media | contoh 84% | Sangat layak |
| Respon mahasiswa | ±30 mahasiswa | contoh 86% | Sangat baik |

Tabel revisi: *masukan validator → perbaikan → hasil / feedback → revision → outcome.*

### 5. Pembahasan / *Discussion* (±1.000 kata), bagian yang paling menentukan mutu
- Mengapa skornya begitu; fitur mana yang paling dihargai. *Why the scores; which features mattered.*
- Kaitkan dengan DeFT: representasi mana yang membantu memahami apa. *Link findings to DeFT functions.*
- Bandingkan dengan penelitian terdahulu (kalkulator, sistem pakar, media MA). *Compare with prior work.*
- Kelemahan. *Weaknesses.*

### 6. Kesimpulan, keterbatasan, saran / *Conclusion, limitations, future work* (±400 kata)
- Kesimpulan menjawab tiga tujuan. *Answer the three aims.*
- Keterbatasan: responden satu kampus, tanpa kelompok kontrol, beberapa pendapat madzhab bersumber sekunder,
  KHI hanya panel informasi. *Single site, no control group, secondary sources for some madhhab rulings.*
- Saran: uji efektivitas (pre/post-test), AMIN (AI pendamping), fitur kelas. *Effectiveness study, AI assistant, classroom features.*

---

## 4. Cara membuktikan "laboratorium" / *Proving the "laboratory" claim*

Inti artikel. Uraikan **dua** studi kasus penuh: kondisi awal → aksi pengguna → hasil → penjelasan dari aplikasi.
Semua fitur di bawah sudah ada di aplikasi (dicek di `apps/web/src`, 2026-12-08).

| Studi kasus / Case study | Yang dilakukan pengguna | Yang ditunjukkan aplikasi | Representasi |
|---|---|---|---|
| **Eksperimen hajb** | Menambah *ayah* ke keluarga | Saudara jadi terhalang, beserta alasannya | Pohon, tabel, langkah demi langkah |
| **Eksperimen 'aul** | Menambah ahli waris sampai jumlah bagian melebihi asal masalah | Asal masalah naik (mis. 6→7), bagian tiap orang turun proporsional | Tabel faraidh, langkah demi langkah |
| Munasakhat | Menandai ahli waris yang wafat sebelum harta dibagi | Kisah per babak dan linimasa | Pohon, linimasa |
| Banding madzhab | Membuka perbandingan | Hasil tiap madzhab berdampingan dan titik bedanya | Banding madzhab |
| Latihan | Mengisi tabel dulu, lalu dicek | Umpan balik per kolom, tangga bantuan | Tabel latihan |

Rekomendasi: **hajb + 'aul** sebagai dua studi kasus utama karena paling mudah dipahami pembaca non-fikih.
Munasakhat cukup dengan satu gambar.

---

## 5. Yang perlu disiapkan / *What to prepare*

**Status jawaban atas tiga konfirmasi:**
1. *Fitur eksperimen ada?* **Ada.** Ubah keluarga lalu lihat perubahan (ModalOrang, Pohon), langkah demi langkah,
   munasakhat dengan linimasa, banding madzhab, panel KHI, latihan dengan tangga bantuan.
2. *Catatan analisis kebutuhan/validasi/angket?* Jejak **Design** sudah kuat (spec, mockup, riwayat git).
   Jejak **Analysis** berupa wawancara/angket belum ada, jadi pakai **opsi 2**: lakukan analisis kebutuhan
   singkat sekarang dan tulis jujur bahwa itu dilakukan untuk menguatkan dasar pengembangan.
   Validasi ahli dan angket belum ada.
3. *Responden bisa dikumpulkan?* Bisa (keputusan pemilik 2026-12-08).

**Daftar kerja / Checklist**
- [ ] Instrumen: lembar validasi materi, lembar validasi media, angket kebutuhan, angket respon, skenario uji fungsi
- [ ] Validator: 2–3 dosen faraidh, 2 ahli media/IT
- [ ] Responden: ±30 mahasiswa (HKI/PAI/santri) yang belum mahir faraidh
- [ ] Persetujuan responden; identitas disamarkan
- [ ] Tangkapan layar studi kasus hajb dan 'aul
- [ ] Rekap revisi dari masukan validator
- [ ] Cek ulang klaim "belum ada" di Google Scholar/Garuda
- [ ] Pilih jurnal dan baca panduan penulisnya (batas kata, gaya sitasi, abstrak dua bahasa)

**Opsional, bukan syarat / Optional:** uji kebenaran hitung pada dataset publik MAWARITH (Lampiran A blueprint).
Hanya perlu kalau kelak menulis artikel kedua untuk jurnal informatika murni.
