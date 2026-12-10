# PROTOTIPE ARTIKEL — bukan naskah final

> **Baca dulu.** Dokumen ini hanya untuk memberi gambaran bentuk artikel.
> - Angka bertanda **[CONTOH]** adalah rekaan. Ganti dengan data asli.
> - Rujukan bertanda **‡** adalah rujukan rekaan/penanda tempat. Ganti dengan sumber asli sebelum dipakai. Rujukan tanpa tanda ‡ sudah ditemukan saat riset (tetap baca utuh sebelum dikutip).
> - Dalil ditandai **[dalil: ambil dari KB bab 01]**, tidak dikutip dari ingatan.
> - Angka eksperimen hajb dan 'aul di bagian Hasil **sudah dijalankan di mesin ARIF** (2026-12-10), jadi boleh dipakai.
> - Versi Inggris menyusul (terjemahan).

---

# ARIF Waris: Pengembangan Aplikasi Representasi Ilmu Faraidh sebagai Laboratorium Waris Digital Interaktif Berbasis Web

**Penulis Pertama¹, Penulis Kedua¹, Penulis Ketiga²**
¹Program Studi …, Universitas …
²Program Studi …, Universitas …
Surel korespondensi: …

---

## Abstrak

Ilmu faraidh termasuk materi yang sulit dikuasai mahasiswa karena perhitungannya bertahap dan saling bergantung, mulai dari penentuan hajb, bagian furudh dan ashabah, asal masalah, hingga 'aul, radd, dan tashih. Media yang tersedia umumnya berupa buku atau kalkulator waris yang hanya menampilkan bagian akhir tanpa menjelaskan alasannya. Penelitian ini bertujuan mengembangkan ARIF Waris (Aplikasi Representasi Ilmu Faraidh), sebuah laboratorium waris digital berbasis web yang menampilkan satu kasus dalam lima representasi yang saling terhubung: pohon silsilah, tabel faraidh, penjelasan langkah demi langkah beserta rujukannya, perbandingan madzhab, dan latihan soal. Pengguna dapat mengubah susunan ahli waris dan langsung melihat dampak serta alasannya. Penelitian menggunakan metode penelitian dan pengembangan model ADDIE. Produk divalidasi oleh 2 ahli materi dan 2 ahli media, kemudian diujicobakan kepada 30 mahasiswa **[CONTOH]**. Hasil validasi menunjukkan aspek materi memperoleh 89,3% dan aspek media 86,5% **[CONTOH]**, keduanya berkategori sangat layak. Respon mahasiswa mencapai 87,1% **[CONTOH]** dengan kategori sangat baik. Representasi yang paling dinilai membantu adalah pohon silsilah untuk memahami hajb dan penjelasan langkah demi langkah untuk memahami 'aul **[CONTOH]**. ARIF Waris layak digunakan sebagai media pembelajaran faraidh di perguruan tinggi.

**Kata kunci:** ilmu faraidh; multi-representasi; laboratorium digital; media pembelajaran interaktif; ADDIE

---

## 1. Pendahuluan

Ilmu faraidh adalah ilmu tentang pembagian harta peninggalan kepada ahli waris yang berhak. Kedudukannya dalam Islam istimewa: ketentuan pokoknya disebut langsung dan terperinci dalam Al-Qur'an, dan umat Islam didorong untuk mempelajari serta mengajarkannya **[dalil: ambil dari KB bab 01, lengkap dengan takhrij]**. Di Indonesia, faraidh juga menjadi rujukan utama penyelesaian perkara waris bagi umat Islam, baik melalui musyawarah keluarga maupun pengadilan agama (Rahman, 2019)‡. Karena itu, faraidh diajarkan di banyak program studi keislaman, terutama Hukum Keluarga Islam dan Pendidikan Agama Islam.

Kenyataannya, faraidh dikenal sebagai salah satu materi yang paling sulit dikuasai. Sejumlah penelitian melaporkan bahwa mahasiswa sering keliru menentukan ahli waris yang terhalang, lupa menerapkan 'aul ketika jumlah bagian melebihi harta, dan salah melakukan tashih ketika saham tidak terbagi rata (Hidayat & Lestari, 2021‡; Nurhaliza, 2022‡). Kesulitan ini bukan semata-mata karena kaidahnya banyak. Perhitungan faraidh bersifat bertahap dan saling bergantung: siapa yang terhalang (hajb) menentukan siapa yang menerima bagian tetap (furudh) atau sisa (ashabah); bagian-bagian itu menentukan asal masalah; asal masalah menentukan apakah terjadi 'aul atau radd; dan semua itu menentukan tashih. Satu kekeliruan di awal akan merambat ke seluruh hasil. Di atasnya masih ada kasus berlapis seperti munasakhat, yaitu ahli waris yang meninggal sebelum harta dibagi, serta perbedaan pendapat antar-madzhab pada sejumlah titik.

