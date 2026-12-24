---
slug: 4-1-tiga-jenis-ashabah
modul: 4
urutan: 1
judul: Tiga jenis ashabah
tujuan: Setelah pelajaran ini kamu bisa membedakan tiga jenis ashabah dan menentukan siapa mengambil sisa.
durasi: 8
tahap: bagian
prasyarat: 3-4-saudara-saudari
singgung: 
---

```alur
tahap: bagian
tanya: Siapa yang mengambil sisa setelah bagian pasti diberikan?
bekal: kaidah pada [[>3-4-saudara-saudari]]
hasil: penerima sisa beserta cara mereka berbagi
```

## Gambaran masalah

Pak Hasan meninggalkan istri, seorang anak laki-laki, dan seorang anak perempuan. Istri mempunyai bagian pasti, yaitu 1/8. Setelah itu tersisa 7/8, atau 21 dari 24 bagian.

```tebak
tanya: Bagaimana kedua anak membagi 21 bagian itu? Sama rata (10,5 dan 10,5), atau ada perbandingannya? Coba hitung sebelum melihat tabel.
jawab: Dua banding satu: anak laki-laki 14, anak perempuan 7. Angka 21 dibagi tiga bagian, lalu anak laki-laki mengambil dua bagian.
```

```kasus
cerita: Istri mendapat bagian pasti; kedua anak berbagi sisa.
pewaris: L
ahli waris: ISTRI, ANAK_LK, ANAK_PR
harta: 120.000.000
harapan: ISTRI 3, ANAK_LK 14, ANAK_PR 7; ashl 24
```

## Sisa bukan bagian yang ditentukan lebih dahulu

[[ashabah]] adalah cara mewarisi tanpa bagian tertentu. Karena tidak punya pecahan sendiri, besar bagiannya selalu bergantung pada siapa lagi yang hadir. Ada tiga kemungkinan, dan ketiganya bisa kamu lihat pada satu penerima sisa yang sama:

```peraga
judul: Penerima sisa di tiga keadaan
pengantar: Perhatikan kotak penerima sisa: kadang seluruh harta, kadang sebagian, kadang kosong.
pewaris: P
tampil: kotak-tabel
keadaan: Sendirian
ahli waris: SAUDARA_SEBAPAK
penjelasan: Tidak ada pemilik bagian pasti, jadi ia mengambil **seluruh harta**.
keadaan: Bersama suami
ahli waris: SUAMI, SAUDARA_SEBAPAK
penjelasan: Suami mengambil 1/2 dahulu; ia mengambil **sisanya**.
keadaan: Bersama suami dan dua saudari kandung
ahli waris: SUAMI, 2 SAUDARI_KANDUNG, SAUDARA_SEBAPAK
penjelasan: Bagian pasti suami (1/2) dan dua saudari (2/3) sudah melebihi harta, sampai penyebutnya dinaikkan. Tidak ada sisa, jadi ia **tidak mendapat apa pun** dan tabel menandainya gugur.
```

Jadi urutannya selalu sama: bagian pasti para [[ashabul-furudh]] diberikan dahulu, ashabah mengambil yang tersisa. Ayah dan kakek yang mempunyai hak 1/6 serta musyarrakah mempunyai ketentuan tersendiri, sehingga tidak boleh disamakan dengan penerima sisa murni.

Urutan itu bersumber dari hadits yang sudah kamu kenal sejak [[>1-1-apa-itu-faraidh]]:

```ayat
sumber: Hadits Ibnu ‘Abbas (al-Bukhari dan Muslim)
arab: أَلْحِقُوا الْفَرَائِضَ بِأَهْلِهَا، فَمَا بَقِيَ فَهْوَ لأَوْلَى رَجُلٍ ذَكَرٍ
arti: Berikanlah bagian-bagian pasti kepada pemiliknya. Apa yang tersisa, untuk laki-laki yang paling dekat.
```

Dari mana sisa itu bisa diambil? Ada tiga jalan, dan masing-masing punya nama:

```ingat
judul: Cara mengingat tiga jenis ashabah
- Sendiri | bi nafsihi: karena dirinya sendiri
- Bersama laki-laki | bil ghair: ditarik laki-laki sederajat, 2:1
- Bersama keturunan perempuan | ma'al ghair: saudari di samping anak atau cucu perempuan
```

```dasar
Hadits pembagian warisan memerintahkan pemberian bagian pasti dahulu, kemudian sisa kepada laki-laki terdekat.
rujukan: R05-1
```

### Karena dirinya sendiri

[[bi-nafsihi]] berarti menjadi ashabah karena dirinya sendiri. Contohnya anak laki-laki, saudara laki-laki kandung, dan paman kandung. Semua ahli waris laki-laki masuk kelompok ini kecuali suami dan saudara seibu. Orang yang memerdekakan, laki-laki ataupun perempuan, juga dapat mewarisi melalui wala', yang dibahas pada [[>4-3-ayah-kakek-dan-wala]]. Seorang anak laki-laki yang sendirian mengambil seluruh harta; bersama istri ia mengambil sisa setelah bagian istri.

