---
slug: 14-7-gabungan-ketidakpastian
modul: 14
urutan: 7
judul: Jika ketidakpastian lebih dari satu
tujuan: Setelah pelajaran ini kamu bisa menggabungkan beberapa ketidakpastian dalam satu perhitungan.
durasi: 6
tahap: lanjutan
prasyarat: 14-6-gharqa-hanbali
singgung: 15-1-murtad
---

```alur
tahap: lanjutan
tanya: Berapa kombinasi yang harus diperiksa, dan berapa yang pasti dibayar?
bekal: urutan keputusan dan hasil pelajaran [[>14-6-gharqa-hanbali]]
hasil: daftar kombinasi dan bagian terkecil setiap orang
```

```peta
Ketidakpastian lebih dari satu
  Gabungkan kemungkinan dulu -> #2
    Jalankan pembagian biasa tiap gabungan
    Bandingkan hak, beri bagian terkecil
  Jumlah taqdir mengikuti madzhab -> #3
  Batas hitung bukan batas hak -> #4
```

## Gambaran masalah

Satu pewaris dapat meninggalkan janin sekaligus orang hilang. Menyelesaikan keduanya secara terpisah lalu menjumlahkan hasilnya dapat memakai harta yang sama dua kali.

```tebak
tanya: Pewaris meninggalkan janin sekaligus seorang ahli waris yang hilang. Bolehkah dua masalah itu diselesaikan sendiri-sendiri lalu hasilnya dijumlahkan?
jawab: Jangan. Cara itu dapat memakai harta yang sama dua kali. Gabungkan semua kemungkinan lebih dahulu, baru bandingkan hak.
```

```soal
kode: K-14.7-3
tingkat: menengah
tanya: Ada dua orang hilang dan dua khuntsa musykil. Berapa kombinasi dasar sebelum penyederhanaan?
* 16 | Tepat. Dua orang hilang memberi 4 kombinasi, dua khuntsa memberi 2 × 2 = 4, hasilnya 4 × 4.
- 6 | Belum tepat. Enam bukan hasil perkalian pilihan yang ada ([[#3]]).
- 8 | Belum tepat. Delapan berasal dari menjumlahkan; pilihan dikalikan ([[#3]]).
- 4 | Belum tepat. Itu baru kombinasi dari satu sumber; dua sumber ketidakpastian dikalikan, 4 × 4.
pembahasan: Jumlah kombinasi dasar adalah hasil kali jumlah pilihan tiap sumber ketidakpastian.
rujukan: R13-4, R13-8, R13-9
```

## Gabungkan kemungkinan sebelum membandingkan hak

Setiap sumber ketidakpastian menghasilkan pilihan menurut madzhabnya. Gabungkan semua pilihan yang relevan, lalu pada tiap gabungan jalankan pembagian biasa. Untuk Syafi'i, bandingkan hak setiap orang di seluruh hasil gabungan dan berikan bagian terkecil yang pasti; sisanya ditahan.

Dua [[mafqud|mafqud]] mempunyai empat kombinasi: keduanya hidup, pertama hidup dan kedua wafat, pertama wafat dan kedua hidup, serta keduanya wafat. Jika ditambah satu [[khuntsa-musykil|khuntsa]], setiap kombinasi mempunyai dua [[taqdir|taqdir]] jenis kelamin sehingga menjadi delapan sebelum penyederhanaan.

```matriks
kolom: Syafi'i | Hanbali
Taqdir haml | Empat bentuk | Enam taqdir
Gabungan dengan dua mafqud dan satu khuntsa | Tidak ada daftar baku | Contoh operasional: 6 × 4 × 2 = 48
```

## Jumlah bentuk taqdir mengikuti madzhab

Empat bentuk taqdir [[haml|haml]] Syafi'i dibahas pada [[>13-3-haml-bagian-ditahan]]. Pada Hanbali, enam taqdir haml bersama dua mafqud dan satu khuntsa menghasilkan 6 × 4 × 2 = 48 kombinasi. Angka 48 itu contoh operasional Hanbali, bukan daftar baku Syafi'i.

| Sumber contoh | Jumlah pilihan |
|---|---|
| Dua mafqud | 4 |
| Satu khuntsa | 2 |
| Gabungan keduanya | 8 |

Gabungan yang memberikan pembagian identik boleh diringkas agar hitungan lebih ringan. Ringkasan tidak boleh menghapus suatu hasil yang mengubah hak siapa pun.

```ingat
judul: Cara mengingat: tiga larangan
- Jangan menjumlahkan | dua masalah terpisah dapat memakai harta dua kali
- Jangan memotong | kemungkinan tidak dihapus sembarang
- Jangan menyimpulkan | batas hitung bukan bukti kematian
penutup: Ringkasan boleh menggabungkan hasil yang **identik**, tidak boleh menghapus hasil yang mengubah hak siapa pun.
```

## Batas perhitungan bukan batas hak waris

Jumlah kemungkinan dapat bertambah sangat cepat. Jika jumlahnya melewati batas perhitungan aplikasi, data perlu diperjelas atau kasus perlu ditangani lebih lanjut; jangan memotong kemungkinan secara sembarang. Batas teknis tidak boleh dijadikan alasan menganggap seseorang wafat atau mengurangi jumlah janin.

