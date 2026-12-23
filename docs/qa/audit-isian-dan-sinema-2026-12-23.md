# Audit Isian Ahli Waris dan Sinema

| | |
|---|---|
| **Tanggal** | 23 Desember 2026 |
| **Yang diuji** | **Produksi** (`main` e32e7258, arifwaris.vercel.app) dan **versi perbaikan** (`qa-v2-perbaikan` d405642f, belum digabung) |
| **Cara uji** | 28 skenario keluarga dijalankan lewat komponen aslinya di kedua versi, angka dihitung engine aslinya; bot yang mengisi keluarga acak (30 keluarga di produksi, 24 di versi perbaikan); lalu dicoba di browser |
| **Bukti yang bisa diulang** | `docs/qa/temuan/AUD-uji-isian.test.tsx.txt` dan `AUD-uji-isian-2.test.tsx.txt` (salin ke `apps/web/src/__tests__/`, hapus `.txt`, isi `UJI_KELUAR` dengan nama berkas keluaran; `BOT_BARU=1` untuk versi perbaikan) |

🔴 data salah atau buntu · 🟠 mengganggu, ada jalan keluar · 🟡 kurang rapi

---

## 1. Keluhan pemilik dan penyebabnya

| Keluhan | Penyebab yang terbukti | Nomor |
|---|---|---|
| Ada galat Ya/Tidak padahal tidak ada pilihannya | Daftar "kartu yang memakai Ya/Tidak" ditulis dua kali dan isinya berbeda | A1 |
| Sudah dipilih tapi tidak bisa lanjut | Yang ditagih dan yang ditampilkan dihitung oleh kode yang berbeda | A1, A2, A3, A4, A5, A7, A9 |
| Pertanyaan aneh atau tidak sesuai | Kalimat ditempel ke kartu tanpa melihat isinya (nama kosong, orangnya sudah tercatat) | B2, C1, C2 |
| Masih diminta ini itu | Satu jawaban "Belum tahu" membuat aplikasi menanyakan semua kerabat; kartu baru muncul di atas kartu yang sudah selesai | C3, C4, C8 |
| Orang tidak bisa dihapus | Orang bisa ada di data tetapi tidak punya kartu; pohon di kasus keluarga hanya menunjuk ke kartu, tidak bisa menghapus | A8, B5, C5 |
| Dipaksa harus ada ahli waris | Pemeriksaan langkah 3 menolak keluarga tanpa ahli waris | A6 |

---

## 2. Isian ahli waris: buntu

