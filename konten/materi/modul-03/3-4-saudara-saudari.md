---
slug: 3-4-saudara-saudari
modul: 3
urutan: 4
judul: Saudari kandung, saudari sebapak, dan saudara seibu
tujuan: Setelah pelajaran ini kamu bisa menentukan bagian saudari kandung, saudari sebapak, dan saudara seibu, termasuk saat bagiannya menjadi sisa atau gugur.
durasi: 18
tahap: bagian
prasyarat: 3-3-anak-cucu-saudari
singgung: 3-1-enam-bagian-pasti, 4-1-tiga-jenis-ashabah, 5-1-hajb, 5-1b-hajb-hirman, 5-2-tabel-hajb, 10-1-kakek-dan-saudara
---

```alur
tahap: bagian
tanya: Berapa bagian saudari kandung, saudari sebapak, dan saudara seibu, dan keadaan apa yang mengubah atau menggugurkannya?
bekal: enam bagian pasti ([[>3-1-enam-bagian-pasti]]) dan pola 1/2, 2/3, serta bagian sisa pada anak dan cucu perempuan ([[>3-3-anak-cucu-saudari]])
hasil: bagian para saudara dalam bentuk pecahan, siap dijumlahkan pada tahap penyebut bersama
```

## Dua kasus yang tampak sama

Bu Halimah wafat tanpa meninggalkan anak dan tanpa ayah. Ahli warisnya tinggal suami dan seorang saudari kandung.

```kasus
judul: Suami dan seorang saudari kandung
cerita: Bu Halimah wafat dan meninggalkan suami serta seorang saudari kandung. Ia tidak punya anak dan ayahnya sudah wafat lebih dahulu.
pewaris: P
ahli waris: SUAMI, SAUDARI_KANDUNG
harta: 120.000.000
harapan: SUAMI 1, SAUDARI_KANDUNG 1; ashl 2
keterangan: SUAMI mendapat 1/2 karena tidak ada anak ([[>3-1-enam-bagian-pasti]])
keterangan: SAUDARI_KANDUNG mendapat 1/2 karena ia seorang diri dan tidak ada ayah, kakek, maupun saudara laki-laki kandung ([[#2a]])
```

Bandingkan dengan kasus berikut, yang juga menyangkut seorang saudari kandung. Pak Yusuf wafat dan meninggalkan istri, seorang anak perempuan, serta seorang saudari kandung. Di sini pun tidak ada ayah, kakek, maupun saudara laki-laki kandung.

```tebak
tanya: Ingat kisah Abu Musa dan Ibnu Mas'ud di [[>3-3-anak-cucu-saudari]]: siapa yang mengambil "sisanya" di sana? Dengan itu, tebak: apakah saudari kandung Pak Yusuf mendapat 1/2?
jawab: Tidak 1/2. Seperti dalam keputusan Ibnu Mas'ud ("sisanya untuk saudari"), saudari kandung mengambil sisa setelah anak perempuan mengambil 1/2.
```

```kasus
judul: Saudari kandung menjadi penerima sisa
cerita: Pak Yusuf wafat dan meninggalkan istri, seorang anak perempuan, serta seorang saudari kandung.
pewaris: L
ahli waris: ISTRI, ANAK_PR, SAUDARI_KANDUNG
harta: 96.000.000
harapan: ISTRI 1, ANAK_PR 4, SAUDARI_KANDUNG 3; ashl 8
keterangan: ISTRI turun menjadi 1/8 karena ada anak ([[>3-1-enam-bagian-pasti]])
keterangan: ANAK_PR mendapat 1/2 ([[>3-3-anak-cucu-saudari]])
keterangan: SAUDARI_KANDUNG tidak mendapat 1/2, melainkan mengambil sisa, yaitu 3/8 ([[#2c]])
```

Kasus Bu Halimah memberi saudari kandung 1/2 karena ia berdiri sendiri. Hasil yang berbeda muncul pada kasus Pak Yusuf: saudari kandung tidak mendapat 1/2, padahal tidak ada ayah, kakek, maupun saudara laki-laki kandung. Yang menghalanginya mendapat bagian pasti adalah anak perempuan almarhum. Ia tetap mendapat warisan, tetapi sebagai penerima sisa.

