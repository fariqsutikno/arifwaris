# Rancangan: isian keluarga, satu kartu per almarhum

Tanggal: 2026-12-24. Status: **disetujui pemilik 2026-12-24**. Rencana: `docs/superpowers/plans/2026-12-24-isian-keluarga-per-almarhum.md`. Belum ada kode aplikasi yang diubah.

| Acuan | Berkas |
|---|---|
| Tampilan dan perilaku yang disetujui | `docs/design/mockup-isian-per-almarhum.html` |
| Pohon keluarga besar | `docs/design/mockup-pohon-ekstrem.html` |
| Sumber mockup, bisa dibangun ulang | `docs/design/mockup-isian-sumber/` (mulai dari `siapkan.sh.txt`) |
| Masalah yang diselesaikan (A1–A9, B1–B5, C1–C9) | `docs/qa/audit-isian-dan-sinema-2026-12-23.md` |
| Pesan langkah Almarhum, Harta, Periksa | `docs/qa/pesan-langkah-lain-2026-12-23.md` |

Tanda: **[Pemilik]** = sudah diputuskan pemilik. **[Usulan]** = pilihan Claude, boleh diganti. Kalau dokumen ini dan mockup
berbeda soal tampilan, mockup yang berlaku; soal aturan dan data, dokumen ini yang berlaku.

---

## 1. Niat dan alasannya

Pemilik: "gw kemarin sempet ngalami banyak gabisa klik dll … perlu diurai lagi lebih jelas, lebih mudah, dan kata-katanya
dibuat lebih mudah dipahami juga."

Audit menemukan 25 masalah di isian ahli waris. Sebagian membuat orang buntu, sebagian menghasilkan **angka waris yang salah
tanpa peringatan**. Hampir semuanya berasal dari lima sebab:

| Sebab | Akibatnya |
|---|---|
| 1. Satu pertanyaan ditulis di banyak tempat | Yang ditagih tidak sama dengan yang tampil, jadi buntu |
| 2. Fakta tentang dua orang disimpan pada satu orang | Pembunuh terhalang dari semua almarhum, bukan hanya korbannya |
| 3. Almarhum kedua dan seterusnya diperlakukan berbeda | Keluarganya tidak ditanya lengkap |
| 4. Orang bisa ada di data tanpa tampil di layar | Ahli waris tersembunyi yang tidak bisa dihapus |
| 5. "Belum tahu" berarti "tanya semuanya" | Pertanyaan yang tidak perlu |

Karena itu bagian ini dibangun ulang dari dasarnya, bukan ditambal.

## 2. Tujuan dan batas

**Tujuan**
1. Tidak ada tombol yang diam saja: diterima, atau alasannya tertulis.
2. Tidak ada orang yang ikut dihitung tanpa terlihat.
3. Hasil B1–B5 di audit menjadi benar.
4. Orang awam bisa mengisi tanpa tahu istilah waris.
5. Pohon keluarga terbaca di semua ukuran layar, dari 2 sampai lebih dari 100 orang.

**Bukan tujuan**
- Sinema (audit bagian 6): rancangan tersendiri.
- Jalur latihan (`LatihanAhliWaris`): tetap seperti sekarang.
- Aturan fikih baru. Semua aturan tetap dari `docs/kb/`.
- Tampilan langkah lain, selain pesan di bagian 9.

**Gagal walaupun jalan, kalau:**
- terasa ramai atau tebal; atau pohon dan bilah kemajuan lebih menonjol daripada pertanyaannya;
- jawaban yang sudah diisi hilang tanpa diberi tahu;
- nama terasa wajib.

## 3. Pendekatan yang dipertimbangkan