| No | Di bagian mana | Masalahnya | Cara memunculkan | Produksi | Versi perbaikan |
|---|---|---|---|---|---|
| **A1** 🔴 | Kartu "Saudara laki-laki Kakek dari ayah" (foto pemilik) | Aplikasi menagih "Pilihan Ya atau Tidak belum dipilih", padahal tombolnya hanya − dan +. | Laki-laki, tanpa istri dan anak; ayah, ibu, kakek, kedua nenek wafat sebelumnya | **Rusak** | Beres (LAB-001) |
| **A2** 🔴 | Kartu "Orang tua" dan "Istri" | Aplikasi menagih "Jawab dulu apakah Ibu sedang hamil", padahal pertanyaannya tidak ditampilkan. Penyebab: penagih (`keadaanOrang.ts` `calonIbuJanin`) menganggap Ibu masih hidup, penampil (`BarisOrang.tsx:68`) hanya untuk yang ditandai "Masih hidup". | Ibu atau Istri "Sudah wafat" → "Sesudah" | Tidak ada | **Rusak, baru.** Harus beres sebelum digabung |
| **A3** 🔴 | Kartu "Hal lain" milik orang yang wafat sesudah almarhum | Sudah memilih Ada dan mencentang orangnya, tetap dianggap belum dijawab. Centangnya malah melengkapi kartu "Hal lain" almarhum pertama. Penyebab: `halLain.ts:39` mencari pemilik kartu lewat almarhum pertama, bukan lewat kartu yang dibuka. | Ali wafat sesudah almarhum, saudaranya Badu hidup. Kartu "Hal lain Ali" → Ada → centang Badu | **Rusak** | **Rusak** |
| **A4** 🔴 | Kartu "Urutan wafat" | "Belum tahu" mengulang pertanyaan yang sama terus (diuji 9 kali, tersimpan 9 kali). | Tiga anak wafat sesudah almarhum, masing-masing punya anak perempuan, tanpa tahun wafat | **Rusak** | **Rusak** |
| **A5** 🟠 | Kartu "Urutan wafat" | Pilihan "Bersamaan, atau tidak tahu" selalu ditolak: "Keadaan ini belum bisa dihitung otomatis". Kartu ini hanya muncul saat ada dua almarhum atau lebih, dan justru saat itulah pilihannya tidak didukung. | Sama seperti A4 | **Rusak** | **Rusak** |
| **A6** 🔴 | Tombol lanjut ke Periksa | Semua kartu sudah lengkap, tetapi ditolak dengan "Tambahkan minimal satu ahli waris." | Semua dijawab tidak ada atau sudah wafat | **Rusak** | **Rusak** |
| **A7** 🔴 | Kartu "Anak dari Ayah" (juga Ibu) | **Paling parah.** Almarhum sendiri dihitung sebagai anak Ayah. "Ya" sudah terpilih tetapi dianggap belum dijawab, dan menekannya lagi tidak mengubah apa pun. "Tidak" juga diam, karena galat `reading 'idAyah'` di belakang layar. Di produksi almarhum malah tampil sebagai baris "Anak laki-laki 1" yang bisa **dihapus**, dan yang terhapus adalah almarhumnya sendiri. | Almarhum wafat, lalu Ayah wafat sesudahnya, tanpa kakak atau adik. **Dicoba dengan klik sungguhan di produksi** | **Rusak** | **Rusak** |
| **A9** 🔴 | Kartu "Kerabat jauh" | Paman yang wafat dan sudah diisi dihitung sebagai isi kartu ini, tetapi tidak dianggap jawaban. "Tidak" akan menghapus paman yang datanya sudah benar. | Kakek wafat, isi paman kandung ayah "Sudah wafat" | **Rusak** | **Rusak** |
| **A8** 🔴 | Semua dialog konfirmasi | Dialog muncul di dasar halaman, tertutup bar bawah, sehingga "Hapus" tampak tidak melakukan apa-apa. Commit d1b8bb09 menghapus aturan lapisan `.konfirmasi` di `komponen.css:107`. | Tekan Hapus pada baris yang sudah terisi | Tidak ada | **Rusak, baru.** Harus beres sebelum digabung |

## 3. Isian ahli waris: hasil bisa salah tanpa peringatan

Ini lebih berat daripada buntu, karena pengguna tidak tahu angkanya salah.

