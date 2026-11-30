---
slug: 1-3-peta-besar
modul: 1
urutan: 3
judul: Peta besar: alur membagi warisan
tujuan: Setelah pelajaran ini kamu bisa mengurutkan tahap pembagian warisan dari harta bersih sampai nominal.
durasi: 10
tahap: semua
prasyarat: 1-1-apa-itu-faraidh, 1-2-harta-dibereskan-dulu
singgung: 1-4-hibah-dan-harta-bersama, 2-1-rukun-syarat-sebab, 8-3-satu-kasus-utuh
---

```alur
tahap: semua
tanya: Setelah harta dibersihkan, keputusan apa yang harus dibuat secara berurutan sampai harta diterima ahli waris?
bekal: arti faraidh dan urutan hak atas tirkah ([[>1-1-apa-itu-faraidh]], [[>1-2-harta-dibereskan-dulu]])
hasil: peta sembilan tahap yang dapat dipakai untuk membaca langkah di Lab
```

## Mengapa satu kasus perlu sembilan pertanyaan?

Seorang laki-laki wafat meninggalkan istri, ibu, dan anak laki-laki. Setelah harta bersih tersedia, pembagian tidak langsung berhenti pada satu pecahan. Kita perlu melewati beberapa pertanyaan, dari siapa yang berhak sampai berapa rupiah yang diterima.

```kasus
judul: Peta dalam satu kasus
cerita: Seorang laki-laki meninggalkan istri, ibu, dan anak laki-laki. Harta bersihnya Rp120.000.000.
pewaris: L
ahli waris: ISTRI, IBU, ANAK_LK
harta: 120.000.000
harapan: ISTRI 3, IBU 4, ANAK_LK 17; ashl 24
keterangan: ISTRI mendapat 1/8 karena ada anak; IBU mendapat 1/6; ANAK_LK mengambil sisa.
```

Kasus ini akan tampak sederhana setelah semua langkah selesai. Namun, setiap angka bergantung pada keputusan yang datang sebelumnya. Bagian istri, misalnya, baru bisa ditulis setelah kita tahu ada anak. Jika satu tahap dilompati, hasil akhir tidak dapat dipercaya.

## Apa urutan kerja dari harta sampai rupiah?

```peta
Pembagian warisan | urutan keputusan dari harta sampai rupiah
  Harta bersih | selesaikan hak atas tirkah -> #2
  Ahli waris | periksa syarat dan penghalang -> #2
  Hajb | tentukan siapa yang gugur -> #2
  Bagian | tetapkan bagian pasti dan sisa -> #2
  Hitungan | cari penyebut, 'aul atau radd, lalu tashih -> #2
  Nominal | ubah saham menjadi rupiah -> #2
```

Pertama, selesaikan hak atas tirkah sehingga tersedia harta bersih. Kedua, validasi syarat waris dan penghalang waris. Ketiga, daftar ahli waris yang ada disusun. Keempat, periksa *hajb*, yaitu siapa yang gugur karena ada ahli waris yang lebih kuat.

Kelima, tentukan bagian pasti dan siapa yang mengambil sisa. Keenam, cari penyebut bersama atau *ashlul mas'alah*. Ketujuh, periksa apakah terjadi *'aul* atau *radd*. Kedelapan, lakukan *tashih* jika saham belum dapat dibagikan utuh kepada setiap orang. Kesembilan, konversi saham akhir menjadi nominal.

### Pertanyaan apa yang dijawab pada setiap tahap?

| Tahap | Pertanyaan yang dibawa dari tahap sebelumnya | Pelajaran yang akan membahasnya |
|---|---|---|
| Harta bersih | Harta mana yang tersisa setelah semua hak didahulukan? | [[>1-2-harta-dibereskan-dulu]] |
| Ahli waris dan penghalang | Siapa yang memiliki sebab waris dan siapa yang tidak dapat mewarisi? | [[>2-1-rukun-syarat-sebab]] |
| Hajb | Dari orang yang berhak, siapa yang gugur karena ada kerabat lain? | [[>5-1-hajb]] |
| Bagian dan sisa | Bagian pasti siapa yang berlaku, dan siapa mengambil sisa? | [[>3-1-enam-bagian-pasti]] |
| Penyebut sampai nominal | Bagaimana pecahan menjadi saham utuh lalu rupiah? | [[>6-1-ashlul-masalah]] |
| Kasus utuh | Bagaimana semua tahap dipakai pada satu keluarga? | [[>8-3-satu-kasus-utuh]] |