Pola yang sama sudah kamu kenal pada anak perempuan dan cucu perempuan: bagian pasti 1/2 dan 2/3, lalu kemungkinan berubah menjadi penerima sisa ([[>3-3-anak-cucu-saudari]]). Pada saudari sebapak pola itu bertahan dengan syarat tambahan; saudara seibu sama sekali berbeda.

## Saudari kandung: 1/2 atau 2/3

Saudari kandung adalah perempuan yang seayah dan seibu dengan almarhum. Selama syaratnya terpenuhi, ia menerima bagian pasti seperti anak perempuan.

| Keadaan | Bagian |
|---|---|
| Seorang diri, dengan syarat terpenuhi | 1/2 |
| Dua atau lebih, dengan syarat terpenuhi | 2/3, dibagi rata |
| Ada saudara laki-laki kandung | Bagian sisa, dua banding satu ([[#2b]]) |
| Ada far'u warits perempuan tanpa laki-laki | Penerima sisa ([[#2c]]) |
| Ada far'u warits laki-laki, atau ayah | Gugur ([[#2d]]) |
| Ada kakek | Dibahas tersendiri ([[#2a]]) |

Angka 2/3 adalah jatah kelompok, sama seperti pada anak perempuan. Dua saudari kandung berbagi 2/3, sehingga masing-masing 1/3.

### Syarat bagian pasti

Dasarnya ayat terakhir surah An-Nisa'. Baca, dan perhatikan bahwa ayat ini memuat tiga ketentuan sekaligus, persis seperti ayat anak di [[>3-3-anak-cucu-saudari]]:

```ayat
sumber: An-Nisa’ 176 (potongan)
arab: إِنِ ٱمْرُؤٌا۟ هَلَكَ لَيْسَ لَهُۥ وَلَدٌ وَلَهُۥٓ أُخْتٌ فَلَهَا نِصْفُ مَا تَرَكَ ۚ ... فَإِن كَانَتَا ٱثْنَتَيْنِ فَلَهُمَا ٱلثُّلُثَانِ مِمَّا تَرَكَ ۚ وَإِن كَانُوٓا۟ إِخْوَةً رِّجَالًا وَنِسَآءً فَلِلذَّكَرِ مِثْلُ حَظِّ ٱلْأُنثَيَيْنِ
arti: Jika seseorang mati dan dia tidak mempunyai anak tetapi mempunyai saudara perempuan, maka bagiannya (saudara perempuannya itu) separuh dari harta yang ditinggalkannya ... Tetapi jika saudara perempuan itu dua orang, maka bagi keduanya dua pertiga dari harta yang ditinggalkan. Dan jika mereka (ahli waris itu terdiri dari) saudara-saudara laki-laki dan perempuan, maka bagian seorang saudara laki-laki sama dengan bagian dua saudari perempuan.
terjemah: Kemenag RI
```

Ada tiga syarat sebelum 1/2 atau 2/3 diberikan: tidak ada [[faru-warits|far'u warits]], tidak ada [[ashl-warits|ashl warits]] laki-laki, dan tidak ada saudara laki-laki kandung. Bila saudara laki-laki kandung hadir, saudari kandung tidak lagi menerima bagian pasti, melainkan ikut mengambil sisa ([[#2b]]).

Ashl warits laki-laki di sini mencakup ayah dan kakek, tetapi keduanya tidak berkedudukan sama terhadap para saudara. Ayah menggugurkan saudari kandung sepenuhnya. Kakek tidak menggugurkannya. Bila ada kakek, pembagian mengikuti aturan kakek bersama saudara, yaitu kakek mengambil bagian secara muqasamah atau 1/3. Jadi 1/2 dan 2/3 tidak dipakai apa adanya ([[>10-1-kakek-dan-saudara]]).

Perbedaan madzhab pada titik ini tidak diselesaikan di sini.

```dasar
Saudara kandung tidak gugur oleh kakek menurut Syafi'i, Maliki, dan riwayat masyhur Ahmad, sedangkan Hanafi menyamakan kakek dengan ayah.
rujukan: R08-1, R08-7
```

```dasar
Bagian 1/2 untuk seorang saudari dan 2/3 untuk dua atau lebih bersumber dari An-Nisa' 176, dan an-Nawawi menyebutkannya dalam Raudhah ath-Thalibin.
rujukan: R04-14
```

### Menjadi penerima sisa karena saudara laki-laki kandung

Saudara laki-laki kandung mengubah kedudukan saudarinya. Ia tidak lagi menerima 1/2 atau 2/3, melainkan ikut mengambil sisa harta bersama saudara laki-laki itu, dengan bagian laki-laki dua kali bagian perempuan.

Bentuk ini disebut [[bil-ghair|ashabah bil ghair]], yaitu menjadi penerima sisa karena ada laki-laki sederajat. Laki-laki yang menjadikannya penerima sisa disebut [[muashshib|mu'ashshib]] ([[>4-1-tiga-jenis-ashabah]]).

Akibatnya, bagian saudari kandung bergantung pada besar sisa harta setelah bagian-bagian pasti diambil, bukan pada jumlah saudari. Karena itu, bagiannya tidak lagi 1/2 atau 2/3.

### Menjadi penerima sisa karena keturunan perempuan

Ada bentuk kedua yang tidak dimiliki anak perempuan. Bila almarhum meninggalkan keturunan perempuan, yaitu anak perempuan atau cucu perempuan, tanpa keturunan laki-laki, saudari kandung mengambil sisa harta, walaupun tidak ada laki-laki yang mendampinginya.

Bentuk ini disebut [[maal-ghair|ashabah ma'al ghair]], yaitu menjadi penerima sisa bersama keturunan perempuan almarhum. Inilah yang terjadi pada kasus Pak Yusuf: anak perempuan mengambil 1/2, lalu saudari kandung mengambil sisa, yaitu 3/8.

```dasar
Saudari menjadi penerima sisa bersama keturunan perempuan (ashabah ma'al ghair) berdasarkan hadits Ibnu Mas'ud, dan an-Nawawi menyebutkannya dalam Raudhah ath-Thalibin.
rujukan: R05-5
```

Bandingkan kedua bentuk tadi. Dalam ashabah bil ghair, saudari berbagi sisa dengan laki-laki sederajat, sehingga bagiannya separuh bagian laki-laki itu. Pada ashabah ma'al ghair tidak ada laki-laki yang menandinginya, sehingga ia mengambil sendiri seluruh sisa yang ada, tanpa perbandingan dua banding satu.

### Kapan saudari kandung gugur

Saudari kandung gugur karena dua hal: adanya far'u warits laki-laki, yaitu anak laki-laki atau cucu laki-laki, dan adanya ayah.

Keduanya termasuk kaidah hajb yang sudah dikenal: keturunan laki-laki menutup seluruh kerabat samping, dan ayah juga menutup seluruh kerabat samping ([[>5-1b-hajb-hirman]]). Karena itu, kehadiran anak laki-laki menggugurkan seluruh saudara, sedangkan kehadiran anak perempuan tidak. Anak laki-laki itu sendiri tidak pernah gugur oleh ahli waris mana pun, sehingga kehadirannya selalu menutup jalur saudara.

```ingat
judul: Cara mengingat: saudari kandung di depan keturunan
- Keturunan perempuan | saudari kandung tetap mendapat, sebagai penerima sisa
- Keturunan laki-laki | saudari kandung gugur
- Ayah | saudari kandung gugur
- Kakek | tidak menggugurkan saudara; Hanafi menyamakannya dengan ayah
```

## Saudari sebapak: pola sama, syarat lebih ketat

Saudari sebapak adalah perempuan yang seayah dengan almarhum, tetapi berbeda ibu. Bagiannya mengikuti pola yang sama: 1/2, 2/3, sisa, atau gugur. Yang berbeda hanya jumlah kerabat yang harus diperiksa; ia bahkan bisa gugur karena saudari kandung, sedangkan saudari kandung tidak pernah mengalami itu.

| Keadaan | Bagian |
|---|---|
| Seorang diri, tanpa saudara kandung, tanpa far'u warits, tanpa ashl laki-laki | 1/2 |
| Dua atau lebih, dengan syarat yang sama | 2/3, dibagi rata |
| Bersama satu saudari kandung yang mendapat 1/2, tanpa saudara laki-laki sebapak | 1/6 penyempurna 2/3 |
| Dua atau lebih, bersama satu saudari kandung, tanpa saudara laki-laki sebapak | 1/6 penyempurna 2/3, dibagi rata di antara mereka ([[>3-1-enam-bagian-pasti#6c]]) |
| Ada saudara laki-laki sebapak | Bagian sisa, dua banding satu |
| Ada far'u warits perempuan tanpa laki-laki, tanpa saudari kandung | Penerima sisa, sama seperti saudari kandung |
| Ada saudara laki-laki kandung | Gugur ([[#3b]]) |
| Ada saudari kandung yang menjadi penerima sisa | Gugur ([[#3b]]) |
| Ada dua saudari kandung atau lebih, tanpa saudara laki-laki sebapak | Gugur ([[#3b]]) |
| Ada anak laki-laki, cucu laki-laki, atau ayah | Gugur |
| Ada kakek | Dibahas tersendiri ([[>10-1-kakek-dan-saudara]]) |

### 1/6 penyempurna 2/3

Bersama satu saudari kandung, saudari sebapak tidak lagi mendapat 1/2 atau 2/3. Ia mendapat 1/6 yang melengkapi 1/2 milik saudari kandung agar keduanya berjumlah 2/3. Bagian pelengkap seperti ini disebut [[takmilah-tsulutsain|takmilah tsulutsain]].

```dasar
Kedudukan saudari sebapak bersama satu saudari kandung dan bagian 1/6 penyempurna 2/3 disebutkan oleh an-Nawawi dalam Raudhah ath-Thalibin, dan al-Mughni menukil kesepakatan ulama.
rujukan: R04-14
```

### Hal-hal yang menggugurkannya

Saudari sebapak gugur karena anak laki-laki, cucu laki-laki, dan ayah, sama seperti saudari kandung. Ia juga gugur oleh saudara laki-laki kandung.

Dua keadaan lain menggugurkannya, dan keduanya datang dari pihak saudari kandung. Ia gugur bila saudari kandung sudah menjadi penerima sisa, sebab sisa harta sudah diambil saudari kandung ([[#2c]]). Ia juga gugur bila saudari kandung berjumlah dua orang atau lebih, sebab 2/3 sudah habis dipakai mereka sehingga tidak ada bagian yang tersisa.

Keadaan yang kedua punya satu pengecualian: bila ada saudara laki-laki sebapak, ia menarik saudari sebapak menjadi penerima sisa. Akibatnya saudari sebapak tetap mendapat bagian walaupun saudari kandung dua orang atau lebih.

```tebak
tanya: Bayangkan saudari sebapak sedang mendapat 1/6 penyempurna. Lalu ternyata ada saudara laki-laki sebapak yang ikut hadir. Menurutmu nasib saudari sebapak membaik atau memburuk?
jawab: Bisa memburuk. Ia berubah dari penerima 1/6 menjadi penerima sisa bersama saudaranya, dan bila sisa sudah habis, keduanya tidak mendapat apa pun. Lihat kasus Bu Zahra di bawah.
```

Ada satu akibat yang berlawanan dengan dugaan. Kehadiran saudara laki-laki sebapak mengubah saudari sebapak dari penerima 1/6 penyempurna menjadi penerima sisa. Bila bagian-bagian pasti sudah menghabiskan harta, ia tidak mendapat apa pun, padahal tanpa saudara laki-laki itu ia masih mendapat 1/6. Keadaan ini disebut [[qarib-masyum|qarib masy'um]], kerabat yang membawa kesialan ([[>5-2-tabel-hajb]]).

```kasus
judul: Saudara sebapak membuat saudari sebapak kehilangan bagian
cerita: Bu Zahra wafat dan meninggalkan suami, ibu, seorang saudari kandung, serta sepasang saudara sebapak, laki-laki dan perempuan. Ia tidak punya anak dan ayahnya sudah wafat lebih dahulu.
pewaris: P
ahli waris: SUAMI, IBU, SAUDARI_KANDUNG, SAUDARA_SEBAPAK, SAUDARI_SEBAPAK
harta: 140.000.000
harapan: SUAMI 3, IBU 1, SAUDARI_KANDUNG 3; ashl 7
keterangan: SUAMI mendapat 1/2 karena tidak ada anak ([[>3-1-enam-bagian-pasti]])
keterangan: IBU turun menjadi 1/6 karena ada dua orang saudara atau lebih ([[>3-1-enam-bagian-pasti]])
keterangan: SAUDARI_KANDUNG mendapat 1/2 karena tidak ada ayah dan tidak ada saudara laki-laki kandung ([[#2a]])
keterangan: SAUDARA_SEBAPAK dan SAUDARI_SEBAPAK tidak mendapat apa pun karena harta sudah habis ([[#3b]])
```

Satu hal yang tidak berlaku pada saudari sebapak: tidak ada kerabat laki-laki yang lebih rendah derajatnya yang dapat mengashabahkannya. Anak laki-laki dari saudara laki-laki sebapak tetap hanya keponakan, bukan pengashabah. Yang dapat mengashabahkannya hanya saudara laki-laki sebapak, yaitu laki-laki yang sederajat dengannya.

```dasar
Saudari sebapak hanya dapat diashabahkan oleh laki-laki yang sederajat dengannya, berbeda dengan cucu perempuan yang dapat diashabahkan oleh laki-laki yang lebih rendah derajatnya. An-Nawawi menyebutkannya dalam Raudhah ath-Thalibin.
rujukan: R04-15
```

## Saudara dan saudari seibu: 1/6 atau 1/3

Berbeda dari dua kelompok sebelumnya, saudara seibu tidak pernah menerima 1/2 atau 2/3 dan tidak pernah menjadi penerima sisa. Laki-laki dan perempuan di antara mereka mendapat bagian yang sama. Dasarnya bukan ayat 176, melainkan ayat 12:

```ayat
sumber: An-Nisa’ 12 (potongan)
arab: وَإِن كَانَ رَجُلٌ يُورَثُ كَلَـٰلَةً أَوِ ٱمْرَأَةٌ وَلَهُۥٓ أَخٌ أَوْ أُخْتٌ فَلِكُلِّ وَٰحِدٍ مِّنْهُمَا ٱلسُّدُسُ ۚ فَإِن كَانُوٓا۟ أَكْثَرَ مِن ذَٰلِكَ فَهُمْ شُرَكَآءُ فِى ٱلثُّلُثِ
arti: Jika seseorang meninggal, baik laki-laki maupun perempuan yang tidak meninggalkan ayah dan tidak meninggalkan anak, tetapi mempunyai seorang saudara laki-laki (seibu) atau seorang saudara perempuan (seibu), maka bagi masing-masing dari kedua jenis saudara itu seperenam harta. Tetapi jika saudara-saudara seibu itu lebih dari seorang, maka mereka bersama-sama dalam bagian yang sepertiga itu.
terjemah: Kemenag RI
```

```tebak
tanya: Bandingkan akhir dua ayat. Ayat 176 berkata "bagian seorang saudara laki-laki sama dengan bagian dua saudari". Ayat 12 berkata "mereka bersama-sama (شُرَكَآءُ) dalam sepertiga". Apa akibatnya bagi pembagian di antara saudara seibu?
jawab: Saudara seibu laki-laki dan perempuan berbagi rata; tidak ada dua banding satu. Kata "bersama-sama" menunjukkan kedudukan yang sama.
```

| Keadaan | Bagian |
|---|---|
| Satu orang, laki-laki atau perempuan | 1/6 |
| Dua orang atau lebih | 1/3, dibagi rata, laki-laki dan perempuan sama |
| Ada far'u warits, laki-laki maupun perempuan | Gugur |
| Ada ashl warits laki-laki, yaitu ayah atau kakek | Gugur |

Keadaan ketika almarhum tidak meninggalkan keturunan dan tidak meninggalkan ayah maupun kakek disebut [[kalalah|kalalah]]. Di dalam keadaan itulah para saudara seibu mewarisi.

```kasus
judul: Saudara seibu laki-laki dan perempuan berbagi rata
cerita: Bu Salma wafat tanpa anak dan tanpa ayah. Ahli warisnya suami, seorang saudara seibu, seorang saudari seibu, dan seorang saudara laki-laki kandung.
pewaris: P
ahli waris: SUAMI, SAUDARA_SEIBU, SAUDARI_SEIBU, SAUDARA_KANDUNG
harta: 180.000.000
harapan: SUAMI 3, SAUDARA_SEIBU 1, SAUDARI_SEIBU 1, SAUDARA_KANDUNG 1; ashl 6
keterangan: SUAMI mendapat 1/2 karena tidak ada anak ([[>3-1-enam-bagian-pasti]])
keterangan: SAUDARA_SEIBU dan SAUDARI_SEIBU berbagi 1/3, dan laki-laki tidak mendapat dua kali bagian perempuan ([[#4]])
keterangan: SAUDARA_KANDUNG mengambil sisa ([[#2b]])
```

Perhatikan bahwa 1/3 pada baris kedua tabel adalah jatah kelompok, sama seperti 2/3. Seorang saudara seibu mendapat 1/6, dua orang berbagi 1/3, dan tiga orang berbagi 1/3 yang sama, sehingga bagian tiap orang makin kecil.

Tiga hal khas membedakan saudara seibu dari saudara kandung. Pertama, laki-laki dan perempuan sama bagiannya, sehingga aturan dua banding satu tidak berlaku. Kedua, saudara laki-laki seibu tidak mengashabahkan saudari seibu. Ketiga, mereka tetap mewarisi bersama ibu, walaupun hubungannya kepada almarhum melewati ibu.

Kelompok ini juga paling mudah gugur. Keturunan almarhum sudah cukup untuk menggugurkannya, **termasuk anak perempuan dan cucu perempuan**, sedangkan saudari kandung tidak gugur oleh keturunan perempuan ([[>5-1b-hajb-hirman]]).

```dasar
Bagian 1/6 untuk seorang saudara seibu dan 1/3 untuk dua atau lebih, dibagi rata antara laki-laki dan perempuan. Sumbernya An-Nisa' 12 dan disebutkan an-Nawawi dalam Raudhah ath-Thalibin.
rujukan: R04-16
```

```dasar
Kata "saudara" pada ayat 12 dipahami sebagai saudara seibu. Qira'ah Sa'd bin Abi Waqqash menyebut "min umm" secara tegas; bacaan itu syadz, tetapi maknanya disepakati.
rujukan: R04-17
```

## Tiga kelompok berdampingan

```matriks
kolom: Saudari kandung | Saudari sebapak | Saudara seibu
Bila ada anak perempuan | **Mengambil sisa** | **Mengambil sisa** bila tak ada saudari kandung; bila ada, gugur | **Gugur**
Bersama saudara laki-lakinya | **Sisa, 2:1** | **Sisa, 2:1** | **Rata**, laki-laki tidak dua kali
```

Sekarang uji semuanya sekaligus. Seorang perempuan wafat tanpa anak dan tanpa ayah; ahli warisnya suami dan tiga jenis saudara:

```simulasi
judul: Coba sendiri: tiga jenis saudara
pewaris: P
pilihan: SUAMI, ANAK_LK, ANAK_PR, AYAH, SAUDARA_KANDUNG, SAUDARI_KANDUNG, SAUDARA_SEBAPAK, SAUDARI_SEBAPAK, SAUDARA_SEIBU, SAUDARI_SEIBU
awal: SUAMI, SAUDARI_KANDUNG, SAUDARI_SEBAPAK, SAUDARA_SEIBU
tampil: status
```

Coba empat hal satu per satu, dan kembalikan ke awal setiap kali: tambahkan anak perempuan; tambahkan saudara laki-laki kandung; tambahkan ayah; tambahkan anak laki-laki. Siapa yang paling sering gugur?

## Cara memeriksa saat menghitung

Ketiga kelompok saudara diperiksa dengan urutan yang tetap: mulai dari keturunan, lalu ayah, lalu jenis saudara, dan terakhir jumlahnya. Urutan ini sama dengan langkah bagian di Lab, sehingga hasilnya dapat kamu cocokkan langsung.

```cara-berpikir
judul: Urutan menentukan bagian para saudara
Apakah ada anak atau cucu laki-laki? -> seluruh saudara gugur
Apakah ada ayah? -> seluruh saudara gugur
Apakah ada anak atau cucu perempuan? -> saudara seibu gugur; saudari kandung menjadi penerima sisa
Apakah ada kakek? -> jangan dihitung seperti ayah; periksa bab kakek dan saudara
Siapa yang lebih dekat, saudara kandung atau saudara sebapak? -> yang lebih dekat didahulukan; saudara seibu di luar urutan ini dan tidak gugur oleh saudara kandung
Apakah ada saudara laki-laki sederajat? -> saudari menjadi penerima sisa bersamanya, dua banding satu
Apakah saudaranya seibu? -> 1/6 bila satu orang, 1/3 bila dua atau lebih, dibagi rata
Apakah saudari sebapak bersama satu saudari kandung? -> 1/6 penyempurna 2/3
Apakah saudari sebapak bersama dua saudari kandung atau lebih? -> gugur, kecuali ada saudara laki-laki sebapak
```

## Kesalahan yang sering terjadi

Kekeliruan berikut muncul ketika bagian para saudara ditentukan dari ingatan, tanpa memeriksa kerabat lain yang hadir.

- **Memberi saudari kandung 1/2 atau 2/3 apa adanya padahal ada kakek.** Kakek tidak menggugurkan saudari kandung. Namun kehadirannya memindahkan pembagian ke aturan kakek bersama saudara. Kakek mengambil bagian secara muqasamah atau 1/3. Jadi 1/2 dan 2/3 tidak dipakai apa adanya ([[>10-1-kakek-dan-saudara]]).
- **Memberi saudari kandung 1/2 padahal ada anak perempuan.** Bagian pasti itu hanya berlaku bila tidak ada anak atau cucu, ayah, dan saudara laki-laki kandung. Bersama anak perempuan, saudari kandung menjadi penerima sisa ([[#2c]]).
- **Menggugurkan saudari kandung karena ada anak perempuan.** Yang menggugurkannya adalah keturunan laki-laki, bukan keturunan perempuan ([[#2d]]).
- **Menyamakan kakek dengan ayah.** Ayah menggugurkan para saudara, sedangkan kedudukan kakek terhadap mereka dibahas tersendiri ([[#2a]]).
- **Memberi saudari sebapak 1/2 atau 2/3 padahal ada saudari kandung.** Yang berlaku 1/6 penyempurna bila saudari kandung satu orang. Ia gugur bila dua orang atau lebih ([[#3b]]).
- **Membagi 1/3 saudara seibu dua banding satu.** Kelompok ini dibagi rata; aturan dua banding satu tidak berlaku bagi mereka ([[#4]]).
- **Menghitung saudara seibu padahal ada anak perempuan.** Keturunan perempuan sudah cukup untuk menggugurkannya ([[#4]]).

## Cek pemahaman

```soal
kode: K-3.4-1
tingkat: dasar
tanya: Seorang laki-laki wafat dan meninggalkan istri, seorang anak perempuan, serta seorang saudari kandung. Bagaimana kedudukan saudari kandung?
* Menerima sisa harta | Tepat. Karena ada keturunan perempuan tanpa keturunan laki-laki, saudari kandung menjadi ashabah ma'al ghair ([[#2c]]).
- Mendapat 1/2 | Belum tepat. 1/2 hanya berlaku bila tidak ada anak atau cucu, ayah, kakek, dan saudara laki-laki kandung ([[#2a]]).
- Gugur karena ada anak | Belum tepat. Yang menggugurkan saudari kandung adalah keturunan laki-laki, bukan keturunan perempuan ([[#2d]]).
pembahasan: Anak perempuan mengambil bagian pastinya, lalu saudari kandung mengambil sisa harta. Ia tetap mendapat warisan, tetapi tidak dengan bagian pasti 1/2.
rujukan: R05-5
```

```soal
kode: K-3.4-2
tingkat: menengah
tanya: Seorang perempuan wafat dan meninggalkan dua saudari kandung serta seorang saudari sebapak, tanpa ahli waris lain. Bagaimana kedudukan saudari sebapak?
- Mendapat 1/6 penyempurna 2/3 | Belum tepat. 1/6 penyempurna berlaku bila saudari kandungnya satu orang, bukan dua ([[#3a]]).
- Mendapat 1/2 | Belum tepat. Bagian itu hanya berlaku bila tidak ada saudara kandung yang lebih dekat ([[#3]]).
- Mengambil sisa bersama dua saudari kandung | Belum tepat. Saudari sebapak hanya menerima sisa bila ada saudara laki-laki sebapak; di sini tidak ada.
* Gugur | Tepat. Dua saudari kandung sudah menghabiskan 2/3, sehingga tidak ada bagian yang tersisa untuknya.
pembahasan: Saudari sebapak gugur oleh dua saudari kandung atau lebih, kecuali ada saudara laki-laki sebapak yang menjadikannya penerima sisa.
rujukan: R04-14
```

```soal
kode: K-3.4-3
tingkat: menengah
tanya: Seorang perempuan wafat dan meninggalkan suami, ibu, dua saudara seibu, dan seorang saudari seibu. Berapa bagian kelompok saudara seibu?
- 1/6, dibagi rata di antara ketiganya | Belum tepat. 1/6 berlaku bila kelompok itu hanya satu orang ([[#4]]).
* 1/3, dibagi rata di antara ketiganya | Tepat. Sejak dua orang, saudara seibu berbagi 1/3 dengan bagian yang sama.
- 1/3, dibagi dua banding satu antara laki-laki dan perempuan | Belum tepat. Aturan dua banding satu tidak berlaku bagi saudara seibu ([[#4]]).
- 1/3 untuk dua saudara laki-laki, saudari seibu gugur | Belum tepat. Saudari seibu tidak digugurkan saudaranya; ketiganya berbagi 1/3 rata.
pembahasan: Bagian 1/3 adalah jatah kelompok, lalu dibagi rata tanpa membedakan laki-laki dan perempuan.
rujukan: R04-16
```

```soal
kode: K-3.4-4
tingkat: sulit
tanya: Ahli waris: seorang anak perempuan, seorang saudari kandung, dan seorang saudari sebapak. Temanmu menulis, "Saudari sebapak mendapat 1/6 penyempurna, karena saudari kandungnya hanya satu." Bagaimana kamu menilainya?
- Keliru: saudari sebapak juga ikut mengambil sisa bersama saudari kandung | Belum tepat. Saudari kandung lebih dekat dan mengambil seluruh sisa.
- Benar, karena saudari kandung satu orang | Belum tepat. Penyempurna 1/6 berlaku bila saudari kandung mendapat 1/2, padahal di sini tidak ([[#3]]).
- Keliru: saudari sebapak mendapat 1/6, saudari kandung 1/3 | Belum tepat. Bersama anak perempuan, saudari kandung menjadi penerima sisa, bukan pemilik 1/3, dan saudari sebapak gugur.
* Keliru: saudari kandung menjadi penerima sisa karena ada anak perempuan, jadi saudari sebapak gugur | Tepat. Saudari kandung yang menjadi penerima sisa menggugurkan saudari sebapak.
pembahasan: Periksa dulu bagaimana saudari kandung mewarisi. Bersama anak perempuan ia penerima sisa, dan itu menutup saudari sebapak.
rujukan: R05-5, R04-14
```

## Ringkasnya

Para saudara menerima bagian pasti yang bentuknya mirip dengan bagian anak perempuan, tetapi syaratnya lebih banyak karena mereka terhubung kepada almarhum melalui perantara. Kedudukan kakek terhadap mereka dibahas tersendiri pada [[>10-1-kakek-dan-saudara]].

- **Saudari kandung**: 1/2 bila tunggal, 2/3 bila berkelompok, dengan syarat tidak ada far'u warits dan tidak ada ashl warits laki-laki. Menjadi penerima sisa bersama saudara laki-laki kandung atau karena keturunan perempuan; gugur oleh keturunan laki-laki dan ayah.
- **Saudari sebapak**: pola sama dengan syarat lebih ketat, 1/6 penyempurna bila saudari kandungnya satu orang. Ia gugur oleh saudara laki-laki kandung, saudari kandung yang mengambil sisa, dan dua saudari kandung atau lebih.
- **Saudara dan saudari seibu**: 1/6 bila satu orang, 1/3 bila berkelompok dan dibagi rata; hanya mewarisi dalam [[kalalah|kalalah]], gugur oleh keturunan apa pun.

Dengan pelajaran ini, keenam bagian pasti sudah lengkap dibahas beserta pemiliknya. Yang belum terjawab adalah pertanyaan berikutnya: siapa yang mengambil sisa harta, dan bagaimana sisa itu dibagi ketika penerimanya beberapa kelompok. Pertanyaan itulah yang membuka modul berikutnya, yaitu ashabah ([[>4-1-tiga-jenis-ashabah]]).
