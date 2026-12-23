# Riset UX: Lab Hitung, Belajar, tabel, Tentang, Beranda (2026-12-23)

Pemicu: pemilik menilai halaman depan Lab Hitung "aneh", "terlalu ancur", "kurang smooth"; latihan di Lab belum memakai sistem baru; kartu Belajar rapat dan warnanya tidak jelas; tabel kurang enak dilihat; Tentang perlu banyak perbaikan; Beranda dipoles sedikit.
Mockup: `mockup-revamp-lab-belajar.html`. Diperiksa di 390, 821, dan 1280 px. Aplikasi belum diubah kecuali dua bug di bawah.

## Audit
| Bagian | Temuan |
|---|---|
| Belajar | **Bug (sudah diperbaiki, T337):** gaya ubin bank yang sudah tidak dipakai menimpa kartu modul. Warna hilang, tiap kartu 34 px lebih tinggi dari barisnya sehingga saling menimpa, dan judul Latihan tertutup. |
| Belajar | 15 modul setara tanpa pengelompokan. Lima warna berputar menurut urutan, tidak berarti apa pun. Isi modul (ringkasan) hanya muncul saat kursor diam di atasnya, jadi tidak pernah terlihat di HP. |
| Lab Hitung | Kasus terakhir tampil dua kali (hero dan Kasusmu). Mulai dari nol setara dengan empat susunan contoh. Kisi tidak rata: ada kartu sendirian dan ruang kosong. |
| Lab Hitung | "Berlatih dengan soal" masih menampilkan daftar soal lama (H-17, H-01), sedangkan Latihan sudah memakai Beri aku soal, nomor soal, dan Lanjutkan. |
| Lab, Belajar, Beranda | Isi muncul bergiliran dari transparan. Sesudah dimuat, bagian besar layar kosong dulu; ini yang terasa tidak mulus. |
| Tabel | Kotak di dalam kotak (Atur kolom, tabel, catatan), garis di semua sisi, angka rata tengah. Di 390 px kolom Nominal, yang paling dicari, terpotong. |
| Tentang | Tiga paragraf rapat di kaki Beranda; sumber hukum, batas pemakaian, dan jalur lapor tidak terbaca. Titik ganda sesudah "M.H.". |
| Beranda | Lima kartu selebar layar bertumpuk di 821 px; dua di antaranya berwarna sama. Kartu soal memakai nomor lama dan menyebut topiknya. |
| Kaki | **Bug (sudah diperbaiki, T337):** blok merah muda di bawah tautan Kebijakan privasi dan Syarat layanan. |

## JTBD
1. Saat ada keluarga yang wafat, saya ingin cepat mulai menghitung dari keadaan yang mirip, supaya tidak mengisi dari kosong.
2. Saat kembali, saya ingin langsung melanjutkan yang terputus, supaya tidak mencari.
3. Saat belajar, saya ingin tahu sekarang di mana dan sesudah ini apa, supaya tidak kewalahan melihat 15 modul.
4. Saat hasil keluar, saya ingin melihat siapa dapat berapa dulu, baru mencocokkan hitungannya.
5. Sebelum percaya hasilnya, saya ingin tahu dari mana hukumnya dan siapa yang membuat.

## HMW dan ide (Paham · Dampak · Usaha, 1–5; usaha tinggi = berat)
| HMW | Ide | P | D | U |
|---|---|---|---|---|
| Lab: mulai tanpa bingung memilih? | **A. Satu lembar: dari nol, atau susunan yang mirip** | 5 | 5 | 2 |
| | B. Susunan dipilih di hero | 4 | 4 | 3 |
| | C. Kartu bergambar yang diseragamkan | 4 | 3 | 3 |
| Belajar: tahu posisi dan langkah berikutnya? | **A. Empat tahap, modul berbaris, pelajaran terbuka di tempat** | 5 | 5 | 3 |
| | B. Kartu, satu warna satu tahap | 4 | 4 | 2 |
| | C. Daftar modul kiri, pelajaran kanan | 4 | 4 | 3 |
| Tabel: hasil dulu, hitungan kemudian? | **A. Ringkas dan Lengkap, tanpa garis tegak** | 5 | 5 | 3 |
| | B. Ala kitab, semua kolom, nama menempel | 3 | 3 | 2 |
| | C. Batang sebesar bagian | 5 | 3 | 2 |
| Tentang: membuat orang percaya dengan jujur? | **A. Halaman sendiri, satu kalimat di Beranda** | 5 | 4 | 2 |
| | B. Tetap di Beranda, sebagian dilipat | 4 | 3 | 1 |
| Beranda: tidak menumpuk? | **A. Satu kartu utama dan dua pendamping** | 5 | 4 | 1 |
| | B. Satu daftar tiga baris | 5 | 3 | 1 |

