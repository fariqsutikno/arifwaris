# Rancangan: streak, ujian akhir, dan sertifikat

Tanggal: 2026-12-24. Status: **menunggu tinjauan pemilik**. Belum ada kode yang diubah.

Tanda: **[Pemilik]** = sudah diputuskan pemilik. **[Usulan]** = pilihan Claude, boleh diganti.

## 1. Niat

Orang yang belajar di LabWaris perlu dua hal: alasan untuk kembali besok (streak), dan bukti setelah menamatkan materi (sertifikat).
Sertifikat baru berarti kalau pemegangnya paham isi materi, jadi di antaranya ada ujian.

**Tujuan**
1. Streak tetap menantang, tetapi satu hari yang terlewat masih bisa diselamatkan dengan belajar.
2. Pengguna selalu tahu apa lagi yang kurang menuju sertifikat.
3. Ujian tidak bisa dilewati dengan mencari kunci jawaban di aplikasi atau di repo.
4. Sertifikat bisa dicek keasliannya oleh orang lain.

**Bukan tujuan**
- Membuktikan kemampuan menghitung waris. Itu butuh soal hitung dan dirancang bersama fitur kelas **[Pemilik]**.
- Harga koin, termasuk koin untuk menyelamatkan streak **[Pemilik]**.
- Mengunci pelajaran. Semua pelajaran tetap bisa dibaca siapa saja **[Pemilik]**.

**Gagal walaupun jalan, kalau** pengguna mengira sertifikat ini tanda ahli faraidh, atau streak terasa seperti hukuman.

## 2. Keadaan sekarang

| Bagian | Yang sudah ada | Akibat untuk rancangan |
|---|---|---|
| Streak | Dihitung server dari hari aktif (`hari_aktif`, `streak_pada`). Terlewat sehari = putus. Tampil di kepala halaman, Beranda, Peringkat | Hitungannya tetap. Yang ditambah hanya penyelamatan |
| Selesai pelajaran | Tercatat saat menekan Lanjut, tersinkron ke akun (`progres_belajar`) | Dipakai apa adanya |
| Kuis | Kunci dan pembahasan ikut terkirim ke perangkat, supaya bisa dipakai luring | **Tidak bisa dipakai untuk ujian** |
| Repo GitHub | **Terbuka untuk umum** | Soal ujian dan kuncinya tidak boleh masuk repo |
| Kuis per bab | Sudah dinilai server dan tercatat (`sesi_kuis`) | Bisa langsung dipakai sebagai tes lompat |
| Lencana | Katalog tetap, dinilai server | Tinggal ditambah satu |
| Materi | 56 pelajaran di repo, sebagian belum terbit di database | Ujian baru dibuka setelah semuanya terbit dan ditinjau |

## 3. Pendekatan yang dipertimbangkan

| Pendekatan | Kelebihan | Kekurangan |
|---|---|---|
| A. Tambahkan ujian ke tabel dan fungsi kuis yang ada | Kode baru paling sedikit | Kuis menerima jawaban satu per satu dan langsung membalas benar atau salah, jadi kunci bisa dicoba-coba. Hasil ujian juga bercampur dengan nilai kuis bab, lencana, dan riwayat |
| **B. Ujian berdiri sendiri: tabel dan fungsi server sendiri, penilaian memakai penilai kuis yang sama [Usulan]** | Kunci tidak pernah keluar dari server. Kuis tidak tersentuh | Satu fungsi server dan tiga tabel baru |
| C. Ujian dinilai di perangkat, server hanya menyimpan nilai | Paling cepat dibuat, bisa luring | Nilai dan kunci bisa dipalsukan, sertifikat tidak berarti |

Dalam percakapan pemilik menyetujui "dinilai server", jadi C gugur. Sebelumnya Claude mengira A cukup. Setelah kodenya dibaca, A
membocorkan kunci, sehingga yang diusulkan sekarang B.

## 4. Streak

### 4.1 Aturan

- Terlewat sehari = streak putus. Tidak ada jeda otomatis **[Pemilik]**.
- Bisa dipulihkan dengan 5 soal, paling banyak sekali dalam 7 hari **[Pemilik]**.
- Hanya untuk **satu** hari yang terlewat, dan hanya **keesokan harinya**. Dua hari terlewat = mulai dari awal **[Usulan]**.
- Tawaran muncul bila streak yang putus minimal 3 hari, sama dengan batas pengingat streak sekarang **[Usulan]**.
- Yang dihitung: 5 soal berbeda yang diselesaikan hari itu. Kuis dihitung bila jawabannya benar; soal hitung dihitung bila selesai
  dengan benar, dengan atau tanpa petunjuk, tetapi tidak bila jawabannya dibuka **[Usulan]**.
