# PROTOTIPE ARTIKEL (v2, level mahasiswa)

> **Ini prototipe, bukan naskah final.** Gunanya memberi gambaran bentuk artikel.
> - Angka bertanda **[CONTOH]** adalah angka rekaan. Ganti dengan data asli.
> - Rujukan bertanda **‡** adalah rekaan atau belum dicek. Ganti dengan sumber asli sebelum submit.
> - Dua percobaan di bagian 4.2 (hajb dan 'aul) adalah **hasil asli mesin ARIF**, bukan rekaan.
> - Versi sebelumnya disimpan di `arsip/prototipe-v1-muluk.md`.

---

## ARIF Waris: Pengembangan Aplikasi Representasi Ilmu Faraidh sebagai Laboratorium Waris Digital Interaktif Berbasis Web

**[Nama Penulis 1], [Nama Penulis 2]**
[Program Studi], [Fakultas], [Universitas]
Surel: [penulis@kampus.ac.id]

### Abstrak

Aplikasi waris yang beredar umumnya hanya menampilkan bagian dan nominal tiap ahli waris. Sebagian kecil menambahkan dalil, tetapi tidak menunjukkan bagaimana angka itu dihitung. Akibatnya, pelajar, konsultan, maupun masyarakat yang ingin memahami proses di balik hasil tidak terbantu. Penelitian ini mengembangkan ARIF Waris (Aplikasi Representasi Ilmu Faraidh), sebuah laboratorium waris digital berbasis web. Di dalamnya pengguna dapat mengubah susunan keluarga lalu langsung melihat dampaknya, membaca langkah perhitungan beserta rujukannya, menelusuri kasus kematian berlapis, membandingkan pendapat madzhab, dan berlatih soal. Penelitian menggunakan model ADDIE. Kelayakan dinilai oleh dua ahli materi dan dua ahli media, dan respon diambil dari 30 mahasiswa. Hasilnya, ARIF Waris dinilai sangat layak oleh ahli materi (88% [CONTOH]) dan ahli media (85% [CONTOH]), dengan respon mahasiswa sangat baik (86% [CONTOH]). Aspek yang paling disukai adalah melihat langsung alasan di balik perubahan bagian. ARIF Waris layak dipakai sebagai media pendamping belajar faraidh.

**Kata kunci:** faraidh, laboratorium virtual, media pembelajaran, ADDIE, aplikasi web

### Abstract

Most inheritance applications only show each heir's share and amount. A few add the proof texts, yet none show how the numbers are computed. This study developed ARIF Waris, a web-based digital inheritance laboratory where users can change the family composition and immediately see the effect, read each calculation step with its references, trace multi-layered death cases, compare schools of law, and practise problems. The ADDIE model was used. Feasibility was assessed by two subject-matter experts and two media experts, and responses were collected from 30 students. ARIF Waris was rated very feasible by subject-matter experts (88% [EXAMPLE]) and media experts (85% [EXAMPLE]), with very good student responses (86% [EXAMPLE]).

**Keywords:** faraidh, virtual laboratory, learning media, ADDIE, web application

---

## 1. Pendahuluan

Ilmu faraidh mengatur pembagian harta peninggalan seorang muslim kepada ahli warisnya. Ilmu ini wajib dipelajari di program studi Hukum Keluarga Islam dan Pendidikan Agama Islam [dalil: ambil dari KB bab 01]. Meski kaidahnya tertulis jelas di kitab, banyak mahasiswa tetap kesulitan. Penelitian sebelumnya mencatat bahwa kesulitan terbesar ada pada urutan langkah: menentukan siapa yang terhalang (hajb), siapa yang mendapat bagian pasti dan siapa yang mendapat sisa, lalu menyusun asal masalah, 'aul atau radd, sampai tashih [Rahmawati, 2021 ‡; Hidayat & Nur, 2022 ‡]. Satu kesalahan di awal membuat seluruh hitungan berikutnya salah.

Teknologi sudah banyak dipakai untuk membantu. Ada kalkulator waris di aplikasi NU Online yang mengikuti madzhab Syafi'i [NU Online, 2023], kalkulator berbasis Kompilasi Hukum Islam milik Justika [Hukumonline, 2021], dan aplikasi atau sistem pakar waris hasil penelitian kampus [Minarni dkk., 2017; Zufria & Azhari, 2017; Harmen dkk., 2019]. Namun hampir semuanya **berhenti di angka akhir**: siapa dapat berapa. Yang paling jauh menambahkan persentase dan dalil. Proses di antaranya tidak ditampilkan, misalnya mengapa saudara tidak mendapat bagian atau mengapa asal masalah 6 berubah menjadi 7.

Padahal tidak semua orang hanya butuh hasil. Dari pengamatan kami, setidaknya ada tiga kelompok yang ingin tahu prosesnya:

1. **Pelajar** yang ingin mengerti langkah-langkah di balik hasil, bukan sekadar mencocokkan jawaban.
2. **Konsultan atau pengajar** yang ingin menyelesaikan kasus dengan cepat, tetapi tetap bisa memeriksa hitungannya secara terbuka.
3. **Masyarakat umum** yang sedang menghadapi kasus nyata dan ingin tahu dari mana angka itu berasal sebelum bermusyawarah dengan keluarga.

Ketiganya membutuhkan tempat untuk **mencoba dan melihat alasannya**, bukan hanya membaca hasil. Di bidang sains, kebutuhan seperti ini dijawab dengan laboratorium virtual: siswa mengubah satu variabel dan mengamati akibatnya [de Jong dkk., 2013]. Penelitian ini membawa gagasan tersebut ke faraidh. Susunan keluarga diperlakukan sebagai variabel. Pengguna dapat menambah atau menghapus seorang ahli waris lalu langsung melihat siapa yang terhalang, bagian siapa yang berubah, dan apa alasannya.

Aplikasi ini kami namai **ARIF Waris (Aplikasi Representasi Ilmu Faraidh)**. Kata "representasi" berarti satu kasus ditampilkan dalam beberapa bentuk yang saling terhubung: pohon keluarga, tabel faraidh, langkah perhitungan, perbandingan madzhab, dan soal latihan. Semuanya berasal dari satu mesin hitung yang sama sehingga angkanya selalu konsisten.

Tujuan penelitian ini adalah: (1) mengembangkan ARIF Waris sebagai laboratorium faraidh berbasis web; (2) mengetahui kelayakannya menurut ahli materi dan ahli media; dan (3) mengetahui respon mahasiswa terhadap aplikasi ini.

## 2. Kajian Pustaka

### 2.1 Laboratorium virtual dan belajar lewat mencoba

Laboratorium virtual adalah lingkungan digital tempat pelajar melakukan percobaan tanpa alat fisik. Kelebihannya, pelajar dapat mengulang, mengubah kondisi, dan langsung melihat akibatnya [de Jong dkk., 2013; Pratama, 2020 ‡]. Pola "ubah, amati, simpulkan" ini cocok untuk faraidh karena setiap perubahan anggota keluarga dapat mengubah seluruh pembagian. Menampilkan informasi yang sama dalam beberapa bentuk (gambar, tabel, teks) juga membantu pelajar menghubungkan konsep, asalkan bentuk-bentuk itu saling terkait [Ainsworth, 2006].

### 2.2 Aplikasi waris yang sudah ada

Tabel 1 merangkum aplikasi dan penelitian yang kami temukan.

**Tabel 1.** Perbandingan singkat aplikasi waris

| Aplikasi / penelitian | Hasil bagian | Dalil | Langkah hitung | Ubah keluarga & lihat dampak | Latihan |
|---|---|---|---|---|---|
| Kalkulator Waris NU Online (2023) | ✓ | sebagian | – | – | – |
| Kalkulator Waris Justika (KHI) | ✓ | – | – | – | – |
| Aplikasi Ilmu Waris (iOS) | ✓ | ✓ | – | – | ✓ |
| Sistem pakar waris (Minarni dkk., 2017) | ✓ | – | – | – | – |
| Aplikasi waris web (Harmen dkk., 2019) | ✓ | – | – | – | – |
| **ARIF Waris** | ✓ | ✓ | ✓ | ✓ | ✓ |

*Catatan untuk tim: isi tabel ini harus dicek ulang dengan mencoba langsung tiap aplikasi dan membaca artikelnya. Tambahkan 2–3 aplikasi Play Store. Tanda di atas masih perkiraan.*

Dari tabel terlihat bahwa yang belum ada adalah **langkah hitung** dan **ruang untuk mencoba**. Celah inilah yang diisi ARIF Waris.

## 3. Metode

Penelitian ini adalah penelitian pengembangan (R&D) dengan model ADDIE [Branch, 2009], yaitu *Analysis, Design, Development, Implementation, Evaluation*. Model ini dipilih karena tahapannya jelas dan umum dipakai untuk mengembangkan media pembelajaran.

**Tabel 2.** Kegiatan tiap tahap ADDIE

| Tahap | Kegiatan | Hasil |
|---|---|---|
| Analysis | Wawancara 1 dosen faraidh; angket kebutuhan untuk mahasiswa; mencoba aplikasi waris yang ada | Daftar kesulitan dan kebutuhan |
| Design | Merancang ruang laboratorium, alur layar, dan mockup | Rancangan fitur dan tampilan |
| Development | Membangun aplikasi; uji fungsi (black-box); validasi ahli; revisi | ARIF Waris versi uji |
| Implementation | Uji coba ke 30 mahasiswa | Data respon |
| Evaluation | Revisi berdasarkan masukan | ARIF Waris versi akhir |

*Catatan jujur untuk tim: aplikasi dikembangkan lebih dulu, baru analisis kebutuhan formal. Tulis bahwa analisis dilakukan untuk menguatkan dan menyesuaikan rancangan. Jangan mengarang tahap yang tidak dilakukan.*

**Subjek.** Dua ahli materi (dosen faraidh), dua ahli media (dosen informatika atau teknologi pendidikan), dan 30 mahasiswa yang sudah atau sedang mengambil mata kuliah faraidh [CONTOH].

**Instrumen.** Angket skala Likert 1–5:
- validasi materi (ketepatan hukum, kejelasan langkah, rujukan, latihan);
- validasi media (tampilan, kemudahan, interaksi, konsistensi antartampilan);
- respon mahasiswa (kemudahan, kemanfaatan, ketertarikan, kejelasan alasan).

**Analisis.** Persentase kelayakan dihitung dengan rumus

P = (Σ skor yang diperoleh / Σ skor maksimum) × 100%

lalu dikategorikan menurut Tabel 3 [Arikunto, 2013 ‡].

**Tabel 3.** Kategori kelayakan

| Persentase | Kategori |
|---|---|
| 81–100% | Sangat layak / sangat baik |
| 61–80% | Layak / baik |
| 41–60% | Cukup |
| 21–40% | Kurang |
| 0–20% | Tidak layak |

## 4. Hasil

### 4.1 Analisis dan desain

Wawancara dosen dan angket mahasiswa [CONTOH] menunjukkan tiga kesulitan utama: menentukan siapa yang terhalang (78% responden), memahami 'aul dan radd (71%), dan kasus kematian berlapis atau munasakhat (65%). Hampir semua responden (90%) pernah memakai kalkulator waris, tetapi mengaku "tahu hasilnya, tidak tahu caranya".

Berdasarkan temuan itu, ARIF Waris dirancang sebagai **laboratorium dengan empat ruang**. Tiap ruang menjawab satu kebutuhan (Tabel 4).

**Tabel 4.** Ruang laboratorium ARIF Waris

| Ruang | Yang bisa dilakukan | Untuk siapa |
|---|---|---|
| **Lab Hitung** | Menyusun keluarga, melihat hasil, lalu mengubah anggota keluarga dan melihat dampaknya. Tiap angka dapat dibuka langkah dan rujukannya. | Pelajar, konsultan, umum |
| **Periksa** | Menelusuri kasus kematian berlapis (munasakhat) per babak lewat pohon keluarga | Pelajar, konsultan |
| **Banding madzhab** | Melihat hasil kasus yang sama menurut Syafi'i (bawaan), Hanbali, Hanafi, dan Maliki | Pelajar, pengajar |
| **Latihan** | Mengerjakan soal tabel faraidh, dengan umpan balik per kolom dan bantuan bertahap | Pelajar |

Keempat ruang memakai satu mesin hitung. Mesin ini menghitung dengan pecahan utuh tanpa pembulatan dan mencatat setiap keputusan beserta rujukan kitabnya. Karena itu langkah yang ditampilkan di Lab Hitung, tabel di Latihan, dan hasil di Banding madzhab selalu sama.

*[Gambar 1: tangkapan layar beranda ARIF Waris dengan empat pintu ruang.]*

### 4.2 Pengembangan: percobaan di Lab Hitung

Bagian ini menunjukkan cara laboratorium bekerja melalui dua percobaan. Angka di bawah adalah keluaran asli mesin ARIF.

**Percobaan 1: menambah ayah (hajb).** Seorang laki-laki wafat meninggalkan istri, ibu, dan dua saudara kandung laki-laki. Hasilnya: istri 1/4, ibu 1/6, dan dua saudara berbagi sisa (ashabah). Asal masalah 12, ditashih menjadi 24.

Pengguna lalu mengubah satu hal: **ayahnya ternyata masih hidup**. Hasilnya langsung berubah (Tabel 5).

**Tabel 5.** Dampak menambah ayah

| Ahli waris | Tanpa ayah (dari 24) | Dengan ayah (dari 12) |
|---|---|---|
| Istri | 6 (1/4) | 3 (1/4) |
| Ibu | 4 (1/6) | 2 (1/6) |
| Saudara kandung lk 1 | 7 | terhalang |
| Saudara kandung lk 2 | 7 | terhalang |
| Ayah | – | 7 (sisa) |

Di layar, kedua saudara ditandai "terhalang" dengan alasan singkat: *saudara terhalang oleh ayah*, beserta rujukannya. Pengguna juga dapat melihat bahwa bagian istri dan ibu **tidak berubah**. Yang berubah hanya penerima sisa. Satu percobaan ini sekaligus mengajarkan dua hal: siapa yang menghalangi siapa, dan bahwa bagian pasti tidak ikut terpengaruh.

*[Gambar 2: tangkapan layar sebelum–sesudah, dengan tanda "terhalang" dan alasannya.]*

**Percobaan 2: menambah ahli waris sampai 'aul.** Seorang perempuan wafat meninggalkan suami dan dua saudari kandung. Suami 1/2 dan dua saudari 2/3. Jumlahnya melebihi satu, sehingga asal masalah 6 naik ('aul) menjadi 7. Pengguna lalu menambah ahli waris satu per satu (Tabel 6).

