---
slug: 12-2-tanzil
modul: 12
urutan: 2
judul: Metode tanzil
tujuan: Setelah pelajaran ini kamu bisa menentukan keputusan pembagian dan batas penerapannya pada kasus yang dibahas.
durasi: 10
tahap: lanjutan
prasyarat: 12-1-dzawil-arham
singgung: 12-3-arham-sabq-dan-dua-jalur
---

```alur
tahap: lanjutan
tanya: Apa yang perlu dipastikan sebelum bagian pada kasus ini dapat diserahkan?
bekal: urutan keputusan dan hasil pelajaran [[>12-1-dzawil-arham]]
hasil: keputusan mengenai penerima, bagian yang pasti, dan hal yang perlu diselesaikan lebih dahulu
```

## Gambaran masalah

Seorang pewaris meninggalkan bibi dari pihak ibu dan bibi dari pihak ayah. Keduanya disebut bibi, tetapi apakah mereka mendapat bagian yang sama?

```tebak
tanya: Bibi dari ibu dan bibi dari ayah sama-sama disebut bibi. Menurutmu, apakah bagian keduanya sama?
jawab: Tidak sama. Dalam contoh ini, bibi dari ibu mendapat 1/3 dan bibi dari ayah mendapat 2/3. Lihat alasannya di bagian berikut.
```

## Tempatkan pada perantaranya

Dengan metode [[tanzil|tanzil]], dzawil arham ditempatkan pada kedudukan ahli waris yang menjadi perantaranya. Bibi dan paman dari ibu ditempatkan sebagai ibu. Bibi dari ayah dan paman seibu ditempatkan sebagai ayah. Kerabat lain ditelusuri melalui jalurnya sampai kepada ahli waris bagian pasti atau ashabah.


```matriks
kolom: Ditempatkan sebagai ibu | Ditempatkan sebagai ayah
Kerabat | **Bibi dan paman dari ibu** | **Bibi dari ayah dan paman seibu**
Bagian di kasus pembuka | Bibi dari ibu: 1/3 | Bibi dari ayah: 2/3
```

Setelah itu, periksa siapa yang lebih dahulu sampai kepada perantara. Lalu terapkan bagian dan hajb di antara para perantara. Kaidah ini dijelaskan pada [[>12-3-arham-sabq-dan-dua-jalur]]. Nama hubungan saja belum cukup; tuliskan juga jalur menuju perantaranya.

```dasar
Ketentuan bagian ini mengikuti posisi Syafi’i dan rincian kaidah pada sumber pembahasan ini.
rujukan: R14-6, R14-8
```

## Membagi antarperantara, lalu turun ke cabang


```peta
Tanzil | tempatkan kerabat pada perantaranya -> #2
  Sebagai ibu | bibi dan paman dari ibu -> #2
  Sebagai ayah | bibi dari ayah, paman seibu -> #2
  Bagi antarperantara | lebih dahulu -> #3
  Turun ke cabang | 2:1, kecuali perantara sama rata -> #3
```

Pada kasus pembuka, bibi dari ibu ditempatkan sebagai ibu, sedangkan bibi dari ayah sebagai ayah. Bagian kedua perantara itu adalah 1/3 dan 2/3. Setelah itu, bagian masing-masing diberikan kepada cabangnya.

| Kerabat | Perantara | Bagian akhir |
|---|---|---|
| Bibi dari ibu | Ibu | 1/3 |
| Bibi dari ayah | Ayah | 2/3 |


```ingat
judul: Cara mengingat: tiga langkah tanzil
- Tempatkan | kerabat diganti perantaranya (2)
- Bagi | selesaikan bagian antarperantara dahulu (3)
- Turun | bagian perantara dibagi ke cabang (3)
penutup: Nama hubungan saja belum cukup; **jalur ke perantara** harus ditulis.
```

Jika satu perantara diwakili beberapa orang, bagi bagian perantara itu kepada mereka. Menurut Syafi’i, perbandingan laki-laki dan perempuan adalah 2:1. Pengecualiannya adalah cabang yang perantaranya memang berbagi rata, seperti anak-anak saudara seibu.

```dasar
Ketentuan bagian ini mengikuti posisi Syafi’i dan rincian kaidah pada sumber pembahasan ini.
rujukan: R14-6, R14-8
```

## Tiga bentuk susunan

Jika hanya ada satu dzawil arham, tidak ada pasangan, dan syarat pewarisannya terpenuhi, ia menerima seluruh harta. Jika beberapa orang memiliki satu perantara, bagian perantara dibagi kepada mereka. Jika perantaranya berbeda, hitung dahulu bagian setiap perantara.


```tebak
tanya: Anak laki-laki dan perempuan dari saudara seibu mewarisi lewat perantaranya. Menurutmu, dibagi 2:1 juga?
jawab: Tidak. Ini pengecualian: perantaranya memang berbagi sama rata, sehingga cabangnya juga sama rata.
```
```lipat
judul: Bagaimana metode qarabah madzhab Hanafi?
Metode *qarabah* dalam madzhab Hanafi memakai urutan kedekatan tersendiri. Metode itu cukup dibedakan dari tanzil; jangan mencampur urutannya ke perhitungan Syafi’i.
```

