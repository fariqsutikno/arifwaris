# Laporan Uji Coba SIPADI: Daftar Bug

| | |
|---|---|
| **Situs** | https://sipadi.ujicoba.stdiis.net/ |
| **Tanggal uji** | 10 Desember 2026 |
| **Akun yang dipakai** | Mahasiswa (SISITA) |
| **Jenis uji** | Fungsional, yaitu apakah fitur berjalan benar. Bukan uji keamanan mendalam. |
| **Tanda data uji** | Semua data dummy diawali `[UJICOBA]` |

---

## 1. Ringkasan Singkat

| Prioritas | Artinya | Jumlah |
|---|---|---|
| 🔴 **Tinggi** | Bisa bikin data salah atau merugikan pengguna. Perbaiki lebih dulu. | 4 |
| 🟠 **Sedang** | Mengganggu, tapi ada jalan keluarnya. | 8 |
| 🟡 **Rendah** | Kurang rapi atau kurang nyaman. | 8 |

**Kabar baiknya:** kode aneh yang dimasukkan ke kolom isian (HTML, `<script>`, tanda kutip, emoji, huruf Arab dan Mandarin) tampil sebagai teks biasa. Tidak ada yang error dan tidak ada script yang jalan.

---

## 2. Peta Bug per Bagian Aplikasi

Pakai tabel ini untuk melihat bagian mana yang paling banyak masalahnya.

| Bagian aplikasi | Alamat halaman | Nomor bug |
|---|---|---|
| Detail tiket | `/tickets/<id>` | T1, T2, T4, S1, S6 |
| Daftar "Tiket Saya" | `/tickets` | S4, S5, R2 |
| Lacak Tiket dan WBS | `/tickets/track` | T3, R1, R4 |
| Pusat Notifikasi | `/notifications` | S2 |
| Pengaturan Notifikasi | `/notifications/settings` | R4 |
| Forum Aspirasi Syakawa | `/syakawa`, `/syakawa/create` | S3, R3 |
| Halaman khusus staf (ditolak) | `/staff/csat` | S7 |
| Form Ajukan Tiket | `/tickets/create` | S6, R5 |
| Lapor Pelanggaran (WBS) | `/wbs/create` | R7, catatan passphrase |
| Beranda | `/` | R6 |
| Semua halaman | - | S8, R4, R8 |

---

## 3. Bug Prioritas Tinggi 🔴

| No     | Di bagian mana                                                                                     | Masalahnya apa                                                                                                                                                          | Cara memunculkan                                                                                                  | Dampaknya                                                                                | Saran perbaikan                                               |
| ------ | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **T1** | **Detail tiket**, tab "Tanggapan & Komunikasi". Dibandingkan dengan Notifikasi dan Riwayat Status. | **Jam tanggapan salah 7 jam.** Tanggapan tampil dalam waktu UTC, sedangkan notifikasi, riwayat status, dan batas SLA memakai WIB.                                       | Buka tiket 0024 atau 0011. Jam tanggapan tertulis 07.xx, padahal batas SLA 13.57 WIB.                             | Pengguna bingung kapan tepatnya tanggapan dikirim. Bukti waktu layanan jadi tidak jelas. | Tampilkan semua waktu dalam WIB (Asia/Jakarta).               |
| **T2** | **Detail tiket** yang berstatus Selesai, kartu "Evaluasi Kepuasan Layanan (CSAT)".                 | **Nilai kepuasan otomatis 5/5.** Lima pertanyaan sudah terisi "Sangat Memuaskan" dari awal. Kalau langsung klik kirim, nilai 5 tersimpan. Nilai tidak bisa diubah lagi. | Tiket 0024 sudah Selesai, lalu klik "Kirim Penilaian CSAT" tanpa memilih bintang. Hasilnya skor 5.0.              | Skor kepuasan jadi tinggi palsu dan menyesatkan laporan mutu layanan.                    | Kosongkan pilihan awal dan wajibkan pengguna memilih bintang. |
| **T3** | **Lacak Tiket & WBS** (kotak "Masukkan kode pelacakan") dan kotak lacak di Beranda.                | **Kode lacak peka huruf besar-kecil dan spasi.** Kode TRK yang benar ditolak kalau diketik huruf kecil atau ada spasi di awal/akhir.                                    | Ketik kode TRK yang benar dengan huruf kecil, atau tempel kode yang ada spasinya. Muncul "Tiket Tidak Ditemukan". | Pengguna mengira tiketnya hilang. Salin-tempel dari chat sering membawa spasi.           | Ubah ke huruf besar dan hapus spasi sebelum mencari.          |
| **T4** | **Detail tiket**, tombol "Konfirmasi Selesai & Tutup Tiket".                                       | **Tutup tiket tanpa tanya dulu.** Satu klik langsung menutup tiket. Setelah itu kolom tanggapan terkunci.                                                               | Tiket 0024, klik tombolnya, dan tiket langsung berstatus Ditutup.                                                 | Salah klik langsung menutup tiket, padahal masalahnya belum selesai.                     | Tambahkan pertanyaan "Yakin ingin menutup tiket?".            |