| Pendekatan | Kelebihan | Kekurangan |
|---|---|---|
| A. Tambal kartu yang sekarang satu per satu | Tiap perubahan kecil | Kelima sebab tetap ada. Contohnya, A2 lahir dari tambalan sebelumnya |
| **B. Satu kartu per almarhum, daftar pertanyaan dari satu sumber** | Tiap sebab ditutup di akarnya; semua almarhum diperlakukan sama | Langkah 3 ditulis ulang (±2.000 baris) dan format simpanan berubah |
| C. Mengisi langsung di pohon | Hubungan keluarga langsung terlihat | Sulit di HP, dan yang belum ditanya tidak ketahuan |

**Dipilih: B [Pemilik].** Pohon tetap ada sebagai cermin isian: menekan orang membuka jawabannya.

---

## 4. Cara kerja isian

### 4.1 Satu daftar pertanyaan

Satu fungsi murni, `daftarKartu(isian)`, menghasilkan semua kartu dan pertanyaannya. Layar, penagih, ringkasan, bilah kemajuan,
dan pohon membaca daftar yang sama. Tidak boleh ada kode lain yang memutuskan apa yang ditanya atau apa yang kurang.

Tiap pertanyaan membawa: id, almarhumnya, bentuknya, kalimatnya, label pendek, orang di dalamnya, apa yang kurang (`null` = lengkap),
dan ringkasannya. Bentuknya enam: daftar orang, orang tetap (ayah, ibu, kakek, nenek), Ya/Tidak, pilih satu, centang, dan "anak siapa".

### 4.2 Siapa yang ditanya

- **Engine yang memutuskan, untuk semua almarhum.** Kerabat ditanya hanya bila orang di posisi itu akan menerima harta atau mengubah bagian
  orang lain (saudara yang terhijab tetap menurunkan ibu dari 1/3 ke 1/6 [R06-1]).
- Anak dari yang terkena mani' (penyebab wafat, beda agama) ditanya: ia dianggap tidak ada [R06-1].
- Dzawil arham ditanyakan di kartu almarhum pertama saja, di akhir kartu (jawaban agama dan penyebab wafat ikut menentukan),
  hanya bila sisa atau seluruh harta bisa jatuh kepada mereka [R14-5]. Kakek/nenek di atas satu tingkat belum punya pertanyaan
  sendiri: yang dzawil arham masuk pertanyaan itu, yang tercatat di berkas lama tetap tersimpan.
- Orang yang "belum tahu" atau hilang dicoba sebagai hidup dan sebagai wafat [R13-6]. Kerabat lain ditanya hanya bila salah satunya
  membutuhkannya. Lebih dari 3 orang: cukup dua kemungkinan, semua hidup atau semua wafat.
- Yang wafat bersamaan tidak saling mewarisi [R13-10], jadi anaknya ditanya seperti anak orang yang wafat lebih dulu.
- Ayah dan ibu selalu ditanya walaupun ada anak, dan alasannya ditulis.

### 4.3 Urutan di tiap kartu

1. Urutan wafat, mulai almarhum ketiga
2. Pernikahan dengan orang yang sudah tercatat, lalu istri atau suami lain
3. Anak bersama, lalu anak lain
4. Ibu atau ayah almarhum, dipilih dari yang sudah tercatat (hanya almarhum kedua dan seterusnya)
5. Ayah dan ibu, lalu anak lain dari pasangan itu yang ayah atau ibunya belum tercatat ("anak siapa", wajib dijawab), lalu kakek dan nenek
6. Saudara, lalu keponakan, paman, dan sepupu
7. Kehamilan, agama, penyebab wafat

Pertanyaan yang muncul karena satu orang (misalnya anak dari anak yang wafat) menjorok di bawahnya dan menyebut sebabnya:
"Karena Umar wafat lebih dulu" **[Pemilik]**. Pertanyaan yang sudah dijawab tidak hilang hanya karena ada pertanyaan baru di atasnya.

### 4.4 Tiap orang satu tempat