- Hari yang dipulihkan **menyambung** streak tetapi tidak menambah angkanya dan tidak memberi XP. Contoh: streak 12, Selasa terlewat,
  Rabu dipulihkan, maka hari Rabu streak menjadi 13 **[Usulan]**.
- Streak terpanjang dan lencana Tak Putus ikut memakai streak yang sudah dipulihkan **[Usulan]**.
- Pergantian hari mengikuti aturan sekarang: zona waktu profil, dengan kelonggaran sampai pukul 02.00.

### 4.2 Tampilan

Tawaran muncul di Beranda, di tempat kartu streak, hanya pada hari ketika streak masih bisa diselamatkan:

> **Streak 12 harimu putus kemarin**
> Kerjakan 5 soal hari ini untuk memulihkannya. Sudah 2 dari 5.
> [Kerjakan soal]

Setelah soal kelima, tombolnya menjadi **Pulihkan streak**. Pengguna yang menekan sendiri, supaya jatah sepekan tidak terpakai diam-diam.
Kalau jatah sudah terpakai, kartu tawaran tidak muncul. Tidak ada notifikasi tambahan.

### 4.3 Data

- Tabel `hari_dipulihkan` (pengguna, tanggal, waktu dipulihkan), hanya ditulis server.
- Satu fungsi `pulihkan_streak()` memeriksa semua syarat di 4.1 sendiri, jadi tampilan tidak perlu dipercaya. Menekan dua kali tidak
  menghabiskan dua jatah.
- Hari yang dipulihkan masuk ke `streak_pada`, **bukan** `hari_aktif`, karena `hari_aktif` memberi XP.
- `ringkasan` akun ditambah keterangan pemulihan: panjang streak yang putus, jumlah soal hari ini, dan boleh atau tidak.

## 5. Menuju ujian

### 5.1 Pelajaran yang dihitung

- Selesai = menekan Lanjut **[Pemilik]**. Yang dihitung untuk sertifikat harus berurutan **[Pemilik]**.
- Hitungannya berhenti di pelajaran pertama yang belum selesai. Pelajaran yang dibaca lebih awal tidak hangus: begitu celahnya
  terisi, semuanya langsung ikut dihitung **[Usulan]**.

### 5.2 Melompat

- Yang sudah paham boleh melompat lewat tes singkat **[Pemilik]**.
- Tesnya memakai **kuis bab** yang sudah ada. Nilai minimal 80% membuat semua pelajaran di modul itu dihitung selesai untuk sertifikat **[Usulan]**.
- Kunci kuis memang bisa dilihat, tetapi tidak apa-apa: melompat hanya membuka jalan ke ujian, dan ujiannya tetap harus lulus.
- Kuis bab hanya bisa menguji modul yang kuisnya sudah terbit. Modul 14 dan 15 belum punya padanan bab di server, jadi pemetaan itu
  dilengkapi dulu.

### 5.3 Tampilan

Halaman Belajar mendapat satu baris di bawah bar kemajuan:

| Keadaan | Kalimat |
|---|---|
| Masih belajar | 18 dari 56 pelajaran menuju sertifikat. Berikutnya: Urutan ashabah. |
| Semua selesai | Semua pelajaran selesai. Ujian akhir sudah terbuka. |
| Belum masuk akun | Masuk dulu supaya ujian dan sertifikatmu tersimpan. |
| Sudah lulus | Lihat sertifikat |

Di tiap modul yang belum selesai ada tautan "Sudah paham? Kerjakan tesnya".

## 6. Ujian akhir

### 6.1 Aturan

- 30 soal acak dari sekitar 90 soal baru, lulus bila benar minimal 80% (24 soal), tanpa batas waktu **[Pemilik]**.
- Tidak lulus: boleh mengulang besok, soalnya diacak lagi **[Pemilik]**.
- Pembagiannya **2 soal dari tiap modul**, dari 6 soal per modul (15 × 6 = 90). Dengan begitu tiap ujian menyentuh semua modul **[Usulan]**.
- Ujian ulang mendahulukan soal yang belum pernah keluar untuk orang itu **[Usulan]**.
- Perlu akun dan internet. Hanya satu ujian terbuka per orang. Keluar di tengah jalan tidak menggagalkan ujian; dilanjutkan dengan soal
  yang sama **[Usulan]**.
