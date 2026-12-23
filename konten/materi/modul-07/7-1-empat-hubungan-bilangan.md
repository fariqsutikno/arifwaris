---
slug: 7-1-empat-hubungan-bilangan
modul: 7
urutan: 1
judul: Empat hubungan bilangan
tujuan: Setelah pelajaran ini kamu bisa membandingkan dua bilangan dan memilih bilangan gabungan terkecil.
durasi: 8
tahap: tashih
prasyarat: 6-3-radd
singgung: 
---

```alur
tahap: tashih
tanya: Bagaimana dua bilangan digabung tanpa membuat pengali terlalu besar?
bekal: kaidah pada [[>6-3-radd]]
hasil: pemahaman hubungan bilangan untuk memilih pengali tashih
```

```peta
Nisab arba' | empat cara membandingkan dua bilangan
  Tamatsul | kedua bilangan sama -> #3a
  Tadakhul | yang kecil membagi habis yang besar -> #3b
  Tawafuq | tidak saling membagi, FPB lebih dari 1 -> #3c
  Tabayun | FPB sama dengan 1 -> #3d
```

## Gambaran masalah

Empat istri berbagi satu [[saham|saham]], sedangkan tiga saudara kandung berbagi tiga saham. Saham saudara sudah bulat per orang; saham para istri belum. Kita perlu memperbesar ukuran hitungan tanpa mengubah hak mereka.

```tebak
tanya: Hitung dulu: satu saham harus dibagi rata kepada empat istri, dan tiga saham sudah pas untuk tiga saudara. Seluruh saham dikalikan berapa agar semua bulat?
jawab: Dikalikan 4. Satu saham istri menjadi 4, masing-masing satu. Saham saudara 3 menjadi 12, masing-masing 4. Lihat tabelnya.
```

```kasus
cerita: Empat istri berbagi 1/4; tiga saudara berbagi sisa.
pewaris: L
ahli waris: 4 ISTRI, 3 SAUDARA_KANDUNG
harta: 120.000.000
harapan: ISTRI 4, SAUDARA_KANDUNG 12; ashl 16
```

## Dua pekerjaan yang berbeda

[[tashih]] mencari bilangan pembagi agar saham tiap orang bulat. Sebelum memilih pengalinya, kita perlu membandingkan bilangan. Empat hubungan ini disebut *nisab arba'*. Hasil penggabungannya setara dengan [[kpk|KPK]], yaitu bilangan terkecil yang dapat dibagi habis oleh bilangan-bilangan yang digabung.

Jangan mencampur pekerjaan menggabungkan dua bilangan bebas dengan pekerjaan membandingkan saham satu kelompok terhadap kepalanya. Penggabungan memakai empat hubungan. Perbandingan saham dan kepala untuk mencari pengali kelompok cukup memakai [[fpb|FPB]], sebagaimana dijelaskan pada [[>7-2-tashih]]. Perbedaan tujuan ini menentukan rumus yang dipakai.

```dasar
Empat hubungan bilangan disebutkan dalam Raudhah ath-Thalibin. KPK dan FPB adalah kaidah hisab, bukan aturan pembagian fikih yang baru.
rujukan: R10-1, R10-4
```

## Empat hubungan, satu tujuan

### Sama: tamatsul

[[tamatsul]] berarti kedua bilangan sama. Jika simpanan dari dua kelompok sama-sama 3, cukup ambil 3. Mengalikannya menjadi 9 tidak mengubah perbandingan hak, tetapi membuat hitungan lebih besar daripada yang diperlukan. Bayangkan dua baris yang masing-masing berisi tiga petak: ukuran tiga petak sudah cocok untuk keduanya.

### Saling masuk: tadakhul

[[tadakhul]] berarti bilangan kecil habis membagi bilangan besar. Bilangan 3 dan 6 bergabung pada 6. Enam petak dapat dikelompokkan menjadi dua rangkaian tiga, sehingga kita tidak perlu memakai 18. Pengecualian istilah untuk angka 1 dibahas sesudah tabel.

### Memiliki faktor bersama: tawafuq

[[tawafuq]] berarti kedua bilangan tidak saling membagi habis, tetapi mempunyai FPB lebih dari 1. Contohnya 4 dan 6: keduanya dapat dibagi 2, sehingga FPB-nya 2. FPB adalah angka terbesar yang habis membagi keduanya.

Dari FPB kita memperoleh [[wafq]], yaitu bilangan dibagi FPB. Gabungannya 6 dikali wafq 4, yaitu 6 × 2 = 12.

Dua belas petak dapat dibagi menjadi tiga rangkaian empat atau dua rangkaian enam. Mengalikan langsung 4 × 6 menghasilkan 24, padahal setengahnya sudah cukup. Faktor bersama itulah yang mencegah pengali berlebihan.