- Orang tercatat di tepat satu pertanyaan, dan tetap di sana. Di kartu lain ia disebut namanya, bukan ditanya dari nol.
- **Satu pintu perubahan**: semua perubahan lewat `rapikanOrang`. Orang yang tidak lagi punya tempat ikut dihapus. Kalau ada orang
  lain yang ikut terhapus, muncul dialog yang menyebut namanya, dan perubahan baru dipakai setelah disetujui.
- Batas jumlah punya alasan tertulis (`alasanPenuh`): "Istri paling banyak 4." Suami atau istri yang sudah wafat tidak
  mengurangi jatah.

### 4.5 Orang tua anak tidak ditebak

`tambahAhliWaris` di `packages/latihan` menganggap satu-satunya istri sebagai ibu semua anak. Di isian baru anggapan itu dilepas.
Ibu atau ayahnya ditanya hanya bila jawabannya memengaruhi hasil, yaitu saat anak atau orang tuanya wafat belakangan
**[Pemilik]**. Jalur latihan tetap memakai perilaku lama, karena soal memang ditulis dengan anggapan itu.
Menjawabnya tidak menautkan saudaranya: selama ada anak lain dari pasangan itu yang ayah atau ibunya belum tercatat, mereka wajib
ditanya ("Siapa saja yang ayahnya sama dengan …?"), tanpa menimbang pengaruhnya ke hasil, karena nasab tidak ditebak [KB 00 konvensi 4].
Mengganti ayah atau ibu itu melepas tautan yang dibuat jawaban tersebut, supaya ditanyakan ulang.

### 4.6 Nama

**[Pemilik]** Nama tidak wajib. Ajakan "Beri nama" muncul di samping sebutan hanya bila rancu: dua orang bersebutan sama, atau orang
yang akan punya kartu sendiri. Kalau dilewati, dipakai sebutan jelas ("Istri ke-2"). Sebutannya sama di kartu, pohon, dan hasil.

Aplikasi sekarang menulis "Istri kedua" di kalimat dan "Istri 2" di kotak pohon (HSL-193). Keduanya menjadi "Istri ke-2", dan saudara yang
sudah wafat ikut dinomori supaya nomornya tidak bergeser. Sembilan uji di `batchB`, `hasilKasusKhusus`, dan `pohonKeluargaBesar`
memeriksa sebutan lama dan perlu diperbarui.

### 4.7 Pesan kekurangan

| Tempat | Isinya | Contoh |
|---|---|---|
| Baris orang | Cara menjawab, termasuk kalau tidak tahu | Pilih salah satu. Kalau tidak yakin, pilih "Belum tahu". |
| Kaki kartu | Siapa dan apa yang kurang | Waktu wafat Hasan belum dipilih. |
| Bar bawah | Berapa yang tersisa | Belum bisa lanjut, masih ada 3 pertanyaan. |

Tombol tidak pernah dinonaktifkan. "Lanjut: Periksa" yang belum bisa membawa pengguna ke pertanyaan pertama yang kosong.
Keluarga tanpa kerabat yang hidup boleh lanjut: "Belum ada kerabat yang masih hidup. Kalau memang tidak ada, lanjutkan." (A6)

---

## 5. Data dan engine

### 5.1 Format kasus versi 5

| Yang disimpan | Sekarang (versi 4) | Versi 5 |
|---|---|---|
| Penyebab wafat | Tanda `membunuhPewaris` pada orangnya | `penyebabWafat`: almarhum → daftar orang |
| Urutan wafat | Daftar orang | Daftar kejadian: satu orang, atau kelompok yang wafat bersamaan |
| Jawaban yang tidak terbaca dari pohon | `kelompokDijawab`, `belumDiisi`, `hamilDijawab` | Satu `jawaban` menurut id pertanyaan, ditambah `belumDiisi` |

### 5.2 Perubahan engine

