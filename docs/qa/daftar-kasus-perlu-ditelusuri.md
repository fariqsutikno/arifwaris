# Daftar kasus yang perlu dicek atau ditelusuri

Disusun 2026-12-26, sesudah isian per almarhum digabung ke main lokal. Masalah tampilan layar Hasil punya daftar sendiri: [tampungan-masalah-hasil.md](tampungan-masalah-hasil.md).

Urutan di tiap bagian: yang paling berpengaruh pada angka lebih dulu. "Tidak dihitung" berarti aplikasi berterus terang belum bisa, bukan memberi angka yang salah.

## A. Perlu dalil atau keputusan ahli

Aplikasi sudah memberi angka untuk no. 1–3, jadi ini yang paling penting ditelusuri.

| No | Kasus | Yang dilakukan aplikasi sekarang | Yang perlu dicari |
|---|---|---|---|
| 1 | Kakek + janin saudara (istri ayah atau ibu mayit sedang hamil) [R13-23] | Kakek diberi bagian terkecil. Contoh: ibu hamil, kakek, harta 720 → ibu 120, kakek 200, ditahan 400 | Nash Syafi'i yang menyebut kakek bersama haml persis. Dasarnya sekarang qiyas |
| 2 | Kakek + saudara kandung + janin sebapak [R13-22] | Saudara kandung diberi bagian terkecil. Contoh: dua saudara lk → 240/240/240, tidak ada yang ditahan | Nash Syafi'i yang menyebut kasus haml ini persis. Dasarnya sekarang qiyas atas mafqud |
| 3 | Suami, ibu, kakek, satu saudari, ditambah saudara seibu [R08-5] | Bukan akdariyyah, karena ibu sudah 1/6. Contoh harta 720: 360/120/160/80 | Persetujuan menambah butir ini ke KB 8.5 (daftar "akdariyyah batal jika") |
| 4 | Ahli waris yang berbagi dengan janin, lalu ikut wafat sebelum harta dibagi | Bagian yang turun lewat dia ditahan. Bagian pastinya dari almarhum lain tetap diberikan | Nash belum ditemukan; dasarnya kaidah umum "warisan tidak diberikan dengan keraguan" |
| 5 | Ahli waris berbagi satu bagian fardh dengan janin | Tidak dihitung [SYF] | Aturan pembagiannya |
| 6 | Dzawil arham yang satu perantara dengan janin | Tidak dihitung [SYF] | Aturan pembagiannya |
| 7 | Khuntsa yang bukan anak: keponakan pr, bibi, atau saudari kakek [R13-9] | Belum ditangani | Siapa menggantikan siapa bila ternyata laki-laki |
| 8 | Saudara lk dari ayah kakek ke atas [R03-2] | Belum bisa dicatat | Sampai derajat mana perlu ditawarkan |
| 9 | Suami-istri wafat bersamaan, sang istri tanpa ahli waris lain ([HNB], dan satu keadaan di [SYF]) | Tidak dihitung | Ke mana hartanya |
| 10 | Kerabat ganda karena pernikahan antarkerabat [R14-11], atau pasangan yang sekaligus kerabat | Tidak dihitung | Aturan dua jalur waris |

## B. Susunan keluarga yang belum didukung

Dalilnya sudah ada atau tidak dipersoalkan; yang kurang di aplikasinya.

11. Wafat bersamaan, ditambah janin yang dikandung sesudah salah satunya wafat: tidak dihitung.
12. Cucu yang wafat bersamaan dengan almarhum: hartanya sendiri tidak ditanyakan, tanpa keterangan. Harta almarhum pertama tetap benar.
13. Dzawil arham untuk almarhum kedua dan seterusnya.
14. Ibu yang hamil dan sudah punya anak seibu: ada susunan yang tidak dihitung.
15. Ibu ayah yang hamil dari orang yang tidak tercatat: tidak ditanyakan.
16. Perempuan yang hilang: kehamilannya tidak ditanyakan. Istri buyut juga tidak ditawarkan.
17. Empat janin, atau tiga janin dan dua orang hilang: terlalu banyak kemungkinan, jadi aplikasi meminta data tambahan.
18. "Bersamaan" atau "tidak ada yang tahu" berlaku untuk seluruh kelompok yang wafat, belum bisa per pasangan.

## C. Perlu dicoba langsung

19. Mazhab Hanbali, Hanafi, dan Maliki lewat isian baru.
20. Wafat bersamaan yang digabung dengan janin, orang hilang, atau khuntsa; juga dengan mantan istri.
21. Papan angka di HP sungguhan, termasuk mengetik "1500,50" dan "1.500".
22. Sinkron akun dan tautan bagikan lewat server.
23. Berkas dan kasus lama: pertanyaan kehamilan harus muncul lagi.
24. Pohon dengan 74–98 orang (0,5–0,7 detik), dan cetak pohon ±54 orang (hurufnya kecil).
25. Perbandingan berdampingan dengan mockup.
26. Galat "dzawil arham … tanpa perantara" [R14-7]: muncul saat mesin hitung diuji dengan keluarga acak. Dugaannya data acaknya cacat, tetapi belum diperiksa.

## D. Bank soal dan data produksi

Daftar kodenya: [kode-soal-berubah-2026-12-26.txt](kode-soal-berubah-2026-12-26.txt).

27. 12 pola soal (suami, ibu, kakek, satu saudari, saudara seibu). **Dicek di produksi 2026-12-26 (hanya dibaca):** ke-12 soal ada dan masih berlabel akdariyyah + 'aul, tingkat sulit, modul 5, 6, 7, 10. Menurut mesin hitung baru: bukan akdariyyah, tanpa 'aul, tingkat menengah, modul 4, 5, 7, 10. Belum pernah dikerjakan siapa pun (0 percobaan). Kunci jawaban tidak disimpan di basis data, melainkan dihitung aplikasi saat soal dibuka, jadi kuncinya ikut benar begitu versi baru tayang. Sesudah itu tingkat, modul, dan label 12 baris ini perlu diperbarui.
28. 185 pola soal kakek bersama janin: hasilnya berubah mengikuti no. 1–2. Kuncinya juga ikut versi yang tayang; labelnya perlu dicek ulang.
29. Bank kuis: di produksi masih kosong, jadi tidak ada yang perlu dibetulkan. Bangun dengan mesin hitung baru.
30. Label "empat kemungkinan" pada sebagian soal janin sudah usang (tampungan Hasil no. 18).

## E. Kejanggalan kecil di isian

Dibetulkan 2026-12-26: lambang janin, pilihan jawaban agama untuk satu orang, dan sebutan "Mantan istri" yang tertukar antarkartu. Untuk no. 12 kini ada keterangan di baris orangnya.

31. "Ya, semuanya" dan "Tidak ada" mengosongkan centang yang sudah dipilih. Sengaja dibiarkan: jawabannya memang berarti tidak ada yang dicentang.
32. Pada keluarga yang rumit, sebutan orang bisa panjang atau menjadi "Kerabat".

## F. Sebelum push main

Migrasi, teks, konten, fungsi server, dan jadwal retensi sudah terpasang di production pada 2026-12-30. Alur untuk rilis berikutnya: `docs/alur-uji.md`.

Masih tersisa: cadangan skema `cadangan_20261230` di production (hapus sesudah pemilik yakin aman), dan basis data uji online.