| No | Masalahnya | Contoh yang dihitung | Aplikasi | Seharusnya | Kedua versi? |
|---|---|---|---|---|---|
| **B1** 🔴 | **Pembunuh terhalang dari semua almarhum, bukan hanya dari yang dibunuhnya.** KB 02: "Pembunuh tidak mewarisi **yang dibunuh**" [R02-8]. Tandanya disimpan per orang (`membunuhPewaris`), bukan per pasangan orang dan almarhum. | Tiga anak laki-laki: Ali, Badu, Dedi. Badu menyebabkan kematian almarhum. Lalu Ali wafat, ahli warisnya Badu dan Dedi. | Dedi mendapat semuanya | Badu 1/4 (dari Ali), Dedi 3/4 | Ya |
| **B1b** 🔴 | Menjawab "Tidak ada" untuk Ali menghapus tanda Badu pada almarhum pertama. | Lanjutan contoh di atas | Badu 1/2, Dedi 1/2 | Badu 1/4, Dedi 3/4 | Ya |
| **B2** 🔴 | **Ibu tidak dikenali sebagai istri Ayah.** Aplikasi bertanya "Waktu Ayah wafat, apakah beliau punya istri?" padahal Ibu sudah tercatat. "Tidak" menghilangkan haknya; "Ya" membuat orang baru. | Anak laki-laki, Ayah wafat sesudah almarhum, Ibu masih istrinya | Ibu 8/48. Bila "Ya", 1/48 jatuh ke orang baru | Ibu 9/48 | Ya |
| **B3** 🔴 | **Ibu dari anak tidak ditanyakan kalau istrinya lebih dari satu.** Kalau anak itu wafat sesudah almarhum, ibunya kehilangan bagian. | Dua istri (Ani, Bela), dua anak laki-laki dari Ani; satu anak wafat sesudahnya | Ani 3/48 | Ani 10/48 | Ya |
| **B4** 🔴 | **Keluarga orang yang wafat sesudah almarhum tidak ditanyakan lengkap.** Orang tua dan saudaranya tidak punya kartu. Dugaan kartu untuk tiap almarhum ditulis tetap di `kelompok.ts:32`, bukan diputuskan engine seperti pada almarhum pertama. | Almarhum tanpa istri dan anak, Ayah hidup, Ibu wafat sesudahnya | Bagian Ibu (1/6) ditulis ke baitul mal tanpa menanyakan orang tua dan saudaranya | Ditanyakan dulu | Ya |
| **B4b** 🔴 | Suami atau istri yang wafat sesudah almarhum tidak ditanya anaknya dari pernikahan lain. **Contoh 1 munasakhat di KB 12.6 persis kasus ini** dan tidak punya kartu untuk mengisinya. | Suami wafat, punya anak dari istri lain | Hanya bertanya "Apakah Ali juga anak Budi?" | Ditanyakan juga anak lainnya | Ya |
| **B5** 🔴 | **Ahli waris yang tidak terlihat.** Menghapus anak yang sudah wafat menyisakan cucunya. Cucu tetap mendapat bagian tetapi tidak ada di kartu mana pun. | Ali wafat dan punya anak; hapus Ali | Cucu tetap 1/6, tidak bisa dihapus di langkah ini | Terlihat, atau ikut dihapus dengan persetujuan | Ya |

## 4. Isian ahli waris: membingungkan

| No | Masalahnya | Cara memunculkan | Kedua versi? |
|---|---|---|---|
| **C1** 🔴 | "Apakah **[kosong]** juga anak Budi?" tetap ditagih padahal almarhum tidak punya anak. | Istri atau suami wafat sesudah almarhum, tanpa anak | Ya |
| **C2** 🟠 | Dua istri: "Ya, semuanya" untuk istri kedua berubah sendiri menjadi "Tidak semua", karena anaknya sudah tercatat sebagai anak istri pertama. | Dua istri wafat sesudahnya, jawab "Ya, semuanya" pada keduanya | Ya |
| **C3** 🟠 | Satu anak ditandai "Belum tahu" menambah kartu Kakek-nenek dan Kakak-adik, padahal ada anak laki-laki lain dan Ayah masih hidup. | Ali hidup, Umi "Belum tahu", Ayah dan Ibu hidup | Ya |
| **C4** 🟠 | Kartu baru muncul di atas kartu yang sudah selesai, sehingga terasa mundur. | Ayah diganti menjadi wafat sesudah kartu Kakak-adik muncul | Ya |
| **C5** 🔴 | Kakak atau adik yang wafat hilang dari ringkasan: tertulis "Tidak ada" padahal orangnya masih tersimpan. Selama halaman belum ditinggalkan barisnya masih bisa dibuka; sesudah kembali ke halaman ini, kartunya tercentang "Tidak" dan barisnya tidak tampil. "Sebelum/Sesudah" yang belum dijawab pun dianggap lengkap. | Tambah kakak, "Sudah wafat", pindah halaman, lalu buka lagi kartunya | Ya. LAB-007 baru beres untuk kakek-nenek |
| **C6** 🟠 | "Ubah" pada Urutan wafat membuka kartu kosong. | Selesaikan urutan, lalu Ubah | Ya |
| **C7** 🔴 | Dua istri almarhum ditanya apakah sedang hamil "waktu Ayah wafat", seolah menantu mengandung anak Ayah. | Almarhum beristri dua, Ayah wafat sesudahnya | Dilihat di versi perbaikan |
| **C8** 🟠 | Terlalu banyak kartu: 14 kartu untuk dua istri, lima anak, dan dua orang yang wafat sesudahnya; 19 kartu bila tiga anak wafat sesudahnya. | Isi keluarga seperti itu | Dihitung di versi perbaikan |
| **C9** 🟠 | Saat dua orang sudah dibandingkan urutannya, aplikasi menanyakannya lagi terbalik, dan jawaban yang bertentangan diterima. | Tiga anak wafat sesudahnya | Ya |

