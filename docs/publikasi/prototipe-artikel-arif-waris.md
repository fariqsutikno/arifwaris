# PROTOTIPE ARTIKEL (v3.2, uji kegunaan think aloud + SUS)

> **Ini prototipe, bukan naskah final.** Gunanya memberi gambaran bentuk artikel.
> - Angka bertanda **[CONTOH]** adalah angka rekaan. Ganti dengan data asli.
> - Rujukan bertanda **‡** adalah rekaan atau belum dicek. Ganti dengan sumber asli sebelum submit.
> - Hasil uji kegunaan di 4.5 (kutipan, angka SUS, masalah) seluruhnya **[CONTOH]**, hanya contoh bentuk.
> - Dua percobaan di bagian 4.3 (hajb dan munasakhat) adalah **hasil asli mesin ARIF**, bukan rekaan.
> - Profil dan perilaku pengguna di bagian 4.1 diambil dari riset desain internal (`docs/design/riset-ux-*`). Riset itu belum memakai data pengguna nyata. Di artikel, profil ini ditulis sebagai hasil analisis kebutuhan, jadi **wajib dikonfirmasi** lewat wawancara dan angket (lihat catatan tim di akhir).
> - Versi sebelumnya: `arsip/prototipe-v1-muluk.md` (v1). v2 ada di riwayat git.

---

## ARIF Waris: Pengembangan Aplikasi Representasi Ilmu Faraidh sebagai Laboratorium Waris Digital Interaktif Berbasis Web

**[Nama Penulis 1], [Nama Penulis 2]**
[Program Studi], [Fakultas], [Universitas]
Surel: [penulis@kampus.ac.id]

### Abstrak

Kebanyakan aplikasi waris berhenti pada hasil: siapa mendapat berapa. Sebagian menambahkan dalil, tetapi tidak satu pun menunjukkan bagaimana angka itu dihitung. Padahal ada tiga kelompok pengguna yang justru membutuhkan prosesnya. Pelajar ingin memahami langkahnya. Konsultan ingin cepat menyelesaikan kasus, tetapi tetap bisa memeriksanya. Masyarakat yang sedang menghadapi kasus nyata ingin tahu dari mana angka itu berasal sebelum menjelaskannya kepada keluarga. Penelitian ini mengembangkan ARIF Waris (Aplikasi Representasi Ilmu Faraidh), sebuah laboratorium waris digital berbasis web. Pengguna dapat mengubah susunan keluarga dan langsung melihat dampaknya beserta alasan dan rujukannya, menelusuri kematian berlapis, membandingkan madzhab, dan berlatih soal. Penelitian menggunakan model ADDIE. Kelayakan dinilai oleh dua ahli materi dan dua ahli media. Kegunaan diuji secara tatap muka satu per satu dengan enam mahasiswa memakai metode *think aloud* dan System Usability Scale (SUS). ARIF Waris dinilai sangat layak oleh ahli materi (88% [CONTOH]) dan ahli media (85% [CONTOH]). Skor SUS mencapai 78,8 [CONTOH] (kategori *good*), dan 17 dari 18 tugas [CONTOH] diselesaikan tanpa bantuan. *Think aloud* memperlihatkan bahwa momen paham paling sering muncul ketika peserta mengubah keluarga dan melihat alasannya. Tujuh masalah kegunaan yang ditemukan menjadi dasar revisi.

**Kata kunci:** faraidh, laboratorium virtual, think aloud, System Usability Scale, ADDIE

### Abstract

Most inheritance applications stop at the result: who gets how much. Some add the proof texts, yet none show how the numbers are computed. Three groups of users need exactly that process: students who want to understand the steps, consultants who want to solve cases quickly but transparently, and families facing a real case who want to know where the numbers come from. This study developed ARIF Waris, a web-based digital inheritance laboratory in which users change the family composition and immediately see the effect together with its reason and reference, trace multi-layered deaths, compare schools of law, and practise problems. Using the ADDIE model, ARIF Waris was rated very feasible by two subject-matter experts (88% [EXAMPLE]) and two media experts (85% [EXAMPLE]). One-on-one usability sessions with six students using think-aloud and the System Usability Scale yielded a SUS score of 78.8 [EXAMPLE] (good), with 17 of 18 tasks [EXAMPLE] completed unaided; seven usability problems informed the final revision.

**Keywords:** faraidh, virtual laboratory, think aloud, System Usability Scale, ADDIE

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

Tujuan penelitian ini adalah: (1) mengembangkan ARIF Waris sebagai laboratorium faraidh berbasis web; (2) mengetahui kelayakannya menurut ahli materi dan ahli media; dan (3) mengetahui kegunaan (*usability*) aplikasi ini menurut mahasiswa.