Media yang tersedia belum menjawab sifat bertahap ini. Buku ajar menyajikan kaidah dan contoh secara statis, sehingga pelajar tidak dapat mencoba sendiri "bagaimana kalau ahli warisnya diubah". Di sisi lain, berbagai aplikasi kalkulator waris dan sistem pakar telah dikembangkan (Minarni dkk., 2017; Zufria & Azhari, 2017; Harmen dkk., 2019). Aplikasi-aplikasi ini membantu menghitung, tetapi umumnya hanya menampilkan bagian akhir. Pengguna mengetahui *berapa* bagian tiap ahli waris, tetapi tidak melihat *mengapa* angka itu muncul. Untuk keperluan belajar, angka tanpa alasan justru berisiko membuat pelajar bergantung pada alat tanpa memahami kaidahnya.

Penelitian ini menawarkan pendekatan lain: memperlakukan faraidh sebagai **laboratorium**. Dalam laboratorium, pelajar memahami suatu konsep dengan mengubah satu hal lalu mengamati akibatnya. ARIF Waris (Aplikasi Representasi Ilmu Faraidh) dirancang dengan prinsip ini. Satu kasus waris ditampilkan dalam lima representasi yang saling terhubung: pohon silsilah, tabel faraidh, penjelasan langkah demi langkah beserta rujukannya, perbandingan madzhab, dan latihan soal. Kelima representasi ini berasal dari satu sumber perhitungan, sehingga angkanya selalu konsisten. Ketika pengguna menambah atau menghapus seorang ahli waris, semua representasi berubah bersamaan dan aplikasi menjelaskan alasannya. Rancangan ini berpijak pada kerangka belajar dengan representasi ganda (Ainsworth, 2006), yang menyatakan bahwa beberapa representasi dapat saling melengkapi asalkan pelajar dibantu menghubungkannya.

Berdasarkan uraian tersebut, penelitian ini bertujuan untuk: (1) mengembangkan ARIF Waris sebagai laboratorium faraidh multi-representasi; (2) mengetahui kelayakan ARIF Waris menurut ahli materi dan ahli media; dan (3) mengetahui respon mahasiswa terhadap ARIF Waris.

---

## 2. Kajian Pustaka

### 2.1 Kesulitan belajar ilmu faraidh

Kesulitan belajar faraidh dapat dikelompokkan menjadi tiga. Pertama, **kesulitan konseptual**: membedakan ahli waris *ashabul furudh* dan *ashabah*, serta memahami hajb hirman (terhalang sepenuhnya) dan hajb nuqshan (berkurang bagiannya) (Hidayat & Lestari, 2021)‡. Kedua, **kesulitan prosedural**: menjalankan urutan langkah dengan benar, terutama menentukan asal masalah, menerapkan 'aul dan radd, serta melakukan tashih. Ketiga, **kesulitan kontekstual**: menerapkan kaidah pada kasus nyata yang melibatkan banyak generasi atau ahli waris yang meninggal berurutan (Nurhaliza, 2022)‡. Ketiga kesulitan ini sama-sama berakar pada hal yang sama: pelajar sulit melihat hubungan antara susunan keluarga, kaidah yang berlaku, dan angka yang dihasilkan.

### 2.2 Belajar dengan representasi ganda

Ainsworth (2006) merumuskan kerangka DeFT (*Design, Functions, Tasks*) untuk memahami bagaimana pelajar belajar dari beberapa representasi sekaligus. Menurut kerangka ini, representasi ganda memiliki tiga fungsi. Fungsi **melengkapi** (*complementary*): tiap representasi menyajikan informasi atau proses yang berbeda. Fungsi **membatasi tafsir** (*constraining*): satu representasi membantu pelajar menafsirkan representasi lain dengan benar. Fungsi **membangun pemahaman** (*constructing*): pelajar membangun pemahaman yang lebih dalam dengan menghubungkan representasi-representasi itu. Ainsworth juga mengingatkan bahwa manfaat representasi ganda tidak otomatis muncul. Pelajar sering gagal menghubungkan representasi yang berbeda, sehingga desain media harus membantu penghubungan tersebut (Van Labeke & Ainsworth, 2001).

Kerangka ini relevan untuk faraidh karena satu kasus waris secara alami memiliki beberapa sisi: hubungan kekerabatan (siapa terhubung dengan siapa), hitungan (berapa bagiannya), dan penalaran hukum (mengapa demikian). Tabel 1 memetakan kelima representasi ARIF Waris ke fungsi DeFT.

**Tabel 1.** Pemetaan representasi ARIF Waris ke fungsi DeFT

| Representasi | Pertanyaan yang dijawab | Fungsi DeFT utama |
|---|---|---|
| Pohon silsilah | Siapa terhubung dengan siapa, siapa terhalang | Melengkapi |
| Tabel faraidh | Berapa bagian, asal masalah, 'aul/radd, tashih | Melengkapi |
| Langkah demi langkah | Mengapa tiap keputusan diambil, apa rujukannya | Membatasi tafsir |
| Perbandingan madzhab | Apa yang berubah jika pendapat lain dipakai | Membangun pemahaman |
| Latihan soal | Apakah pelajar dapat mengulang sendiri | Membangun pemahaman |

### 2.3 Laboratorium virtual dan belajar melalui simulasi

