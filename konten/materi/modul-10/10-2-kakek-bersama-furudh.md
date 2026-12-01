---
slug: 10-2-kakek-bersama-furudh
modul: 10
urutan: 2
judul: Kakek bersama saudara dan ashabul furudh
tujuan: Setelah pelajaran ini kamu bisa membandingkan tiga pilihan bagian kakek setelah bagian pasti diberikan.
durasi: 10
tahap: bagian
prasyarat: 10-1-kakek-dan-saudara
singgung: 10-3-muaddah
---

```alur
tahap: bagian
tanya: Dari sisa yang tersedia, pilihan mana paling besar bagi kakek?
bekal: penetapan bagian pada kasus kakek dan saudara ([[>10-1-kakek-dan-saudara]])
hasil: bagian kakek dan saudara untuk hisab berikutnya
```

## Istri mengubah dasar perbandingan

Seorang laki-laki wafat meninggalkan istri, kakek, dan tiga saudara laki-laki kandung. Istri mendapat 1/4. Sesudah itu, apakah kakek memilih sepertiga seluruh harta seperti ketika tidak ada pemilik bagian pasti lain?

```kasus
judul: Studi kasus
cerita: Istri mendapat seperempat. Kakek memilih sepertiga sisa, yang bernilai seperempat seluruh harta.
pewaris: L
ahli waris: ISTRI, KAKEK, 3 SAUDARA_KANDUNG
harta: 120.000.000
harapan: ISTRI 3, KAKEK 3, SAUDARA_KANDUNG 6; ashl 12
```

## Tiga pilihan dengan dasar berbeda

Bekal [[>10-1-kakek-dan-saudara]] masih berlaku untuk memahami [[muqasamah]], tetapi kini ada [[ashabul-furudh]] lain. Setelah bagian pasti diberikan, kakek memilih yang terbaik dari tiga nilai berikut.

| Pilihan | Dasar yang dipakai |
|---|---|
| Muqasamah | Sisa sesudah bagian pasti, dengan kakek dihitung sebagai satu saudara laki-laki |
| Sepertiga sisa | Hanya sisa sesudah bagian pasti |
| Seperenam seluruh harta | Seluruh harta sebelum bagian pasti dikeluarkan |

Pada contoh pembuka, sisa 3/4. Muqasamah memberi kakek 3/16. Sepertiga sisa memberi 1/4, sedangkan pilihan ketiga 1/6. Nilai terbesar ialah 1/4. Sisa untuk tiga saudara adalah 1/2, sehingga masing-masing mendapat 1/6. Dengan penyebut akhir 12: istri 3, kakek 3, dan tiap saudara 2.

```dasar
Dengan pemilik bagian pasti lain, kakek mendapat pilihan terbaik dari muqasamah, sepertiga sisa, dan seperenam seluruh harta menurut Raudhah ath-Thalibin.
rujukan: R08-3
```

## Bila sisa hanya seperenam atau kurang

Jika sisa sesudah bagian pasti tepat 1/6, kakek memperoleh 1/6 dan saudara tidak mendapat bagian. Bila sisa kurang dari 1/6 atau sudah habis, kakek tetap diberi fardh 1/6 dan berlaku [[aul|'aul]] bila diperlukan. Saudara gugur karena tidak memperoleh sisa. Ada satu pengecualian khusus: [[>10-4-akdariyyah]].

Misalnya, suami, kakek, seorang anak perempuan, dan saudara laki-laki kandung. Suami mendapat 1/4 dan anak perempuan 1/2; sisa 1/4. Kakek lebih diuntungkan oleh 1/6 daripada muqasamah sisa, yang hanya 1/8. Saudara mendapat sisa 1/12.

```kasus
judul: Studi kasus
cerita: Kakek memilih seperenam seluruh harta. Jangan selalu memilih sepertiga sisa.
pewaris: P
ahli waris: SUAMI, KAKEK, ANAK_PR, SAUDARA_KANDUNG
harta: 120.000.000
harapan: SUAMI 3, KAKEK 2, ANAK_PR 6, SAUDARA_KANDUNG 1; ashl 12
```

## Cara mempersingkat perbandingan

Jika jumlah bagian pasti lebih dari 1/2, sepertiga sisa tidak dapat mengalahkan 1/6 seluruh harta. Jika jumlah bagian pasti kurang dari 1/2, pilihan 1/6 tidak mungkin menjadi yang terbaik. Jika tepat 1/2, sepertiga sisa sama dengan 1/6. Ini membantu mempersempit pilihan, tetapi muqasamah tetap perlu diperiksa.

```cara-berpikir
judul: Membandingkan hak kakek
Apakah pola akdariyyah terpenuhi? -> bila ya, gunakan penyelesaian khusus
Berapa sisa sesudah pemilik bagian pasti lain mendapat haknya? -> jadikan sisa dasar dua pilihan pertama
Apakah sisa seperenam atau kurang? -> tetapkan seperenam untuk kakek, aul bila perlu, saudara tidak mendapat bagian
Jika sisa lebih besar, berapa tiga pilihan kakek? -> bandingkan secara tepat dan pilih yang terbesar
Apakah ada campuran kandung dan sebapak? -> lanjutkan pemeriksaan muaddah sebelum menetapkan sisa saudara
```

Kekeliruan utama ialah memakai sepertiga seluruh harta pada kolom yang seharusnya sepertiga sisa. Tuliskan dasar tiap pilihan sebelum membandingkan nilainya, agar pilihan yang tampak besar memang berasal dari perhitungan yang sesuai.

## Cek pemahaman

```soal
kode: K-10.2-1
tingkat: menengah
tanya: Dalam contoh istri, kakek, tiga saudara kandung, apa yang dipilih kakek?
* 1/3 sisa, yaitu 1/4 total | Tepat. Ini nilai terbesar di antara tiga pilihan.
- 1/3 seluruh harta | Belum tepat. Dengan furudh, pilihan ini adalah sepertiga sisa ([[#2]]).
- Muqasamah selalu, tanpa perbandingan | Belum tepat. Tiga pilihan harus diperiksa ([[#2]]).
pembahasan: Periksa susunan lalu gunakan kaidah yang sesuai, sebelum mengubahnya menjadi saham.
rujukan: R08-3
```

```soal
kode: K-10.2-2
tingkat: menengah
tanya: Sisa setelah bagian pasti tepat seperenam, dan bukan akdariyyah. Bagaimana kakek dan saudara?
* Kakek mendapat seperenam, saudara tidak mendapat bagian | Tepat. Sisa tepat seperenam seluruhnya menjadi bagian kakek.
- Keduanya selalu berbagi sama rata | Belum tepat. Ketentuan sisa seperenam berlaku sebelum pilihan biasa ([[#3]]).
- Saudara mendapat fardh tambahan | Belum tepat. Tidak ada fardh itu pada pola umum ini ([[#3]]).
pembahasan: Sisa seperenam atau kurang mempunyai ketentuan khusus bagi kakek.
rujukan: R08-3
```

## Ringkasnya

Bagian kakek ditetapkan setelah susunan keluarga diperiksa.

- Gunakan kaidah pada pola yang tepat.
- Bedakan penetapan bagian dari aul dan tashih.
- Periksa jumlah saham akhir sebelum konversi nominal.

Selanjutnya, pertanyaan ini diteruskan pada [[>10-3-muaddah]].