- **Penyebab wafat per almarhum (B1, B1b).** Pembunuh terhalang hanya dari yang dibunuhnya [R02-8]. `InputEngine` menerima
  `penyebabWafat`, dan tanda pada orangnya dihapus. Munasakhat, gharqa, dan taqdir otomatis ikut, karena ketiganya memakai masukan yang sama. Kasus satu almarhum tidak berubah.
- **Wafat bersamaan di tengah rantai [Pemilik: dikerjakan].** Untuk "bersamaan" dan "tidak ada yang tahu", engine sudah bisa [R12-6].
  Yang menahan hanya format kasus dan `alasanTidakDidukung` di web; keduanya diganti. Patokannya MG1, MG3, MG4, dan MG6 di KB 16.
- **Almarhum pertama wafat bersamaan orang lain, lalu ada yang wafat sesudahnya (MG5).** Ditemukan saat menyusun rencana: engine belum bisa,
  padahal angkanya sudah ada di KB 16. Ikut dikerjakan. Menurut [HNB] tilad–tharif, atau bila ada janin, orang hilang, atau khuntsa (MG7): "belum bisa dihitung".
- **Pengecualian: "pernah tahu, lalu lupa" (MG2).** Menurut [SYF] hartanya ditahan sampai ingat atau berdamai [R13-10], dan engine belum
  bisa menghitungnya di tengah rantai. Untuk almarhum pertama, pilihan ini tetap ada di langkah Periksa. Untuk almarhum berikutnya, pilihannya
  tetap tampil dengan alasan "belum bisa dihitung", bukan diam-diam ditolak **[Usulan]**.

### 5.3 Kasus yang sudah tersimpan

- Kasus versi 1–4 tetap bisa dibuka. `membunuhPewaris` dipindah ke almarhum pertama, karena tanda lama dibuat untuk dia.
- Hasil kasus lama tidak ditahan. Pertanyaan yang belum pernah ada baru ditagih saat langkah Keluarga dibuka lagi.
- Kasus lama yang punya penyebab wafat **dan** lebih dari satu almarhum bisa berubah angkanya, karena dulu salah. Di Hasil muncul:
  "Hasil ini diperbarui. Sebelumnya {nama} dianggap terhalang dari semua almarhum." **[Usulan]**
- Aplikasi versi lama sudah menolak versi yang tidak dikenalnya (`VERSI_TIDAK_DIKENAL`). Pesannya perlu mengajak memuat ulang halaman.

---

## 6. Tampilan

Semua ini **[Pemilik]** dan sudah ada di mockup:

- Satu kartu terbuka; kartu yang selesai menjadi ringkas dengan "Ubah"; kartu berikutnya menyebut gilirannya.
- Jawaban yang selesai satu baris: garis penyambung bertanda centang, label pendek, lalu pil orangnya.
- Lambang L dan P sama-sama bulat. Kolom nama cukup garis bawah. "Beri nama" menempel di samping sebutannya.
- Bar bawah: satu baris almarhum yang sedang diisi, dengan garis tipis.
- Tooltip orang: keterangan berlabel, lalu satu blok per harta beserta alasan dari engine. Jawaban kosong tampil sebagai pertanyaan di
  kotak putus-putus, dengan kaki "Klik untuk menjawab". Posisinya memakai lebar halaman (`clientWidth`), supaya tidak tertutup bilah gulir.

## 7. Pohon keluarga

### 7.1 Aturan susunan [Pemilik]

1. Suami dan istri selalu bersebelahan. Anak selalu di bawah orang tuanya.
2. Semua kotak dalam satu pohon berukuran sama.
3. Garis lurus dan tidak menembus kotak orang lain.
4. Warna berarti keadaan atau bagian; lambang berarti jenis kelamin; baris berarti generasi.

Pengecualian: istri ketiga dan keempat tidak mungkin semuanya menempel ke suaminya. Mereka tetap sebaris dan garis nikahnya lewat bawah.

### 7.2 Ringkas saat ringkas, maksimal saat dibuka

