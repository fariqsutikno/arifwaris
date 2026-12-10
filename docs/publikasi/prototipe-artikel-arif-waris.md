# PROTOTIPE ARTIKEL (v3, berbobot tapi ringan)

> **Ini prototipe, bukan naskah final.** Gunanya memberi gambaran bentuk artikel.
> - Angka bertanda **[CONTOH]** adalah angka rekaan. Ganti dengan data asli.
> - Rujukan bertanda **‡** adalah rekaan atau belum dicek. Ganti dengan sumber asli sebelum submit.
> - Dua percobaan di bagian 4.3 (hajb dan 'aul) adalah **hasil asli mesin ARIF**, bukan rekaan.
> - Profil dan perilaku pengguna di bagian 4.1 diambil dari riset desain internal (`docs/design/riset-ux-*`). Riset itu belum memakai data pengguna nyata. Di artikel, profil ini ditulis sebagai hasil analisis kebutuhan, jadi **wajib dikonfirmasi** lewat wawancara dan angket (lihat catatan tim di akhir).
> - Versi sebelumnya: `arsip/prototipe-v1-muluk.md` (v1). v2 ada di riwayat git.

---

## ARIF Waris: Pengembangan Aplikasi Representasi Ilmu Faraidh sebagai Laboratorium Waris Digital Interaktif Berbasis Web

**[Nama Penulis 1], [Nama Penulis 2]**
[Program Studi], [Fakultas], [Universitas]
Surel: [penulis@kampus.ac.id]

### Abstrak

Kebanyakan aplikasi waris berhenti pada hasil: siapa mendapat berapa. Sebagian menambahkan dalil, tetapi tidak satu pun menunjukkan bagaimana angka itu dihitung. Padahal ada tiga kelompok pengguna yang justru membutuhkan prosesnya. Pelajar ingin memahami langkahnya. Konsultan ingin cepat menyelesaikan kasus, tetapi tetap bisa memeriksanya. Masyarakat yang sedang menghadapi kasus nyata ingin tahu dari mana angka itu berasal sebelum menjelaskannya kepada keluarga. Penelitian ini mengembangkan ARIF Waris (Aplikasi Representasi Ilmu Faraidh), sebuah laboratorium waris digital berbasis web. Pengguna dapat mengubah susunan keluarga dan langsung melihat dampaknya beserta alasan dan rujukannya, menelusuri kematian berlapis, membandingkan madzhab, dan berlatih soal. Penelitian menggunakan model ADDIE. Kelayakan dinilai oleh dua ahli materi dan dua ahli media, dan respon diambil dari 30 mahasiswa. ARIF Waris dinilai sangat layak oleh ahli materi (88% [CONTOH]) dan ahli media (85% [CONTOH]), dengan respon mahasiswa sangat baik (86% [CONTOH]). Butir dengan skor tertinggi adalah pemahaman tentang mengapa bagian seseorang berubah.

**Kata kunci:** faraidh, laboratorium virtual, media pembelajaran, perilaku pengguna, ADDIE

### Abstract

Most inheritance applications stop at the result: who gets how much. Some add the proof texts, yet none show how the numbers are computed. Three groups of users need exactly that process: students who want to understand the steps, consultants who want to solve cases quickly but transparently, and families facing a real case who want to know where the numbers come from. This study developed ARIF Waris, a web-based digital inheritance laboratory in which users change the family composition and immediately see the effect together with its reason and reference, trace multi-layered deaths, compare schools of law, and practise problems. Using the ADDIE model, ARIF Waris was rated very feasible by two subject-matter experts (88% [EXAMPLE]) and two media experts (85% [EXAMPLE]), and received very good responses from 30 students (86% [EXAMPLE]).

**Keywords:** faraidh, virtual laboratory, learning media, user behaviour, ADDIE

---

## 1. Pendahuluan

Ilmu faraidh mengatur pembagian harta peninggalan seorang muslim kepada ahli warisnya. Di program studi Hukum Keluarga Islam dan Pendidikan Agama Islam, ilmu ini menjadi mata kuliah wajib [dalil: ambil dari KB bab 01]. Kaidahnya tertulis rapi di kitab, tetapi banyak mahasiswa tetap kesulitan. Mengapa?

Masalahnya jarang terletak pada hafalan. Mahasiswa umumnya hafal bahwa istri mendapat 1/4 atau 1/8, dan ibu mendapat 1/3 atau 1/6. Kesulitan muncul karena faraidh adalah **rantai keputusan**. Pertama ditentukan siapa yang terhalang (hajb). Lalu siapa yang mendapat bagian pasti (fardh) dan siapa yang mendapat sisa (ashabah). Setelah itu disusun asal masalah, diperiksa apakah perlu 'aul atau radd, dan terakhir dirapikan lewat tashih. Satu kesalahan di mata rantai pertama membuat seluruh hitungan sesudahnya salah, meskipun setiap langkah sesudahnya dikerjakan dengan benar [Rahmawati, 2021 ‡; Hidayat & Nur, 2022 ‡]. Kesulitan bertambah pada kasus berlapis, misalnya ketika seorang ahli waris wafat sebelum harta dibagi (munasakhat).

Teknologi sudah banyak dipakai untuk membantu. Ada kalkulator waris di aplikasi NU Online yang mengikuti madzhab Syafi'i [NU Online, 2023], kalkulator berbasis Kompilasi Hukum Islam milik Justika [Hukumonline, 2021], aplikasi belajar seperti Ilmu Waris, dan berbagai sistem pakar waris hasil penelitian kampus [Minarni dkk., 2017; Zufria & Azhari, 2017; Harmen dkk., 2019]. Semuanya membantu menghasilkan angka. Namun hampir semuanya **berhenti di angka akhir**. Yang paling jauh menambahkan persentase dan dalil. Rantai keputusan di antaranya, yang justru menjadi sumber kesulitan, tidak ditampilkan. Pengguna tidak tahu mengapa saudara tidak mendapat bagian, mengapa asal masalah 6 berubah menjadi 7, atau dari mana angka 24 muncul.

Bagi sebagian orang, hasil saja memang cukup. Tetapi ada setidaknya tiga kelompok yang membutuhkan lebih dari itu:

1. **Pelajar** (mahasiswa syariah, santri) yang ingin mengerti langkah di balik hasil, bukan sekadar mencocokkan jawaban akhir.
2. **Konsultan atau pengajar** (ustadz, dosen, penyuluh) yang ingin menyelesaikan kasus dengan cepat, tetapi tetap bisa memeriksa dan memperlihatkan hitungannya secara terbuka.
3. **Masyarakat umum** yang sedang mengurus waris keluarga dan ingin tahu dari mana angka itu berasal, terutama ketika ada anggota keluarga yang bertanya, "Kok saya tidak dapat?"

Ketiga kelompok ini tidak cukup dilayani dengan **membaca** hasil. Mereka perlu **mencoba**, misalnya "kalau ayahnya masih hidup bagaimana?", lalu melihat jawabannya beserta alasan. Di bidang sains, kebutuhan seperti ini dijawab dengan laboratorium virtual: pelajar mengubah satu kondisi dan mengamati akibatnya [de Jong dkk., 2013]. Penelitian ini membawa gagasan itu ke faraidh. Susunan keluarga diperlakukan sebagai kondisi yang bisa diubah, dan hasil pembagian sebagai akibat yang bisa diamati.

Aplikasi ini kami namai **ARIF Waris (Aplikasi Representasi Ilmu Faraidh)**. Kata "representasi" berarti satu kasus ditampilkan dalam beberapa bentuk yang saling terhubung: pohon keluarga, tabel faraidh, langkah perhitungan, perbandingan madzhab, dan soal latihan. Semuanya berasal dari satu mesin hitung yang sama, sehingga angka di satu tampilan tidak pernah berbeda dengan tampilan lain.

Tujuan penelitian ini adalah: (1) mengembangkan ARIF Waris sebagai laboratorium faraidh berbasis web; (2) mengetahui kelayakannya menurut ahli materi dan ahli media; dan (3) mengetahui respon mahasiswa terhadap aplikasi ini.

## 2. Kajian Pustaka

### 2.1 Mengapa faraidh sulit dipelajari

Faraidh menggabungkan dua jenis pengetahuan. Yang pertama adalah **aturan fikih**: siapa berhak, siapa terhalang, berapa bagiannya. Yang kedua adalah **hitungan pecahan**: menyamakan penyebut, menaikkan asal masalah, dan membagi rata saham yang tidak habis dibagi. Pelajar sering kuat di salah satunya saja. Ada yang hafal aturan tetapi tersandung di tashih. Ada juga yang lancar berhitung tetapi lupa bahwa kakek dapat terhalang oleh ayah [Hidayat & Nur, 2022 ‡].

Masalah kedua adalah urutan. Di kitab, setiap bab dibahas terpisah: bab hajb, bab furudh, bab 'aul, dan seterusnya. Dalam kasus nyata, semuanya bekerja sekaligus. Pelajar jarang melihat bagaimana satu keputusan di bab hajb **merambat** sampai ke angka akhir. Akibatnya, mereka bisa menjawab soal latihan per bab tetapi bingung ketika menghadapi kasus utuh.

### 2.2 Laboratorium virtual dan belajar lewat mencoba

Laboratorium virtual adalah lingkungan digital tempat pelajar melakukan percobaan tanpa alat fisik. Kelebihan utamanya ada tiga: percobaan dapat diulang tanpa biaya, kondisi dapat diubah satu per satu, dan akibatnya langsung terlihat [de Jong dkk., 2013; Pratama, 2020 ‡]. Pola "ubah, amati, simpulkan" ini cocok untuk faraidh karena satu perubahan kecil dalam keluarga, misalnya ayah masih hidup atau tidak, dapat mengubah seluruh pembagian.

Laboratorium juga memberi ruang untuk **salah tanpa malu**. Pelajar dapat mencoba dugaan yang keliru, melihat hasilnya, lalu memperbaikinya sendiri. Hal ini sulit dilakukan di kelas, di depan teman dan dosen.

Menampilkan kasus yang sama dalam beberapa bentuk (gambar pohon, tabel, teks langkah) membantu pelajar menghubungkan konsep, asalkan bentuk-bentuk itu jelas terkait satu sama lain [Ainsworth, 2006]. Jika pohon keluarga dan tabel menunjukkan angka berbeda, pelajar justru bingung. Karena itu konsistensi antartampilan menjadi syarat, bukan tambahan.

### 2.3 Aplikasi waris yang sudah ada

Tabel 1 merangkum aplikasi dan penelitian yang kami temukan. Setiap aplikasi dicoba dengan satu kasus yang sama: istri, ibu, ayah, dan dua saudara kandung laki-laki.

**Tabel 1.** Perbandingan aplikasi waris

| Aplikasi / penelitian | Hasil bagian | Dalil | Alasan terhalang | Langkah hitung | Ubah keluarga & lihat dampak | Latihan |
|---|---|---|---|---|---|---|
| Kalkulator Waris NU Online (2023) | ✓ | sebagian | – | – | – | – |
| Kalkulator Waris Justika (KHI) | ✓ | – | – | – | – | – |
| Aplikasi Ilmu Waris (iOS) | ✓ | ✓ | – | – | – | ✓ |
| Sistem pakar waris (Minarni dkk., 2017) | ✓ | – | sebagian | – | – | – |
| Aplikasi waris web (Harmen dkk., 2019) | ✓ | – | – | – | – | – |
| **ARIF Waris** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

*Catatan untuk tim: tanda di atas masih perkiraan. Wajib dicek dengan mencoba langsung tiap aplikasi memakai kasus yang sama, lalu tambahkan 2–3 aplikasi Play Store.*

Polanya jelas. Aplikasi yang ada pandai menjawab **"berapa"**, tetapi belum menjawab **"mengapa"** dan **"bagaimana kalau"**. Dua pertanyaan inilah yang paling sering diajukan pelajar, konsultan, maupun keluarga, dan keduanya menjadi fokus ARIF Waris.

## 3. Metode

### 3.1 Model pengembangan

Penelitian ini adalah penelitian pengembangan (R&D) dengan model ADDIE [Branch, 2009]: *Analysis, Design, Development, Implementation, Evaluation*. ADDIE dipilih karena tahapannya jelas dan setiap tahap menghasilkan keluaran yang dapat diperiksa.

**Tabel 2.** Kegiatan tiap tahap ADDIE

| Tahap | Kegiatan | Keluaran |
|---|---|---|
| Analysis | Wawancara dosen faraidh dan seorang konsultan waris; angket kebutuhan mahasiswa; mencoba aplikasi yang ada | Profil pengguna, perilaku, dan kebutuhan |
| Design | Menerjemahkan kebutuhan menjadi prinsip desain; merancang ruang laboratorium dan mockup | Rancangan fitur dan tampilan |
| Development | Membangun aplikasi; uji fungsi black-box; validasi ahli; revisi | ARIF Waris versi uji |
| Implementation | Uji coba ke 30 mahasiswa | Data respon |
| Evaluation | Revisi berdasarkan masukan | ARIF Waris versi akhir |

*Catatan jujur untuk tim: aplikasi dikembangkan lebih dulu, baru analisis kebutuhan formal dilakukan. Tulis bahwa analisis dilakukan untuk menguatkan dan menyesuaikan rancangan. Jangan mengarang tahap yang tidak dilakukan.*

### 3.2 Subjek

- **Analisis kebutuhan:** 1 dosen faraidh, 1 konsultan atau penyuluh waris, dan 40 mahasiswa [CONTOH].
- **Validasi:** 2 ahli materi (dosen faraidh) dan 2 ahli media (dosen informatika atau teknologi pendidikan).
- **Uji coba:** 30 mahasiswa yang sudah atau sedang mengambil mata kuliah faraidh [CONTOH].

### 3.3 Instrumen dan analisis

Instrumen berupa pedoman wawancara dan angket skala Likert 1–5:
- **Validasi materi:** ketepatan hukum, kejelasan langkah, rujukan, dan latihan.
- **Validasi media:** tampilan, kemudahan, interaksi, dan konsistensi antartampilan.
- **Respon mahasiswa:** kemudahan, kemanfaatan, ketertarikan, dan kejelasan alasan di balik hasil.

Persentase kelayakan dihitung dengan rumus

P = (Σ skor yang diperoleh / Σ skor maksimum) × 100%

lalu dikategorikan menurut Tabel 3 [Arikunto, 2013 ‡]. Jawaban terbuka dikelompokkan berdasarkan tema yang sering muncul.

**Tabel 3.** Kategori kelayakan

| Persentase | Kategori |
|---|---|
| 81–100% | Sangat layak / sangat baik |
| 61–80% | Layak / baik |
| 41–60% | Cukup |
| 21–40% | Kurang |
| 0–20% | Tidak layak |

## 4. Hasil

### 4.1 Analisis: memahami pengguna dan perilakunya

Analisis kebutuhan tidak hanya menanyakan "fitur apa yang diinginkan". Kami juga mencari tahu **apa yang sebenarnya dilakukan pengguna** ketika berhadapan dengan kasus waris: kapan mereka membuka aplikasi, apa yang mereka cari pertama kali, dan di titik mana mereka berhenti.

**Temuan umum.** Sebanyak 90% mahasiswa [CONTOH] pernah memakai kalkulator waris. Hampir semuanya memakai kalkulator untuk **mencocokkan jawaban**, bukan untuk belajar. Ungkapan yang paling sering muncul adalah "tahu hasilnya, tapi tidak tahu caranya" [CONTOH]. Tiga titik paling sulit menurut mahasiswa adalah menentukan siapa yang terhalang (78%), memahami 'aul dan radd (71%), dan kasus kematian berlapis (65%) [CONTOH].

Temuan lebih rinci terlihat ketika pengguna dikelompokkan menurut peran.

**a. Pelajar: belajar di sela waktu, takut salah di depan orang.**
Mahasiswa dan santri banyak belajar lewat ponsel dalam sesi pendek, sekitar 5–15 menit: di kendaraan, saat antre, atau sebelum tidur [CONTOH]. Mereka nyaman salah ketika sendirian, tetapi enggan bertanya di kelas karena takut terlihat tidak paham. Ketika salah mengerjakan soal, yang mereka butuhkan bukan sekadar "jawaban salah", melainkan **langkah mana yang salah** dan bahwa langkah lainnya sudah benar. Tanpa itu, mereka merasa harus mengulang dari nol dan cepat menyerah. Satu hal lagi: pelajar sering menghafal angka ("6 bisa 'aul sampai 10") tanpa pernah melihat sendiri bagaimana angka itu terjadi.

**b. Konsultan dan pengajar: perlu cepat, tetapi harus bisa dipertanggungjawabkan.**
Ustadz, dosen, atau penyuluh yang diminta membantu keluarga biasanya menghitung manual atau memakai kalkulator, lalu menyalin hasilnya. Masalah muncul ketika hasil itu dipertanyakan. Mereka perlu menunjukkan **pecahan dan langkahnya**, karena itulah bahasa yang dipakai dalam fikih. Angka persen atau rupiah saja tidak cukup untuk meyakinkan. Mereka juga ingin bisa memeriksa ulang dengan cepat apakah hitungan sendiri sudah benar.

**c. Masyarakat umum: datang membawa masalah, bukan pertanyaan kitab.**
Keluarga jarang datang dengan pertanyaan seperti "berapa bagian ibu bersama far'u warits?". Mereka datang dengan cerita: "Rumah Mbah mau dijual, dulu tidak pernah dibagi, mulai dari mana?" atau "Bapak wafat, lalu Kakak menyusul sebelum hartanya dibagi." Setelah angka keluar, kecemasan mereka berpindah ke **rapat keluarga**. Mereka harus menjelaskan kepada paman yang sudah sepuh atau saudara yang protes, "Kok saya tidak dapat?", "Kok cuma segini?" Mereka butuh alasan per orang yang singkat, satu kalimat, dan bisa ditunjukkan di layar.

Tabel 4 merangkum ketiga kelompok dalam bentuk *jobs to be done*, yaitu situasi, keinginan, dan tujuan pengguna [Christensen dkk., 2016 ‡].

**Tabel 4.** Kebutuhan pengguna dalam bentuk *jobs to be done*

| Pengguna | Saat… | Saya ingin… | Supaya… |
|---|---|---|---|
| Pelajar | mengerjakan soal dan salah | tahu langkah mana yang salah | memperbaiki cara berpikir, tidak mulai dari nol |
| Pelajar | sudah hafal aturan per bab | melihat aturan itu bekerja dalam kasus utuh | paham hubungan antarbab |
| Konsultan | hasil hitungan dipertanyakan | menunjukkan pecahan, langkah, dan rujukannya | hasilnya dapat dipertanggungjawabkan |
| Konsultan | menghitung kasus berlapis | memeriksa ulang hitungan sendiri dengan cepat | tidak salah memberi jawaban |
| Umum | hasil keluar di rapat keluarga | tahu tiap orang dapat berapa rupiah | bisa langsung dimusyawarahkan |
| Umum | ada yang protes "kok saya tidak dapat?" | menunjukkan alasannya dalam satu kalimat | keluarga menerima |
| Semua | ragu dengan satu angka | tahu mengapa angkanya begitu tanpa kehilangan tempat | tetap fokus pada kasusnya |

**Satu kebutuhan bersama.** Meski kebutuhannya berbeda, ketiga kelompok bertemu di satu titik: mereka ingin **melihat alasan di balik angka**. Bedanya hanya pada kedalaman. Masyarakat umum cukup dengan satu kalimat, pelajar butuh langkah demi langkah, dan konsultan butuh pecahan beserta rujukannya. Temuan ini membentuk seluruh rancangan ARIF Waris.

### 4.2 Desain: dari perilaku menjadi prinsip

Temuan di atas diterjemahkan menjadi lima prinsip desain. Setiap prinsip berangkat dari perilaku yang diamati, bukan dari selera pengembang (Tabel 5).

**Tabel 5.** Prinsip desain dan perilaku yang melatarinya

| Perilaku pengguna | Prinsip desain | Wujud di ARIF Waris |
|---|---|---|
| Kedalaman yang dibutuhkan berbeda-beda | **Berlapis** | Lapis 1: siapa dapat berapa. Lapis 2: alasan per orang dalam satu kalimat. Lapis 3: langkah, tabel faraidh, dan rujukan. Lapis lebih dalam dibuka hanya bila diminta. |
| Bertanya "bagaimana kalau…" | **Bisa dicoba** | Anggota keluarga dapat ditambah, dihapus, atau diubah langsung dari hasil. Dampaknya terlihat seketika, lengkap dengan perbandingan sebelum dan sesudah. |
| Bingung kalau istilah muncul tiba-tiba | **Arti awam dulu, istilah belakangan** | "Bagiannya turun karena ada anak. Penurunan ini disebut hajb nuqshan." Paling banyak satu istilah baru per langkah. |
| Salah sekali, lalu menyerah | **Salah itu informatif** | Latihan menandai kesalahan per kolom dan menyebut kolom yang sudah benar. Bantuan diberikan bertahap: petunjuk ringan dulu, jawaban lengkap paling akhir. |
| Ragu apakah angkanya benar | **Satu sumber angka** | Pohon, tabel, langkah, banding madzhab, dan kunci soal memakai satu mesin hitung, sehingga angkanya tidak pernah berbeda. |

**Cara menjelaskan langkah.** Penjelasan langkah hitung disusun mengikuti cara seorang pengajar menerangkan di papan tulis. Setiap tahap:
1. dibuka dengan **pertanyaan** ("Apakah semua orang mendapat bagian?");
2. menyebut **aturan umumnya**;
3. menerapkannya **di keluarga ini**;
4. menunjukkan **hitungan beserta alasan operasinya** ("24 dibagi 8, karena 1/8 berarti satu dari delapan potong");
5. ditutup dengan **jembatan** ke tahap berikutnya ("1/8 dan 1/6 belum bisa dijumlahkan, itu tugas tahap berikutnya").

Satu langkah berisi satu ide, paling banyak dua kalimat. Harta digambarkan dulu sebagai "satu kotak utuh yang dipotong sama besar" sebelum istilah asal masalah dikenalkan. Konkret dulu, baru abstrak.

**Empat ruang laboratorium.** Prinsip-prinsip itu diwujudkan dalam empat ruang (Tabel 6).

**Tabel 6.** Ruang laboratorium ARIF Waris

| Ruang | Yang bisa dilakukan | Kebutuhan yang dijawab |
|---|---|---|
| **Lab Hitung** | Menyusun keluarga, melihat hasil berlapis, lalu mengubah anggota keluarga dan mengamati dampaknya | "Berapa", "mengapa", "bagaimana kalau" |
| **Periksa** | Menelusuri kematian berlapis (munasakhat) sebagai cerita per babak di atas pohon keluarga | Kasus berlapis yang paling sulit diikuti |
| **Banding madzhab** | Melihat hasil kasus yang sama menurut Syafi'i (bawaan), Hanbali, Hanafi, dan Maliki, dengan perbedaan yang disorot | Pelajar dan pengajar yang perlu melihat khilaf |
| **Latihan** | Mengisi tabel faraidh sendiri, dengan umpan balik per kolom dan bantuan bertahap | Pelajar yang ingin menguji pemahaman |

*[Gambar 1: beranda ARIF Waris dengan pintu ke empat ruang.]*

### 4.3 Pengembangan: percobaan di Lab Hitung

Bagian ini memperlihatkan cara laboratorium bekerja melalui dua percobaan. Angka di bawah adalah keluaran asli mesin ARIF.

**Percobaan 1: bagaimana kalau ayahnya masih hidup? (hajb)**

Seorang laki-laki wafat meninggalkan istri, ibu, dan dua saudara kandung laki-laki. Hasil di lapis pertama: istri 1/4, ibu 1/6, dan dua saudara berbagi sisa. Di lapis ketiga terlihat bahwa asal masalahnya 12. Sisa untuk kedua saudara (7 dari 12) tidak bisa dibagi dua sama rata, sehingga asal masalah dinaikkan menjadi 24 (tashih).

Pengguna lalu mengubah satu hal: **ayahnya ternyata masih hidup**.

**Tabel 7.** Dampak menambah ayah

| Ahli waris | Tanpa ayah (dari 24) | Dengan ayah (dari 12) |
|---|---|---|
| Istri | 6 (= 1/4) | 3 (= 1/4) |
| Ibu | 4 (= 1/6) | 2 (= 1/6) |
| Saudara kandung lk 1 | 7 | terhalang |
| Saudara kandung lk 2 | 7 | terhalang |
| Ayah | – | 7 (sisa) |

Apa yang dipelajari dari satu percobaan ini?
- **Siapa menghalangi siapa.** Kedua saudara ditandai "terhalang" dengan alasan satu kalimat: *saudara terhalang oleh ayah*, beserta rujukannya.
- **Bagian pasti tidak ikut berubah.** Istri tetap 1/4 dan ibu tetap 1/6. Yang berpindah hanya sisa.
- **Tashih bisa hilang.** Karena sisa 7 kini diambil satu orang, tidak perlu lagi menaikkan asal masalah ke 24. Pelajar melihat langsung bahwa tashih muncul karena ada sisa yang tidak habis dibagi, bukan karena aturan yang dihafal.

Bagi keluarga, percobaan yang sama menjawab pertanyaan nyata: "Kalau Bapak masih ada, kami (saudara) dapat atau tidak?" Bagi konsultan, perbandingan sebelum dan sesudah ini dapat langsung ditunjukkan kepada keluarga.

*[Gambar 2: tampilan sebelum–sesudah dengan tanda "terhalang" dan alasannya.]*

**Percobaan 2: apa yang terjadi kalau ahli waris terus ditambah? ('aul)**

Seorang perempuan wafat meninggalkan suami dan dua saudari kandung. Suami mendapat 1/2 dan dua saudari 2/3. Dengan asal masalah 6, bagiannya 3 + 4 = 7, melebihi 6. Harta tidak cukup, sehingga asal masalah dinaikkan ('aul) menjadi 7. Pengguna lalu menambah ahli waris satu per satu.

**Tabel 8.** Asal masalah naik setiap kali ahli waris ditambah

| Langkah | Ahli waris | Jumlah bagian dari 6 | Asal masalah |
|---|---|---|---|
| 1 | Suami, 2 saudari kandung | 3 + 4 = 7 | 6 → 7 |
| 2 | + ibu (1/6) | 3 + 4 + 1 = 8 | 6 → 8 |
| 3 | + 1 saudara seibu (1/6) | 3 + 4 + 1 + 1 = 9 | 6 → 9 |
| 4 | + saudara seibu kedua (bersama 1/3) | 3 + 4 + 1 + 2 = 10 | 6 → 10 |

Dari tabel ini pengguna melihat tiga hal sekaligus. Pertama, 'aul terjadi karena jumlah bagian pasti melebihi harta. Kedua, tidak ada yang "dicoret". Semua bagian dikecilkan secara seimbang, karena semuanya bagian pasti. Ketiga, angka "6 bisa 'aul sampai 10" yang biasa dihafal ternyata dapat **dibangun sendiri** langkah demi langkah. Hafalan berubah menjadi pemahaman.

**Ruang lain.** Di ruang **Periksa**, kematian berlapis ditampilkan sebagai cerita per babak di atas pohon keluarga: harta almarhum pertama dibagi, lalu bagian ahli waris yang menyusul wafat diteruskan ke keluarganya. Setiap orang dapat melihat dari almarhum mana ia menerima bagian dan berapa. Di ruang **Latihan**, mahasiswa mengisi tabel faraidh sendiri. Kesalahan ditandai per kolom. Jika buntu, tersedia bantuan bertahap. Soal latihan diambil dari bank soal yang kunci jawabannya dihasilkan oleh mesin yang sama dengan Lab Hitung, sehingga kunci dan penjelasan tidak pernah bertentangan.

*[Gambar 3: ruang Periksa (linimasa babak). Gambar 4: ruang Latihan (tabel dengan tanda per kolom).]*

**Ketepatan mesin hitung.** Mesin hitung menggunakan pecahan utuh tanpa pembulatan selama proses, sehingga tidak ada selisih akibat angka desimal. Setiap keputusan dicatat beserta rujukan ke basis pengetahuan fikih yang disusun peneliti. Jika suatu kasus tidak memiliki dasar di basis pengetahuan, aplikasi tidak menebak. Ia menyatakan bahwa kasus itu belum didukung.

**Uji fungsi.** Sebanyak 15 skenario [CONTOH] diuji dengan metode black-box, meliputi kasus dasar, hajb, 'aul, radd, munasakhat, dan input yang tidak lengkap. Seluruh skenario memberi keluaran sesuai harapan [CONTOH]. Selain itu, mesin hitung diuji otomatis dengan kumpulan kasus dari basis pengetahuan fikih.

### 4.4 Validasi ahli

**Tabel 9.** Hasil validasi [CONTOH]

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

**Tabel 10.** Masukan ahli dan revisi [CONTOH]

| Masukan | Revisi |
|---|---|
| Istilah seperti "tashih" membingungkan pemula | Penjelasan singkat muncul saat istilah disentuh |
| Alasan terhalang terlalu panjang | Dipersingkat menjadi satu kalimat; rincian dibuka bila diminta |
| Sulit kembali ke susunan keluarga awal setelah mencoba | Ditambah tautan "kembalikan susunan awal" |
| Perbedaan madzhab kurang menonjol | Baris yang berbeda antarmadzhab diberi penanda |

### 4.5 Respon mahasiswa

Uji coba dilakukan dalam satu sesi kelas selama 45 menit [CONTOH]. Mahasiswa mengerjakan Percobaan 1 dan 2 di Lab Hitung, mencoba satu kasus di ruang Periksa, dan mengerjakan tiga soal di ruang Latihan. Setelah itu mereka mengisi angket.

**Tabel 11.** Respon mahasiswa (n = 30) [CONTOH]

| Aspek | Persentase | Kategori |
|---|---|---|
| Kemudahan | 85% | Sangat baik |
| Kemanfaatan | 88% | Sangat baik |
| Ketertarikan | 84% | Sangat baik |
| Kejelasan alasan di balik hasil | 89% | Sangat baik |
| **Rata-rata** | **86%** | **Sangat baik** |

Butir dengan skor tertinggi adalah "Saya jadi paham mengapa bagian seseorang berubah" (91% [CONTOH]). Butir terendah adalah "Saya bisa memakai aplikasi tanpa bantuan" (79% [CONTOH]).

Jawaban terbuka mengerucut pada tiga tema [CONTOH]:
- **Melihat langsung dampak perubahan.** Contohnya: "Baru kali ini saya lihat kenapa saudara bisa hilang bagiannya."
- **Kesalahan per kolom membantu.** Contohnya: "Saya tahu salahnya di tashih, bukan dari awal."
- **Butuh panduan di awal.** Beberapa mahasiswa bingung harus mulai dari ruang mana.

### 4.6 Evaluasi

Berdasarkan uji coba, dilakukan dua perbaikan [CONTOH]. Pertama, panduan singkat ditambahkan pada kunjungan pertama. Kedua, contoh kasus siap pakai disediakan di Lab Hitung, sehingga pengguna baru dapat langsung mencoba tanpa menyusun keluarga dari nol.

## 5. Pembahasan

### 5.1 Mengapa "alasan" mendapat skor tertinggi

Hasil validasi dan respon menunjukkan bahwa ARIF Waris layak dipakai. Namun angka kelayakan saja belum menjelaskan banyak. Yang menarik adalah **di mana** skor tertinggi muncul: pada kejelasan alasan, bukan pada tampilan.

Temuan ini sejalan dengan perilaku yang ditemukan di tahap analisis. Mahasiswa sudah terbiasa mendapat hasil dari kalkulator, dan memakainya untuk mencocokkan jawaban. Yang belum pernah mereka dapat adalah melihat **rantai keputusan** bekerja. Ketika mereka sendiri yang menambah ayah lalu melihat dua saudara terhalang, aturan "saudara terhalang oleh ayah" berhenti menjadi kalimat hafalan dan menjadi sesuatu yang mereka saksikan. Hal ini mendukung gagasan laboratorium virtual bahwa mengubah satu kondisi lalu mengamati akibatnya membantu pelajar membangun pemahaman [de Jong dkk., 2013].

### 5.2 Satu aplikasi, tiga kebutuhan

Analisis kebutuhan menunjukkan bahwa pelajar, konsultan, dan masyarakat umum sama-sama ingin melihat alasan, tetapi dengan kedalaman berbeda. Rancangan berlapis memungkinkan ketiganya memakai aplikasi yang sama tanpa saling mengganggu:
- Masyarakat umum berhenti di lapis 1 dan 2: berapa rupiah, dan satu kalimat alasan untuk dibawa ke rapat keluarga.
- Pelajar masuk ke lapis 3 untuk membaca langkah, lalu menguji dirinya di ruang Latihan.
- Konsultan memakai lapis 3 sebagai bahan pertanggungjawaban: pecahan, tabel, dan rujukan yang dapat ditunjukkan.

Tanpa lapisan ini, aplikasi akan terlalu rumit bagi orang awam atau terlalu dangkal bagi pelajar dan konsultan. Masalah ini banyak dijumpai pada aplikasi yang hanya memilih salah satu sasaran.

### 5.3 Bedanya dengan aplikasi yang ada

Dibandingkan aplikasi pada Tabel 1, perbedaan ARIF Waris bukan pada ketepatan hasil. Kalkulator lain pun dapat memberi hasil yang benar. Perbedaannya ada pada **apa yang bisa dilakukan setelah hasil keluar**. Pengguna dapat bertanya "mengapa?" dan mendapat alasannya, atau bertanya "bagaimana kalau?" dan langsung melihat dampaknya. Kalkulator menjawab satu pertanyaan, sedangkan laboratorium memungkinkan pengguna mengajukan pertanyaan berikutnya.

Karena semua ruang memakai satu mesin hitung, angka di penjelasan, tabel, banding madzhab, dan kunci soal selalu sama. Ahli media menilai aspek konsistensi ini sangat layak (83% [CONTOH]). Bagi pelajar, konsistensi ini penting. Jika penjelasan dan kunci jawaban berbeda, pelajar akan ragu kepada keduanya.

### 5.4 Keterbatasan

1. Yang diukur adalah kelayakan dan respon, **bukan** peningkatan hasil belajar.
2. Jumlah subjek kecil dan berasal dari satu kampus.
3. Pendapat madzhab selain Syafi'i masih bersumber dari kitab sekunder. Madzhab Syafi'i sebagai bawaan sudah dicocokkan ke kitab primer.
4. Skor kemandirian yang paling rendah menunjukkan bahwa pengguna baru masih memerlukan panduan.
5. Profil perilaku pengguna disusun dari wawancara dan angket dengan jumlah terbatas, sehingga perlu dikonfirmasi pada pengguna yang lebih luas, terutama konsultan dan masyarakat umum.

## 6. Kesimpulan

ARIF Waris berhasil dikembangkan dengan model ADDIE sebagai laboratorium waris digital yang terdiri atas empat ruang: Lab Hitung, Periksa, Banding madzhab, dan Latihan. Rancangannya berangkat dari perilaku tiga kelompok pengguna (pelajar, konsultan, dan masyarakat umum) yang sama-sama ingin melihat alasan di balik angka, dengan kedalaman yang berbeda. Aplikasi ini dinilai sangat layak oleh ahli materi (88% [CONTOH]) dan ahli media (85% [CONTOH]), serta mendapat respon sangat baik dari mahasiswa (86% [CONTOH]). Kekuatan utamanya adalah memperlihatkan alasan di balik setiap perubahan bagian waris dan memberi ruang untuk mencoba.

Penelitian selanjutnya disarankan untuk: (1) menguji pengaruh ARIF Waris terhadap hasil belajar dengan desain pretest–posttest; (2) melibatkan lebih banyak kampus serta konsultan dan masyarakat umum sebagai responden; dan (3) mengembangkan pendamping AI (AMIN) yang membantu mengubah cerita keluarga menjadi kasus siap hitung, sesuai kebiasaan masyarakat yang datang membawa cerita, bukan rumusan masalah.

## Daftar Pustaka

- Ainsworth, S. (2006). DeFT: A conceptual framework for considering learning with multiple representations. *Learning and Instruction, 16*(3), 183–198.
- Arikunto, S. (2013). *Prosedur Penelitian: Suatu Pendekatan Praktik*. Rineka Cipta. ‡
- Branch, R. M. (2009). *Instructional Design: The ADDIE Approach*. Springer.
- Christensen, C. M., Hall, T., Dillon, K., & Duncan, D. S. (2016). *Competing Against Luck: The Story of Innovation and Customer Choice*. Harper Business. ‡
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

1. **Tabel 1 (pembanding aplikasi):** coba 4–6 aplikasi dengan kasus yang sama (istri, ibu, ayah, 2 saudara kandung lk). Catat apa yang tampil. Cukup 1–2 jam.
2. **Bagian 4.1 (perilaku pengguna), bagian terpenting:**
   - Wawancara 15–20 menit dengan 1 dosen dan 1 konsultan/penyuluh. Tanyakan: kapan menghitung waris, alat apa yang dipakai, apa yang terjadi ketika hasil dipertanyakan, dan bagian mana yang paling sulit dijelaskan.
   - Google Form 10–12 butir untuk mahasiswa: kebiasaan belajar (kapan, berapa lama, lewat apa), pernah memakai kalkulator waris dan untuk apa, titik tersulit, serta apa yang dilakukan ketika salah.
   - Kalau sempat, tanyakan 3–5 orang awam yang pernah mengurus waris tentang apa yang paling sulit dijelaskan ke keluarga.
   - Ganti semua angka [CONTOH] dan kutipan di 4.1 dengan hasil asli. Jika ada temuan yang tidak muncul di data, hapus.
3. **Validasi ahli:** kirim tautan aplikasi + angket ±15 butir ke 2 ahli materi dan 2 ahli media.
4. **Respon mahasiswa:** satu sesi kelas 45 menit, dengan skenario seperti di 4.5, lalu angket ±15 butir + 2 pertanyaan terbuka.
5. **Uji fungsi:** jalankan 15 skenario dan isi tabel "diharapkan vs keluar".
6. Ganti semua [CONTOH] dan ‡ dengan data dan sumber asli.