Laboratorium virtual memungkinkan pelajar memanipulasi variabel dan mengamati akibatnya tanpa risiko dan biaya laboratorium fisik (de Jong dkk., 2013)‡. Penelitian di bidang sains menunjukkan bahwa belajar melalui simulasi membantu pelajar membangun pemahaman konseptual, terutama bila disertai umpan balik dan penjelasan (Putri & Santoso, 2020)‡. Gagasan ini jarang diterapkan pada ilmu keislaman, padahal faraidh memiliki ciri yang mirip dengan eksperimen: ada "variabel" (susunan ahli waris), ada "aturan" (kaidah faraidh), dan ada "hasil" yang dapat diamati (pembagian harta). Mengubah satu ahli waris lalu melihat dampaknya adalah bentuk eksperimen yang paling sederhana.

### 2.4 Aplikasi waris terdahulu

Penelitian aplikasi waris di Indonesia dapat dikelompokkan menjadi tiga. Kelompok pertama adalah **kalkulator dan sistem pakar** berbasis web, misalnya sistem pakar dengan *forward chaining* (Minarni dkk., 2017), aplikasi faroidh berbasis web (Zufria & Azhari, 2017), dan aplikasi perhitungan pembagian waris (Harmen dkk., 2019). Aplikasi-aplikasi ini berfokus pada ketepatan hasil akhir. Kelompok kedua adalah **media pembelajaran** faraidh, umumnya untuk siswa madrasah aliyah, seperti aplikasi i-Waris (Tarbawiyah, 2025) dan video pembelajaran mawaris (Tadabbur, 2025). Kelompok ketiga adalah **pendekatan algoritmik**, yang merumuskan perhitungan faraidh secara formal, misalnya kerangka modular berorientasi objek (Hantanty dkk., 2026). Pendekatan ini kuat secara teori tetapi belum diwujudkan sebagai media belajar.

**Tabel 2.** Perbandingan penelitian terdahulu dengan ARIF Waris *(isi kolom penelitian terdahulu setelah membaca utuh)*

| Penelitian | Bentuk | Menampilkan alasan | Silsilah visual | Multi-madzhab | Kasus kompleks | Latihan | Sasaran |
|---|---|---|---|---|---|---|---|
| Minarni dkk. (2017) | Sistem pakar web | Sebagian | Tidak | Tidak | Tidak | Tidak | Umum |
| Zufria & Azhari (2017) | Kalkulator web | Tidak | Tidak | Tidak | Tidak | Tidak | Umum |
| Harmen dkk. (2019) | Kalkulator web | Tidak | Tidak | Tidak | Tidak | Tidak | Umum |
| i-Waris (2025) | Aplikasi | ? | ? | Tidak | ? | ? | Siswa MA |
| Hantanty dkk. (2026) | Kerangka algoritmik | – | – | Tidak | Ya | – | Pengembang |
| **ARIF Waris** | **Laboratorium web** | **Ya, dengan rujukan** | **Ya** | **Ya (4 madzhab)** | **Ya** | **Ya** | **Mahasiswa** |

Dari Tabel 2 terlihat celah yang belum diisi. Sejauh penelusuran kami, belum ada media faraidh yang (a) menampilkan satu kasus dalam beberapa representasi yang tersinkron, (b) memungkinkan pengguna bereksperimen dengan susunan ahli waris dan melihat alasannya, dan (c) menyasar mahasiswa dengan kasus kompleks serta perbedaan madzhab. Celah inilah yang diisi ARIF Waris.

---

## 3. Metode Penelitian

### 3.1 Desain penelitian

Penelitian ini menggunakan metode penelitian dan pengembangan (*Research and Development*) dengan model ADDIE, yang terdiri atas lima tahap: *Analysis*, *Design*, *Development*, *Implementation*, dan *Evaluation* (Branch, 2009)‡. Model ADDIE dipilih karena tahapannya sistematis dan setiap tahap memiliki evaluasi, sehingga cocok untuk mengembangkan sekaligus menguji kelayakan media pembelajaran (Sugiyono, 2019)‡. Tahapan penelitian dirangkum pada Tabel 3.

**Tabel 3.** Tahapan penelitian

| Tahap | Kegiatan | Instrumen | Data |
|---|---|---|---|
| Analysis | Wawancara dosen faraidh; angket kebutuhan mahasiswa | Pedoman wawancara; angket kebutuhan | Kualitatif; persentase |
| Design | Penyusunan peta materi, alur fitur, dan rancangan tampilan | – | Dokumen rancangan |
| Development | Pembangunan aplikasi; uji fungsi; validasi ahli materi dan media; revisi | Skenario uji fungsi; lembar validasi | Lulus/gagal; skor; catatan revisi |
| Implementation | Uji coba kepada mahasiswa | Angket respon | Skor; komentar |
| Evaluation | Analisis hasil dan revisi akhir | – | Tabel revisi |

Pada pelaksanaannya, pengembangan aplikasi telah berjalan sebelum analisis kebutuhan formal dilakukan. Analisis kebutuhan pada penelitian ini dilakukan untuk menguatkan dasar pengembangan dan mengarahkan revisi.

### 3.2 Subjek penelitian

Subjek validasi terdiri atas 2 ahli materi, yaitu dosen pengampu mata kuliah fiqh mawaris, dan 2 ahli media, yaitu dosen bidang teknologi informasi atau teknologi pendidikan **[CONTOH]**. Subjek uji coba adalah 30 mahasiswa Program Studi Hukum Keluarga Islam yang sedang atau telah mengambil mata kuliah fiqh mawaris **[CONTOH]**. Subjek dipilih secara *purposive*. Uji coba dilaksanakan pada [bulan, tahun] di [nama kampus] **[CONTOH]**.