**Tabel 6.** Asal masalah naik setiap kali ahli waris ditambah

| Langkah | Ahli waris | Asal masalah |
|---|---|---|
| 1 | Suami, 2 saudari kandung | 6 → 7 |
| 2 | + ibu | 6 → 8 |
| 3 | + 1 saudara seibu | 6 → 9 |
| 4 | + saudara seibu kedua | 6 → 10 |

Pengguna melihat sendiri bahwa 'aul terjadi karena jumlah bagian pasti melebihi harta, dan bahwa setiap tambahan membuat bagian semua orang mengecil secara seimbang. Konsep yang biasanya dihafal sebagai "6 bisa 'aul sampai 10" kini dapat diamati langsung.

**Ruang lain.** Di ruang Periksa, kasus kematian berlapis ditampilkan sebagai cerita per babak: harta almarhum pertama dibagi, lalu bagian ahli waris yang menyusul wafat diteruskan ke keluarganya. Di ruang Latihan, mahasiswa mengisi tabel faraidh sendiri. Kesalahan ditandai per kolom, dan jika buntu tersedia bantuan bertahap mulai dari petunjuk ringan sampai langkah lengkap. Soal latihan diambil dari bank soal yang kunci jawabannya dihasilkan oleh mesin yang sama.

*[Gambar 3: ruang Periksa (linimasa babak). Gambar 4: ruang Latihan (tabel dengan tanda per kolom).]*