## Berlaku untuk pilihan mana pun
- Isi langsung tampil. Gerak hanya saat disentuh atau diarahkan, bukan saat halaman dibuka.
- Kartu soal hanya menampilkan nomor dan tingkat, tidak menampilkan topik atau susunan keluarga.
- Pengelompokan empat tahap dan namanya adalah usul, bukan dari KB; perlu persetujuan pemilik.
- Yang belum digambar di mockup: streak di Beranda, "Terakhir kamu buka" dan reset di Belajar (diusulkan pindah ke Pengaturan akun), tautan Cari tahu, tabel munasakhat, tabel Latihan.
- Pemilik belum menyebut tabel yang mana. Mockup menggambar tabel faraidh di Hasil; aturannya bisa dipakai di tabel lain.

## Keputusan pemilik (2026-12-23)
- Lab Hitung A, Belajar A, Beranda A.
- Tabel: gaya B (ala kitab), ditambah ikon tiap ahli waris dan dua tampilan: simpel dan lengkap. Batang (C) tetap ada sebagai bagian tersendiri, **bukan** pengganti tabel. Rincian dibahas lewat `mockup-tabel-faraidh.html`.
- Tentang: dibahas lebih rinci sesudah tabel.
- Penanda orang di tabel dan batang: huruf L/P kecil (22 px), sama dengan mockup isian ahli waris; bukan sosok, bukan huruf awal nama. Warna = jenis kelamin.

### Keputusan tabel dan Tentang, 2026-12-24
- Tabel: Simpel tampil pertama di Hasil, Lengkap di Belajar, pilihan terakhir diingat. Kolom "Per orang" tetap ada (di Lengkap); ashl dan tashih digabung per kelompok. Menu "Atur kolom" dihapus.
- Tentang: halaman sendiri, untuk semua pembaca (awam, dosen, mitra). Sumber hukum dirinci termasuk KHI; batasan ditonjolkan; tanpa sebutan tugas akhir. Tim = alumni STDI, pembina = dosen STDI. Mockup: `mockup-tentang.html`; kalimat pembuka dan bentuk batasan menunggu pilihan.
- Lanjutan: Tentang memakai cerita pembuka dan batasan blok gelap, tanpa tombol lompat; pembina di atas tim; Ridha mahasiswa STDI, lainnya alumni; kalimat soal AI tetap ditulis, jadi koreksi tim harus selesai sebelum rilis.
- Lanjutan: tabel Lengkap di HP tanpa rupiah dan tanpa keterangan bagian (ada di Simpel dan batang), supaya lega. Belum dikerjakan di aplikasi sebelum mockup disetujui pemilik.
- Tabel di HP: ringkas kalau muat, kalau tidak bisa digeser ke samping dengan kolom nama tetap; jangan memaksa muat. Teks Tentang ditulis ulang lebih santai; `teks-tentang.md` untuk diparafrase pemilik.
- 2026-12-24: teks Tentang memakai tulisan pemilik apa adanya (`teks-tentang.md`). Halaman tim berfoto terpisah, 4 pilihan di `mockup-tim.html`, menunggu pilihan pemilik.
- Koreksi pemilik: tidak ada halaman tim tersendiri. Foto tim masuk di bagian "Siapa di balik LabWaris?" di Tentang; `mockup-tim.html` hanya pembanding 4 susunannya.
- Ejaan di teks aplikasi menjadi "mazhab" (sebelumnya "madzhab"). Judul kitab seperti Bahr al-Madzhab tetap. Belum diterapkan di aplikasi.
- Tabel: disetujui pemilik (2026-12-24). Foto tim batal.
- Tentang: teks penuh terlalu padat menurut pemilik. Mockup dibuat ulang dengan bagan (contoh kasus, perbandingan, alur dalil ke mazhab, KHI terpisah, langkah pengujian); bagian tim daftar biasa tanpa bagan). Teks lengkap pemilik tetap di `teks-tentang.md`. Menunggu persetujuan.
