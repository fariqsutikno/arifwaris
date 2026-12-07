# Outline artikel: ARIF Waris
*Article outline*

Tanggal: 2026-12-08 · Status: gambaran, bukan naskah · Riset pustaka dan novelty lengkap ada di `blueprint-jurnal-arif-waris.md`

**Judul / Title**
*ARIF Waris: A Multi-Representation Web Platform for Islamic Inheritance (Faraidh) as an Interactive Digital Laboratory*

Tiap bagian di bawah berisi: **gambarannya seperti apa**, **yang wajib muncul**, dan **ruang bebas**
(bagian yang silakan dikembangkan sesuai gaya penulis). Angka dan contoh kalimat hanya arah, bukan isi final.

---

## Benang merah / *The thread*

> Faraidh sulit dipelajari bukan karena rumusnya banyak, tetapi karena pelajar jarang melihat *mengapa* sebuah
> angka muncul. ARIF Waris mengubah faraidh dari hitungan yang dihafal menjadi laboratorium yang bisa dicoba:
> satu kasus dilihat dari banyak sisi, dan setiap perubahan langsung terlihat akibat serta alasannya.
>
> *Faraidh is hard not because of its many rules, but because learners rarely see why a number appears.
> ARIF Waris turns faraidh from memorized computation into a laboratory: one case seen from many angles,
> where every change shows its effect and its reason.*

Semua bagian artikel sebaiknya kembali ke benang merah ini: **dari "berapa" ke "mengapa"**.
**Metode:** R&D model ADDIE. **Jalur:** teknologi pendidikan atau informatika terapan (SINTA 2–3).

---

## Abstrak / *Abstract*

**Gambarannya.** Abstrak adalah artikel versi 200 kata. Pembaca yang hanya membaca abstrak harus tahu
masalahnya, apa yang dibuat, bagaimana diuji, dan hasilnya. Nadanya lugas, tanpa basa-basi pembuka seperti
"di era digital ini".

**Yang wajib muncul**, kira-kira satu atau dua kalimat masing-masing:
1. *Masalah:* belajar faraidh sulit, dan media yang ada hanya memberi angka akhir.
2. *Apa yang dibuat:* ARIF Waris, laboratorium faraidh berbasis web yang menampilkan satu kasus dalam banyak
   representasi (silsilah, tabel, langkah, perbandingan madzhab, latihan).
3. *Bagaimana diuji:* R&D ADDIE, validasi ahli materi dan media, uji coba ke mahasiswa.
4. *Hasil:* skor kelayakan dan respon, dalam angka.
5. *Arti hasilnya:* layak dipakai sebagai media belajar faraidh di perguruan tinggi.

**Ruang bebas.** Kalimat pembuka boleh dibuat menarik, misalnya dari fakta bahwa faraidh disebut ilmu yang
pertama kali hilang. Urutan kalimat 2 dan 3 boleh ditukar.

**Arah versi Inggris / English direction:**
*"Learning faraidh is difficult, and existing tools show only the final shares. This study developed ARIF Waris,
a web-based digital laboratory that presents a single inheritance case through multiple linked
representations… Using the ADDIE model, … Experts rated … and students … These results indicate …"*

Ditulis paling akhir, dua bahasa.

---

## 1. Pendahuluan / *Introduction*

**Gambarannya.** Seperti corong: mulai dari hal yang semua orang setuju (faraidh penting), turun ke masalah
yang spesifik (sulit, media kurang), lalu berakhir di tawaran dan tujuan. Pembaca harus merasa "iya, ini
memang masalah", sebelum diberi solusi.