**Uji fungsi.** Sebanyak 15 skenario [CONTOH] diuji dengan metode black-box, meliputi kasus dasar, hajb, 'aul, radd, munasakhat, dan input tidak lengkap. Seluruh skenario memberi keluaran sesuai harapan [CONTOH]. Selain itu, mesin hitung diuji otomatis dengan kumpulan kasus dari basis pengetahuan fikih yang disusun peneliti.

### 4.3 Validasi ahli

**Tabel 7.** Hasil validasi [CONTOH]

| Validator | Aspek | Persentase | Kategori |
|---|---|---|---|
| Ahli materi | Ketepatan hukum | 90% | Sangat layak |
| | Kejelasan langkah | 88% | Sangat layak |
| | Rujukan | 86% | Sangat layak |
| | Latihan | 87% | Sangat layak |
| | **Rata-rata** | **88%** | **Sangat layak** |
| Ahli media | Tampilan | 84% | Sangat layak |
| | Kemudahan | 86% | Sangat layak |
| | Interaksi | 87% | Sangat layak |
| | Konsistensi antartampilan | 83% | Sangat layak |
| | **Rata-rata** | **85%** | **Sangat layak** |

**Tabel 8.** Masukan ahli dan revisi [CONTOH]

| Masukan | Revisi |
|---|---|
| Istilah seperti "tashih" membingungkan pemula | Ditambah penjelasan singkat saat istilah disentuh |
| Alasan terhalang terlalu panjang | Dipersingkat menjadi satu kalimat; rincian dibuka bila diminta |
| Tombol kembali ke kasus awal sulit ditemukan | Ditambah tautan "kembalikan susunan awal" |