## 2. Kajian Pustaka

### 2.1 Mengapa faraidh sulit dipelajari

Faraidh menggabungkan dua jenis pengetahuan. Yang pertama adalah **aturan fikih**: siapa berhak, siapa terhalang, berapa bagiannya. Yang kedua adalah **hitungan pecahan**: menyamakan penyebut, menaikkan asal masalah, dan membagi rata saham yang tidak habis dibagi. Pelajar sering kuat di salah satunya saja. Ada yang hafal aturan tetapi tersandung di tashih. Ada juga yang lancar berhitung tetapi lupa bahwa kakek dapat terhalang oleh ayah [Hidayat & Nur, 2022 ‡].

Masalah kedua adalah urutan. Di kitab, setiap bab dibahas terpisah: bab hajb, bab furudh, bab 'aul, dan seterusnya. Dalam kasus nyata, semuanya bekerja sekaligus. Pelajar jarang melihat bagaimana satu keputusan di bab hajb **merambat** sampai ke angka akhir. Akibatnya, mereka bisa menjawab soal latihan per bab tetapi bingung ketika menghadapi kasus utuh.

### 2.2 Laboratorium virtual dan belajar lewat mencoba

Laboratorium virtual adalah lingkungan digital tempat pelajar melakukan percobaan tanpa alat fisik. Kelebihan utamanya ada tiga: percobaan dapat diulang tanpa biaya, kondisi dapat diubah satu per satu, dan akibatnya langsung terlihat [de Jong dkk., 2013; Pratama, 2020 ‡]. Pola "ubah, amati, simpulkan" ini cocok untuk faraidh karena satu perubahan kecil dalam keluarga, misalnya ayah masih hidup atau tidak, dapat mengubah seluruh pembagian.

Laboratorium juga memberi ruang untuk **salah tanpa malu**. Pelajar dapat mencoba dugaan yang keliru, melihat hasilnya, lalu memperbaikinya sendiri. Hal ini sulit dilakukan di kelas, di depan teman dan dosen.

Menampilkan kasus yang sama dalam beberapa bentuk (gambar pohon, tabel, teks langkah) membantu pelajar menghubungkan konsep, asalkan bentuk-bentuk itu jelas terkait satu sama lain [Ainsworth, 2006]. Jika pohon keluarga dan tabel menunjukkan angka berbeda, pelajar justru bingung. Karena itu konsistensi antartampilan menjadi syarat, bukan tambahan.

### 2.3 Aplikasi waris yang sudah ada

Tabel 1 merangkum aplikasi dan penelitian yang kami temukan. Setiap aplikasi dicoba dengan dua kasus yang sama: kasus sederhana (istri, ibu, ayah, dua saudara kandung laki-laki) dan kasus munasakhat pada Percobaan 2.

**Tabel 1.** Perbandingan aplikasi waris

| Aplikasi / penelitian | Hasil bagian | Dalil | Alasan terhalang | Langkah hitung | Munasakhat | Ubah keluarga & lihat dampak | Latihan |
|---|---|---|---|---|---|---|---|
| Kalkulator Waris NU Online (2023) | ✓ | sebagian | – | – | – | – | – |
| Kalkulator Waris Justika (KHI) | ✓ | – | – | – | – | – | – |
| Aplikasi Ilmu Waris (iOS) | ✓ | ✓ | – | – | – | – | ✓ |
| Sistem pakar waris (Minarni dkk., 2017) | ✓ | – | sebagian | – | – | – | – |
| Aplikasi waris web (Harmen dkk., 2019) | ✓ | – | – | – | – | – | – |
| **ARIF Waris** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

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
| Implementation | Uji kegunaan 1-on-1 dengan 6 mahasiswa (*think aloud* + SUS) | Keberhasilan tugas, masalah kegunaan, skor SUS |
| Evaluation | Memperbaiki masalah kegunaan yang ditemukan | ARIF Waris versi akhir |

*Catatan jujur untuk tim: aplikasi dikembangkan lebih dulu, baru analisis kebutuhan formal dilakukan. Tulis bahwa analisis dilakukan untuk menguatkan dan menyesuaikan rancangan. Jangan mengarang tahap yang tidak dilakukan.*

### 3.2 Subjek

- **Analisis kebutuhan:** 1 dosen faraidh, 1 konsultan atau penyuluh waris, dan 40 mahasiswa [CONTOH].
- **Validasi:** 2 ahli materi (dosen faraidh) dan 2 ahli media (dosen informatika atau teknologi pendidikan).
- **Uji kegunaan:** 6 mahasiswa yang sudah atau sedang mengambil mata kuliah faraidh, dipilih dengan kemampuan beragam (berdasarkan nilai faraidh) [CONTOH]. Jumlah 5–8 peserta lazim untuk uji kegunaan kualitatif, karena sebagian besar masalah kegunaan sudah muncul pada sekitar lima peserta pertama [Nielsen, 2000].