---

## 5. Akar masalah

Temuan di atas bukan kesalahan yang terpisah-pisah. Hampir semuanya berasal dari lima keputusan rancangan (kecuali A8, yang murni salah hapus):

1. **Satu pertanyaan ditulis di banyak tempat.** Apakah kartu tampil, apa yang ditampilkan, apa yang ditagih, dan apa ringkasannya ditentukan oleh fungsi yang berbeda. Begitu satu berubah dan yang lain tidak, pengguna buntu (A1, A2, A3, A4, A7, A9, C5). A2 lahir dari perbaikan LAB-022: penagihnya ditambah, penampilnya tidak.
2. **Fakta tentang dua orang disimpan pada satu orang.** "Menyebabkan kematian X" disimpan sebagai sifat orangnya saja (B1, B1b, A3).
3. **Almarhum kedua dan seterusnya diperlakukan berbeda.** Untuk almarhum pertama, engine yang memutuskan siapa ditanya. Untuk yang lain daftarnya ditulis tetap (B2, B3, B4, B4b).
4. **Orang bisa ada di data tanpa tampil di layar.** Tidak ada pemeriksaan bahwa tiap orang punya tempat (B5, C5).
5. **"Belum tahu" berarti "tanya semuanya".** Uji ke engine dilewati, bukan dicoba untuk tiap kemungkinan (C3).

Menambal satu per satu tidak cukup. Dari 25 temuan di atas, versi perbaikan hanya menutup satu (A1) dan justru menambah dua (A2, A8).

---

## 6. Sinema