### 4.4 Respon mahasiswa

**Tabel 9.** Respon mahasiswa (n = 30) [CONTOH]

| Aspek | Persentase | Kategori |
|---|---|---|
| Kemudahan | 85% | Sangat baik |
| Kemanfaatan | 88% | Sangat baik |
| Ketertarikan | 84% | Sangat baik |
| Kejelasan alasan di balik hasil | 89% | Sangat baik |
| **Rata-rata** | **86%** | **Sangat baik** |

Butir dengan skor tertinggi adalah "Saya jadi paham mengapa bagian seseorang berubah" (91% [CONTOH]). Butir terendah adalah "Saya bisa memakai aplikasi tanpa bantuan" (79% [CONTOH]). Beberapa mahasiswa menulis bahwa mereka butuh panduan singkat di awal.

### 4.5 Evaluasi

Berdasarkan uji coba, ditambahkan panduan singkat pada kunjungan pertama dan contoh kasus siap pakai di Lab Hitung agar pengguna baru langsung dapat mencoba tanpa menyusun keluarga dari nol [CONTOH].

## 5. Pembahasan

Hasil validasi dan respon menunjukkan bahwa ARIF Waris layak dipakai. Yang lebih penting adalah **mengapa** respon itu muncul. Skor tertinggi justru ada pada kejelasan alasan, bukan pada tampilan. Ini sejalan dengan masalah yang diangkat di pendahuluan: mahasiswa sudah terbiasa mendapat hasil dari kalkulator, tetapi jarang melihat prosesnya. Ketika proses itu dapat dicoba sendiri, misalnya dengan menambah ayah lalu melihat saudara terhalang, pemahaman terasa lebih mudah. Temuan ini mendukung gagasan laboratorium virtual bahwa mengubah satu kondisi dan mengamati akibatnya membantu pelajar membangun pemahaman [de Jong dkk., 2013].