### 3.3 Instrumen dan analisis

**Validasi ahli** memakai angket skala Likert 1–5:
- **Validasi materi:** ketepatan hukum, kejelasan langkah, rujukan, dan latihan.
- **Validasi media:** tampilan, kemudahan, interaksi, dan konsistensi antartampilan.

Persentase kelayakan dihitung dengan rumus

P = (Σ skor yang diperoleh / Σ skor maksimum) × 100%

lalu dikategorikan menurut Tabel 3 [Arikunto, 2013 ‡].

**Uji kegunaan** dilakukan tatap muka, satu peserta dalam satu sesi (±40 menit), dengan rekaman layar dan suara. Alur setiap sesi:

1. **Pembuka (5 menit).** Peneliti menjelaskan bahwa yang diuji adalah aplikasinya, bukan peserta. Peserta diminta menyuarakan apa pun yang dipikirkan sambil memakai aplikasi (*think aloud*) [Ericsson & Simon, 1993 ‡], lalu berlatih sebentar.
2. **Tiga tugas (25 menit).** Setiap tugas berupa cerita, bukan instruksi tombol:
   - T1, Lab Hitung: "Seorang laki-laki wafat meninggalkan istri, ibu, dan dua saudara kandung. Bagaimana pembagiannya kalau ayahnya ternyata masih hidup?"
   - T2, Periksa: kasus munasakhat pada Percobaan 2. "Berapa bagian ibu, dan dari siapa saja ia menerimanya?"
   - T3, Latihan: mengerjakan satu soal tabel faraidh.
   Peneliti tidak membantu. Ia hanya mengingatkan "terus ceritakan yang dipikirkan" bila peserta terdiam.
3. **SUS (3 menit).** Sepuluh butir baku versi bahasa Indonesia [Brooke, 1996; Sharfina & Santoso, 2016 ‡].
4. **Wawancara penutup (5 menit).** Tiga pertanyaan: apa yang paling membantu, apa yang membingungkan, dan "setelah mencoba, bisakah kamu jelaskan mengapa bagian ibu menjadi 16?"

Data diolah sebagai berikut:
- **Keberhasilan tugas:** berhasil tanpa bantuan, berhasil dengan bantuan, atau gagal. Dilaporkan dalam persentase.
- **Think aloud:** rekaman ditandai pada momen bingung, salah langkah, dan momen paham ("oh, ternyata…"). Momen bingung dikelompokkan menjadi masalah kegunaan, lalu diberi tingkat keparahan: ringan (memperlambat), sedang (perlu mencoba ulang), atau berat (tugas gagal) [Nielsen, 1994 ‡].
- **SUS:** dihitung dengan rumus baku. Butir ganjil dikurangi 1, butir genap dikurangkan dari 5, lalu jumlahnya dikali 2,5 sehingga skor berada pada rentang 0–100. Skor di atas 68 dianggap di atas rata-rata, dan kategori ditentukan menurut Bangor dkk. (2009). Karena jumlah peserta kecil, skor dilaporkan secara deskriptif.
- **Wawancara:** dikelompokkan berdasarkan tema.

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

### 4.3 Pengembangan: percobaan di laboratorium

Bagian ini memperlihatkan cara laboratorium bekerja melalui dua percobaan. Percobaan pertama singkat, sebagai pemanasan. Percobaan kedua adalah kasus berlapis yang menjadi kesulitan utama mahasiswa. Semua angka di bawah adalah keluaran asli mesin ARIF.

**Percobaan 1 (pemanasan): bagaimana kalau ayahnya masih hidup?**

Seorang laki-laki wafat meninggalkan istri, ibu, dan dua saudara kandung laki-laki. Istri mendapat 1/4, ibu 1/6, dan dua saudara berbagi sisa. Asal masalahnya 12. Sisa 7 tidak bisa dibagi dua sama rata, sehingga asal masalah dinaikkan menjadi 24 (tashih). Pengguna lalu mengubah satu hal: **ayahnya ternyata masih hidup**.

**Tabel 7.** Dampak menambah ayah

| Ahli waris | Tanpa ayah (dari 24) | Dengan ayah (dari 12) |
|---|---|---|
| Istri | 6 (= 1/4) | 3 (= 1/4) |
| Ibu | 4 (= 1/6) | 2 (= 1/6) |
| Saudara kandung lk 1 | 7 | terhalang |
| Saudara kandung lk 2 | 7 | terhalang |
| Ayah | – | 7 (sisa) |

