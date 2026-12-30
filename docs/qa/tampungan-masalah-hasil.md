# Tampungan masalah layar Hasil

Keputusan pemilik 2026-12-25: masalah di layar Hasil **ditampung dulu di sini**, dibahas di lain kesempatan.
Sekarang fokus ke bagian isian. Jangan mengerjakan daftar ini tanpa dibahas; masalah baru di Hasil ditambahkan ke sini.

## Bisa menyesatkan
1. ~~Kotak pohon di langkah terakhir masih "?" untuk dzawil arham dan kasus janin, padahal teks sudah menyebut angkanya.~~ (selesai 2026-12-30)
2. ~~"Kenapa segitu?" di kasus janin hanya deretan angka ("Istri: 54/216. Istri: 27/216. …") tanpa menyebut tiap angka untuk kemungkinan yang mana.~~ (selesai 2026-12-30)
3. ~~Janin disebut "Anak laki-laki" di judul Hasil, subteks barisnya, avatar "L", dan kepala jendela penjelasan.~~ (selesai 2026-12-30)
4. ~~Orang hilang (mafqud) ditulis "Tidak mewarisi", padahal bagiannya menunggu kepastian.~~ (selesai 2026-12-30)
5. ~~Rincian munasakhat menulis "Sisa (ashabah)" untuk dzawil arham.~~ (selesai 2026-12-30)
6. Pembuka kisah "turun dari ahli waris yang masih menunggu" kurang tepat bila sebabnya mitra yang masih hidup dengan bagian dari almarhum lain.
7. Kolom "Janin: sudah wafat" sebaiknya "lahir tidak hidup".

## Belum bisa / terputus
8. Linimasa untuk harta bertingkat yang jatuh ke dzawil arham gagal disusun (`packages/explain/src/cerita.ts:334`); layar menyembunyikannya.
9. Dzawil arham yang satu perantara dengan janin: belum didukung.
10. "Bandingkan mazhab" membuka dialog pilih, bukan langsung perbandingan.

## Tampilan
11. Pohon: nama rata kiri, pecahan dan rupiah rata tengah.
12. Pohon di bagian Hasil: kata terpotong ("perempu|an") dan nama tidak di tengah tegak kotaknya. (Pohon samping di isian dikerjakan bersama isian.)
13. "Jenis kasus: haml" huruf kecil, beda dengan jenis lain.
14. Legenda "Terhalang" bergaris merah, kotaknya abu-abu putus-putus.
15. Judul riwayat memuat orang yang sudah wafat bila semua dzawil arham sudah wafat.
16. AMIN menyebut "Kerabat" tanpa sebutan hubungan.

## Perlu keputusan
17. [SYF] kakek yang berbagi dengan janin saudara diberi 0. Sesuai KB 13a.4, tetapi perlu dilihat lagi apakah ada bagian pasti minimalnya. **Diputuskan 2026-12-26**: kakek diberi bagian terkecilnya [R13-23]; dikerjakan di mesin hitung, bukan di layar Hasil.
18. Soal janin di bank soal produksi: ±10% (1.070 dari 10.478 soal yang bisa dibangkitkan) kini lima kemungkinan, bukan empat [R13-21]. Token label `dunia:4` di basis data untuk soal itu sudah basi; perlu diperbarui saat bank dibangun ulang.

## Tambahan 2026-12-25 (tinjauan opus)
- Narasi [SYF] menyebut "lahir dua anak laki-laki/perempuan", padahal maksudnya dua atau lebih (tabel sudah "berbilang").
- Empat janin, atau tiga janin + dua orang hilang, melewati batas 256 kemungkinan sebelum disatukan, jadi hasilnya "perlu input".
- Mitra janin yang masih hidup dan juga mewarisi dari mitra lain yang wafat: kalimatnya hanya menyebut dirinya.

## Tambahan 2026-12-26 (sesudah isian per almarhum)
- "Ibu ke-1" / "Ayah ke-2" di Hasil, padahal di isian orangnya disebut "Ibu dari Istri".
- Kartu Lab menyebut orang tua istri "Kerabat".
- Semua khuntsa disebut "Anak (kelamin belum jelas)", termasuk yang bukan anak.
- Ibu janin yang tidak tercatat berketerangan "tidak disebut di kasus ini".
- ~~Kartu "Uang ditahan" mencantumkan janin yang pasti tidak mendapat bagian ("Dibuka setelah bayi lahir"; `orangDitahan` di `apps/web/src/hasil/ringkasan.ts`).~~ (selesai 2026-12-30)
- "Tunggu kelahiran" tetap menampilkan layar menunggu walau janinnya bukan ahli waris.
- Tampilan Hasil untuk orang yang dikeluarkan karena dikandung sesudah almarhum wafat belum dilihat.
- Cetak pohon dengan ±54 orang: hurufnya kecil. Ctrl+P saat layar penuh mencetak halaman Hasil, bukan pohonnya.
- Catatan KHI membaca silsilah tanpa menyaring orang yang dikandung sesudah almarhum wafat.
- ~~Harta belum diisi dan ada janin: Hasil bercap "Pasti" dan berjudul "Ini pembagiannya", padahal 2/3 harta ditahan.~~ (selesai 2026-12-30)
- ~~Judul "2 Anak laki-laki" padahal salah satunya masih janin.~~ (selesai 2026-12-30)
- Ibu dari anak yang wafat belakangan disebut "Kerabat" di daftar penerima.
- "Beberapa anak perempuan" berdampingan dengan "dua anak perempuan" di tabel kemungkinan membingungkan.
- Sel janin "—" di tabel kemungkinan, walau angkanya bisa ditentukan.

## Tambahan 2026-12-30 (terlihat saat membereskan tujuh butir)
- Wafat bersamaan: kotak pohon menampilkan pecahan janggal ("183333/800000").
- Wafat bersamaan + orang hilang: baris "Sisa: dzawil arham / baitul mal" tampil dengan Rp 0, padahal sisanya ditahan.
- Langkah demi langkah: janin dan anak sudah tertulis "Bagian ditahan" sejak langkah 1, sebelum dihitung.
- HP: kolom Nominal di rincian munasakhat tergulung ke samping.
