---
slug: 10-2-kakek-bersama-furudh
modul: 10
urutan: 2
judul: Kakek bersama saudara dan ashabul furudh
tujuan: Setelah pelajaran ini kamu bisa membandingkan tiga pilihan bagian kakek setelah bagian pasti diberikan.
durasi: 7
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

```tebak
tanya: Tanpa istri, kakek bersama tiga saudara memilih sepertiga seluruh harta. Sekarang istri mengambil 1/4 lebih dulu. Menurutmu, berapa bagian kakek: lebih dari 1/3, 1/3 pas, atau kurang dari 1/3 seluruh harta?
jawab: Kurang dari 1/3 seluruh harta. Pilihannya kini dihitung dari sisa, jadi kakek mendapat 1/4 seluruh harta. Lihat tabelnya.
```

```kasus
judul: Studi kasus
cerita: Istri mendapat seperempat. Kakek memilih sepertiga sisa, yang bernilai seperempat seluruh harta.
pewaris: L
ahli waris: ISTRI, KAKEK, 3 SAUDARA_KANDUNG
harta: 120.000.000
harapan: ISTRI 3, KAKEK 3, SAUDARA_KANDUNG 6; ashl 12
```

```peta
Kakek bersama furudh | tiga pilihan, ambil yang terbesar
  Muqasamah | dari sisa, kakek dihitung satu saudara laki-laki -> #2
  Sepertiga sisa | hanya sisa sesudah bagian pasti -> #2
  Seperenam | dari seluruh harta -> #2
  Sisa seperenam atau kurang | kakek 1/6, saudara tidak mendapat -> #3
```

## Tiga pilihan dengan dasar berbeda

Bekal [[>10-1-kakek-dan-saudara]] masih berlaku untuk memahami [[muqasamah]], tetapi kini ada [[ashabul-furudh]] lain. Setelah bagian pasti diberikan, kakek memilih yang terbaik dari tiga nilai berikut.

| Pilihan | Dasar yang dipakai |
|---|---|
| Muqasamah | Sisa sesudah bagian pasti, dengan kakek dihitung sebagai satu saudara laki-laki |
| Sepertiga sisa | Hanya sisa sesudah bagian pasti |
| Seperenam seluruh harta | Seluruh harta sebelum bagian pasti dikeluarkan |

```ingat
judul: Cara mengingat: tiga pilihan kakek
- Bagi | muqasamah dari sisa
- Sepertiga sisa | bukan sepertiga seluruh harta
- Seperenam | dari seluruh harta
penutup: Tulis **dasar** tiap pilihan dulu (sisa atau seluruh harta), baru bandingkan nilainya.
```

Pada contoh pembuka, sisa 3/4. Muqasamah memberi kakek 3/16. Sepertiga sisa memberi 1/4, sedangkan pilihan ketiga 1/6. Nilai terbesar ialah 1/4. Sisa untuk tiga saudara adalah 1/2, sehingga masing-masing mendapat 1/6. Dengan penyebut akhir 12: istri 3, kakek 3, dan tiap saudara 2.

```soal
kode: K-10.2-3
tingkat: menengah
tanya: Istri, kakek, dan tiga saudara kandung. Sisa sesudah istri 3/4. Berapa nilai sepertiga sisa, dan dibandingkan dengan apa?
- 1/3 dari seluruh harta, dibandingkan dengan 1/6 | Belum tepat. Dengan furudh, sepertiga dihitung dari sisa ([[#2]]).
- 1/6 seluruh harta, dibandingkan dengan 1/4 | Belum tepat. Sepertiga dari sisa 3/4 adalah 1/4, bukan 1/6.
* 1/4 seluruh harta, dibandingkan dengan 3/16 dan 1/6 | Tepat. Sepertiga dari 3/4 ialah 1/4, nilai terbesar dari tiga.
- 3/16, karena muqasamah selalu menang | Belum tepat. Muqasamah hanya satu dari tiga pilihan yang dibandingkan ([[#2]]).
pembahasan: Hitung sepertiga dari sisa, bukan dari seluruh harta, lalu bandingkan dengan dua pilihan lain.
rujukan: R08-3
```