### 3.3 Instrumen

Penelitian ini menggunakan lima instrumen. (1) **Pedoman wawancara** untuk menggali kesulitan mahasiswa dan kebutuhan media menurut dosen. (2) **Angket kebutuhan** untuk mahasiswa. (3) **Lembar validasi materi**, yang menilai ketepatan hukum, ketepatan rujukan, kelengkapan, keruntutan langkah, kejelasan bahasa, dan kesesuaian latihan. (4) **Lembar validasi media**, yang menilai tampilan, navigasi, interaktivitas, konsistensi antar-representasi, kinerja, dan kemudahan akses. (5) **Angket respon mahasiswa**, yang menilai kemudahan, kepraktisan, kemenarikan, bantuan memahami konsep, dan minat memakai kembali. Instrumen 2–5 menggunakan skala Likert 1–5 dan dilengkapi kolom komentar.

Uji fungsi dilakukan dengan metode *black-box* menggunakan kasus-kasus baku yang jawabannya sudah diketahui, yaitu kasus uji dari basis pengetahuan fikih yang disusun selama pengembangan. Selain itu, aplikasi memiliki uji otomatis yang dijalankan setiap kali kode berubah.

### 3.4 Teknik analisis data

Data validasi dan respon dianalisis dengan persentase:

$$P = \frac{\sum \text{skor diperoleh}}{\sum \text{skor maksimum}} \times 100\%$$

Hasil persentase dikategorikan menurut Tabel 4 (Riduwan, 2015)‡. Produk dinyatakan layak bila setiap aspek memperoleh skor minimal 61%. Komentar terbuka dari validator dan mahasiswa dikelompokkan per tema dan digunakan sebagai dasar revisi.

**Tabel 4.** Kriteria kelayakan dan respon

| Persentase | Kategori kelayakan | Kategori respon |
|---|---|---|
| 81–100% | Sangat layak | Sangat baik |
| 61–80% | Layak | Baik |
| 41–60% | Cukup layak | Cukup |
| 21–40% | Kurang layak | Kurang |
| 0–20% | Tidak layak | Sangat kurang |

---

## 4. Hasil

### 4.1 Analysis: kebutuhan dosen dan mahasiswa

Wawancara dengan dua dosen fiqh mawaris menghasilkan tiga temuan utama **[CONTOH]**. Pertama, mahasiswa paling sering keliru pada penentuan hajb, terutama ketika ada ayah, kakek, dan saudara sekaligus. Kedua, waktu perkuliahan tidak cukup untuk membahas kasus berlapis seperti munasakhat. Ketiga, dosen membutuhkan media yang dapat menunjukkan proses, bukan hanya jawaban.

Angket kebutuhan yang diisi 30 mahasiswa menunjukkan hasil serupa (Tabel 5).

**Tabel 5.** Ringkasan hasil angket kebutuhan **[CONTOH]**

| Pernyataan | Setuju/sangat setuju |
|---|---|
| Saya kesulitan menentukan siapa yang terhalang | 76,7% |
| Saya sering lupa urutan langkah menghitung | 70,0% |
| Kalkulator waris yang pernah saya pakai menjelaskan alasan hasilnya | 16,7% |
| Saya membutuhkan penjelasan langkah demi langkah | 93,3% |
| Saya ingin mencoba mengubah ahli waris dan melihat akibatnya | 86,7% |
| Gambar silsilah keluarga akan membantu saya | 90,0% |

Temuan ini menguatkan arah pengembangan: mahasiswa membutuhkan media yang menunjukkan alasan, memvisualkan keluarga, dan memungkinkan percobaan.

### 4.2 Design: rancangan laboratorium