Dibandingkan aplikasi yang sudah ada (Tabel 1), perbedaan ARIF Waris bukan pada ketepatan hasil. Kalkulator lain pun dapat memberi hasil yang benar. Perbedaannya ada pada **apa yang terjadi setelah hasil keluar**. Pengguna dapat bertanya "kalau begini bagaimana?" dan langsung mendapat jawaban beserta alasannya. Bagi tiga kelompok pengguna, ini berarti hal berbeda: pelajar mendapat tempat berlatih, konsultan dapat memeriksa hitungan secara terbuka, dan masyarakat umum dapat menjelaskan hasilnya kepada keluarga.

Karena semua ruang memakai satu mesin hitung, tidak ada perbedaan angka antara penjelasan, tabel, dan soal latihan. Ahli media menilai aspek konsistensi ini sangat layak (83% [CONTOH]).

Penelitian ini punya beberapa keterbatasan. Pertama, yang diukur adalah kelayakan dan respon, bukan peningkatan hasil belajar. Kedua, jumlah subjek kecil dan berasal dari satu kampus. Ketiga, pendapat madzhab selain Syafi'i masih bersumber dari kitab sekunder, sedangkan madzhab Syafi'i sebagai bawaan sudah dicocokkan ke kitab primer. Keempat, skor kemandirian yang paling rendah menunjukkan bahwa pengguna baru masih perlu panduan.