Satu perubahan ini memperlihatkan tiga hal. Kedua saudara terhalang oleh ayah, dan alasannya muncul dalam satu kalimat beserta rujukannya. Bagian istri dan ibu tidak berubah, yang berpindah hanya sisa. Tashih juga hilang, karena sisa kini diambil satu orang. Pelajar jadi melihat bahwa tashih muncul karena ada sisa yang tidak habis dibagi, bukan karena aturan yang harus dihafal.

**Percobaan 2 (utama): seorang anak wafat sebelum harta dibagi (munasakhat)**

Inilah jenis kasus yang paling sering dijumpai keluarga dan paling sulit diikuti mahasiswa. Seorang ayah wafat meninggalkan **istri, seorang anak laki-laki, dan seorang anak perempuan**. Sebelum hartanya dibagi, **anak perempuannya menyusul wafat**. Ia belum menikah, sehingga ahli warisnya adalah ibunya dan saudara laki-lakinya.

Di kebanyakan kalkulator, kasus seperti ini harus dihitung dua kali secara terpisah, lalu pengguna menggabungkan sendiri hasilnya. Di ruang Periksa, ARIF menampilkannya sebagai cerita dua babak di atas satu pohon keluarga.

*Babak 1: harta ayah.* Pertanyaan pembukanya: siapa saja yang berhak? Istri mendapat 1/8 karena ada anak. Kedua anak mengambil sisa dengan perbandingan laki-laki dua kali perempuan. Asal masalah 8 dinaikkan menjadi 24 supaya sisa 7 dapat dibagi tiga.

| Ahli waris | Bagian | Saham (dari 24) |
|---|---|---|
| Istri | 1/8 | 3 |
| Anak laki-laki | sisa (2 bagian) | 14 |
| Anak perempuan | sisa (1 bagian) | 7 |

*Babak 2: bagian anak perempuan diteruskan.* Anak perempuan wafat membawa 7 saham. Pertanyaannya: ke mana 7 saham itu? Ahli warisnya ibu (1/3, karena tidak ada anak dan saudaranya hanya seorang) dan saudara laki-laki (sisa). Asal masalahnya 3: ibu 1, saudara 2.

*Menyatukan dua babak.* Muncul masalah baru: 7 saham harus dibagi ke dalam 3 bagian, padahal 7 tidak habis dibagi 3, dan keduanya tidak punya faktor bersama (tabayun). Solusinya, kedua masalah disatukan dalam satu asal masalah gabungan (jami'ah): 24 × 3 = **72**. Saham babak 1 dikalikan 3, dan saham babak 2 dikalikan 7.

**Tabel 8.** Hasil gabungan munasakhat (dari 72)

| Ahli waris | Dari ayah (babak 1 × 3) | Dari anak perempuan (babak 2 × 7) | Total |
|---|---|---|---|
| Istri / ibu | 3 × 3 = 9 | 1 × 7 = 7 | **16** |
| Anak laki-laki | 14 × 3 = 42 | 2 × 7 = 14 | **56** |
| **Jumlah** | 63 | 21 | **72** |

Jika harta ayah Rp72 juta, istri menerima Rp16 juta dan anak laki-laki Rp56 juta. Hasil ini sama dengan contoh di kitab rujukan [Lahim ‡; bab 12.6 KB].

Apa yang membuat percobaan ini berbeda dari kalkulator biasa?
- **Aliran harta terlihat.** Istri tahu bahwa 16 sahamnya terdiri dari 9 saham sebagai istri dan 7 saham sebagai ibu dari anak yang menyusul wafat. Ini persis pertanyaan yang muncul di rapat keluarga: "Saya dapat dari siapa saja?"
- **Langkah tersulit dibuka satu per satu.** Mengapa 72? Mengapa dikali 3 dan 7? Setiap angka diturunkan di layar beserta alasannya, bukan muncul tiba-tiba.
- **Bisa dicoba.** Pengguna dapat mengubah urutan atau keadaan, misalnya anak perempuan ternyata sudah menikah dan punya suami, lalu melihat bagaimana babak 2 dan jami'ah ikut berubah.

*[Gambar 2: ruang Periksa, pohon keluarga dengan linimasa dua babak dan aliran saham per orang.]*

**Ruang Latihan.** Mahasiswa mengisi tabel faraidh sendiri. Kesalahan ditandai per kolom, dan jika buntu tersedia bantuan bertahap. Kunci jawaban berasal dari mesin yang sama dengan Lab Hitung dan Periksa, sehingga kunci dan penjelasan tidak pernah bertentangan.

*[Gambar 3: ruang Latihan, tabel dengan tanda per kolom.]*

**Ketepatan mesin hitung.** Mesin hitung menggunakan pecahan utuh tanpa pembulatan selama proses, sehingga tidak ada selisih akibat angka desimal. Setiap keputusan dicatat beserta rujukan ke basis pengetahuan fikih yang disusun peneliti. Jika suatu kasus tidak memiliki dasar di basis pengetahuan, aplikasi tidak menebak. Ia menyatakan bahwa kasus itu belum didukung.

**Uji fungsi.** Sebanyak 15 skenario [CONTOH] diuji dengan metode black-box. Skenario sengaja tidak berhenti di kasus dasar, tetapi mencakup kasus yang jarang ditangani aplikasi lain (Tabel 9). Selain itu, mesin hitung diuji otomatis dengan kumpulan kasus dari basis pengetahuan fikih, termasuk contoh-contoh kitab.

**Tabel 9.** Cakupan uji fungsi

| Jenis kasus | Contoh | Hasil |
|---|---|---|
| Dasar, hajb, 'aul, radd | Percobaan 1; suami + 2 saudari kandung ('aul 6 → 7) | Sesuai |
| Munasakhat | Percobaan 2; kematian beruntun lebih dari dua lapis | Sesuai |
| Gharqa (wafat bersamaan) | Ayah dan anak wafat dalam satu kecelakaan | Sesuai |
| Dzawil arham | Hanya tersisa kerabat jauh, misalnya cucu dari anak perempuan | Sesuai |
| Haml (janin dalam kandungan) | Ada ahli waris yang masih dalam kandungan | Sesuai |
| Input tidak lengkap | Status atau jenis kelamin seseorang belum diisi | Aplikasi bertanya, tidak menebak |