**Yang wajib muncul**
- Pentingnya faraidh, dengan dalil yang dirujuk dengan benar (ambil dari KB, jangan dari ingatan).
- Bukti bahwa faraidh memang sulit: penelitian terdahulu, ditambah temuan wawancara/angket sendiri.
- Sumber kesulitannya: langkah yang berurutan, banyak kaidah (hajb, 'aul, radd, tashih), kasus berlapis, dan khilaf madzhab.
- Kekurangan media yang ada: buku statis; kalkulator yang menjawab "berapa" tetapi tidak "mengapa".
- Tawaran laboratorium multi-representasi, lalu tiga tujuan: mengembangkan, menguji kelayakan, melihat respon mahasiswa.

**Ruang bebas.** Pembuka bisa dari cerita (sengketa waris di keluarga, kasus di pengadilan agama), dari dalil,
atau dari data. Pilih yang paling kuat menurut penulis.

---

## 2. Kajian pustaka / *Literature review*

**Gambarannya.** Bagian ini menjawab dua pertanyaan reviewer: "teorinya apa?" dan "apa bedanya dengan yang
sudah ada?". Jangan berupa daftar ringkasan makalah satu per satu. Kelompokkan, lalu tunjukkan celahnya.

**Yang wajib muncul**
- **Dasar teori:** belajar dengan banyak representasi (kerangka DeFT, Ainsworth). Intinya, tiap representasi
  menutup kekurangan yang lain, asalkan pelajar bisa menghubungkannya. Ditambah belajar lewat simulasi/lab
  virtual: memahami dengan cara mengubah sesuatu lalu melihat akibatnya.
- **Penelitian terdahulu:** kalkulator dan sistem pakar waris (umumnya hanya angka akhir), media faraidh tingkat
  MA (sasaran siswa), dan pendekatan algoritmik (teori, tanpa sisi pendidikan).
- **Tabel perbandingan** singkat: fitur penelitian terdahulu vs ARIF.
- **Celah**, ditutup dengan satu kalimat tegas: belum ada laboratorium faraidh multi-representasi untuk
  mahasiswa, sejauh penelusuran kami.

**Ruang bebas.** Boleh menambah sudut lain kalau menemukan literatur yang kuat, misalnya *cognitive load*,
gamifikasi, atau kesalahan umum pelajar dalam menghitung waris.

---

## 3. Metode / *Method*

**Gambarannya.** Cukup jelas sehingga orang lain bisa mengulang penelitiannya. Tidak perlu panjang. Tabel tahapan
ADDIE adalah tulang punggungnya.

**Yang wajib muncul**
- Jenis penelitian (R&D, ADDIE) dan alasan singkat memilihnya.
- Lima tahap, masing-masing satu atau dua kalimat: apa yang dilakukan dan data apa yang didapat.
  - Analysis: wawancara dosen dan angket kebutuhan mahasiswa.
  - Design: rancangan fitur dan alur. Jejaknya sudah ada (spec, mockup, riwayat pengembangan).
  - Development: membangun aplikasi, uji fungsi, validasi ahli materi dan media.
  - Implementation: uji coba ke ±30 mahasiswa.
  - Evaluation: revisi.
- Subjek: siapa ahlinya, siapa mahasiswanya, dan bagaimana dipilih.
- Instrumen (angket skala Likert) dan cara analisis (persentase kelayakan dan kategorinya).

**Ruang bebas.** Kalau sempat, tambahkan pengukur standar seperti SUS (skor kebergunaan) atau uji reliabilitas
angket. Keduanya membuat metode terlihat lebih kokoh.

Catatan kejujuran: aplikasi sudah berjalan sebelum analisis kebutuhan formal. Tulis apa adanya bahwa analisis
dilakukan untuk menguatkan dasar pengembangan. Jangan menulis seolah-olah urutannya berbeda.

---

## 4. Hasil / *Results*

**Gambarannya.** Di sinilah produk "dipamerkan" dan dibuktikan. Ikuti urutan ADDIE. Bagian Development
paling panjang, karena di situ pembaca melihat sendiri bahwa ARIF memang laboratorium, bukan kalkulator.

**Yang wajib muncul**
- Temuan analisis kebutuhan, singkat.
- Gambaran rancangan: alur dari isian keluarga sampai lima representasi.
- **Satu kasus dalam lima representasi** (kolase tangkapan layar). Gambar ini jantung artikel.
- **Satu atau dua eksperimen**, diceritakan dari awal sampai akhir: kondisi awal, apa yang diubah pengguna, apa
  yang berubah, dan penjelasan yang diberikan aplikasi. Contoh arah:
  - tambahkan ayah, lalu saudara menjadi terhalang beserta alasannya;
  - tambahkan ahli waris sampai bagiannya melebihi harta, lalu asal masalah naik ('aul).
- Skor validasi ahli, apa saja yang direvisi, dan respon mahasiswa (tabel atau grafik).

**Ruang bebas.** Pilih eksperimen yang paling "wah" saat dicoba sendiri. Munasakhat, banding madzhab, atau
latihan soal juga bisa jadi contoh kalau terasa lebih kuat.

---

## 5. Pembahasan / *Discussion*

**Gambarannya.** Bagian yang paling menentukan mutu. Hasil menjawab "apa", pembahasan menjawab "mengapa"
dan "lalu apa artinya". Jangan mengulang angka, tapi tafsirkan.

**Yang wajib muncul**
- Mengapa skor tertentu tinggi atau rendah.
- Representasi mana yang paling dihargai, dan kaitannya dengan teori DeFT (mis. silsilah membantu hajb, tabel membantu 'aul).
- Bedanya laboratorium dengan kalkulator, dengan merujuk ke eksperimen di bagian Hasil.
- Posisi ARIF dibanding penelitian terdahulu: apa yang baru, apa yang sama.
- Kelemahan yang muncul dari data, dan tindak lanjutnya.

**Ruang bebas.** Boleh membahas implikasi yang lebih luas: dosen bisa memakainya di kelas, masyarakat awam
bisa memeriksa pembagian di keluarganya, atau gambaran bagaimana media fikih lain bisa dibuat dengan cara serupa.

---

## 6. Kesimpulan / *Conclusion*

**Gambarannya.** Pendek dan jujur. Pembaca selesai dengan tahu jawabannya dan tahu batasnya.

**Yang wajib muncul**
- Jawaban untuk tiga tujuan, masing-masing satu kalimat.
- Keterbatasan: responden dari satu kampus; belum mengukur efektivitas karena tanpa kelompok kontrol; sebagian
  pendapat madzhab bersumber sekunder.
- Saran: uji efektivitas dengan pre/post-test, AI pendamping (AMIN) yang sedang dikembangkan, fitur kelas untuk dosen.

**Ruang bebas.** Kalimat penutup boleh kembali ke benang merah, "dari berapa ke mengapa", supaya artikel terasa utuh.

---

**Yang perlu disiapkan:** instrumen validasi dan angket, 2–3 ahli materi, 2 ahli media, ±30 mahasiswa,
tangkapan layar, catatan revisi.

**Yang jangan diklaim:** "pertama di dunia"; keunggulan AMIN (masih dikembangkan); efektivitas belajar (yang
diukur baru kelayakan dan respon).