```peraga
judul: Coba bandingkan: tiga pilihan berbeda yang menang
pengantar: Pada tiap keadaan, kakek memilih pilihan yang berbeda. Cari tahu mana yang dipilih.
pewaris: L
tampil: kotak
keadaan: Muqasamah menang
ahli waris: KAKEK, SAUDARA_KANDUNG, NENEK_DARI_IBU
penjelasan: Bagian pasti hanya 1/6 (nenek), sisa besar, dan saudara hanya satu. Muqasamah memberi kakek nilai terbesar.
keadaan: Sepertiga sisa menang
ahli waris: ISTRI, KAKEK, 3 SAUDARA_KANDUNG
penjelasan: Saudara banyak, jadi muqasamah kecil. Sepertiga sisa, yaitu 1/4 seluruh harta, terbesar.
keadaan: Seperenam menang
pewaris: P
ahli waris: SUAMI, KAKEK, ANAK_PR, SAUDARA_KANDUNG
penjelasan: Sisa kecil, jadi kakek mengambil 1/6 dari seluruh harta. Saudara mendapat sisa yang tersisa.
```

```kasus
judul: Studi kasus
cerita: Satu saudara dan satu nenek. Muqasamah memberi kakek dan saudara masing-masing 5/12, nenek 1/6.
pewaris: L
ahli waris: KAKEK, SAUDARA_KANDUNG, NENEK_DARI_IBU
harta: 120.000.000
harapan: KAKEK 5, SAUDARA_KANDUNG 5, NENEK_DARI_IBU 2; ashl 12
```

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

```matriks
kolom: Bagian pasti kurang dari 1/2 | Bagian pasti tepat 1/2 | Bagian pasti lebih dari 1/2
Pilihan seperenam | **Tidak mungkin** terbesar | **Sama** dengan sepertiga sisa | **Bisa** mengalahkan sepertiga sisa
Sepertiga sisa | **Bisa** terbesar | **Sama** dengan seperenam | **Tidak bisa** mengalahkan seperenam
```

```simulasi
judul: Coba sendiri: siapa dapat berapa?
pewaris: L
pilihan: ISTRI, ANAK_PR, IBU, KAKEK, SAUDARA_KANDUNG, SAUDARI_KANDUNG
awal: ISTRI, KAKEK, SAUDARA_KANDUNG
tampil: bagian
```

Ganti-ganti bagian pasti (istri, ibu, anak perempuan) lalu amati kapan bagian kakek berpindah dari muqasamah, ke sepertiga sisa, ke seperenam.

```cara-berpikir
judul: Membandingkan hak kakek
Apakah pola akdariyyah terpenuhi? -> bila ya, gunakan penyelesaian khusus
Berapa sisa sesudah pemilik bagian pasti lain mendapat haknya? -> jadikan sisa dasar dua pilihan pertama
Apakah sisa seperenam atau kurang? -> tetapkan seperenam untuk kakek, 'aul bila perlu, saudara tidak mendapat bagian
Jika sisa lebih besar, berapa tiga pilihan kakek? -> bandingkan secara tepat dan pilih yang terbesar
Apakah ada campuran kandung dan sebapak? -> lanjutkan pemeriksaan muaddah sebelum menetapkan sisa saudara
```

Kekeliruan utama ialah memakai sepertiga seluruh harta pada kolom yang seharusnya sepertiga sisa. Tuliskan dasar tiap pilihan sebelum membandingkan nilainya, agar pilihan yang tampak besar memang berasal dari perhitungan yang sesuai.