### Karena bersama laki-laki yang mengashabahkannya

[[bil-ghair]] berlaku pada empat pasangan. Yaitu anak perempuan bersama anak laki-laki, cucu perempuan bersama cucu laki-laki, saudari kandung bersama saudara kandung, dan saudari sebapak bersama saudara sebapak. Di dalam kelompok tersebut, bagian laki-laki dua kali bagian perempuan.

Pada kasus pembuka, istri mendapat 1/8. Sisanya dibagi kepada kedua anak dengan perbandingan 2:1. Anak perempuan tidak lagi mengambil 1/2, karena ia kini berbagi sisa bersama anak laki-laki.

Caranya sederhana: hitung "kepala". Setiap laki-laki dihitung dua, setiap perempuan dihitung satu, lalu sisa dibagi menurut jumlah kepala itu.

```soal
kode: K-4.1-3
tingkat: menengah
tanya: Sisa harta akan dibagi kepada dua anak laki-laki dan satu anak perempuan secara ashabah bil ghair. Sisa itu dibagi menjadi berapa bagian, dan berapa untuk anak perempuan?
* 5 bagian, anak perempuan 1 | Tepat. Dua anak laki-laki = 4 kepala, satu anak perempuan = 1 kepala, jumlahnya 5.
- 4 bagian, anak perempuan 2 | Belum tepat. Perempuan dihitung satu kepala, bukan dua.
- 3 bagian, anak perempuan 1 | Belum tepat. Setiap anak laki-laki dihitung dua kepala.
- 5 bagian, anak perempuan 2 | Belum tepat. Jumlah kepalanya benar (5), tetapi anak perempuan hanya 1 kepala; 4 bagian untuk kedua anak laki-laki.
pembahasan: Pada bil ghair, laki-laki mendapat dua kali bagian perempuan. Jumlahkan kepala (laki-laki 2, perempuan 1), lalu bagi sisa dengan jumlah itu.
rujukan: R05-4
```

