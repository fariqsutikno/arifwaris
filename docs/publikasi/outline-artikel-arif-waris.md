# Konsep dan outline artikel: ARIF Waris
*Article concept and executable outline*

Tanggal: 2026-12-08 · Status: outline siap dieksekusi, belum ada naskah · Pelengkap `blueprint-jurnal-arif-waris.md` (riset pustaka dan novelty)

**Judul / Title**
*ARIF Waris: A Multi-Representation Web Platform for Islamic Inheritance (Faraidh) as an Interactive Digital Laboratory*
ARIF Waris: Platform Web Multi-Representasi Ilmu Faraidh sebagai Laboratorium Waris Digital Interaktif

Cara membaca dokumen ini: bagian 1–2 = gambaran besar; bagian 3 = rencana kerja; bagian 4 = rencana tiap
paragraf naskah; bagian 5–7 = instrumen, analisis data, dan studi kasus; bagian 8 = daftar gambar/tabel;
bagian 9 = pustaka; bagian 10 = cek sebelum submit. Angka yang diberi tanda *(contoh)* belum boleh dipakai.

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

| | Indonesia | English |
|---|---|---|
| Masalah | Belajar faraidh sulit; media statis dan kalkulator tidak menjelaskan *mengapa* | Learning faraidh is hard; static media and calculators don't explain *why* |
| Solusi | Laboratorium: satu kasus, lima representasi, bisa dicoba-coba | A laboratory: one case, five representations, open to experimentation |
| Bukti | Uji fungsi, validasi ahli materi & media, respon mahasiswa | Functional testing, content & media expert validation, student response |

- **Jenis penelitian / Research type:** R&D, model ADDIE.
- **Jalur jurnal / Target track:** teknologi pendidikan atau informatika terapan, SINTA 2–3.
- **Panjang / Length:** ±5.000–6.000 kata, 8–12 halaman.

**Tujuan penelitian / Research objectives** (dipakai sama persis di Pendahuluan, Hasil, dan Kesimpulan)
- T1. Mengembangkan ARIF Waris sebagai laboratorium faraidh multi-representasi. *Develop ARIF Waris.*
- T2. Menguji kelayakan ARIF Waris menurut ahli materi dan ahli media. *Assess feasibility by experts.*
- T3. Mengetahui respon mahasiswa terhadap ARIF Waris. *Describe student response.*

---

## 2. Novelty / *Why this is not "just another inheritance app"*

Penelitian terdahulu umumnya **kalkulator atau sistem pakar** (JOIN 2017, JURIKOM 2019, Satya Informatika 2024)
atau **media belajar tingkat MA** (i-Waris 2025, video faraidh 2025). Celah yang diisi ARIF:

| # | Klaim (ID) | Claim (EN) | Bukti di artikel |
|---|---|---|---|
| N1 | Multi-representasi tersinkron: tabel faraidh, langkah demi langkah, pohon silsilah, banding madzhab, latihan; semuanya dari satu sumber hitung | Synchronized multiple representations from a single computation (DeFT) | Gambar 3 (satu kasus, lima tampilan); uji fungsi konsistensi |
| N2 | Laboratorium: ubah keluarga, lihat dampak dan alasannya | Laboratory: change the family, see effect and reason | Studi kasus hajb dan 'aul (bagian 7) |
| N3 | Bisa ditelusuri ke sumber; perbedaan madzhab berdampingan | Traceable to sources; madhhab differences side by side | Tangkapan layar rujukan + banding madzhab |
| N4 | Untuk mahasiswa, dengan kasus kompleks (munasakhat, gharqa, dzawil arham) | For university students, with complex cases | Daftar cakupan kasus (Tabel 6) |

**Jangan diklaim / Do not claim:** "pertama di dunia" (tulis "sejauh penelusuran kami"), keunggulan AMIN
(masih dikembangkan, masuk saran), efektivitas belajar (tanpa pre/post-test yang ada hanya *respon*),
KHI sebagai kalkulator (hanya panel informasi).

---

## 3. Rencana kerja / *Work plan* (±9 minggu)