### Tidak memiliki faktor bersama: tabayun

[[tabayun]] berarti FPB kedua bilangan adalah 1. Contohnya 3 dan 4: tidak ada faktor bersama selain 1. Keduanya digabung dengan perkalian, sehingga hasilnya 12. Pada keadaan ini, perkalian langsung memang menghasilkan bilangan gabungan terkecil.

| Hubungan | Bilangan | Bilangan gabungan |
|---|---|---|
| Tamatsul | 3 dan 3 | 3 |
| Tadakhul | 3 dan 6 | 6 |
| Tawafuq | 4 dan 6 | 12 |
| Tabayun | 3 dan 4 | 12 |

Tabel memperlihatkan bahwa dua hubungan berbeda dapat menghasilkan gabungan yang sama. Karena itu, hubungan tidak ditentukan dengan menebak hasil akhir, melainkan dengan memeriksa kedua bilangan asal.

```ingat
judul: Cara mengingat: empat hubungan
- Sama | ambil salah satu
- Masuk | ambil yang besar
- Faktor | satu bilangan kali wafq
- Asing | kalikan keduanya
penutup: Kalau salah satu bilangan **1**, langsung tabayun, sebelum memeriksa yang lain.
```

```soal
kode: K-7.1-3
tingkat: menengah
tanya: Hitung dulu: pengali minimal (simpanan) dua kelompok adalah 6 dan 9. Berapa gabungan terkecilnya?
- 9 | Belum tepat. 9 tidak habis dibagi 6 ([[#3b]]).
- 54 | Belum tepat. 6 dan 9 sama-sama habis dibagi 3, jadi perkalian langsung berlebihan ([[#3c]]).
- 36 | Belum tepat. 36 habis dibagi 6 dan 9, tetapi bukan yang terkecil; 18 sudah cukup.
* 18 | Tepat. FPB 6 dan 9 ialah 3 (tawafuq); 6 dikali wafq 3 menghasilkan 18.
pembahasan: 9 dibagi FPB 3 menghasilkan wafq 3; 6 × 3 = 18.
rujukan: R10-4
```

```lipat
judul: Contoh tambahan untuk tiap hubungan
| Bilangan | Hubungan | Gabungan |
|---|---|---|
| 5 dan 5 | Tamatsul | 5 |
| 2 dan 8 | Tadakhul | 8 |
| 6 dan 8 | Tawafuq (FPB 2) | 24 |
| 5 dan 7 | Tabayun | 35 |
```

```dasar
Tamatsul mengambil salah satu bilangan; tadakhul mengambil yang besar; tawafuq memakai wafq; tabayun mengalikan keduanya.
rujukan: R10-1, R10-4
```

## Angka 1 mempunyai kaidah tersendiri

Dalam kaidah hisab ini, setiap bilangan yang bertemu 1 disebut tabayun, termasuk 1 dengan 4. Pemeriksaan ini didahulukan sebelum tadakhul. Walaupun 1 secara aritmetika membagi semua bilangan, istilah yang dipakai di sini tetap tabayun; hasil gabungannya 1 × 4 = 4.

Pada kasus pembuka, saham istri 1 dibandingkan empat kepala. Keduanya tabayun, sehingga diperlukan pengali 4 untuk menjadikan saham tiap istri bulat. Saudara tidak membutuhkan pengali karena tiga saham sudah habis dibagi tiga orang. Penyebut 4 berubah menjadi 16; kelompok istri menerima 4 saham, masing-masing satu.

```peraga
judul: Lihat apa yang berubah ketika istri menjadi empat
pewaris: L
tampil: kotak-tabel
keadaan: Satu istri
ahli waris: ISTRI, 3 SAUDARA_KANDUNG
penjelasan: Satu istri menerima 1/4 utuh, jadi saham istri sudah bulat.
keadaan: Empat istri
ahli waris: 4 ISTRI, 3 SAUDARA_KANDUNG
penjelasan: Satu saham dibagi empat orang tidak bulat. Penyebut diperbesar agar tiap istri memperoleh saham bulat, sedangkan hak kelompok istri tetap 1/4.
```

```dasar
Kaidah hisab mendahulukan ketentuan bahwa setiap bilangan bersama 1 adalah tabayun.
rujukan: R10-5
```

## Memakai hubungan di tempat yang tepat

Empat hubungan tidak hanya muncul pada tashih. Pada [[>6-1-ashlul-masalah]], kita menggabungkan penyebut bagian pasti untuk menemukan ashl. Pada [[>6-3-radd]], penyebut bagian pasangan dan perbandingan penerima [[radd|radd]] juga perlu disatukan. Hak fikihnya telah ditentukan lebih dahulu; hubungan bilangan menjaga hitungannya tepat dan sekecil mungkin.