```dasar
Ketentuan bagian ini mengikuti posisi Syafi’i dan rincian kaidah pada sumber pembahasan ini.
rujukan: R14-6, R14-8
```

## Perhatikan keputusan di Lab

Buka contoh berikut di Lab. Periksa hubungan setiap penerima dan tahap yang menentukan haknya, lalu bandingkan hasil akhirnya. Contoh ini adalah latihan untuk satu susunan keluarga.

```kasus-berkas
judul: Contoh penerapan Syafi’i
berkas: 12-arham-khalah-ammah.waris.json
harapan: lihat berkas
```


```tebak
tanya: Jelaskan ke temanmu: mengapa dua bibi tidak mendapat bagian yang sama?
jawab: Karena perantaranya berbeda: bibi dari ibu ditempatkan sebagai ibu, bibi dari ayah sebagai ayah, sehingga bagian antarperantara 1/3 dan 2/3.
```

```video
menyusul: Video 4 menit bernarasi: dua bibi berdiri di tempat ibu dan ayah, lalu bagian turun kepada cabangnya.
```

## Cek pemahaman

```soal
kode: K-12.2-1
tingkat: dasar
tanya: Bagaimana bibi dari ibu ditempatkan?
* Sebagai ibu | Tepat. Bibi dari ibu ditempatkan pada kedudukan ibu.
- Sebagai saudari seibu | Belum tepat. Hubungan bibi dari ibu tidak ditanzil sebagai saudari. Lihat [[#2]].
- Sebagai ayah | Belum tepat. Posisi ayah dipakai bibi dari ayah. Lihat [[#3]].
pembahasan: Dengan tanzil, bibi dari ibu ditempatkan sebagai ibu, sedangkan bibi dari ayah ditempatkan sebagai ayah.
rujukan: R14-6, R14-8
```

```soal
kode: K-12.2-2
tingkat: dasar
tanya: Apakah seluruh cabang dibagi sama rata menurut Syafi’i?
* Tidak; 2:1 dengan pengecualian cabang yang perantaranya sama rata | Tepat. Anak-anak saudara seibu adalah contoh pengecualiannya.
- Ya, seluruhnya sama rata | Belum tepat. Itu bukan kaidah Syafi’i yang dibahas. Lihat [[#2]].
- Seluruhnya selalu 2:1 tanpa pengecualian | Belum tepat. Anak-anak saudara seibu merupakan pengecualian. Lihat [[#3]].
pembahasan: Menurut Syafi’i, pembagian cabang memakai 2:1, kecuali cabang yang perantaranya berbagi rata, seperti anak-anak saudara seibu.
rujukan: R14-6, R14-8
```

```soal
kode: K-12.2-3
tingkat: menengah
tanya: Pewaris tidak meninggalkan pasangan, dan satu-satunya kerabatnya adalah paman seibu (syarat pewarisan dzawil arham terpenuhi). Bagaimana ia ditempatkan dan berapa bagiannya?
* Sebagai ayah, mengambil seluruh harta | Tepat. Satu dzawil arham tanpa pasangan mengambil seluruh harta.
- Sebagai ibu, mendapat 1/3 | Belum tepat. Paman seibu ditempatkan sebagai ayah ([[#2]]).
- Sebagai ayah, mendapat 2/3 saja | Belum tepat. Tanpa pasangan dan tanpa perantara lain, ia mengambil seluruhnya ([[#4]]).
pembahasan: Paman seibu ditempatkan sebagai ayah; satu orang tanpa pasangan mengambil seluruh harta.
rujukan: R14-6
```

```soal
kode: K-12.2-4
tingkat: sulit
tanya: Temanmu berkata, "Bibi dari ibu dan bibi dari ayah sama-sama bibi, jadi bagiannya sama." Bagaimana kamu menilainya?
- Benar, nama hubungan yang sama berarti bagian sama | Belum tepat. Yang menentukan ialah perantaranya ([[#2]]).
* Keliru: perantaranya berbeda, jadi bibi dari ibu 1/3 dan bibi dari ayah 2/3 | Tepat. Bagian dihitung antarperantara lebih dahulu.
- Keliru: bibi dari ibu gugur karena ada bibi dari ayah | Belum tepat. Keduanya mendapat bagian ([[#3]]).
pembahasan: Bibi dari ibu ditempatkan sebagai ibu dan bibi dari ayah sebagai ayah.
rujukan: R14-6
```

## Ringkasnya

Tanzil menempatkan dzawil arham pada kedudukan ahli waris yang menjadi perantaranya.

- Hitung bagian para perantara terlebih dahulu, lalu teruskan kepada cabang masing-masing.
- Pembagian cabang memakai perbandingan 2:1 menurut Syafi’i, dengan pengecualian cabang yang perantaranya berbagi rata.

Pertanyaan berikutnya dilanjutkan pada [[>12-3-arham-sabq-dan-dua-jalur]].
