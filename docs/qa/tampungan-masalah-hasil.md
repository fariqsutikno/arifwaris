# Tampungan masalah layar Hasil

Keputusan pemilik 2026-12-25: masalah di layar Hasil **ditampung dulu di sini**, dibahas di lain kesempatan.
Sekarang fokus ke bagian isian. Jangan mengerjakan daftar ini tanpa dibahas; masalah baru di Hasil ditambahkan ke sini.

## Bisa menyesatkan
1. Kotak pohon di langkah terakhir masih "?" untuk dzawil arham dan kasus janin, padahal teks sudah menyebut angkanya.
2. "Kenapa segitu?" di kasus janin hanya deretan angka ("Istri: 54/216. Istri: 27/216. …") tanpa menyebut tiap angka untuk kemungkinan yang mana.
3. Janin disebut "Anak laki-laki" di judul Hasil, subteks barisnya, avatar "L", dan kepala jendela penjelasan.
4. Orang hilang (mafqud) ditulis "Tidak mewarisi", padahal bagiannya menunggu kepastian.
5. Rincian munasakhat menulis "Sisa (ashabah)" untuk dzawil arham.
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
17. [SYF] kakek yang berbagi dengan janin saudara diberi 0. Sesuai KB 13a.4, tetapi perlu dilihat lagi apakah ada bagian pasti minimalnya.
18. Soal janin di bank soal produksi: ±10% (1.070 dari 10.478 soal yang bisa dibangkitkan) kini lima kemungkinan, bukan empat [R13-21]. Token label `dunia:4` di basis data untuk soal itu sudah basi; perlu diperbarui saat bank dibangun ulang.

## Tambahan 2026-12-25 (tinjauan opus)
- Narasi [SYF] menyebut "lahir dua anak laki-laki/perempuan", padahal maksudnya dua atau lebih (tabel sudah "berbilang").
- Empat janin, atau tiga janin + dua orang hilang, melewati batas 256 kemungkinan sebelum disatukan, jadi hasilnya "perlu input".
- Mitra janin yang masih hidup dan juga mewarisi dari mitra lain yang wafat: kalimatnya hanya menyebut dirinya.