```cara-berpikir
Apakah salah satu bilangan 1? -> gunakan kaidah tabayun
Apakah kedua bilangan sama? -> tamatsul, ambil salah satunya
Apakah bilangan kecil membagi habis yang besar? -> tadakhul, ambil yang besar
Apakah FPB lebih dari 1? -> tawafuq, kalikan satu bilangan dengan wafq yang lain
Jika FPB 1? -> tabayun, kalikan keduanya
```

Kesalahan yang sering terjadi ialah selalu mengalikan atau menyebut pasangan 1 dan 4 sebagai tadakhul. Ada juga yang memakai rumus “ambil yang besar” ketika sedang mencari pengali satu kelompok. Periksa tujuan perbandingan lebih dahulu. Rincian yang terakhir akan langsung dipakai pada pelajaran tashih.

```tebak
tanya: Jelaskan ke temanmu: kenapa 4 dan 6 bergabung di 12, bukan 24, padahal 3 dan 4 bergabung di 12 dengan cara dikali?
jawab: Karena 4 dan 6 sama-sama habis dibagi 2, sehingga setengah dari perkalian sudah cukup. Pada 3 dan 4 tidak ada faktor bersama, jadi perkalian penuh memang yang terkecil.
```

```video
menyusul: Video 3 menit bernarasi: dua deretan petak digabung menjadi satu deretan terkecil pada empat contoh, satu untuk tiap hubungan.
```

## Cek pemahaman

```soal
kode: K-7.1-1
tingkat: menengah
tanya: Pengali minimal (simpanan) dua kelompok adalah 4 dan 6. Berapa gabungan terkecil?
- 24 | Belum tepat. Keduanya memiliki FPB 2 sehingga perkalian langsung berlebihan ([[#2]]).
* 12 | Tepat. 4 dan 6 tawafuq; 6 dikali wafq 4 menghasilkan 12.
- 6 | Belum tepat. 6 tidak habis dibagi 4 ([[#2]]).
- 10 | Belum tepat. Simpanan tidak dijumlahkan; digabung dengan empat hubungan bilangan.
pembahasan: 4 dan 6 tawafuq; 6 dikali wafq 4 menghasilkan 12.
rujukan: R10-4
```

```soal
kode: K-7.1-2
tingkat: menengah
tanya: Bagaimana menyebut hubungan 1 dan 4 dalam kaidah ini?
- Tawafuq | Belum tepat. Tawafuq butuh faktor bersama lebih dari 1; bersama angka 1 selalu tabayun.
* Tabayun | Tepat. Setiap bilangan bersama 1 disebut tabayun dalam kaidah hisab ini.
- Tadakhul | Belum tepat. Kaidah angka 1 didahulukan ([[#2]]).
- Tamatsul | Belum tepat. Keduanya tidak sama ([[#2]]).
pembahasan: Setiap bilangan bersama 1 disebut tabayun dalam kaidah hisab ini.
rujukan: R10-5
```

```soal
kode: K-7.1-4
tingkat: sulit
tanya: Dewi berkata, "Untuk 8 dan 12, ambil saja yang besar, jadi 12." Bagaimana menilai pendapat Dewi?
- Salah, jawabannya 96 karena keduanya dikalikan | Belum tepat. Perkalian langsung berlebihan bila ada faktor bersama ([[#3c]]).
- Benar, sebab 12 lebih besar dari 8 | Belum tepat. Mengambil yang besar hanya berlaku bila yang kecil habis membagi yang besar (tadakhul) ([[#3b]]).
- Kurang tepat, karena 8 dan 12 tabayun sehingga gabungannya 96 | Belum tepat. 8 dan 12 berbagi faktor 4, jadi tawafuq, bukan tabayun.
* Kurang tepat, karena 8 dan 12 tawafuq dengan FPB 4, sehingga gabungannya 24 | Tepat. 8 tidak membagi 12, FPB-nya 4, dan 8 × (12 ÷ 4) = 24.
pembahasan: 12 tidak habis dibagi 8, jadi bukan tadakhul. FPB 4 membuat gabungannya 8 × 3 = 24, bukan 12 dan bukan 96.
rujukan: R10-1, R10-4
```

## Ringkasnya

Empat hubungan membantu memperoleh bilangan gabungan terkecil.

- Sama: ambil salah satu.
- Saling masuk: ambil yang besar.
- Berfaktor bersama: gunakan wafq.
- FPB satu: kalikan, dengan kaidah khusus angka 1 didahulukan.

Pada [[>7-2-tashih]], hubungan ini dipakai untuk menyatukan kebutuhan pengali beberapa kelompok.