- Ujian tidak memberi XP **[Usulan]**.
- Yang sudah lulus tidak bisa mengulang.

### 6.2 Alur

1. **Pembuka**: jumlah soal, syarat lulus, tanpa batas waktu, kalau belum lulus bisa mengulang besok. Tombol "Mulai ujian".
2. **Soal**: satu per layar, dengan daftar nomor untuk melompat. Jawaban boleh diganti. Tidak ada tanda benar atau salah.
3. **Kirim**: soal yang kosong disebut nomornya. Boleh tetap dikirim; yang kosong dihitung salah.
4. **Hasil**:
   - Lulus: nilai, lalu "Buat sertifikat".
   - Belum lulus: nilai, daftar pelajaran yang perlu diulang dengan tautannya, dan kapan bisa mengulang. Soal mana yang salah dan
     jawaban benarnya **tidak** ditampilkan **[Pemilik]**.

Kalau pengiriman gagal, jawaban tetap ada dan bisa dikirim ulang. Kiriman kedua tidak dihitung sebagai ujian baru.
Jawaban yang belum dikirim disimpan di perangkat. Pindah perangkat di tengah ujian berarti mengisi ulang **[Usulan]**.

### 6.3 Data dan keamanan

- `soal_ujian`: kode, modul, pelajaran asal, isi, aktif. **Tidak bisa dibaca pengguna sama sekali**, termasuk yang sudah masuk.
- `ujian`: pengguna, daftar soal, waktu mulai, waktu kirim, jawaban, jumlah benar, lulus. Tidak dibaca langsung dari tabel, karena
  gabungan jawaban dan nilai bisa dipakai menebak kunci. Aplikasi hanya mendapat ringkasan dari server.
- Fungsi server `ujian` dengan tiga aksi: `keadaan`, `mulai`, `kirim`. `mulai` memeriksa syarat di bagian 5 dan mengirim soal tanpa kunci
  dan pembahasan, dengan urutan pilihan diacak.
- Penilaian memakai `nilaiKuis` dari `packages/latihan`. Jeda ulang memakai `tanggal_hari_ini`.
- Menonaktifkan soal tidak mengubah ujian yang sudah dikirim.

## 7. Soal ujian

- Ditulis Claude, ditinjau tim, bukan salinan kuis yang sudah ada **[Pemilik]**.
- Bersumber dari pelajaran dan `docs/kb`, dengan rujukan di tiap soal. Hal yang tidak ada di KB tidak ditanyakan. Jawaban mengikuti
  mazhab Syafi'i; soal tentang mazhab lain menyebut mazhabnya di pertanyaan.
- Empat pilihan. Tiap modul: 2 dasar, 3 menengah, 1 sulit **[Usulan]**. Lebih banyak kasus kecil daripada hafalan istilah.
- Kunci tidak boleh bisa ditebak dari panjang atau posisi pilihan. Ini diperiksa dengan skrip.
- **Disimpan di luar repo**, karena repo terbuka: berkas lokal yang diabaikan git, lalu dimasukkan ke database lewat skrip impor. Skrip dan
  contoh formatnya boleh masuk repo, dengan soal contoh yang tidak dipakai di ujian.
- Tim meninjau lewat berkas tabel yang dikirim langsung. Halaman portal baru dibuat kalau soalnya sering berubah **[Usulan]**.

## 8. Sertifikat

### 8.1 Isi

- Nama: **Sertifikat Penyelesaian Materi** **[Pemilik]**.
- Nama penerima, tanggal lulus, nomor, dan alamat untuk mengecek.
- Keterangan yang selalu tampak, tidak dalam huruf kecil **[Pemilik]**:

> Sertifikat ini menyatakan pemegangnya telah menyelesaikan materi dan lulus ujian akhir LabWaris. Sertifikat ini bukan bukti
> kemampuan menghitung waris.

- Nilai ujian tidak dicantumkan **[Usulan]**. Tidak ada tanda tangan atau nama lembaga sampai pemilik menentukan siapa yang berhak.