---

## 4. Bug Prioritas Sedang 🟠

| No | Di bagian mana | Masalahnya apa | Cara memunculkan | Dampaknya | Saran perbaikan |
|---|---|---|---|---|---|
| **S1** | **Detail tiket**, Riwayat Status dan kolom "Staf Ditugaskan". | **Status loncat tanpa petugas.** Tiket langsung Diproses oleh admin tanpa lewat tahap "Ditinjau/Disposisi", dan kolom staf tertulis "Belum Ditugaskan". | Lihat tiket 0011 (P3MD). | Tidak jelas siapa yang bertanggung jawab. Alur tidak sesuai panduan. | Wajibkan pilih petugas sebelum status Diproses, atau rapikan urutan status. |
| **S2** | **Pusat Notifikasi** | **Istilah teknis bocor ke pengguna.** Pesan notifikasi berbunyi "Status diperbarui menjadi `InProgress`". | Ubah status tiket lalu lihat notifikasinya. | Membingungkan dan terlihat belum jadi. | Pakai label bahasa Indonesia, misalnya "Diproses". |
| **S3** | **Forum Syakawa**, kotak "Cari aspirasi". | **Simbol `%` dan `_` dianggap "cocokkan semua".** Pencarian jadi tidak akurat. | Cari `%` atau `_`, lalu semua aspirasi muncul. | Hasil pencarian menyesatkan. Bisa juga memperlambat sistem kalau datanya banyak. | Perlakukan simbol itu sebagai huruf biasa saat mencari. |
| **S4** | **Tiket Saya**, tabel daftar tiket. Juga kartu di halaman lacak. | **Judul panjang merusak tampilan.** Judul panjang tanpa spasi melebarkan tabel sampai kolom "Aksi" hilang dari layar. | Tiket 0025 (judul sangat panjang), lalu buka tab "Semua Tiket". | Tombol "Detail" tidak terlihat, jadi tiket lain di daftar itu susah dibuka. | Batasi panjang judul (misalnya 150 huruf) dan potong dengan "..." di tabel. |
| **S5** | **Tiket Saya**, baris tiket. | **Baris tiket tidak bisa diklik.** Satu-satunya jalan masuk hanya tombol "Detail". | Klik judul tiket di tabel, tidak terjadi apa-apa. | Terasa janggal. Ditambah S4, tiket bisa susah dibuka. | Buat seluruh baris bisa diklik. |
| **S6** | **Halaman sukses Ajukan Tiket** dan **Detail tiket**. | **Kode lacak hanya muncul sekali.** Setelah halaman sukses ditutup, kode TRK tidak bisa dilihat lagi dari tiketnya. | Buat tiket, simpan nomor tiket saja, lalu cari kodenya di detail tiket. Tidak ada. | Pemohon yang lupa mencatat kehilangan cara melacak tanpa login. | Tampilkan kode lacak di detail tiket milik pemohon. |
| **S7** | **Halaman khusus staf** `/staff/csat`, tampil sebagai halaman "403 ditolak". | **Pesan penolakan memuat nama izin internal** seperti `csat.view.division_report`. | Mahasiswa membuka `/staff/csat` langsung dari alamat. | Mengungkap istilah dalam sistem dan terlihat belum rapi. Akses sendiri sudah tertutup dengan benar. | Ganti dengan pesan ramah, misalnya "Halaman ini khusus staf". |
| **S8** | **Semua halaman**. Paling terasa di Tiket Saya. | **Halaman lambat dan sempat kosong.** Satu halaman memuat sekitar 138 berkas terpisah. | Buka `/tickets`, daftar kosong 2 sampai 5 detik. | Pengguna mengira halamannya rusak. Boros kuota data. | Gabungkan dan perkecil berkas CSS/JS, tambahkan tulisan "Memuat...". |

---

## 5. Bug Prioritas Rendah 🟡

| No | Di bagian mana | Masalahnya apa | Saran perbaikan |
|---|---|---|---|
| **R1** | **Lacak Tiket**, tampilan deskripsi | Baris baru pada deskripsi hilang, semua teks menyatu jadi satu paragraf. | Pertahankan jeda baris saat menampilkan. |
| **R2** | **Tiket Saya**, tab filter | Tiket berstatus "Diajukan" hanya tampil di "Semua Tiket". Tab lain kosong. | Pastikan setiap status punya tab yang sesuai. |
| **R3** | **Forum Syakawa**, form buat aspirasi dan daftar | Pilihan awal form adalah "Identitas Terbuka", dan pengirim tidak bisa melihat status aspirasinya yang masih menunggu kurasi. | Jadikan mode samaran sebagai pilihan awal dan tampilkan status ke pengirim. |
| **R4** | **Pengaturan Notifikasi**, halaman Lacak, dan semua halaman | Aksesibilitas: empat kotak centang berlabel "on", judul tab browser sama di semua halaman, halaman lacak tidak punya judul utama (`h1`). | Beri label dan judul tab yang jelas per halaman. |
| **R5** | **Form Ajukan Tiket**, kolom tanggapan, form WBS | Pesan kosong tampil bahasa Inggris ("Please fill out this field"). Tanggapan berisi spasi saja ditolak tanpa pesan. | Pakai pesan bahasa Indonesia dan tampilkan alasan penolakan. |
| **R6** | **Beranda**, tombol "Buka Dashboard Terpadu" | Untuk Mahasiswa, tombol hanya membuka Tiket Saya. | Sembunyikan atau sesuaikan untuk peran Mahasiswa. |
| **R7** | **Lapor WBS**, pilihan "Kategori pelapor" | Opsi "Alumni" tidak punya nilai (`value`) di kodenya. | Tambahkan `value` pada opsi itu. |
| **R8** | **Halaman detail tiket** dengan alamat yang salah | Tiket yang memang tidak ada tampil dengan judul "Gagal Memuat". | Ubah jadi "Tiket tidak ditemukan". |