Laki-laki yang mengubah perempuan menjadi ashabah disebut [[muashshib|mu'ashshib]]. Pada dasarnya ia harus sederajat dan sama kuat hubungannya. Khusus cucu perempuan yang membutuhkan, cucu laki-laki yang lebih rendah juga dapat mengashabahkannya; syaratnya dijelaskan pada [[>5-2-tabel-hajb]]. Keponakan laki-laki tidak mengashabahkan saudari sebapak.

### Bersama keturunan perempuan

[[maal-ghair|Ma'al ghair]] adalah keadaan saudari kandung atau saudari sebapak mengambil sisa bersama anak atau cucu perempuan dari anak laki-laki. Anak perempuan tetap mengambil bagian pastinya; saudari mengambil sisa. Mereka tidak membagi seluruh harta dengan rasio 2:1.

Bandingkan dua "bersama" yang sering tertukar:

```peraga
judul: Bil ghair dan ma'al ghair berdampingan
pengantar: Keduanya sama-sama berbunyi "bersama", tetapi cara membaginya berbeda.
pewaris: L
tampil: kotak-tabel
keadaan: Anak perempuan bersama anak laki-laki
ahli waris: ANAK_PR, ANAK_LK
penjelasan: **Bil ghair**: keduanya berbagi seluruh sisa, 2:1.
keadaan: Anak perempuan bersama saudari kandung
ahli waris: ANAK_PR, SAUDARI_KANDUNG
penjelasan: **Ma'al ghair**: anak perempuan mengambil bagian pasti 1/2, saudari mengambil sisa 1/2. Tidak ada 2:1.
```

Saudari kandung ma'al ghair berkekuatan seperti saudara kandung, sehingga menggugurkan saudara sebapak dan penerima sisa yang lebih jauh. Saudari sebapak ma'al ghair berkedudukan seperti saudara sebapak.

```tebak
tanya: Anak perempuan, saudari kandung, dan saudara laki-laki sebapak hadir bersama. Saudara sebapak itu laki-laki, dan "sisa untuk laki-laki terdekat". Siapa yang mengambil sisa?
jawab: Saudari kandung. Dengan ma'al ghair ia berkekuatan seperti saudara kandung, dan saudara kandung lebih dekat daripada saudara sebapak. Saudara sebapak gugur. Coba di simulasi berikut.
```

```simulasi
judul: Coba sendiri: kekuatan saudari ma'al ghair
pewaris: L
pilihan: ANAK_PR, ANAK_LK, SAUDARI_KANDUNG, SAUDARA_KANDUNG, SAUDARA_SEBAPAK, PAMAN_KANDUNG
awal: ANAK_PR, SAUDARI_KANDUNG, SAUDARA_SEBAPAK, PAMAN_KANDUNG
tampil: status
```

Lalu hapus anak perempuan. Apa yang terjadi pada saudara sebapak dan paman? Kemudian kembalikan anak perempuan dan tambahkan saudara laki-laki kandung.

```dasar
Tiga jenis ashabah disebutkan dalam Raudhah ath-Thalibin. Saudari bersama anak perempuan mengambil sisa, sebagaimana hadits Ibnu Mas'ud.
rujukan: R05-4, R05-5
```

## Memilih jenis yang tepat

```cara-berpikir
Apakah orang itu ashabah karena dirinya? -> tentukan kedudukannya di antara calon penerima sisa
Apakah perempuan bersama laki-laki yang mengashabahkannya? -> gunakan bil ghair dengan rasio 2:1
Apakah saudari bersama keturunan perempuan yang berhak mewarisi? -> periksa ma'al ghair
Apakah masih ada sisa setelah bagian pasti? -> hanya sisa itulah yang dibagikan kepada ashabah
```

Jangan mengartikan kata “bersama” sebagai aturan yang sama. Anak perempuan bersama anak laki-laki berbagi sisa, sedangkan anak perempuan bersama saudari kandung mempunyai dua cara mewarisi yang berbeda. Periksa hubungan mereka sebelum memilih perbandingan angka.

```video
menyusul: Video 3 menit bernarasi: tiga pintu menuju sisa harta (sendiri, ditarik saudara laki-laki, berdiri di samping anak perempuan), dengan kotak harta di tiap pintu.
```

## Cek pemahaman

```soal
kode: K-4.1-1
tingkat: menengah
tanya: Anak perempuan hadir bersama anak laki-laki. Bagaimana ia mewarisi?
- Ma'al ghair | Belum tepat. Ma'al ghair adalah kedudukan saudari bersama keturunan perempuan ([[#2]]).
- Tetap 1/2 | Belum tepat. Anak perempuan berbagi sisa bersama anak laki-laki ([[#2]]).
- Tetap 1/2, lalu anak laki-laki mengambil sisa | Belum tepat. Bersama anak laki-laki, anak perempuan kehilangan fardh 1/2 dan ikut mengambil sisa.
* Ashabah bil ghair | Tepat. Kedua anak berbagi sisa dengan perbandingan laki-laki dua kali perempuan.
pembahasan: Kedua anak berbagi sisa dengan perbandingan laki-laki dua kali perempuan.
rujukan: R05-4
```

```soal
kode: K-4.1-2
tingkat: menengah
tanya: Satu anak perempuan hadir bersama satu saudari kandung, tanpa ahli waris lain. Bagaimana bagian saudari?
- Selalu gugur oleh anak perempuan | Belum tepat. Anak perempuan tidak menggugurkan saudari kandung ([[#2]]).
- Mendapat 1/2 seperti anak perempuan | Belum tepat. Bersama anak perempuan, saudari kandung tidak mendapat fardh 1/2; ia mengambil sisa.
* Mengambil sisa | Tepat. Saudari menjadi ashabah ma'al ghair setelah anak perempuan menerima fardh.
- Dua kali bagian anak perempuan | Belum tepat. Keduanya tidak berbagi sebagai bil ghair ([[#2]]).
pembahasan: Saudari menjadi ashabah ma'al ghair setelah anak perempuan menerima fardh.
rujukan: R05-5
```

```soal
kode: K-4.1-4
tingkat: sulit
tanya: Ahli waris: anak perempuan, saudari kandung, dan paman kandung. Seseorang berkata, "Sisa untuk laki-laki terdekat, jadi paman yang mengambil sisa setelah anak perempuan." Bagaimana kamu menilainya?
- Keliru: paman dan saudari berbagi sisa 2:1 | Belum tepat. Paman bukan laki-laki sederajat dengan saudari, jadi bukan mu'ashshib-nya.
- Benar, karena hanya paman yang laki-laki | Belum tepat. Saudari kandung ma'al ghair juga penerima sisa, dan ia lebih dekat ([[#2c]]).
* Keliru: saudari kandung mengambil sisa sebagai ma'al ghair dan menggugurkan paman | Tepat. Ia berkekuatan seperti saudara kandung, yang lebih dekat daripada paman.
- Keliru: sisa dibagi rata antara saudari kandung dan paman | Belum tepat. Saudari ma'al ghair lebih dekat daripada paman, jadi paman gugur.
pembahasan: "Laki-laki terdekat" dibaca bersama kaidah ma'al ghair: saudari bersama keturunan perempuan menempati kedudukan saudara laki-lakinya.
rujukan: R05-5
```

## Ringkasnya

Tiga jenis ashabah dibedakan dari sebab seseorang mengambil sisa.

- Bi nafsihi: karena dirinya sendiri.
- Bil ghair: bersama laki-laki yang mengashabahkannya, dengan rasio 2:1.
- Ma'al ghair: saudari mengambil sisa bersama keturunan perempuan.

Jika ada beberapa calon penerima sisa, urutan mereka ditentukan pada [[>4-2-urutan-ashabah]].