```tebak
tanya: Jelaskan kepada temanmu: mengapa kakek bersama suami, anak perempuan, dan satu saudara memilih seperenam, bukan sepertiga sisa?
jawab: Sisa setelah suami dan anak perempuan hanya 1/4. Sepertiga sisa cuma 1/12 dan muqasamah 1/8, keduanya lebih kecil dari 1/6 seluruh harta.
```

```video
menyusul: Video 4 menit bernarasi: kakek menimbang tiga nilai sambil bagian pasti berganti, dengan garis sisa yang menyusut.
```

## Cek pemahaman

```soal
kode: K-10.2-1
tingkat: menengah
tanya: Dalam contoh istri, kakek, tiga saudara kandung, apa yang dipilih kakek?
- Muqasamah selalu, tanpa perbandingan | Belum tepat. Tiga pilihan harus diperiksa ([[#2]]).
- 1/3 seluruh harta | Belum tepat. Dengan furudh, pilihan ini adalah sepertiga sisa ([[#2]]).
- 1/6 seluruh harta | Belum tepat. 1/6 lebih kecil daripada 1/3 sisa (1/4); kakek mengambil yang terbesar.
* 1/3 sisa, yaitu 1/4 total | Tepat. Ini nilai terbesar di antara tiga pilihan.
pembahasan: Setelah bagian pasti, ada tiga pilihan untuk kakek. Di susunan ini 1/3 sisa (1/4 dari total) paling besar.
rujukan: R08-3
```

```soal
kode: K-10.2-2
tingkat: menengah
tanya: Sisa setelah bagian pasti tepat seperenam, dan bukan akdariyyah. Bagaimana kakek dan saudara?
- Keduanya selalu berbagi sama rata | Belum tepat. Ketentuan sisa seperenam berlaku sebelum pilihan biasa ([[#3]]).
* Kakek mendapat seperenam, saudara tidak mendapat bagian | Tepat. Sisa tepat seperenam seluruhnya menjadi bagian kakek.
- Saudara mendapat fardh tambahan | Belum tepat. Tidak ada fardh itu pada pola umum ini ([[#3]]).
- Kakek dan saudara berbagi seperenam itu dengan muqasamah | Belum tepat. Hak kakek tidak boleh kurang dari 1/6; bila sisa tepat 1/6, seluruhnya milik kakek.
pembahasan: Sisa seperenam atau kurang mempunyai ketentuan khusus bagi kakek.
rujukan: R08-3
```

```soal
kode: K-10.2-4
tingkat: sulit
tanya: Temanmu berkata, "Kakek pasti mengambil sepertiga, sebab itulah hak terbesarnya bersama saudara." Bagaimana kamu menilainya?
- Benar, sepertiga selalu terbesar | Belum tepat. Sepertiga seluruh harta hanya berlaku bila tidak ada pemilik bagian pasti lain ([[#2]]).
- Keliru: kakek mengambil sepertiga seluruh harta lebih dahulu, baru bagian pasti dibagikan | Belum tepat. Bagian pasti diberikan lebih dahulu; sepertiga yang dibandingkan ialah sepertiga sisa.
* Keliru: dengan bagian pasti lain, kakek membandingkan tiga pilihan dan sepertiga yang dipakai ialah sepertiga sisa | Tepat. Nilai terbesar dari tiga pilihan itulah yang diambil.
- Keliru: kakek selalu mengambil seperenam | Belum tepat. Seperenam hanya menang ketika sisa kecil ([[#3]]).
pembahasan: Dasar tiap pilihan berbeda. Tanpa menuliskan dasarnya, pilihan yang tampak besar bisa keliru.
rujukan: R08-3
```

## Ringkasnya

Bagian kakek ditetapkan setelah susunan keluarga diperiksa.

- Gunakan kaidah pada pola yang tepat.
- Bedakan penetapan bagian dari 'aul dan tashih.
- Periksa jumlah saham akhir sebelum konversi nominal.

Selanjutnya, pertanyaan ini diteruskan pada [[>10-3-muaddah]].