*Catatan tim: hasil "Sesuai" untuk kasus di atas sudah lulus di uji otomatis engine. Uji black-box di aplikasi tetap perlu dijalankan dan dicatat.*

### 4.4 Validasi ahli

**Tabel 10.** Hasil validasi [CONTOH]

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

**Tabel 11.** Masukan ahli dan revisi [CONTOH]

| Masukan | Revisi |
|---|---|
| Istilah seperti "tashih" membingungkan pemula | Penjelasan singkat muncul saat istilah disentuh |
| Alasan terhalang terlalu panjang | Dipersingkat menjadi satu kalimat; rincian dibuka bila diminta |
| Sulit kembali ke susunan keluarga awal setelah mencoba | Ditambah tautan "kembalikan susunan awal" |
| Perbedaan madzhab kurang menonjol | Baris yang berbeda antarmadzhab diberi penanda |

### 4.5 Uji kegunaan

Enam sesi dilaksanakan dalam dua hari [CONTOH]. Hasilnya disajikan dari yang paling sederhana (berhasil atau tidak), lalu apa yang terjadi selama tugas, dan terakhir penilaian peserta.

**a. Keberhasilan tugas**

**Tabel 12.** Keberhasilan tugas (n = 6) [CONTOH]

| Tugas | Berhasil tanpa bantuan | Dengan bantuan | Gagal |
|---|---|---|---|
| T1 Lab Hitung (menambah ayah) | 6 | 0 | 0 |
| T2 Periksa (munasakhat) | 5 | 1 | 0 |
| T3 Latihan (satu soal) | 6 | 0 | 0 |
| **Jumlah** | **17 dari 18 (94%)** | 1 | 0 |

Satu-satunya tugas yang memerlukan bantuan adalah T2. Peserta menemukan hasil akhirnya, tetapi tidak menemukan cara membuka babak kedua untuk melihat asal 7 saham ibu.

**b. Apa yang terjadi selama tugas (*think aloud*)**

Rekaman memperlihatkan pola yang konsisten [CONTOH]. Pada T1, hampir semua peserta berhenti sejenak setelah menambah ayah, lalu berkomentar ketika melihat kedua saudara berubah menjadi "terhalang". P3 berkata, "Oh, saudaranya hilang karena ada ayah. Berarti bapak lebih kuat dari saudara." Lima dari enam peserta [CONTOH] juga menyadari tanpa diminta bahwa bagian istri dan ibu tidak berubah.

Pada T2, momen bingung paling banyak terjadi di penggabungan dua babak. P5: "Kenapa tiba-tiba 72? Oh, ini dikali 3 sama dikali 7… karena 7 nggak bisa dibagi 3." Empat peserta [CONTOH] mencapai pemahaman ini sendiri setelah membuka langkah penggabungan.

Dari keenam sesi ditemukan tujuh masalah kegunaan (Tabel 13).

**Tabel 13.** Masalah kegunaan dari *think aloud* [CONTOH]