### 8.2 Aturan

- Sebelum dibuat, pengguna memeriksa namanya (terisi dari nama lengkap di profil). Setelah itu nama terkunci. Perbaikan salah ketik
  lewat kontak **[Usulan]**.
- Satu sertifikat per orang. Tidak kedaluwarsa walaupun materi bertambah **[Usulan]**.
- Halaman pengecekan bisa dibuka tanpa akun, lewat kode acak yang tidak bisa diurutkan. Isinya hanya nama, tanggal, dan nomor.
  Pengguna diberi tahu hal ini sebelum membuat sertifikat.
- Unduh PDF memakai fitur cetak browser, jadi tidak perlu pustaka baru.
- Hapus akun ikut menghapus sertifikat; halaman pengecekannya lalu berkata "Sertifikat tidak ditemukan".

### 8.3 Lencana

Lencana baru di kelompok perjalanan, sekali dapat, diberikan saat lulus ujian **[Pemilik: muncul di lencana]**. Nama "Tamat Materi" **[Usulan]**.

### 8.4 Data

- Tabel `sertifikat`: pengguna (satu baris per orang), kode acak, nomor, nama, tanggal. Ditulis server saja.
- Fungsi publik `cek_sertifikat(kode)` membalas kosong untuk kode yang salah. Kodenya cukup panjang sehingga tidak bisa ditebak.

## 9. Privasi

- `hari_dipulihkan`, ringkasan `ujian`, dan `sertifikat` masuk ke "Unduh data saya". Hapus akun menghapus semuanya.
- Halaman Privasi menyebut hasil ujian, sertifikat, dan halaman pengecekan yang bisa dibuka orang lain.

## 10. Motivasi secara umum (T231)

Laporan QA menyarankan ukuran penguasaan, tujuan pribadi, papan kelompok, dan notifikasi yang lebih tenang. Rancangan ini hanya mengambil
satu, yaitu kemajuan menuju sertifikat. Saran lainnya **tidak** dimasukkan: papan kelompok menunggu kelas, dan sisanya lebih baik
dinilai setelah bagian ini dipakai orang **[Usulan]**.

## 11. Cara memeriksa

| Bagian | Yang harus terbukti |
|---|---|
| Streak | Satu hari terlewat bisa dipulihkan, dua hari tidak. Jatah kedua dalam 7 hari ditolak. Batas pukul 02.00 dan zona waktu WIT benar. XP tidak bertambah |
| Pelajaran | Celah menghentikan hitungan, dan terisi kembali. Kuis bab 79% tidak melompat, 80% melompat |
| Ujian | Pengguna tidak bisa membaca `soal_ujian`. Balasan `mulai` tidak memuat kunci. 23 benar gagal, 24 lulus. Ulang di hari yang sama ditolak. Kirim dua kali aman |
| Sertifikat | Tidak bisa dibuat tanpa lulus. Kode salah membalas kosong. Hapus akun menghapusnya |
| Tampilan | Layar 390, 820, dan 1280; keyboard; pembaca layar; PDF satu halaman |

## 12. Urutan pengerjaan

Setelah isian keluarga dan cabang jurnal digabung **[Pemilik]**:

1. Streak. Berdiri sendiri, bisa dirilis lebih dulu.
2. Penulisan 90 soal dan tinjauan tim. Bisa berjalan bersama nomor 1.
3. Hitungan pelajaran dan tes lompat.
4. Ujian akhir.
5. Sertifikat dan lencana.

Mockup dibuat dan disetujui dulu untuk: kartu pemulihan streak, layar ujian dan hasilnya, serta sertifikat.
Syarat membuka ujian: 56 pelajaran sudah terbit dan ditinjau, dan 90 soal sudah lolos tinjauan.

## 13. Yang perlu diputuskan pemilik

1. **Soal apa yang memulihkan streak?** (a) kuis atau soal hitung, bebas memilih **[Usulan]**; (b) harus soal hitung, lebih berat.
2. **Materi yang diujikan?** (a) semua 15 modul **[Usulan]**; (b) modul 1–8 saja, dan materi lanjut mendapat sertifikat sendiri nanti.
3. **Nama siapa yang menerbitkan sertifikat?** (a) cukup "LabWaris" **[Usulan]**; (b) ditambah nama dan tanda tangan penanggung jawab.