| Minggu | Kegiatan | Keluaran | Tahap ADDIE |
|---|---|---|---|
| 1 | Pilih jurnal, baca panduan penulis; susun instrumen (bagian 5); siapkan formulir persetujuan | Template jurnal, 5 instrumen, formulir | – |
| 1 | Validasi instrumen oleh 1–2 dosen (opsional: Aiken's V) | Instrumen final | – |
| 2 | Wawancara 2–3 dosen faraidh; sebar angket kebutuhan ke ±30 mahasiswa | Transkrip, data angket | Analysis |
| 2 | Kumpulkan jejak rancangan dari repo (bagian 4.4.2) | Lampiran Design | Design |
| 3 | Uji fungsi black-box (bagian 5.6) | Tabel uji fungsi | Development |
| 3–4 | Validasi ahli tahap 1: 2–3 ahli materi, 2 ahli media | Skor + catatan | Development |
| 4 | Revisi aplikasi dari catatan validator | Tabel revisi, versi baru | Development |
| 5 | Validasi ahli tahap 2 (kalau tahap 1 ada aspek < 81%) | Skor akhir | Development |
| 5–6 | Uji coba ke ±30 mahasiswa: sesi terpandu 60–90 menit + angket respon (+ SUS) | Data angket, komentar | Implementation |
| 6 | Olah data (bagian 6); revisi kecil | Tabel hasil, grafik | Evaluation |
| 7–8 | Tulis naskah (urutan: Metode → Hasil → Pembahasan → Pustaka → Pendahuluan → Kesimpulan → Abstrak) | Draf 1 | – |
| 9 | Review internal (pembimbing), cek bagian 10, submit | Naskah final | – |

---

## 4. Rencana tiap bagian naskah / *Section plan*

Format tiap paragraf: **P# · inti (ID) · *gist (EN)* · bahan/rujukan**.

### 4.0 Abstrak / *Abstract* (±200 kata ID + ±200 kata EN, ditulis paling akhir)
Lima kalimat inti, masing-masing satu fungsi:
1. Masalah: kesulitan belajar faraidh + media yang hanya memberi angka akhir.
2. Tujuan: mengembangkan dan menguji kelayakan laboratorium faraidh multi-representasi.
3. Metode: R&D ADDIE; n ahli materi, n ahli media, n mahasiswa; instrumen.
4. Hasil: skor kelayakan materi, media, respon (+ SUS).
5. Kesimpulan + implikasi: layak dipakai sebagai media belajar faraidh tingkat perguruan tinggi.

**Kata kunci / Keywords (5):** ilmu faraidh; multi-representasi; laboratorium digital; media pembelajaran interaktif; ADDIE /
*faraidh; multiple representations; digital laboratory; interactive learning media; ADDIE.*

### 4.1 Pendahuluan / *Introduction* (±800 kata)
- **P1** · Faraidh adalah ilmu wajib dan "separuh ilmu", tetapi dikhawatirkan hilang lebih dulu · *Faraidh is obligatory yet at risk of being lost* · hadis tentang faraidh (ambil dari KB bab 01 lengkap dengan takhrij-nya; jangan mengutip dari ingatan).
- **P2** · Data/temuan kesulitan belajar faraidh di perguruan tinggi · *Evidence of learning difficulty* · [cari] 2–3 penelitian kesulitan belajar mawaris + temuan wawancara tahap Analysis.
- **P3** · Mengapa sulit: langkah berurutan (hajb → furudh/ashabah → asal masalah → 'aul/radd → tashih), kaidah banyak, kasus berlapis (munasakhat), khilaf madzhab · *Why it is hard* · KB bab 00.2 (urutan pipeline) sebagai kerangka.
- **P4** · Media yang ada: buku statis; kalkulator/sistem pakar memberi angka tanpa alasan; media tingkat MA · *Limits of existing media* · JOIN 2017, JURIKOM 2019, Satya Informatika 2024, i-Waris 2025.
- **P5** · Tawaran: laboratorium multi-representasi (DeFT) + tujuan T1–T3 · *Proposal and objectives* · Ainsworth 2006.

### 4.2 Kajian pustaka / *Literature review* (±1.000 kata)
- **2.1 Kesulitan belajar faraidh / *Difficulties in learning faraidh*** (2 paragraf): jenis kesalahan umum (salah hajb, lupa 'aul, salah tashih).
- **2.2 Multi-representasi dan DeFT / *Multiple representations and DeFT*** (2 paragraf): tiga fungsi DeFT (*complement, constrain, construct*); petakan ke lima representasi ARIF (Tabel 1b).
- **2.3 Laboratorium virtual dan belajar lewat simulasi / *Virtual labs and simulation-based learning*** (1–2 paragraf): belajar dengan memanipulasi variabel dan melihat akibatnya. [cari] de Jong dkk. tentang *virtual labs* / *inquiry learning*.
- **2.4 Aplikasi waris terdahulu / *Prior inheritance applications*** (2 paragraf + Tabel 1): kelompok kalkulator, sistem pakar, formal/algoritmik (Al-Kharaj 2026), media MA.

**Tabel 1. Perbandingan penelitian terdahulu / *Comparison with prior work*** (kolom wajib):

| Penelitian | Platform | Menunjukkan langkah | Silsilah visual | Multi-madzhab | Kasus kompleks | Latihan | Sasaran |
|---|---|---|---|---|---|---|---|
| Minarni dkk. 2017 | Web, sistem pakar | ? | ? | ? | ? | ? | Umum |
| … (isi setelah membaca utuh) | | | | | | | |
| **ARIF Waris** | Web | Ya | Ya | Ya (4) | Ya | Ya | Mahasiswa |

**Tabel 1b. Pemetaan representasi ke fungsi DeFT / *Representation–DeFT mapping*:**

| Representasi | Menjawab | Fungsi DeFT |
|---|---|---|
| Pohon silsilah | *Siapa* terhubung dengan siapa, siapa terhalang | Melengkapi (*complement*) |
| Tabel faraidh | *Berapa* bagian, asal masalah, tashih | Melengkapi |
| Langkah demi langkah | *Mengapa* tiap keputusan + rujukannya | Membatasi tafsir (*constrain*) |
| Banding madzhab | *Apa bedanya* jika pendapat lain dipakai | Membangun pemahaman (*construct*) |
| Latihan | *Bisakah* pengguna mengulang sendiri | Membangun pemahaman |

Penutup 2.4 = rumusan celah (1 paragraf): belum ada laboratorium faraidh multi-representasi untuk mahasiswa dengan kasus kompleks dan khilaf yang bisa ditelusuri.

### 4.3 Metode / *Method* (±900 kata)
- **3.1 Desain / *Design*** (1 paragraf): R&D, model ADDIE, alasan memilih ADDIE (sistematis, ada evaluasi tiap tahap). Rujukan: Branch 2009; Sugiyono (R&D).
- **3.2 Tahapan / *Stages*** (Tabel 2, lalu 1 paragraf per tahap):

| Tahap | Kegiatan | Instrumen | Data | Analisis |
|---|---|---|---|---|
| Analysis | Wawancara dosen, angket kebutuhan mahasiswa | Pedoman wawancara (5.1), angket kebutuhan (5.2) | Kualitatif + persentase | Tematik, persentase |
| Design | Peta materi, alur fitur, mockup | – | Dokumen rancangan | Deskriptif |
| Development | Membangun, uji fungsi, validasi ahli, revisi | Skenario uji (5.6), lembar validasi (5.3, 5.4) | Lulus/gagal, skor, catatan | Persentase kelayakan |
| Implementation | Uji coba ke mahasiswa | Angket respon (5.5) + SUS | Skor, komentar | Persentase, skor SUS, tematik |
| Evaluation | Rekap dan revisi | – | Tabel revisi | Deskriptif |

- **3.3 Subjek / *Participants*** (1 paragraf): ahli materi (dosen faraidh, min. S2 bidang syariah/hukum keluarga), ahli media (dosen TI/teknologi pendidikan), ±30 mahasiswa HKI/PAI yang sudah atau sedang mengambil mata kuliah fiqh mawaris. Sebut cara memilih (purposive), tempat, dan waktu.
- **3.4 Instrumen / *Instruments*** (1 paragraf + Tabel 3 kisi-kisi): skala Likert 1–5; jumlah butir per aspek; validitas instrumen.
- **3.5 Analisis data / *Data analysis*** (1 paragraf + Tabel 4 kriteria): rumus dan kategori di bagian 6.
- **3.6 Etika / *Ethics*** (2–3 kalimat): persetujuan tertulis, identitas disamarkan, boleh berhenti kapan saja.

### 4.4 Hasil / *Results* (±1.300 kata), satu subbagian per tahap
- **4.1 Analysis**: Tabel 5 (hasil angket kebutuhan: topik tersulit, media yang dipakai, fitur yang diinginkan) + 1 paragraf rangkuman wawancara dosen. Kalimat jujur: analisis kebutuhan dilakukan untuk menguatkan dasar pengembangan aplikasi yang sudah berjalan.
- **4.2 Design**: Gambar 1 (alur: input keluarga → mesin hitung → jejak keputusan → lima representasi), Gambar 2 (peta fitur/alur pengguna). Bahan dari repo:
  - spec di `docs/superpowers/specs/` (19 dokumen) dan mockup di `docs/design/mockup-*.html`;
  - basis pengetahuan `docs/kb/` bab 00–19 sebagai peta materi;
  - riwayat git sejak 2026-09-24 (±1.350 commit) sebagai jejak proses pengembangan.
- **4.3 Development**:
  - Gambar 3: satu kasus dalam lima representasi (kolase tangkapan layar).
  - Studi kasus hajb dan 'aul (bagian 7) dengan Gambar 4 dan 5.
  - Tabel 6: hasil uji fungsi (skenario → harapan → hasil).
  - Tabel 7 dan 8: skor validasi materi dan media per aspek.
  - Tabel 9: revisi (masukan → perbaikan → hasil).
- **4.4 Implementation**: Tabel 10 (respon per aspek), Gambar 6 (grafik batang per aspek), skor SUS bila dipakai, 3–5 kutipan komentar mahasiswa yang mewakili.
- **4.5 Evaluation**: ringkasan revisi akhir dan status kelayakan.

### 4.5 Pembahasan / *Discussion* (±1.000 kata), bagian penentu mutu
- **P1** · Jawaban T2: mengapa skor materi/media begitu; aspek tertinggi dan terendah · *Interpreting expert scores*.
- **P2** · Jawaban T3: fitur yang paling dihargai mahasiswa (dari angket + komentar) · *What students valued*.
- **P3** · Kaitkan dengan DeFT: representasi mana membantu memahami apa (mis. pohon untuk hajb, tabel untuk 'aul) · *Link to DeFT*.
- **P4** · Mengapa "laboratorium" berbeda dari kalkulator: rujuk studi kasus hajb/'aul · *Lab vs calculator*.
- **P5** · Bandingkan dengan Tabel 1: apa yang baru, apa yang sama · *Comparison with prior work*.
- **P6** · Kelemahan yang muncul dari data (aspek terendah, komentar negatif) dan tindak lanjutnya · *Weaknesses*.

### 4.6 Kesimpulan, keterbatasan, saran / *Conclusion, limitations, future work* (±400 kata)
- **Kesimpulan**: tiga kalimat, menjawab T1, T2, T3 berurutan.
- **Keterbatasan**: responden satu kampus; tanpa kelompok kontrol, jadi belum mengukur efektivitas; pendapat
  Hanbali/Hanafi/Maliki bersumber sekunder; KHI hanya panel informasi; beberapa kasus khusus masih terbatas.
- **Saran**: uji efektivitas (pre/post-test dengan kelompok kontrol); AMIN, AI pendamping yang mengubah
  cerita keluarga menjadi kasus; fitur kelas untuk dosen.

---

## 5. Instrumen / *Instruments*

Semua angket memakai skala Likert 1–5: 1 = sangat tidak setuju/sangat kurang … 5 = sangat setuju/sangat baik.
Butir di bawah adalah **contoh rumusan**. Rapikan bahasanya lalu validasi ke 1–2 dosen sebelum dipakai.

### 5.1 Pedoman wawancara dosen (Analysis), 20–30 menit
1. Bagian faraidh mana yang paling sulit dipahami mahasiswa?
2. Kesalahan apa yang paling sering muncul saat mahasiswa menghitung?
3. Media apa yang Bapak/Ibu pakai sekarang? Apa kekurangannya?
4. Seberapa penting mahasiswa memahami perbedaan madzhab?
5. Kasus apa yang jarang sempat dibahas di kelas (munasakhat, kasus khusus)?
6. Fitur apa yang Bapak/Ibu harapkan dari aplikasi belajar faraidh?
7. Bagaimana sebaiknya aplikasi dipakai: di kelas, tugas, atau belajar mandiri?

### 5.2 Angket kebutuhan mahasiswa (Analysis), ±12 butir
| Aspek | Contoh butir | Jenis |
|---|---|---|
| Pengalaman | Saya pernah/sedang mengambil mata kuliah fiqh mawaris | Ya/tidak |
| Kesulitan | Topik tersulit bagi saya: hajb / 'aul / radd / tashih / munasakhat / jadd wal ikhwah | Pilihan ganda |
| Kesulitan | Saya kesulitan menentukan siapa yang terhalang | Likert |
| Kesulitan | Saya sering lupa urutan langkah menghitung | Likert |
| Media | Media yang saya pakai: buku / slide / video / kalkulator daring / lainnya | Pilihan ganda |
| Media | Kalkulator waris yang pernah saya pakai menjelaskan alasan hasilnya | Likert |
| Kebutuhan | Saya butuh penjelasan langkah demi langkah | Likert |
| Kebutuhan | Gambar silsilah keluarga akan membantu saya | Likert |
| Kebutuhan | Saya ingin bisa mencoba mengubah ahli waris dan melihat akibatnya | Likert |
| Kebutuhan | Saya ingin tahu perbedaan hasil antar-madzhab | Likert |
| Kebutuhan | Saya butuh latihan soal dengan umpan balik | Likert |
| Terbuka | Fitur lain yang Anda harapkan | Isian |

### 5.3 Lembar validasi ahli materi (Development), ±20 butir
| Aspek | Indikator | Butir |
|---|---|---|
| Ketepatan hukum | Bagian furudh tepat; hajb tepat; ashabah tepat; 'aul/radd tepat; tashih tepat | 5 |
| Ketepatan rujukan | Rujukan sesuai sumber; perbedaan madzhab ditampilkan dengan benar | 2 |
| Kelengkapan | Cakupan ahli waris; cakupan kasus khusus; munasakhat | 3 |
| Keruntutan | Urutan langkah sesuai kaidah; penjelasan tiap langkah runtut | 2 |
| Kejelasan bahasa | Istilah fikih tepat; penjelasan mudah dipahami; tidak ambigu | 3 |
| Kesesuaian latihan | Soal sesuai materi; kunci jawaban benar; tingkat kesulitan bertahap | 3 |
| Kesesuaian sasaran | Sesuai untuk mahasiswa; mendukung belajar mandiri | 2 |
Plus kolom komentar per aspek dan kesimpulan: layak tanpa revisi / layak dengan revisi / tidak layak.

### 5.4 Lembar validasi ahli media (Development), ±20 butir
| Aspek | Indikator | Butir |
|---|---|---|
| Tampilan | Tata letak; tipografi terbaca; warna dan kontras; ikon jelas | 4 |
| Navigasi | Alur mudah diikuti; mudah kembali; tidak tersesat | 3 |
| Interaktivitas | Mengubah ahli waris langsung memperbarui hasil; umpan balik jelas; animasi membantu, tidak mengganggu | 3 |
| Konsistensi representasi | Angka sama di pohon, tabel, dan langkah; perpindahan antar-tampilan jelas | 2 |
| Kinerja | Cepat dimuat; responsif di HP; stabil | 3 |
| Aksesibilitas | Bisa dipakai di layar kecil; teks bisa diperbesar; ramah pengguna awam | 3 |
| Kebermanfaatan media | Mendukung pemahaman konsep; layak dipakai di perkuliahan | 2 |

### 5.5 Angket respon mahasiswa (Implementation), ±20 butir + SUS
| Aspek | Contoh butir | Butir |
|---|---|---|
| Kemudahan | Aplikasi mudah digunakan tanpa bantuan | 4 |
| Kemenarikan | Tampilan aplikasi membuat saya ingin terus belajar | 3 |
| Pemahaman konsep | Pohon silsilah membantu saya memahami siapa yang terhalang | 5 |
| | Langkah demi langkah membantu saya memahami asal masalah dan 'aul | |
| | Mengubah ahli waris dan melihat akibatnya membantu saya memahami kaidah | |
| Latihan | Umpan balik latihan membantu saya memperbaiki kesalahan | 3 |
| Wawasan madzhab | Perbandingan madzhab menambah wawasan saya | 2 |
| Niat pakai | Saya akan memakai aplikasi ini lagi / merekomendasikannya | 3 |
Plus **SUS** (System Usability Scale, 10 butir baku, Brooke 1996) supaya ada skor kebergunaan yang
bisa dibandingkan dengan penelitian lain. Pakai terjemahan Indonesia yang sudah divalidasi [cari].

### 5.6 Skenario uji fungsi black-box (Development), ±15 skenario
Ambil kasus dari KB bab 16 (`docs/kb/16_kasus_uji.md`) supaya jawaban harapannya punya rujukan.

| Kode | Skenario | Harapan |
|---|---|---|
| UF-01 | Kasus furudh sederhana | Bagian dan asal masalah sesuai kasus bab 16 |
| UF-02 | Tambah ayah ke keluarga dengan saudara | Saudara terhalang, alasan tampil |
| UF-03 | Kasus 'aul (6→7 … 6→10) | Asal masalah naik sesuai kaidah |
| UF-04 | Kasus radd | Sisa dikembalikan, pasangan tidak ikut |
| UF-05 | Kasus tashih (inkisar) | Saham per orang bulat |
| UF-06 | Gharrawain (umariyyah) | Ibu 1/3 sisa |
| UF-07 | Musyarakah | Saudara kandung berbagi dengan seibu |
| UF-08 | Akdariyyah | Sesuai rincian bab 08 |
| UF-09 | Munasakhat dua tingkat | Babak dan hasil akhir sesuai |
| UF-10 | Dzawil arham | Sesuai metode yang dipilih |
| UF-11 | Ganti madzhab pada kasus khilaf | Hasil berubah di titik yang sesuai matriks khilaf |
| UF-12 | Konsistensi angka pohon = tabel = langkah | Sama untuk 10 kasus acak |
| UF-13 | Isian nominal harta | Nominal per orang + selisih pembulatan dilaporkan |
| UF-14 | Latihan: isi salah lalu benar | Umpan balik per kolom, tangga bantuan muncul |
| UF-15 | Data kurang | Aplikasi bertanya, tidak menebak |
Catat juga jumlah uji otomatis yang lulus (regression suite) sebagai pendukung, cukup satu kalimat.

---

## 6. Analisis data / *Data analysis*

**Persentase kelayakan / Feasibility percentage**

P = (Σ skor diperoleh / Σ skor maksimum) × 100%

**Tabel 4. Kriteria kelayakan / *Feasibility criteria*** (sesuaikan dengan satu buku rujukan yang dipakai, mis. Riduwan atau Arikunto, dan sitasi buku itu):

| Persentase | Kategori kelayakan | Kategori respon |
|---|---|---|
| 81–100% | Sangat layak | Sangat baik |
| 61–80% | Layak | Baik |
| 41–60% | Cukup layak | Cukup |
| 21–40% | Kurang layak | Kurang |
| 0–20% | Tidak layak | Sangat kurang |

**Syarat lolos / Pass criterion:** tiap aspek ≥ 61% (layak). Target: ≥ 81%. Aspek < 61% wajib direvisi lalu divalidasi ulang.

**Pelengkap (menaikkan mutu) / Optional strengtheners**
- Validitas isi instrumen: Aiken's V (butuh ≥ 3 penilai instrumen).
- Reliabilitas angket respon: Cronbach's alpha (≥ 0,70 dianggap memadai) dari ±30 responden.
- SUS: skor 0–100, tafsirkan dengan skala Bangor dkk. 2009 (68 ≈ rata-rata).
- Komentar terbuka: analisis tematik sederhana (kelompokkan, hitung frekuensi, ambil kutipan wakil).

---

## 7. Studi kasus laboratorium / *Laboratory case studies*

Ini bukti klaim N2. Uraikan penuh di 4.3 Hasil: kondisi awal → aksi pengguna → hasil → penjelasan aplikasi.
**Angka di bawah dihitung manual. Cocokkan dengan keluaran aplikasi sebelum dipakai**, lalu pakai angka dan
tangkapan layar dari aplikasi.

### 7.1 Eksperimen hajb / *Hajb experiment*
- **Kondisi awal:** pewaris laki-laki; istri, ibu, 2 saudara kandung laki-laki.
  Istri 1/4, ibu 1/6 (ada dua saudara), saudara ashabah sisa. Asal masalah 12 → tashih 24:
  istri 6, ibu 4, tiap saudara 7.
- **Aksi:** tambahkan ayah.
- **Hasil:** saudara terhalang (hajb hirman) oleh ayah. Ibu **tetap** 1/6, karena dua saudara yang terhalang
  tetap mengurangi bagian ibu (hajb nuqshan). Ayah mendapat sisa. Asal masalah 12: istri 3, ibu 2, ayah 7.
- **Poin belajar:** dua jenis hajb terlihat sekaligus. Tunjukkan di pohon (saudara berubah jadi terhalang)
  dan di langkah demi langkah (alasan + rujukan).
- **Tangkapan layar:** pohon sebelum/sesudah, kartu langkah hajb, tabel faraidh sesudah. → Gambar 4

### 7.2 Eksperimen 'aul bertahap / *Step-by-step 'awl experiment*
Pewaris perempuan. Tambah ahli waris satu per satu dan lihat asal masalah naik sampai batas maksimal 6→10:

| Langkah | Ahli waris | Bagian | Asal masalah |
|---|---|---|---|
| 1 | Suami, 2 saudari kandung | 1/2 + 2/3 | 6 → **7** (suami 3, saudari 4) |
| 2 | + ibu | + 1/6 | 6 → **8** |
| 3 | + 1 saudara seibu | + 1/6 | 6 → **9** |
| 4 | + 1 saudara seibu lagi (jadi 2) | saudara seibu berbagi 1/3 | 6 → **10** (batas 'aul untuk asal 6) |

- **Poin belajar:** 'aul sebagai pengurangan proporsional, dan batas 'aul asal 6 (7–10, [R09-4]).
  Tunjukkan di tabel faraidh dan langkah 'aul.
- **Tangkapan layar:** tabel faraidh di langkah 1 dan 4 berdampingan. → Gambar 5

### 7.3 Pendukung (masing-masing satu gambar, tanpa uraian penuh)
- Munasakhat: kisah per babak dan linimasa di Periksa.
- Banding madzhab: satu kasus jadd wal ikhwah, hasil tiap madzhab berdampingan.
- Latihan: tabel isian dengan umpan balik per kolom.

---

## 8. Daftar gambar dan tabel / *Figures and tables*

| No | Judul (ID / EN) | Sumber bahan |
|---|---|---|
| Gambar 1 | Alur hitung dan lima representasi / *Computation flow and five representations* | Digambar ulang dari `docs/design/engine-contract.md` |
| Gambar 2 | Peta fitur dan alur pengguna / *Feature map and user flow* | Mockup `docs/design/mockup-perjalanan-pengguna.html` |
| Gambar 3 | Satu kasus dalam lima representasi / *One case, five representations* | Tangkapan layar aplikasi |
| Gambar 4 | Eksperimen hajb sebelum/sesudah / *Hajb experiment* | Tangkapan layar (7.1) |
| Gambar 5 | Eksperimen 'aul 6→7 dan 6→10 / *'Awl experiment* | Tangkapan layar (7.2) |
| Gambar 6 | Skor respon mahasiswa per aspek / *Student response by aspect* | Data angket |
| Tabel 1 | Perbandingan penelitian terdahulu | Bagian 4.2 |
| Tabel 1b | Representasi dan fungsi DeFT | Bagian 4.2 |
| Tabel 2 | Tahapan ADDIE | Bagian 4.3 |
| Tabel 3 | Kisi-kisi instrumen | Bagian 5 |
| Tabel 4 | Kriteria kelayakan | Bagian 6 |
| Tabel 5 | Hasil analisis kebutuhan | Data Analysis |
| Tabel 6 | Hasil uji fungsi | Bagian 5.6 |
| Tabel 7 | Hasil validasi materi | Data validator |
| Tabel 8 | Hasil validasi media | Data validator |
| Tabel 9 | Revisi produk | Catatan validator |
| Tabel 10 | Respon mahasiswa (+ SUS) | Data angket |

Batas umum jurnal: ±8–10 gambar/tabel di naskah utama. Kalau lebih, pindahkan Tabel 3, 6, dan 9 ke lampiran.

---

## 9. Pustaka per bagian / *References by section*

Tanda **[cari]** = belum ditemukan, perlu dicari. Yang lain sudah ada tautannya di `blueprint-jurnal-arif-waris.md` bagian 10.
Target ±25–35 rujukan, ≥ 60% terbitan 10 tahun terakhir (cek syarat jurnal).

| Bagian | Rujukan |
|---|---|
| Pendahuluan | Hadis tentang faraidh (dari KB bab 01) · [cari] penelitian kesulitan belajar mawaris di PT · JOIN 2017 · JURIKOM 2019 · Satya Informatika 2024 · i-Waris 2025 · Ainsworth 2006 |
| 2.1 | [cari] 2–3 penelitian kesalahan/kesulitan menghitung waris |
| 2.2 | Ainsworth 2006 (DeFT) · Van Labeke & Ainsworth · [cari] Mayer, *multimedia learning* |
| 2.3 | [cari] de Jong dkk., *virtual/remote labs* atau *inquiry learning* · [cari] 1–2 penelitian lab virtual di Indonesia |
| 2.4 | Minarni dkk. 2017 · Zufria & Azhari 2017 · Harmen dkk. 2019 · Satya Informatika 2024 · i-Waris 2025 · Al-Kharaj 2026 · Abdelwahab 2026 (formal) |
| Metode | [cari] Branch 2009 (ADDIE) · [cari] Sugiyono (R&D) · [cari] buku kriteria kelayakan (Riduwan/Arikunto) · [cari] Aiken 1985 · Brooke 1996 (SUS) · Bangor dkk. 2009 |
| Fikih (tempat perlu) | Kitab rujukan KB `docs/kb/17_daftar_rujukan.md`: sebut 2–3 yang utama di bagian Desain |
| Pembahasan | Rujukan Tabel 1 + DeFT · opsional: MAWARITH 2026 (LLM masih salah di 'aul/radd) sebagai alasan mesin dibuat deterministik |

---

## 10. Cek sebelum submit / *Pre-submission checklist*

- [ ] Template dan gaya sitasi sesuai jurnal (APA/IEEE); abstrak dua bahasa; batas kata
- [ ] Tujuan T1–T3 sama persis di Pendahuluan, Hasil, Kesimpulan
- [ ] Semua angka di naskah berasal dari data; tidak ada sisa *(contoh)*
- [ ] Angka studi kasus cocok dengan keluaran aplikasi
- [ ] Klaim "belum ada" sudah dicek di Google Scholar/Garuda dan ditulis "sejauh penelusuran kami"
- [ ] AMIN hanya muncul di saran
- [ ] Sumber pendapat madzhab sekunder disebut sekunder
- [ ] Persetujuan responden tersimpan; nama disamarkan
- [ ] Tangkapan layar tajam, tanpa data pribadi
- [ ] Setiap gambar/tabel dirujuk di teks
- [ ] Cek plagiasi (Turnitin) < batas jurnal
- [ ] Surat pernyataan orisinalitas dan pernyataan penggunaan AI (bila diminta jurnal)