Pemilik menyerahkan caranya. Aturan yang dipasang di mockup **[Usulan]**:

| | Pohon kecil di samping isian | Pohon lengkap |
|---|---|---|
| Ukuran | Selebar panel, tinggi nyaman 560 px | Seluruh layar, mengikuti saat layar diubah |
| Kalau tidak muat | Anak-cucu disusun ke bawah, lalu kelompok jauh dilipat | Selalu melebar per generasi; yang tidak muat digeser, tidak pernah ditumpuk ke bawah **[Pemilik]**. Hanya di layar HP (sampai 640 px) anak boleh disusun ke bawah. Dilipat kalau tulisannya jadi sulit dibaca |
| Kotak putus-putus ditekan | Membuka pohon lengkap | Membuka kelompok itu saja, yang lain tetap terlipat |
| Semua orang | Tidak ditampilkan | "Tampilkan semua orang", berpusat di almarhum, bisa digeser dan di-zoom |

Urutan melipat, berhenti begitu muat: saudara dan kerabat jauh → cucu → kakek nenek ke atas → istri (lebih dari dua) → anak
(lebih dari empat) → semua keturunan. Ayah, ibu, dan orang yang hartanya sedang dibagi tidak pernah dilipat.
Yang menurut hitungan sementara mendapat bagian dari harta yang dipilih juga tidak pernah dilipat, begitu juga penyambung
garisnya; sisa kelompoknya hanya dilipat bila masih bisa digaris ke satu orang tua. Kalau karena itu pohonnya tidak muat,
pohonnya digeser dan tidak diperkecil di bawah skala terbaca (0,75) **[Pemilik]**.
Penerima harta selalu kelihatan di panel samping **[Pemilik]**. Urutan usahanya: lipat yang bukan penerima dan bukan
penyambung (kakek nenek yang sudah wafat jadi satu kotak yang garisnya turun ke semua anaknya); saudara ayah di kiri ayah dan
saudara ibu di kanan ibu; kotak dirapatkan lalu diperkecil sampai 0,75; baru digeser, mendatar saja. Tinggi panel mengikuti
isinya. Kelompok yang bila dilipat memutus seseorang dari almarhum dibiarkan terbuka. Kotak lipatan
menyebut jumlah orangnya, dan "ada yang belum lengkap" bila perlu.

### 7.3 Hasil uji keluarga ekstrem

| Keluarga | Orang | Pohon kecil di HP (390 px) | Pohon lengkap di laptop |
|---|---|---|---|
| Besar tapi wajar | 26 | 8 kotak | Utuh tanpa dilipat |
| Dua istri, tiga generasi | 54 | 9 kotak | Dilipat, dibuka per kelompok |
| Empat istri, ayah menikah lagi | 87 | 8 kotak | Dilipat, dibuka per kelompok |
| Nyaris mustahil | 143 | 8 kotak | Dilipat, dibuka per kelompok |

Pada 143 orang, membuka satu kelompok semula makan 6,5 detik; sekarang 0,4 detik di laptop. Sebabnya, peran seluruh keluarga dihitung ulang
untuk menyebut tiap orang. Perbaikannya satu simpanan per graf di `packages/latihan/src/grafAhliWaris.ts`, dan ikut dibawa ke aplikasi.

**Batas jumlah orang:** aplikasi sekarang menolak membuka kasus berisi lebih dari 100 orang, padahal masih bisa menyimpannya. Batasnya dinaikkan
menjadi 200 dan ditulis alasannya saat menambah orang.

**Batas yang masih ada:** menyusun ulang daftar pertanyaan sesudah satu jawaban makan ±0,1 detik pada 26 orang, ±0,2 detik pada 54, dan
±1,4 detik pada 143. Target penerapan: di bawah 0,15 detik sampai 30 orang, dan di bawah 0,5 detik sampai 90 orang.

### 7.4 Pohon di layar lain

