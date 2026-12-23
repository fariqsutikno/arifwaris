---
slug: 12-2-tanzil
modul: 12
urutan: 2
judul: Metode tanzil
tujuan: Setelah pelajaran ini kamu bisa menentukan keputusan pembagian dan batas penerapannya pada kasus yang dibahas.
durasi: 6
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

Seorang pewaris meninggalkan bibi dari ibu dan bibi dari ayah. Keduanya sama-sama disebut bibi dalam bahasa sehari-hari, tetapi apakah bagian keduanya sama?

```tebak
tanya: Bibi dari ibu dan bibi dari ayah sama-sama disebut bibi. Menurutmu, apakah bagian keduanya sama?
jawab: Tidak sama: 1/3 untuk bibi dari ibu dan 2/3 untuk bibi dari ayah; lihat bagian 3.
```

## Tempatkan pada perantaranya

[[tanzil|Tanzil]] mendudukkan [[dzawil-arham|dzawil arham]] pada posisi ahli waris yang menjadi perantaranya. Bibi dan paman dari ibu ditempatkan sebagai ibu; bibi dari ayah dan saudara seibu dari ayah (paman seibu) ditempatkan sebagai ayah. Kerabat lain dinaikkan melalui jalurnya hingga mencapai ahli waris bagian pasti atau ashabah.


```matriks
kolom: Ditempatkan sebagai ibu | Ditempatkan sebagai ayah
Kerabat | **Bibi dan paman dari ibu** | **Bibi dari ayah dan saudara seibu dari ayah (paman seibu)**
Bagian di kasus pembuka | Bibi dari ibu: 1/3 | Bibi dari ayah: 2/3
```

Setelah itu, periksa siapa lebih dahulu sampai kepada perantara, lalu terapkan bagian dan [[hajb|hajb]] antarperantara. Kaidah pendahuluan ini dirinci pada [[>12-3-arham-sabq-dan-dua-jalur]]. Nama hubungan saja belum menyelesaikan hitungan; jalur sampai perantara perlu ditulis.

```dasar
Ketentuan bagian ini mengikuti posisi Syafi’i dan rincian kaidah pada sumber pembahasan ini.
rujukan: R14-6, R14-8
```

## Membagi antarperantara, lalu turun ke cabang


```peta
Tanzil | tempatkan kerabat pada perantaranya -> #2
  Sebagai ibu | bibi dan paman dari ibu -> #2
  Sebagai ayah | bibi dari ayah, saudara seibu dari ayah (paman seibu) -> #2
  Bagi antarperantara | lebih dahulu -> #3
  Turun ke cabang | 2:1, kecuali perantara sama rata -> #3
```

Pada kasus pembuka, bibi dari ibu mengambil posisi ibu dan bibi dari ayah mengambil posisi ayah. Pembagian antarperantaranya menjadi 1/3 dan 2/3. Bagian itu kemudian diserahkan kepada cabang masing-masing.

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

Jika satu perantara diwakili beberapa orang, bagian perantara dibagi lagi kepada mereka. Posisi Syafi’i menggunakan perbandingan laki-laki dan perempuan 2:1, kecuali cabang yang perantaranya memang berbagi sama rata, seperti anak-anak saudara seibu. Jangan mengubah seluruh cabang menjadi sama rata; itu berbeda dari posisi Syafi’i.

```dasar
Ketentuan bagian ini mengikuti posisi Syafi’i dan rincian kaidah pada sumber pembahasan ini.
rujukan: R14-6, R14-8
```

## Tiga bentuk susunan

Satu dzawil arham mengambil seluruh harta jika tidak ada pasangan dan syarat pewarisannya terpenuhi. Beberapa orang dengan satu perantara membagi harta menurut pembagian perantara kepada mereka. Jika perantaranya berbeda, selesaikan bagian antarperantara terlebih dahulu.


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

Buka contoh berikut untuk mengikuti penerapan kaidah pada satu susunan keluarga. Periksa hubungan setiap penerima dan tahap yang menentukan haknya sebelum membandingkan angka akhir. Contoh ini merupakan latihan penerapan, bukan penetapan fakta bagi keluarga pembaca.

```kasus-berkas
judul: Contoh penerapan Syafi’i
cerita: Contoh ini sama dengan pelajaran 12-1; kali ini perhatikan langkah yang dibahas di pelajaran ini.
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
* Sebagai ibu | Tepat. Perhatikan syarat dan akibatnya pada penjelasan pelajaran ini.
- Sebagai saudari seibu | Belum tepat. Hubungan bibi dari ibu tidak ditanzil sebagai saudari. Lihat [[#2]].
- Sebagai ayah | Belum tepat. Posisi ayah dipakai bibi dari ayah. Lihat [[#3]].
pembahasan: Sebagai ibu. Keputusan mengikuti hubungan, keadaan, dan ketentuan yang telah dibedakan di atas.
rujukan: R14-6, R14-8
```

```soal
kode: K-12.2-2
tingkat: dasar
tanya: Apakah seluruh cabang dibagi sama rata menurut Syafi’i?
* Tidak; 2:1 dengan pengecualian cabang yang perantaranya sama rata | Tepat. Perhatikan syarat dan akibatnya pada penjelasan pelajaran ini.
- Ya, seluruhnya sama rata | Belum tepat. Itu bukan kaidah Syafi’i yang dibahas. Lihat [[#2]].
- Seluruhnya selalu 2:1 tanpa pengecualian | Belum tepat. Anak-anak saudara seibu merupakan pengecualian. Lihat [[#3]].
pembahasan: Tidak; 2:1 dengan pengecualian cabang yang perantaranya sama rata. Keputusan mengikuti hubungan, keadaan, dan ketentuan yang telah dibedakan di atas.
rujukan: R14-6, R14-8
```

```soal
kode: K-12.2-3
tingkat: menengah
tanya: Pewaris tidak meninggalkan pasangan, dan satu-satunya kerabatnya adalah saudara seibu dari ayahnya (paman seibu) (syarat pewarisan dzawil arham terpenuhi). Bagaimana ia ditempatkan dan berapa bagiannya?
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

Dzawil arham memerlukan pemeriksaan syarat pewarisan, jalur perantara, dan urutan pendahuluan sebelum bagiannya dapat dibagikan.

- Sebagai ibu.
- Tidak; 2:1 dengan pengecualian cabang yang perantaranya sama rata.

Pertanyaan berikutnya dilanjutkan pada [[>12-3-arham-sabq-dan-dua-jalur]].