## 6. Kesimpulan

ARIF Waris berhasil dikembangkan dengan model ADDIE sebagai laboratorium waris digital yang terdiri atas empat ruang: Lab Hitung, Periksa, Banding madzhab, dan Latihan. Aplikasi ini dinilai sangat layak oleh ahli materi (88% [CONTOH]) dan ahli media (85% [CONTOH]), serta mendapat respon sangat baik dari mahasiswa (86% [CONTOH]). Kekuatan utamanya adalah memperlihatkan alasan di balik setiap perubahan bagian waris.

Penelitian selanjutnya disarankan untuk menguji pengaruh ARIF Waris terhadap hasil belajar dengan desain pretest–posttest, melibatkan lebih banyak kampus, serta mengembangkan pendamping AI (AMIN) yang membantu mengubah cerita keluarga menjadi kasus siap hitung.

## Daftar Pustaka

- Ainsworth, S. (2006). DeFT: A conceptual framework for considering learning with multiple representations. *Learning and Instruction, 16*(3), 183–198.
- Arikunto, S. (2013). *Prosedur Penelitian: Suatu Pendekatan Praktik*. Rineka Cipta. ‡
- Branch, R. M. (2009). *Instructional Design: The ADDIE Approach*. Springer.
- de Jong, T., Linn, M. C., & Zacharia, Z. C. (2013). Physical and virtual laboratories in science and engineering education. *Science, 340*(6130), 305–308.
- Harmen, dkk. (2019). [Judul aplikasi waris berbasis web]. *JURIKOM*. ‡
- Hidayat, A., & Nur, M. (2022). Kesulitan mahasiswa dalam menyelesaikan masalah faraidh. [Jurnal]. ‡
- Hukumonline. (2021). Mau tahu perhitungan harta waris? Yuk intip kalkulator waris Islam. https://www.hukumonline.com/berita/a/mau-tahu-perhitungan-harta-waris-yuk-intip-kalkulator-waris-islam-lt6078f2b54db33
- Minarni, dkk. (2017). Aplikasi waris berbasis web dengan forward chaining. *JOIN (Jurnal Online Informatika), 2*(2).
- NU Online. (2023). NU Online Super App hadirkan fitur baru kalkulator waris. https://nu.or.id/nasional/nu-online-super-app-hadirkan-fitur-baru-kalkulator-waris-iOZ2Y
- Pratama, R. (2020). Laboratorium virtual sebagai media pembelajaran. [Jurnal]. ‡
- Rahmawati, S. (2021). Analisis kesalahan mahasiswa dalam perhitungan waris. [Jurnal]. ‡
- Zufria, I., & Azhari, M. (2017). Sistem pakar pembagian waris. *Query: Jurnal Sistem Informasi*. ‡

---

## Catatan untuk tim: cara mengambil data paling ringan

1. **Tabel 1 (pembanding aplikasi):** coba sendiri 4–6 aplikasi (NU Online, Justika, Ilmu Waris, 2–3 dari Play Store) dengan kasus yang sama, misalnya Percobaan 1. Catat apa yang ditampilkan. Cukup 1–2 jam.
2. **Analisis kebutuhan:** satu wawancara dosen (15 menit) + Google Form 10 butir ke mahasiswa.
3. **Validasi ahli:** kirim tautan aplikasi + angket ±15 butir. Cukup 2 ahli materi + 2 ahli media.
4. **Respon mahasiswa:** satu sesi kelas 30–45 menit. Mahasiswa mencoba Percobaan 1 dan 2 di Lab Hitung, lalu mengisi angket ±15 butir.
5. **Uji fungsi:** jalankan 15 skenario dan isi tabel "diharapkan vs keluar".
6. Ganti semua [CONTOH] dan ‡ dengan data dan sumber asli.