Hasil, Periksa, Beranda, dan Materi memakai pohon lama (`src/hasil/Pohon.tsx`). Pohon baru dipasang di langkah Keluarga dulu, lalu di Hasil dan
Periksa pada tahap terakhir, supaya bentuk keluarganya tidak berubah saat pindah langkah. Beranda dan Materi tidak ikut **[Usulan]**.

---

## 8. Yang belum ada di mockup

Fitur ini ada di aplikasi sekarang dan tidak boleh hilang tanpa keputusan. Semuanya **[Usulan]**:

| Hal | Usulan |
|---|---|
| Tahun wafat | Tidak ditanya di langkah Keluarga; urutannya cukup dari "siapa yang wafat lebih dulu". Tahun yang sudah tersimpan tetap ada |
| Khuntsa | Tetap bisa dipilih lewat tautan teks di baris orangnya |
| Cerai atau menikah sesudah almarhum wafat | Tetap di langkah Periksa seperti sekarang |
| Saudara kakek (paman ayah) [R03-2] | Ditambahkan ke pertanyaan keponakan, paman, dan sepupu, hanya bila engine membutuhkannya |
| Harta orang yang wafat bersamaan | Ditanya di langkah Harta, satu isian per orang |
| Wafat sesudah harta dibagi | Pilihannya muncul hanya bila di langkah Almarhum dijawab bahwa hartanya sudah dibagi |
| "Kamu siapanya almarhum?" | Dipindah ke akhir dan boleh dilewati |

## 9. Kata-kata

- Pakai kalimat di mockup; yang tidak ada di mockup ikut tabel audit bagian 8.
- Sepuluh pesan di langkah Almarhum, Harta, dan Periksa ikut dibetulkan sesuai `pesan-langkah-lain-2026-12-23.md`.
- Istilah fikih baku tidak diterjemahkan; artinya dijelaskan di kemunculan pertama. "Wafat", bukan "meninggal". Bukan "leluhur".
- Semua kalimat lewat diksi (`pnpm diksi:tambah`). Di mockup kalimatnya masih ditulis langsung di kode.

---

## 10. Susunan kode

| Modul (`apps/web/src/isian/`) | Tugasnya |
|---|---|
| `pertanyaan.ts` | Isian → kartu dan pertanyaan. Satu-satunya sumber |
| `perubahan.ts` | Jawaban pengguna → isian baru, termasuk `rapikanOrang` dan `alasanPenuh` |
| `sebutan.ts` | Nama dan sebutan orang |
| `pembagian.ts` | Bagian tiap orang per harta, untuk warna pohon dan tooltip |
| `pohon/tata.ts`, `pohon/ringkas.ts` | Posisi kotak dan garis; pelipatan |

Layarnya di `layar/keluarga/`. `pertanyaan.ts` mockup (719 baris) dipecah seperti di atas, bukan disalin utuh. Sesudah dipakai, yang lama dihapus:
`kelompok.ts`, `isianBagian.ts`, `halLain.ts`, `statusKeluarga.ts`, `ringkasanBagian.ts`, dan komponen kartu lama.
Bagian yang masih dipakai Periksa, Hasil, dan Lab dipindahkan dulu ke sumber baru.

## 11. Uji

1. **Kasus audit** A1–A9, B1–B5, dan C1–C9 ditulis sebagai uji sebelum logikanya. Angka B1–B4 dicocokkan ke KB.
2. **Layar**: uji menekan tombol sungguhan, bukan memanggil fungsi.
3. **Robot tombol** (`peta.test.ts`): mengisi acak dan menekan semua tombol di tiap keadaan. Tidak boleh ada yang ditolak diam-diam
   atau orang yang tertinggal tanpa tempat.