| No | Masalah | Peserta | Keparahan |
|---|---|---|---|
| 1 | Tidak tahu cara membuka babak kedua di Periksa | 3 dari 6 | Berat |
| 2 | Tidak yakin harus mulai dari ruang mana di beranda | 4 dari 6 | Sedang |
| 3 | Istilah "jami'ah" muncul sebelum dijelaskan | 3 dari 6 | Sedang |
| 4 | Setelah menambah ayah, sulit kembali ke susunan awal | 2 dari 6 | Sedang |
| 5 | Kolom "saham" di Latihan disangka rupiah | 2 dari 6 | Ringan |
| 6 | Tanda "terhalang" kurang terlihat di layar ponsel | 2 dari 6 | Ringan |
| 7 | Tidak sadar umpan balik per kolom bisa disentuh untuk alasan | 1 dari 6 | Ringan |

**c. Skor SUS**

Rata-rata skor SUS adalah **78,8** [CONTOH], dengan rentang 70,0–87,5 [CONTOH]. Skor ini di atas rata-rata 68 dan masuk kategori *good* [Bangor dkk., 2009]. Butir dengan nilai terendah adalah "Saya perlu belajar banyak hal sebelum bisa memakai aplikasi ini", sejalan dengan masalah no. 2 dan 3 di atas.

**d. Wawancara penutup**

Ketika diminta menjelaskan mengapa bagian ibu menjadi 16, lima dari enam peserta [CONTOH] dapat menyebut dua sumbernya: 9 saham sebagai istri dan 7 saham sebagai ibu dari anak yang menyusul wafat. Jawaban tentang apa yang paling membantu mengerucut pada dua hal: melihat langsung akibat perubahan keluarga, dan langkah yang dibuka satu per satu. Hal yang membingungkan seluruhnya sudah tercakup dalam Tabel 13.

### 4.6 Evaluasi

Masalah kegunaan diperbaiki dengan prioritas sesuai tingkat keparahan (Tabel 14).

**Tabel 14.** Masalah dan perbaikan [CONTOH]

| Masalah | Perbaikan |
|---|---|
| 1. Babak kedua sulit dibuka | Linimasa babak selalu tampil di atas pohon, dengan tautan "lihat babak berikutnya" |
| 2. Bingung mulai dari mana | Beranda menampilkan satu ajakan utama: "coba contoh kasus" |
| 3. "Jami'ah" muncul sebelum dijelaskan | Arti awam ditampilkan dulu: "asal masalah gabungan dua babak" |
| 4. Sulit kembali ke susunan awal | Ditambah tautan "kembalikan susunan awal" |
| 5–7. Masalah ringan | Label kolom diperjelas, tanda "terhalang" diperbesar, petunjuk singkat di umpan balik |

## 5. Pembahasan

### 5.1 Momen paham muncul saat mencoba

Hasil validasi dan skor SUS menunjukkan bahwa ARIF Waris layak dan mudah dipakai. Namun yang paling banyak bercerita adalah rekaman *think aloud*. Momen paham hampir selalu muncul pada saat yang sama: ketika peserta **mengubah sesuatu dan melihat alasannya**, bukan ketika membaca hasil.

Temuan ini sejalan dengan perilaku yang ditemukan di tahap analisis. Mahasiswa sudah terbiasa mendapat hasil dari kalkulator, dan memakainya untuk mencocokkan jawaban. Yang belum pernah mereka dapat adalah melihat **rantai keputusan** bekerja. Ketika mereka sendiri yang menambah ayah lalu melihat dua saudara terhalang ("berarti bapak lebih kuat dari saudara"), aturan "saudara terhalang oleh ayah" berhenti menjadi kalimat hafalan dan menjadi sesuatu yang mereka saksikan. Hal ini mendukung gagasan laboratorium virtual bahwa mengubah satu kondisi lalu mengamati akibatnya membantu pelajar membangun pemahaman [de Jong dkk., 2013].

### 5.2 Satu aplikasi, tiga kebutuhan

Analisis kebutuhan menunjukkan bahwa pelajar, konsultan, dan masyarakat umum sama-sama ingin melihat alasan, tetapi dengan kedalaman berbeda. Rancangan berlapis memungkinkan ketiganya memakai aplikasi yang sama tanpa saling mengganggu:
- Masyarakat umum berhenti di lapis 1 dan 2: berapa rupiah, dan satu kalimat alasan untuk dibawa ke rapat keluarga.
- Pelajar masuk ke lapis 3 untuk membaca langkah, lalu menguji dirinya di ruang Latihan.
- Konsultan memakai lapis 3 sebagai bahan pertanggungjawaban: pecahan, tabel, dan rujukan yang dapat ditunjukkan.