Penyusunan gabungan merupakan kaidah hisab operasional dari prinsip bagian yang yakin, bukan contoh gabungan yang dinukil dari kitab. Pada lintas madzhab, aturan rata-rata untuk khuntsa dapat berbeda dari aqall untuk janin. Jangan mencampurkan keduanya tanpa menyusun urutan perhitungannya dengan jelas.

```cara-berpikir
judul: Urutan menangani lebih dari satu ketidakpastian
Apa saja sumber ketidakpastiannya? -> janin, orang hilang, atau khuntsa; tiap sumber punya pilihan menurut madzhabnya
Sudah digabung? -> jalankan pembagian biasa pada setiap gabungan
Ada gabungan dengan pembagian identik? -> boleh diringkas
Berapa dibayar sekarang? -> bagian terkecil yang pasti bagi setiap orang di seluruh gabungan, sisanya ditahan
Jumlah gabungan melewati batas aplikasi? -> perjelas data atau tangani lebih lanjut, jangan memotong sembarang
```

```tebak
tanya: Jelaskan ke temanmu: mengapa jumlah kemungkinan dikalikan, bukan dijumlahkan?
jawab: Karena tiap pilihan dari satu sumber dapat bertemu dengan setiap pilihan sumber lain. Dua orang hilang memberi 4 kombinasi, ditambah satu khuntsa menjadi 4 × 2 = 8.
```

```video
menyusul: Video 4 menit bernarasi: pohon kemungkinan yang bercabang dua di tiap sumber ketidakpastian, lalu cabang berhasil identik digabung dengan syarat tidak ada hak yang hilang.
```

## Perhatikan keputusan di Lab

Buka contoh berikut untuk mengikuti penerapan kaidah pada satu susunan keluarga. Periksa hubungan setiap penerima dan tahap yang menentukan haknya sebelum membandingkan angka akhir. Contoh ini merupakan latihan penerapan, bukan penetapan fakta bagi keluarga pembaca.

```kasus-berkas
judul: Contoh penerapan Syafi'i
cerita: Contoh ini sama dengan pelajaran 14-1; kali ini perhatikan langkah yang dibahas di pelajaran ini.
berkas: 14-mafqud-f1-syf.waris.json
harapan: lihat berkas
```

## Cek pemahaman

```soal
kode: K-14.7-1
tingkat: dasar
tanya: Dua mafqud dan satu khuntsa menghasilkan berapa kombinasi dasar?
- 6 | Belum tepat. Jumlah pilihan dikalikan, bukan ditambah. Lihat [[#3]].
* 8 | Tepat. Empat kombinasi mafqud dikalikan dua taqdir khuntsa.
- 4 | Belum tepat. Empat hanya kombinasi dua mafqud. Lihat [[#2]].
pembahasan: Dua mafqud memberi 4 kombinasi dan satu khuntsa memberi 2 pilihan, sehingga 4 × 2 = 8.
rujukan: R13-4, R13-8, R13-9
```

```soal
kode: K-14.7-2
tingkat: dasar
tanya: Jika jumlah kemungkinan melewati batas aplikasi?
- Anggap seluruh mafqud wafat | Belum tepat. Batas hitung bukan bukti kematian. Lihat [[#3]].
- Hapus sebagian kemungkinan secara acak | Belum tepat. Itu dapat menghilangkan hak. Lihat [[#2]].
* Perjelas data atau tangani kasus lebih lanjut | Tepat. Kemungkinan tidak boleh dipotong sembarang.
pembahasan: Batas hitung aplikasi bukan batas hak. Lengkapi data atau tangani kasusnya lebih lanjut.
rujukan: R13-4, R13-8, R13-9
```

```soal
kode: K-14.7-4
tingkat: sulit
tanya: Seseorang berkata, "Jumlah kemungkinan melewati batas aplikasi, jadi anggap saja dua orang hilang itu wafat agar hitungannya ringan." Bagaimana kamu menilainya?
- Benar, batas teknis boleh dipakai untuk menyederhanakan kasus | Belum tepat. Batas teknis tidak boleh menjadi alasan menganggap seseorang wafat ([[#4]]).
- Keliru: buang saja satu kemungkinan secara acak | Belum tepat. Itu dapat menghilangkan hak seseorang ([[#4]]).
- Keliru: anggap saja keduanya hidup agar bagian mereka aman | Belum tepat. Menganggap hidup juga merugikan pihak lain; yang dipakai tetap bagian yakin dan penahanan, atau data diperjelas.
* Keliru: perjelas data atau tangani kasus lebih lanjut; batas hitung bukan bukti kematian | Tepat. Jangan mengurangi kemungkinan atau jumlah janin hanya karena batas aplikasi.
pembahasan: Batas perhitungan bukan batas hak waris.
rujukan: R13-4, R13-8, R13-9
```

## Ringkasnya

Kombinasi dikalikan, bukan dijumlahkan.

- Dua mafqud dan satu khuntsa memberi 8 kombinasi.
- Batas aplikasi tidak boleh mengurangi kemungkinan.

Pertanyaan berikutnya dilanjutkan pada [[>15-1-murtad]].