Tabel ini bukan daftar yang perlu dihafalkan hari ini. Simpan sebagai peta. Ketika nanti kamu bingung mengapa sebuah angka berubah, kembali ke pertanyaan tahap sebelumnya. Sering kali masalahnya bukan pada perkalian saham, melainkan pada satu ahli waris yang keliru dimasukkan atau satu kewajiban harta yang dilewati.

```dasar
Urutan kerja standar ialah hak-hak tirkah, validasi syarat dan mawani', daftar ahli waris, hajb, furudh dan ashabah, ashlul mas'alah, 'aul atau radd, tashih, lalu nominal.
rujukan: R01-1
```

## Bagaimana sembilan tahap itu bekerja pada satu keluarga?

Pada tahap harta, angka Rp120.000.000 sudah dianggap bersih karena hak atas tirkah telah diselesaikan. Pada tahap ahli waris, istri, ibu, dan anak laki-laki dinyatakan ada. Tidak ada penghalang yang disebutkan. Pada tahap hajb, tidak ada seorang pun pada kasus ini yang gugur. Itu sendiri sudah merupakan keputusan: kita tidak boleh melewati tahap hajb hanya karena hasilnya ternyata tidak ada yang gugur.

Setelah itu, bagian ditentukan: istri mendapat 1/8 karena ada anak, ibu mendapat 1/6, dan anak laki-laki mengambil sisa. Penyebut bersama, pemeriksaan 'aul atau radd, dan tashih mengantar pada saham akhir 3, 4, dan 17 dari 24. Barulah saham itu dapat dikonversi menjadi rupiah.

```cara-berpikir
judul: Cara memakai alur
Harta sudah bersih? -> bila belum, kembali ke tahap harta
Data ahli waris dan penghalang sudah lengkap? -> bila belum, jangan menentukan bagian
Siapa yang gugur karena hajb? -> keluarkan dari daftar penerima sebelum menghitung
Bagian, penyebut, dan saham sudah final? -> baru ubah menjadi nominal
```

## Bagaimana Lab membantu kita mengikuti keputusan?

Lab Hitung menampilkan keputusan pada setiap tahap, bukan hanya hasil rupiah. Saat membuka kasus pembuka di Lab, perhatikan bahwa bagian istri berubah karena adanya anak, sedangkan anak laki-laki mengambil sisa setelah bagian pasti. Cara melihat jejak ini akan dipakai kembali ketika kasus menjadi lebih banyak dan lebih rumit.

> **Kesalahan yang sering terjadi** Jangan menentukan nominal sebelum memeriksa hajb dan bagian. Nominal adalah tahap terakhir, bukan cara untuk menebak bagian.

## Cek pemahaman

```soal
kode: K-1.3-1
tingkat: dasar
tanya: Pada tahap apa ahli waris yang gugur karena ada ahli waris lain diperiksa?
- Harta bersih | Belum tepat. Tahap itu menyelesaikan kewajiban atas tirkah.
* Hajb | Tepat. Hajb menentukan siapa yang gugur atau bagiannya berkurang ([[#2]]).
- Nominal | Belum tepat. Nominal baru dihitung paling akhir.
pembahasan: Hajb diperiksa setelah ahli waris dan penghalang divalidasi, sebelum bagian ditetapkan.
rujukan: R01-1
```

```soal
kode: K-1.3-2
tingkat: menengah
tanya: Mengapa nominal tidak boleh ditentukan sebelum hajb dan bagian?
- Karena nominal selalu sama dengan harta awal | Belum tepat. Nominal bergantung pada saham akhir.
* Karena saham akhir baru diketahui setelah ahli waris dan bagiannya benar | Tepat. Tahap awal menentukan dasar hitungan akhir.
- Karena semua ahli waris mendapat bagian pasti | Belum tepat. Ada ahli waris yang mengambil sisa atau gugur.
pembahasan: Konversi nominal dilakukan sesudah seluruh keputusan fikih dan hisab selesai.
rujukan: R01-1, R01-3
```

## Ringkasnya

Alur pembagian warisan bergerak dari harta bersih menuju data ahli waris, keputusan fikih, perhitungan saham, dan nominal.

- Sembilan tahap menjaga agar tidak ada kewajiban atau ahli waris yang terlewat.
- Setiap tahap menyerahkan hasilnya kepada tahap sesudahnya.
- Lab membantu melihat jejak keputusan, bukan hanya angka akhir.

Sebelum memakai alur ini pada harta pasangan, pelajaran berikutnya membedakan hibah semasa hidup dan harta yang benar-benar menjadi tirkah.