Diuji di browser pada delapan kasus (biasa, 'aul, radd, hajb, munasakhat, harta kosong, keluarga besar, harta sudah diterima sebagian), lebar 390, 768, 844 mendatar, 1024, dan 1280. Kolom **Kode** berarti penyebabnya sudah dicek ulang di kode; sisanya dilihat di layar saja.

| No | Di bagian mana | Masalahnya | Versi | Kode |
|---|---|---|---|---|
| **D1** 🔴 | Adegan penutup, warisan berantai | Kalimatnya menyebut hasil gabungan (64/288, 119/288, ...), tetapi tabelnya milik almarhum terakhir (3, 12, 4, 5 dari 24). Dua hasil yang berbeda di satu layar, tanpa rupiah. `TampilanSinema.tsx` memakai `babak[nomorBabak]` untuk penutup. | Perbaikan. Di produksi penutupnya tanpa tabel | Ya |
| **D2** 🔴 | Pohon, almarhum kedua | Pohon tetap milik almarhum pertama: istri si anak tertulis "Istri 2", cucu tertulis "Anak perempuan 2", padahal ceritanya menyebut "ibu" dan "saudara perempuan". Satu gambar pohon dipakai untuk semua babak. | Perbaikan; produksi belum dicek | Ya |
| **D3** 🔴 | Harta sudah diterima sebagian | Cerita menyebut "masih menerima Rp36.666.666" sebelum rupiahnya dihitung. Tahap `sisaHak` disusun sebelum `hasil` (`linimasa.ts:96`). | Perbaikan; produksi belum dicek | Ya |
| **D4** 🔴 | Tabel penutup warisan berantai | Tabel setinggi 277 px terjepit menjadi 57–89 px, hanya kepalanya yang terbaca. | Perbaikan | |
| **D5** 🔴 | Pohon | Hanya dikecilkan menurut lebar, sehingga bagian bawahnya terpotong. Langkah "Terhalang: cucu" tidak menampilkan cucunya. | Perbaikan; produksi belum dicek | Ya |
| **D6** 🔴 | Mode Teks di HP | Judul tersusun satu kata per baris dan memakan sepertiga layar. | **Perbaikan, baru** | |
| **D7** 🟠 | Panjang cerita | Tiga ahli waris = 37 langkah (±4 menit). Warisan berantai = 86 langkah. Angka harta yang sama disebut lima kali bila tidak ada utang. | Perbaikan | |
| **D8** 🟠 | Banyak langkah | Panggung kosong dengan satu kalimat; tabel atau pohon yang sedang dirujuk hilang lalu muncul lagi. | Perbaikan | |
| **D9** 🟠 | Penutup dan kartu Hasil | Penutup menulis 3/24, kartu Hasil menulis 1/8. Benar keduanya, tetapi terlihat berbeda. | Perbaikan | |
| **D10** 🟠 | 'Aul dan radd | Jawabannya sudah tertulis di gambar sebelum pertanyaannya. Radd ditulis "kotak **dibuang**", padahal maksudnya dikembalikan. | Perbaikan | |
| **D11** 🟠 | Papan dan takarir | Kalimat yang sama tampil dua kali, satu dengan arti istilah bertumpuk di dalam kurung. | Perbaikan | |
| **D12** 🟠 | Tabel di HP | Kolom nama tergeser keluar layar, tinggal angka tanpa pemilik. | Perbaikan | |
| **D13** 🟠 | Pohon di mode Teks | Rupiah semua orang terbuka begitu satu orang terbuka, padahal tabelnya masih "?". | Keduanya | |
| **D14** 🟠 | Harta belum diisi | Tertulis "Rp ••••••", sama dengan tampilan nominal yang disembunyikan. | Perbaikan | |
| **D15** 🟠 | HP mendatar | Kalimat cerita berada di bawah layar. | Keduanya | |

**Akar masalah Sinema:** (1) ceritanya tidak tahu almarhum mana yang sedang dibahas; (2) tidak ada aturan satu gambar utama per adegan, jadi semuanya ditumpuk; (3) kalimat dirakit per kejadian mesin, bukan per pertanyaan penonton.

Sudah beres di versi perbaikan: HSL-042, 043, 046, 052, 055, 056, 096–099, 174. Baru sebagian: HSL-045, 048, 050, 051, 053, 057.

Belum diuji: suara sungguhan, rekam video, pengaturan "kurangi gerak", lebar 360.

---

## 7. "Nggak bisa diklik"

Tiap tombol yang tampak diperiksa apakah tertutup sesuatu, lalu diklik sungguhan, di 390 dan 1280.

| Yang dirasakan pengguna | Penyebab | Produksi | Versi perbaikan |
|---|---|---|---|
| "Ya", "Tidak", atau Lanjut diam saja | Jawabannya ditolak tanpa alasan yang benar (A1, A2, A3, A7, A9) | Ya | Ya, kecuali A1 |
| "Belum tahu" di urutan wafat diam saja | Pertanyaan yang sama muncul lagi (A4) | Ya | Ya |
| Hapus, Mulai kasus baru, dan Batal tidak jalan | Dialognya muncul di dasar halaman; di HP tertutup bar bawah (A8) | Tidak | **Ya, semua dialog** |
| Titik hitam di tengah bawah layar; klik di situ tidak sampai ke tombol di belakangnya | Kotak pesan kosong (`.toast`) tidak benar-benar disembunyikan | Ya, terlihat sebagian | Ya, terlihat penuh dan menutup menu |
| Orang di pohon layar penuh tidak merespons | Bergaya tombol, tetapi barisnya terbuka di belakang | Belum dicek | Ya |
| Nama kartu di daftar kemajuan tidak bisa ditekan | Hanya teks, padahal tampak seperti menu | Ya | Belum dicek |
| Bilah tahap Sinema di HP diam saja | Masih tombol, tetapi kliknya dimatikan | Bisa diklik | Ya |
| Tombol FAQ menimpa kartu di HP | Tombol melayang | Ya | Tidak terlihat |

## 8. Kata-kata yang perlu dipermudah

Istilah fikih baku tetap dipakai, artinya dijelaskan sekali saat pertama muncul.

| Sekarang | Masalahnya | Usulan |
|---|---|---|
| Masukkan semua keluarga yang masih hidup waktu almarhum meninggal. | Bertentangan dengan pertanyaan "termasuk yang sudah wafat" | Isi keluarga almarhum, termasuk yang sudah wafat. Aplikasi yang memilah siapa yang mendapat bagian. |
| Orang tua almarhum *(sebagai pertanyaan)* | Bukan pertanyaan | Apakah ayah dan ibu almarhum masih hidup? |
| Karena ayah {nama} sudah wafat, kakek atau neneknya juga perlu ditanyakan. | Bukan pertanyaan; "neneknya" rancu | Apakah kakek dan nenek {nama} masih hidup? |
| Ayah punya anak, termasuk yang sudah wafat? *(almarhum sudah tercatat)* | Aplikasi sudah tahu jawabannya | Selain almarhum, apakah Ayah punya anak lain? |
| Waktu Ayah wafat, apakah beliau punya istri? *(Ibu sudah tercatat)* | Sama | Waktu Ayah wafat, apakah Ibu masih istrinya? *lalu* Ada istri lain? |
| Apakah {anak} juga anak {nama}? | Bisa kosong; tidak menanyakan anak lain | Siapa ibu dari {anak}? *(pilih dari istri yang tercatat, atau "Orang lain")* |
| Ada yang beda agama dengan {nama}, atau yang menyebabkan kematiannya? | Dua pertanyaan sekaligus | Apakah semua keluarga {nama} beragama Islam? *dan terpisah* Adakah yang menyebabkan kematian {nama}? |
| Bersamaan, atau tidak tahu | Dua hal berbeda dalam satu pilihan | Bersamaan · Tidak ada yang tahu |
| Jawab dulu apakah {nama} sedang hamil. | Orangnya bisa sudah wafat | Waktu {almarhum} wafat, apakah {nama} sedang hamil? |
| Pilihan Ya atau Tidak belum dipilih. | Berputar | Pilih Ya atau Tidak. |
| Pilihan Tidak ada atau Ada belum dipilih. | Berputar | Pilih Ada atau Tidak ada. |
| Isi jumlahnya dengan tombol +, atau pilih Tidak. | Tidak menyebut apa yang diisi | Tekan + untuk menambah {istri}. |
| Orang yang sudah diisi dihapus lewat "Hapus" di barisnya. | Berbelit | Tekan Hapus di samping nama orangnya. |
| Paling banyak 4 untuk peran ini. | "Peran" istilah aplikasi | Istri paling banyak 4. |
| Masih 3 bagian, lanjutkan dari Kakek-nenek. | "Bagian" juga berarti bagian waris | Tinggal 3 pertanyaan. Berikutnya: kakek dan nenek. |
| Tambahkan minimal satu ahli waris. | Menyuruh mengarang orang | Belum ada kerabat yang masih hidup. Kalau memang tidak ada, lanjutkan. |
| Keadaan ini belum bisa dihitung otomatis. *(sesudah dipilih)* | Baru diberi tahu setelah memilih | Ditulis di pilihannya sejak awal, dengan jalan lanjutnya |
| Saudara laki-laki Kakek dari ayah | Berlapis | Paman ayah (saudara kakek) |
| Kamu siapanya almarhum? *(wajib)* | Menahan pengisian, padahal tidak mengubah hitungan | Boleh dilewati |
| *(Sinema)* 2 kotak kosong dibuang (radd) | Terbaca sebagai harta dibuang | 2 kotak sisa dikembalikan ke ahli waris (radd) |
| *(Sinema)* 7 ÷ 3 = 2, sisa 1 · inkisar | Rumus tanpa kalimat | 7 kotak tidak habis dibagi 3 orang (inkisar) |

## 9. Urutan perbaikan

1. **Sebelum versi perbaikan digabung:** A2 (hamil), A8 (dialog), D6 (judul mode Teks di HP), dan kotak pesan kosong. Keempatnya kecil.
2. **Tambalan cepat untuk produksi:** A7 dan A1, karena menutup jalan keluarga yang umum.
3. **Refactor isian:** semua A, B, dan C lainnya, dikerjakan dari akarnya (bagian 5).
4. **Refactor Sinema:** D1 sampai D5 dulu, lalu cerita dipendekkan.

## 10. Belum diuji

- Pembaca layar dan pengisian penuh lewat keyboard. Yang sudah diketahui: tombol panah tidak memindahkan pilihan Ya/Tidak.
- Lebar 360. Kelompok B dihitung lewat engine, belum dibaca di layar Hasil produksi.
- Sebagian temuan Sinema belum dibandingkan dengan produksi (lihat kolom Versi).