4. **Pohon**: 150 keluarga acak dan empat keluarga ekstrem; tidak ada kotak bertumpuk, garis menembus kotak, atau orang hilang.
5. **Kasus tersimpan**: contoh versi 1–4 dibuka, disimpan, dan dibuka lagi.
6. **Regresi**: kasus KB bab 16, termasuk MG1 dan MG3–MG6.
7. Dilihat di browser pada 390, 768, 844 mendatar, dan 1366; keyboard dan pembaca layar untuk satu keluarga lengkap.

## 12. Tahap pengerjaan

| Tahap | Isi | Selesai bila |
|---|---|---|
| 1. Data dan engine | Versi 5, penyebab wafat per almarhum, wafat bersamaan di rantai, simpanan peran | Uji B1, B1b, MG1, MG3–MG6, dan kasus lama lulus; tampilan belum berubah |
| 2. Daftar pertanyaan | Modul `isian/` tanpa layar | Uji kasus audit dan robot lulus tanpa layar |
| 3. Layar Keluarga | Kartu, bar bawah, pesan, pohon baru | Sama dengan mockup di empat ukuran; kode lama terhapus |
| 4. Yang belum ada di mockup | Bagian 8 dan sepuluh pesan langkah lain | Tiap baris bagian 8 punya uji |
| 5. Pohon di Hasil dan Periksa | Mengganti pohon lama di dua layar itu | Bentuk keluarga sama dari Keluarga sampai Hasil |

**Urutan dengan pekerjaan lain.** Dasarnya cabang `qa-v2-perbaikan`, yang masih dikerjakan sesi lain. Kode isian di cabang itu belum berubah sejak
`dda9a55a`, dasar mockup ini. Audit meminta empat hal beres sebelum cabang itu digabung ke `main`. Keadaannya per 24 Desember, dibaca dari kodenya:

| Hal | Keadaan |
|---|---|
| Dialog tertutup bar bawah (A8) | Sudah dibetulkan di `1aec4516` |
| Pertanyaan hamil yang ditagih tanpa tampil (A2) | Belum |
| Kotak pesan kosong menutup menu bawah | Aturannya belum berubah |
| Judul mode Teks di HP (D6, Sinema) | Belum dicek ulang |

## 13. Diserahkan ke pembangun

Nama fungsi dan pembagian berkas yang lebih kecil, cara menyimpan hasil hitungan supaya target waktu tercapai, dan gerak kecil saat kartu
berganti (mengikuti pengaturan "kurangi gerak"). Kalau ada aturan fikih yang tidak ada di KB: berhenti dan tanyakan ke pemilik.

---

## Lampiran: temuan audit dan cara menutupnya

| Temuan | Ditutup oleh |
|---|---|
| A1, A3, A9 | Yang tampil = yang ditagih (4.1) |
| A2, C7 | Pertanyaan hamil dari daftar yang sama, hanya untuk calon ibu yang mungkin [R13-1] (4.1, 4.3) |
| A4, C6, C9 | Urutan wafat satu pertanyaan, dengan pilihan bersamaan atau tidak tahu (4.3, 5.2) |
| A5 | Wafat bersamaan di tengah rantai (5.2) |
| A6 | Boleh lanjut tanpa kerabat yang hidup (4.7) |
| A7 | Almarhum tidak pernah jadi baris di kartu lain (4.4) |
| A8 | Sudah dibetulkan sesi lain |
| B1, B1b | Penyebab wafat per almarhum (5.1, 5.2) |
| B2 | Pasangan dan orang tua dipilih dari yang sudah tercatat (4.3) |
| B3, C2 | Orang tua anak tidak ditebak (4.5) |
| B4, B4b, C1 | Semua almarhum memakai pertanyaan yang sama, ditentukan engine (4.2) |
| B5, C5 | Tiap orang satu tempat; satu pintu perubahan (4.4) |
| C3 | "Belum tahu" dicoba per kemungkinan (4.2) |
| C4 | Pertanyaan susulan menempel pada sebabnya (4.3) |
| C8 | Satu kartu per almarhum (bagian 3) |
