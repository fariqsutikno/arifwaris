# Outline artikel: ARIF Waris
*Article outline*

Tanggal: 2026-12-08 · Status: gambaran kasar · Riset pustaka dan novelty lengkap ada di `blueprint-jurnal-arif-waris.md`

**Judul / Title**
*ARIF Waris: A Multi-Representation Web Platform for Islamic Inheritance (Faraidh) as an Interactive Digital Laboratory*

**Cerita inti / Core story**
> Faraidh sulit dipelajari karena hitungannya berlapis dan medianya hanya memberi angka akhir. ARIF Waris
> menampilkan satu kasus dalam banyak representasi yang bisa dicoba-coba, dan ahli serta mahasiswa menilainya layak.
>
> *Faraidh is hard to learn because existing media only show the final answer. ARIF Waris presents one case
> through multiple representations users can experiment with, and experts and students found it feasible.*

**Metode / Method:** R&D, model ADDIE · **Jalur / Track:** teknologi pendidikan atau informatika terapan, SINTA 2–3

---

## Abstrak / *Abstract*
**Poin utama:** masalah → tujuan → metode → hasil → kesimpulan, masing-masing satu atau dua kalimat.
**Cara membahas:** tulis paling akhir, setelah angka hasil ada. Dua bahasa.

## 1. Pendahuluan / *Introduction*
**Poin utama:** faraidh wajib dipelajari tapi sulit, dan media yang ada tidak menjelaskan *mengapa*.
**Cara membahas:** mengerucut dari umum ke khusus.
- Pentingnya faraidh.
- Mengapa sulit: langkahnya berurutan, kaidahnya banyak, kasusnya berlapis, ada khilaf.
- Kekurangan media yang ada: buku statis, kalkulator yang hanya memberi angka.
- Tawaran: laboratorium multi-representasi.
- Tujuan: mengembangkan, menguji kelayakan, melihat respon mahasiswa.

## 2. Kajian pustaka / *Literature review*
**Poin utama:** belum ada media faraidh yang menggabungkan banyak representasi, bisa dicoba-coba, dan menyasar mahasiswa.
**Cara membahas:** bahas tiga kelompok, lalu tutup dengan celah.
- **Teori:** multi-representasi (DeFT, Ainsworth) dan belajar lewat simulasi/lab virtual. Ini dasar mengapa "laboratorium" masuk akal.
- **Penelitian terdahulu:** kalkulator dan sistem pakar waris, media faraidh tingkat MA. Semuanya berhenti di angka akhir atau hanya untuk siswa.
- **Tabel perbandingan** singkat: penelitian terdahulu vs ARIF.

## 3. Metode / *Method*
**Poin utama:** langkah pengembangan dan cara membuktikan kelayakan.
**Cara membahas:** ikuti lima tahap ADDIE secara singkat. Tiap tahap cukup menyebut apa yang dilakukan dan data apa yang didapat.
- Analysis: wawancara dosen, angket kebutuhan mahasiswa.
- Design: rancangan fitur dan alur. Jejaknya sudah ada di repo (spec, mockup).
- Development: membangun aplikasi, uji fungsi, validasi ahli materi dan media.
- Implementation: uji coba ke ±30 mahasiswa.
- Evaluation: revisi.

Sebutkan juga subjek, instrumen (angket Likert), dan cara analisis (persentase kelayakan).

## 4. Hasil / *Results*
**Poin utama:** produknya jadi, berfungsi, dan dinilai layak.
**Cara membahas:** satu subbagian per tahap ADDIE. Bagian Development paling panjang.
- Perlihatkan **satu kasus dalam lima representasi**: pohon silsilah, tabel faraidh, langkah demi langkah, banding madzhab, latihan.
- Uraikan **satu atau dua eksperimen** dari awal sampai akhir. Ini bukti klaim "laboratorium". Contoh:
  - tambahkan ayah, lalu saudara jadi terhalang beserta alasannya;
  - tambahkan ahli waris sampai terjadi 'aul, lalu asal masalah naik.
- Tabel skor validasi ahli, tabel revisi, tabel respon mahasiswa.

## 5. Pembahasan / *Discussion*
**Poin utama:** *mengapa* hasilnya begitu, dan apa artinya. Bagian ini yang paling menentukan mutu artikel.
**Cara membahas:** jangan mengulang angka. Tafsirkan.
- Aspek mana yang paling tinggi/rendah, dan mengapa.
- Representasi mana yang paling membantu, dikaitkan dengan teori DeFT.
- Apa bedanya laboratorium dengan kalkulator, dirujuk ke contoh eksperimen.
- Bandingkan dengan penelitian terdahulu.
- Kelemahan yang muncul dari data.

## 6. Kesimpulan / *Conclusion*
**Poin utama:** menjawab tiga tujuan, jujur soal batas.
**Cara membahas:** pendek.
- Jawab tiap tujuan dalam satu kalimat.
- Keterbatasan: satu kampus, belum mengukur efektivitas (tanpa kelompok kontrol), sebagian pendapat madzhab bersumber sekunder.
- Saran: uji efektivitas dengan pre/post-test, AI pendamping (AMIN), fitur kelas.

---

**Yang perlu disiapkan / To prepare:** instrumen validasi dan angket, 2–3 ahli materi, 2 ahli media,
±30 mahasiswa, tangkapan layar, catatan revisi.

**Yang jangan diklaim / Don't claim:** "pertama di dunia", keunggulan AMIN (masih dikembangkan),
efektivitas belajar (yang diukur baru respon).