Tanpa lapisan ini, aplikasi akan terlalu rumit bagi orang awam atau terlalu dangkal bagi pelajar dan konsultan. Masalah ini banyak dijumpai pada aplikasi yang hanya memilih salah satu sasaran.

### 5.3 Bedanya dengan aplikasi yang ada

Dibandingkan aplikasi pada Tabel 1, perbedaan ARIF Waris bukan pada ketepatan hasil. Kalkulator lain pun dapat memberi hasil yang benar. Perbedaannya ada pada **apa yang bisa dilakukan setelah hasil keluar**. Pengguna dapat bertanya "mengapa?" dan mendapat alasannya, atau bertanya "bagaimana kalau?" dan langsung melihat dampaknya. Kalkulator menjawab satu pertanyaan, sedangkan laboratorium memungkinkan pengguna mengajukan pertanyaan berikutnya. Perbedaan ini paling terasa pada kasus berlapis. Kalkulator biasa memaksa pengguna menghitung dua kali lalu menggabungkannya sendiri, padahal di tahap penggabungan inilah (jami'ah) mahasiswa paling sering salah.

Karena semua ruang memakai satu mesin hitung, angka di penjelasan, tabel, banding madzhab, dan kunci soal selalu sama. Ahli media menilai aspek konsistensi ini sangat layak (83% [CONTOH]). Bagi pelajar, konsistensi ini penting. Jika penjelasan dan kunci jawaban berbeda, pelajar akan ragu kepada keduanya.

### 5.4 Keterbatasan

1. Yang diukur adalah kelayakan dan kegunaan, **bukan** peningkatan hasil belajar.
2. Uji kegunaan melibatkan enam mahasiswa dari satu kampus. Jumlah ini cukup untuk menemukan masalah kegunaan, tetapi skor SUS tidak dapat digeneralisasi ke seluruh mahasiswa.
3. Pendapat madzhab selain Syafi'i masih bersumber dari kitab sekunder. Madzhab Syafi'i sebagai bawaan sudah dicocokkan ke kitab primer.
4. Peserta yang berbicara sambil bekerja dapat bekerja sedikit lebih lambat atau lebih hati-hati daripada biasanya, efek yang umum pada metode *think aloud*.
5. Profil perilaku pengguna disusun dari wawancara dan angket dengan jumlah terbatas, sehingga perlu dikonfirmasi pada pengguna yang lebih luas, terutama konsultan dan masyarakat umum.

## 6. Kesimpulan

ARIF Waris berhasil dikembangkan dengan model ADDIE sebagai laboratorium waris digital yang terdiri atas empat ruang: Lab Hitung, Periksa, Banding madzhab, dan Latihan. Rancangannya berangkat dari perilaku tiga kelompok pengguna (pelajar, konsultan, dan masyarakat umum) yang sama-sama ingin melihat alasan di balik angka, dengan kedalaman yang berbeda. Aplikasi ini dinilai sangat layak oleh ahli materi (88% [CONTOH]) dan ahli media (85% [CONTOH]), serta mudah dipakai menurut uji kegunaan (SUS 78,8 [CONTOH], kategori *good*; 94% tugas selesai tanpa bantuan). Kekuatan utamanya adalah memperlihatkan alasan di balik setiap perubahan bagian waris dan memberi ruang untuk mencoba.

Penelitian selanjutnya disarankan untuk: (1) menguji pengaruh ARIF Waris terhadap hasil belajar dengan desain pretest–posttest; (2) menguji kegunaan pada konsultan dan masyarakat umum, serta pada lebih banyak kampus; dan (3) mengembangkan pendamping AI (AMIN) yang membantu mengubah cerita keluarga menjadi kasus siap hitung, sesuai kebiasaan masyarakat yang datang membawa cerita, bukan rumusan masalah.

## Daftar Pustaka

- Ainsworth, S. (2006). DeFT: A conceptual framework for considering learning with multiple representations. *Learning and Instruction, 16*(3), 183–198.
- Arikunto, S. (2013). *Prosedur Penelitian: Suatu Pendekatan Praktik*. Rineka Cipta. ‡
- Branch, R. M. (2009). *Instructional Design: The ADDIE Approach*. Springer.
- Bangor, A., Kortum, P., & Miller, J. (2009). Determining what individual SUS scores mean: Adding an adjective rating scale. *Journal of Usability Studies, 4*(3), 114–123.
- Brooke, J. (1996). SUS: A "quick and dirty" usability scale. Dalam P. W. Jordan dkk. (Ed.), *Usability Evaluation in Industry* (hlm. 189–194). Taylor & Francis.
- Christensen, C. M., Hall, T., Dillon, K., & Duncan, D. S. (2016). *Competing Against Luck: The Story of Innovation and Customer Choice*. Harper Business. ‡
- de Jong, T., Linn, M. C., & Zacharia, Z. C. (2013). Physical and virtual laboratories in science and engineering education. *Science, 340*(6130), 305–308.
- Ericsson, K. A., & Simon, H. A. (1993). *Protocol Analysis: Verbal Reports as Data* (ed. revisi). MIT Press. ‡
- Harmen, dkk. (2019). [Judul aplikasi waris berbasis web]. *JURIKOM*. ‡
- Hidayat, A., & Nur, M. (2022). Kesulitan mahasiswa dalam menyelesaikan masalah faraidh. [Jurnal]. ‡
- Hukumonline. (2021). Mau tahu perhitungan harta waris? Yuk intip kalkulator waris Islam. https://www.hukumonline.com/berita/a/mau-tahu-perhitungan-harta-waris-yuk-intip-kalkulator-waris-islam-lt6078f2b54db33
- Minarni, dkk. (2017). Aplikasi waris berbasis web dengan forward chaining. *JOIN (Jurnal Online Informatika), 2*(2).
- NU Online. (2023). NU Online Super App hadirkan fitur baru kalkulator waris. https://nu.or.id/nasional/nu-online-super-app-hadirkan-fitur-baru-kalkulator-waris-iOZ2Y
- Nielsen, J. (1994). Severity ratings for usability problems. Nielsen Norman Group. ‡
- Nielsen, J. (2000). Why you only need to test with 5 users. Nielsen Norman Group. https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/
- Pratama, R. (2020). Laboratorium virtual sebagai media pembelajaran. [Jurnal]. ‡
- Rahmawati, S. (2021). Analisis kesalahan mahasiswa dalam perhitungan waris. [Jurnal]. ‡
- Sharfina, Z., & Santoso, H. B. (2016). An Indonesian adaptation of the System Usability Scale (SUS). *ICACSIS*. ‡
- Zufria, I., & Azhari, M. (2017). Sistem pakar pembagian waris. *Query: Jurnal Sistem Informasi*. ‡

---

## Catatan untuk tim: cara mengambil data paling ringan

1. **Tabel 1 (pembanding aplikasi):** coba 4–6 aplikasi dengan dua kasus yang sama (istri, ibu, ayah, 2 saudara kandung lk; dan munasakhat Percobaan 2). Catat apa yang tampil. Cukup 1–2 jam.
2. **Bagian 4.1 (perilaku pengguna), bagian terpenting:**
   - Wawancara 15–20 menit dengan 1 dosen dan 1 konsultan/penyuluh. Tanyakan: kapan menghitung waris, alat apa yang dipakai, apa yang terjadi ketika hasil dipertanyakan, dan bagian mana yang paling sulit dijelaskan.
   - Google Form 10–12 butir untuk mahasiswa: kebiasaan belajar (kapan, berapa lama, lewat apa), pernah memakai kalkulator waris dan untuk apa, titik tersulit, serta apa yang dilakukan ketika salah.
   - Kalau sempat, tanyakan 3–5 orang awam yang pernah mengurus waris tentang apa yang paling sulit dijelaskan ke keluarga.
   - Ganti semua angka [CONTOH] dan kutipan di 4.1 dengan hasil asli. Jika ada temuan yang tidak muncul di data, hapus.
3. **Validasi ahli:** kirim tautan aplikasi + angket ±15 butir ke 2 ahli materi dan 2 ahli media.
4. **Uji kegunaan (1-on-1):**
   - Rekrut 6 mahasiswa dengan nilai faraidh beragam. Jadwalkan 40 menit per orang, 3 sesi per hari.
   - Siapkan: laptop atau ponsel dengan perekam layar + suara (OBS, atau rekam Zoom), lembar skenario 3 tugas, SUS versi Indonesia (Google Form), dan lembar catatan berisi kolom tugas | berhasil? | momen bingung (menit + kutipan) | momen paham.
   - Setelah tiap sesi, langsung tulis 3–5 temuan selagi ingat. Rekaman hanya dibuka ulang untuk mengambil kutipan.
   - SUS dihitung di spreadsheet dengan rumus baku. Temuan bingung dikumpulkan, digabung yang sama, dihitung berapa peserta yang mengalaminya, lalu diberi tingkat keparahan.
   - Minta persetujuan rekaman di awal sesi, dan samarkan nama peserta (P1–P6) di artikel.
5. **Uji fungsi:** jalankan 15 skenario dan isi tabel "diharapkan vs keluar".
6. Ganti semua [CONTOH] dan ‡ dengan data dan sumber asli.