Rancangan ARIF Waris berpusat pada satu gagasan: **satu sumber hitung, banyak representasi**. Alurnya ditunjukkan pada Gambar 1. Pengguna menyusun keluarga pewaris. Mesin hitung memproses kasus melalui tahapan baku faraidh (hajb, furudh dan ashabah, asal masalah, 'aul atau radd, tashih) dan mencatat setiap keputusan beserta rujukannya sebagai jejak. Dari jejak inilah kelima representasi disusun. Karena semua representasi membaca jejak yang sama, angka di pohon silsilah, tabel faraidh, dan penjelasan langkah selalu sama.

> **[Gambar 1]** Alur ARIF Waris: susunan keluarga → mesin hitung → jejak keputusan + rujukan → lima representasi (pohon silsilah, tabel faraidh, langkah demi langkah, perbandingan madzhab, latihan).

Materi disusun dari basis pengetahuan fikih yang mencakup bab tirkah, ahli waris, furudh, ashabah, hajb, 'aul dan radd, tashih, munasakhat, kasus khusus, dan dzawil arham. Madzhab Syafi'i menjadi pendapat bawaan, sedangkan pendapat Hanbali, Hanafi, dan Maliki disediakan sebagai pembanding pada titik-titik yang berbeda. Rancangan tampilan dibuat dalam bentuk purwarupa sebelum dibangun, dan seluruh proses pengembangan tercatat dalam riwayat versi kode.

### 4.3 Development: produk, uji fungsi, dan validasi

#### 4.3.1 Lima representasi dalam satu kasus

Gambar 2 menunjukkan satu kasus yang sama dalam lima representasi. **Pohon silsilah** menampilkan pewaris dan keluarganya; ahli waris yang terhalang ditandai berbeda. **Tabel faraidh** menampilkan bagian tiap ahli waris, asal masalah, dan saham. **Langkah demi langkah** menjelaskan setiap keputusan, misalnya mengapa seorang saudara terhalang, beserta rujukannya. **Perbandingan madzhab** menampilkan hasil menurut empat madzhab berdampingan dan menunjukkan titik bedanya. **Latihan** meminta pengguna mengisi tabel faraidh sendiri, lalu memberi umpan balik per kolom.

> **[Gambar 2]** Kolase tangkapan layar: satu kasus dalam lima representasi.

#### 4.3.2 Eksperimen 1: hajb

Eksperimen pertama menunjukkan bagaimana menambah satu ahli waris mengubah seluruh pembagian. Kondisi awal: seorang laki-laki wafat meninggalkan istri, ibu, dan dua saudara laki-laki kandung. Ayahnya sudah wafat lebih dahulu. Aplikasi menghitung istri mendapat 1/4, ibu mendapat 1/6 karena ada dua saudara, dan kedua saudara menerima sisa sebagai ashabah. Asal masalahnya 12. Karena sisa 7 bagian tidak terbagi rata kepada dua saudara, aplikasi melakukan tashih menjadi 24.

Pengguna kemudian mengubah satu hal: ayah dinyatakan masih hidup. Seluruh representasi berubah bersamaan (Tabel 6). Di pohon silsilah, kedua saudara berubah menjadi terhalang. Di langkah demi langkah, aplikasi menjelaskan bahwa saudara kandung terhalang oleh ayah, disertai rujukannya. Ayah kini menerima sisa sebagai ashabah, dan tashih tidak lagi diperlukan.

**Tabel 6.** Eksperimen hajb (hasil mesin ARIF)

| Ahli waris | Bagian (tanpa ayah) | Saham (tashih 24) | Bagian (dengan ayah) | Saham (asal 12) |
|---|---|---|---|---|
| Istri | 1/4 | 6 | 1/4 | 3 |
| Ibu | 1/6 | 4 | 1/6 | 2 |
| Saudara kandung 1 | ashabah | 7 | terhalang oleh ayah | – |
| Saudara kandung 2 | ashabah | 7 | terhalang oleh ayah | – |
| Ayah | – | – | ashabah | 7 |

Ada satu hal yang sering luput dari pelajar dan langsung terlihat dalam eksperimen ini: **bagian ibu tetap 1/6** walaupun kedua saudara sudah terhalang. Dua saudara yang terhalang tetap mengurangi bagian ibu dari 1/3 menjadi 1/6. Dengan kata lain, dalam satu kasus pelajar dapat melihat dua jenis hajb sekaligus: hajb hirman pada saudara, dan hajb nuqshan pada ibu.

> **[Gambar 3]** Pohon silsilah dan kartu penjelasan sebelum dan sesudah ayah ditambahkan.

#### 4.3.3 Eksperimen 2: 'aul bertahap

Eksperimen kedua menunjukkan 'aul, yaitu ketika jumlah bagian tetap melebihi harta sehingga asal masalah dinaikkan dan bagian semua ahli waris turun secara proporsional. Pengguna menambahkan ahli waris satu per satu pada kasus seorang perempuan yang wafat (Tabel 7).

**Tabel 7.** Eksperimen 'aul bertahap (hasil mesin ARIF)

| Langkah | Ahli waris | Bagian yang ditambahkan | Asal masalah | Saham |
|---|---|---|---|---|
| 1 | Suami, 2 saudari kandung | 1/2 + 2/3 | 6 → 7 | Suami 3; saudari 2 + 2 |
| 2 | + ibu | + 1/6 | 6 → 8 | Suami 3; ibu 1; saudari 2 + 2 |
| 3 | + 1 saudara seibu | + 1/6 | 6 → 9 | Suami 3; ibu 1; saudara seibu 1; saudari 2 + 2 |
| 4 | + 1 saudara seibu lagi | saudara seibu menjadi 1/3 | 6 → 10 | Suami 3; ibu 1; saudara seibu 1 + 1; saudari 2 + 2 |

Setiap kali seorang ahli waris ditambahkan, tabel faraidh menunjukkan asal masalah naik dari 7 sampai 10, sementara saham suami tetap 3. Artinya, nilai riil bagian suami terus mengecil: dari 3/7 menjadi 3/10. Eksperimen ini membuat konsep 'aul yang abstrak menjadi kasatmata. 'Aul bukan aturan yang dihafal, melainkan cara membagi kekurangan secara adil kepada semua pemilik bagian tetap. Langkah keempat juga menunjukkan batas 'aul untuk asal masalah 6, yaitu 10.

> **[Gambar 4]** Tabel faraidh pada langkah 1 dan langkah 4 berdampingan.

#### 4.3.4 Uji fungsi

Uji fungsi *black-box* dilakukan pada 15 skenario yang mencakup kasus dasar, hajb, 'aul, radd, tashih, kasus khusus (umariyyah, musyarakah, akdariyyah), munasakhat, dzawil arham, pergantian madzhab, konsistensi angka antar-representasi, dan masukan yang tidak lengkap. Seluruh skenario memberikan hasil sesuai harapan **[CONTOH]**. Hasil ini didukung uji otomatis yang dijalankan setiap kali kode berubah.

#### 4.3.5 Validasi ahli

Hasil validasi materi dan media disajikan pada Tabel 8.

**Tabel 8.** Hasil validasi ahli **[CONTOH]**

| Validasi | Aspek | Skor | Kategori |
|---|---|---|---|
| Materi | Ketepatan hukum | 92,5% | Sangat layak |
| | Ketepatan rujukan | 90,0% | Sangat layak |
| | Kelengkapan | 85,0% | Sangat layak |
| | Keruntutan langkah | 92,5% | Sangat layak |
| | Kejelasan bahasa | 83,3% | Sangat layak |
| | Kesesuaian latihan | 90,0% | Sangat layak |
| | **Rata-rata materi** | **89,3%** | **Sangat layak** |
| Media | Tampilan | 87,5% | Sangat layak |
| | Navigasi | 83,3% | Sangat layak |
| | Interaktivitas | 92,5% | Sangat layak |
| | Konsistensi antar-representasi | 90,0% | Sangat layak |
| | Kinerja | 85,0% | Sangat layak |
| | Kemudahan akses | 80,0% | Layak |
| | **Rata-rata media** | **86,5%** | **Sangat layak** |

Validator memberikan beberapa masukan, yang ditindaklanjuti sebelum uji coba (Tabel 9).

**Tabel 9.** Revisi berdasarkan masukan validator **[CONTOH]**

| Masukan | Perbaikan |
|---|---|
| Istilah fikih tertentu perlu penjelasan bagi pemula | Ditambahkan glosarium yang muncul saat istilah diketuk |
| Tombol perbandingan madzhab kurang terlihat | Tautan dipindahkan ke dekat tabel hasil |
| Teks terlalu kecil di layar HP | Ukuran huruf dasar diperbesar |
| Latihan perlu bantuan bertahap | Ditambahkan petunjuk bertingkat sebelum jawaban dibuka |

### 4.4 Implementation: respon mahasiswa

Uji coba dilakukan dalam satu sesi 90 menit **[CONTOH]**. Mahasiswa diminta mengerjakan tiga tugas: menghitung satu kasus sederhana, melakukan eksperimen hajb dan 'aul, lalu mengerjakan tiga soal latihan. Setelah itu mahasiswa mengisi angket respon. Hasilnya disajikan pada Tabel 10.

**Tabel 10.** Respon mahasiswa **[CONTOH]**

| Aspek | Skor | Kategori |
|---|---|---|
| Kemudahan penggunaan | 85,3% | Sangat baik |
| Kepraktisan | 84,0% | Sangat baik |
| Kemenarikan | 86,7% | Sangat baik |
| Bantuan memahami konsep | 90,2% | Sangat baik |
| Minat memakai kembali | 89,3% | Sangat baik |
| **Rata-rata** | **87,1%** | **Sangat baik** |

Pada aspek bantuan memahami konsep, butir dengan skor tertinggi adalah "pohon silsilah membantu saya memahami siapa yang terhalang" (93,3%) dan "penjelasan langkah demi langkah membantu saya memahami 'aul" (91,3%) **[CONTOH]**. Beberapa komentar mahasiswa mewakili kecenderungan ini, misalnya: "Baru kali ini saya paham kenapa ibu tetap seperenam walaupun saudaranya terhalang" dan "Saya jadi berani mencoba-coba kasus sendiri" **[CONTOH]**. Komentar kritis terutama terkait banyaknya informasi pada layar hasil dan keinginan agar tersedia lebih banyak contoh kasus munasakhat **[CONTOH]**.

> **[Gambar 5]** Grafik batang skor respon mahasiswa per aspek.

### 4.5 Evaluation: revisi akhir

Berdasarkan komentar mahasiswa, dilakukan dua revisi akhir **[CONTOH]**: (1) bagian-bagian layar hasil yang tidak relevan dengan kasus tidak lagi ditampilkan, sehingga layar lebih ringkas; dan (2) ditambahkan contoh kasus munasakhat siap pakai. Dengan skor seluruh aspek di atas 61%, ARIF Waris dinyatakan layak digunakan.

---

## 5. Pembahasan

Hasil validasi menunjukkan bahwa ARIF Waris sangat layak dari sisi materi maupun media. Skor tertinggi pada validasi materi ada pada aspek ketepatan hukum dan keruntutan langkah **[CONTOH]**. Hal ini dapat dijelaskan oleh cara aplikasi dibangun. Setiap keputusan hukum dalam mesin hitung diturunkan dari basis pengetahuan fikih dan disertai rujukan, sehingga validator dapat mencocokkan langkah aplikasi dengan kitab rujukan. Tahapan perhitungan juga mengikuti urutan baku faraidh, sehingga penjelasan yang ditampilkan runtut dengan sendirinya. Aspek dengan skor terendah adalah kejelasan bahasa **[CONTOH]**, terutama bagi pengguna yang belum akrab dengan istilah fikih. Temuan ini wajar mengingat istilah faraidh banyak berasal dari bahasa Arab, dan sudah ditindaklanjuti dengan glosarium.

Pada validasi media, interaktivitas dan konsistensi antar-representasi memperoleh skor tertinggi **[CONTOH]**. Kedua aspek ini justru merupakan inti rancangan ARIF Waris. Konsistensi antar-representasi tidak dicapai dengan memeriksa setiap tampilan satu per satu, tetapi karena semua representasi dibaca dari satu jejak perhitungan yang sama. Ini menjawab peringatan Ainsworth (2006) bahwa representasi ganda sering gagal karena pelajar tidak dapat menghubungkannya. Ketika angka di pohon, tabel, dan penjelasan selalu sama, pelajar dapat berpindah antar-representasi tanpa kebingungan.

Respon mahasiswa memperkuat temuan ini. Aspek bantuan memahami konsep memperoleh skor tertinggi **[CONTOH]**, dan butir-butir teratasnya menunjukkan pola yang sesuai dengan fungsi DeFT. Pohon silsilah paling membantu memahami hajb, karena hajb pada dasarnya adalah persoalan hubungan kekerabatan: siapa lebih dekat dan siapa terhalang olehnya. Ini fungsi *melengkapi*: pohon menyajikan informasi yang sulit dibaca dari tabel. Penjelasan langkah demi langkah paling membantu memahami 'aul, karena 'aul adalah persoalan proses: mengapa asal masalah berubah. Penjelasan ini *membatasi tafsir* tabel faraidh, sehingga pelajar tidak sekadar melihat angka 7 atau 10, tetapi memahami asal-usulnya.

Perbedaan antara laboratorium dan kalkulator terlihat paling jelas pada kedua eksperimen. Kalkulator biasa akan memberikan hasil akhir yang sama dengan ARIF Waris untuk kasus hajb di atas. Namun, kalkulator tidak menunjukkan bahwa bagian ibu tetap 1/6 walaupun saudara terhalang, dan tidak menjelaskan mengapa. Dalam ARIF Waris, pelajar menemukan sendiri hal ini dengan mengubah satu ahli waris lalu membandingkan kondisi sebelum dan sesudahnya. Pada eksperimen 'aul, pelajar melihat asal masalah naik setahap demi setahap dan dapat mengaitkannya dengan berkurangnya nilai riil bagian suami. Komentar mahasiswa yang menyatakan "berani mencoba-coba kasus sendiri" **[CONTOH]** menunjukkan bahwa aplikasi mendorong sikap bereksperimen, bukan sekadar menyalin jawaban. Pola ini sejalan dengan temuan penelitian laboratorium virtual di bidang sains (de Jong dkk., 2013)‡.

Dibandingkan penelitian terdahulu (Tabel 2), ARIF Waris memiliki tiga perbedaan utama. Pertama, kalkulator dan sistem pakar sebelumnya (Minarni dkk., 2017; Zufria & Azhari, 2017; Harmen dkk., 2019) berfokus pada hasil akhir, sedangkan ARIF Waris berfokus pada proses dan alasan. Kedua, media faraidh sebelumnya umumnya menyasar siswa madrasah dengan kasus dasar, sedangkan ARIF Waris menyasar mahasiswa dan mencakup kasus kompleks. Ketiga, ARIF Waris menampilkan perbedaan madzhab berdampingan. Bagi mahasiswa hukum keluarga Islam, fitur ini penting karena praktik waris di masyarakat tidak selalu mengikuti satu madzhab. Di sisi lain, pendekatan algoritmik terbaru (Hantanty dkk., 2026) menunjukkan bahwa faraidh dapat dirumuskan secara formal. ARIF Waris melangkah lebih jauh dengan mewujudkan rumusan tersebut sebagai media belajar yang dapat dipakai dan dievaluasi.

Penelitian ini juga menemukan beberapa kelemahan. Mahasiswa menilai layar hasil terlalu padat **[CONTOH]**, yang menunjukkan bahwa banyaknya representasi dapat menambah beban kognitif bila tidak diatur. Hal ini sesuai dengan peringatan dalam kerangka DeFT bahwa terlalu banyak representasi justru dapat membebani pelajar. Revisi akhir menanggapinya dengan hanya menampilkan bagian yang relevan dengan kasus. Selain itu, permintaan contoh munasakhat menunjukkan bahwa kasus berlapis tetap menjadi kebutuhan yang besar dan perlu dikembangkan lebih lanjut.

---

## 6. Kesimpulan

Penelitian ini telah mengembangkan ARIF Waris sebagai laboratorium faraidh multi-representasi melalui model ADDIE. ARIF Waris menampilkan satu kasus waris dalam lima representasi yang tersinkron (pohon silsilah, tabel faraidh, langkah demi langkah, perbandingan madzhab, dan latihan) dan memungkinkan pengguna bereksperimen dengan susunan ahli waris. Menurut ahli materi dan ahli media, ARIF Waris berkategori sangat layak dengan skor 89,3% dan 86,5% **[CONTOH]**. Respon mahasiswa berkategori sangat baik dengan skor 87,1% **[CONTOH]**, dan aspek yang paling dihargai adalah bantuan memahami konsep, terutama melalui pohon silsilah dan penjelasan langkah demi langkah.

Penelitian ini memiliki beberapa keterbatasan. Uji coba dilakukan di satu perguruan tinggi dengan jumlah responden terbatas. Penelitian ini mengukur kelayakan dan respon, belum mengukur efektivitas terhadap hasil belajar karena tidak menggunakan kelompok kontrol. Pendapat madzhab Hanbali, Hanafi, dan Maliki dalam aplikasi bersumber dari kitab sekunder, sedangkan madzhab Syafi'i sebagai pendapat bawaan telah dicocokkan dengan sumber primer.

Penelitian selanjutnya disarankan untuk menguji efektivitas ARIF Waris terhadap hasil belajar dengan desain *pretest-posttest* dan kelompok kontrol. Pengembangan berikutnya meliputi asisten berbasis kecerdasan buatan yang dapat mengubah cerita keluarga dalam bahasa sehari-hari menjadi kasus waris, serta fitur kelas yang memudahkan dosen memakai ARIF Waris dalam perkuliahan.

---

## Daftar Pustaka

> Format APA 7. Tanda ‡ = rujukan rekaan/penanda tempat, wajib diganti. Tanpa tanda = sudah ditemukan saat riset.

- Ainsworth, S. (2006). DeFT: A conceptual framework for considering learning with multiple representations. *Learning and Instruction, 16*(3), 183–198.
- Branch, R. M. (2009). *Instructional design: The ADDIE approach*. Springer. ‡ *(cek edisi)*
- de Jong, T., Linn, M. C., & Zacharia, Z. C. (2013). Physical and virtual laboratories in science and engineering education. *Science, 340*(6130), 305–308. ‡ *(cek)*
- Hantanty, I. N. T., Meilani, A., Anis, M., & Prayitno, T. (2026). A modular algorithmic framework for Islamic inheritance: Integrating formal fiqh principles with edge case calculation. *Al-Kharaj: Journal of Islamic Economic and Business, 8*(1).
- Harmen, dkk. (2019). [Judul aplikasi perhitungan pembagian waris berbasis web]. *JURIKOM (Jurnal Riset Komputer), 6*(5).
- Hidayat, R., & Lestari, D. (2021). Analisis kesulitan mahasiswa dalam menyelesaikan soal fiqh mawaris. *Jurnal …*. ‡
- Minarni, D., dkk. (2017). [Aplikasi sistem pakar pembagian waris berbasis web dengan forward chaining]. *JOIN (Jurnal Online Informatika), 2*(2).
- Nurhaliza, S. (2022). Kesalahan konseptual dan prosedural dalam perhitungan waris Islam. *Jurnal …*. ‡
- Putri, A., & Santoso, B. (2020). Pengaruh laboratorium virtual terhadap pemahaman konsep mahasiswa. *Jurnal …*. ‡
- Rahman, A. (2019). Penyelesaian sengketa waris di pengadilan agama. *Jurnal …*. ‡
- Riduwan. (2015). *Skala pengukuran variabel-variabel penelitian*. Alfabeta. ‡ *(cek edisi)*
- Sugiyono. (2019). *Metode penelitian dan pengembangan (Research and Development)*. Alfabeta. ‡ *(cek edisi)*
- Tadabbur. (2025). [Pengembangan video pembelajaran mawaris kelas XII MAN 2 Banda Aceh]. *Tadabbur, 7*(1).
- Tarbawiyah. (2025). [Aplikasi i-Waris di MA Raudhatul Muta'allimin]. *Tarbawiyah, 9*(2).
- Van Labeke, N., & Ainsworth, S. (2001). Applying the DeFT framework to the design of multi-representational instructional simulations. *Proceedings of AIED 2001*. *(cek tahun)*
- Zufria, I., & Azhari, M. H. (2017). [Aplikasi perhitungan faroidh berbasis web]. *Query: Jurnal Sistem Informasi*.

---

## Catatan untuk tim (hapus sebelum dikirim)

Supaya pengambilan data semudah mungkin:

| Yang dibutuhkan | Cara paling ringan |
|---|---|
| Analisis kebutuhan | Wawancara 2 dosen (±20 menit, boleh daring) + angket kebutuhan Google Form ke kelas yang sama dengan uji coba |
| Uji fungsi | Ambil 15 kasus dari KB bab 16; cukup catat "sesuai/tidak". Uji otomatis sudah ada di repo |
| Validasi materi | 2 dosen fiqh mawaris; kirim tautan aplikasi + lembar validasi; beri 1 minggu |
| Validasi media | 2 dosen TI/teknologi pendidikan; cara sama |
| Uji coba (UT) | 1 sesi kelas ±90 menit: 3 tugas (kasus sederhana, eksperimen hajb & 'aul, 3 soal latihan), lalu angket Google Form. Tidak perlu pre/post-test |
| Gambar | 5 tangkapan layar: lima representasi, hajb sebelum/sesudah, 'aul langkah 1 & 4, grafik respon |
| Rujukan | Ganti semua ‡; baca utuh rujukan Tabel 2 untuk mengisi kolom "?" |