---

## 6. Catatan Tambahan

| Di bagian mana | Catatan | Jenis |
|---|---|---|
| **Lapor WBS**, halaman sukses | Passphrase rahasia tampil polos di layar. Praktis, tapi berisiko kalau layar dilihat orang lain atau tertangkap layar. | Pertimbangan desain |
| **Layanan dan SLA** | Batas SLA tampaknya sama untuk urgensi Tinggi dan Darurat (Sarpras, tiket 0023 dan 0024, sama-sama jatuh tempo 11/12). | Dugaan, belum dibuktikan |

---

## 7. Yang Sudah Berjalan Baik ✅

| Bagian | Hasil uji |
|---|---|
| **Buat tiket** | 27 tiket berhasil dibuat. Klik ganda tombol kirim hanya membuat satu tiket. |
| **Detail tiket** | Kirim tanggapan, riwayat status, dan tab lampiran bekerja. |
| **Isian kosong atau spasi saja** | Ditolak di tiket, Syakawa, WBS, dan dialog WBS. |
| **Input aneh** (HTML, script, kutip, template, emoji, Arab, Mandarin) | Tampil sebagai teks biasa di kolom lacak, pencarian Syakawa, form tiket, form aspirasi, dan dialog WBS. |
| **Lacak tiket** | Kode salah menghasilkan "Tiket Tidak Ditemukan". |
| **WBS** | Kirim laporan, lacak dengan kode dan passphrase, dialog dua arah, dan mode anonim bekerja. Kode WBS yang tidak ada tetap diminta passphrase, jadi keberadaan kode tidak bocor. |
| **Notifikasi** | Masuk, tertaut ke tiket, "Tandai Semua Dibaca", dan simpan preferensi bekerja. |
| **Hak akses** | `/syakawa/queue` dan `/staff/csat` terblokir untuk Mahasiswa. |
| **Halaman salah** | Halaman 404 dan tiket tidak ditemukan tertangani. |
| **CSAT dan tutup tiket** | Berfungsi, dengan catatan T2 dan T4. |

---

## 8. Yang Belum Diuji

| Yang belum diuji | Kenapa | Yang dibutuhkan |
|---|---|---|
| Unggah lampiran yang valid, dan file dengan tipe atau ukuran tidak sesuai | Belum ada berkas uji | Satu file kecil (JPG atau PDF di bawah 5 MB) |
| Dukung (vote) aspirasi Syakawa dan alur sampai tayang | Aspirasi dummy masih menunggu kurasi BPM | Tunggu tayang |
| Tampilan di HP | Ukuran layar tidak bisa diubah dari alat uji | Cek langsung di HP |
| Fitur admin dan staf | Akun uji adalah Mahasiswa | Akun admin atau staf |
| Hubungkan Telegram dan unduh PDF panduan | Perlu izin pengguna | Persetujuan pengguna |

---

## 9. Data Uji yang Perlu Dibersihkan 🧹

| Jenis data | Jumlah | Rincian |
|---|---|---|
| Tiket | 21 | TK-202612-0007 sampai 0027, semua berlabel `[UJICOBA]` |
| Tanggapan | 1 | Pada tiket 0024, berisi karakter khusus |
| Penilaian CSAT | 1 | Skor 5/5 pada tiket 0024. **Perlu dikeluarkan dari statistik.** |
| Aspirasi Syakawa | 2 | Mode samaran, menunggu kurasi BPM |
| Laporan WBS | 1 | WBS-202612-0001 beserta satu pesan dialog uji |

⚠️ Tiket 0024 sudah **Ditutup**. Statistik CSAT dan SLA untuk divisi Sarpras ikut terpengaruh sampai data uji dibersihkan.

---

## 10. Urutan Perbaikan yang Disarankan

| Langkah | Perbaiki | Alasan |
|---|---|---|
| **1** | T1, T2, T3, T4 | Paling berpengaruh ke data dan kepercayaan pengguna. |
| **2** | S1, S2, S3 | Alur status, istilah teknis, dan pencarian. |
| **3** | S4, S5, S6 | Daftar tiket dan kode lacak. |
| **4** | S7, S8 | Pesan 403 dan kecepatan halaman. |
| **5** | R1 sampai R8 | Rapikan tampilan dan aksesibilitas. |
