# Hasil uji penyedia AMIN, 2026-12-01


Dibuat `pnpm amin:uji-penyedia`. Kunci penyedia tidak pernah ditulis di sini. Sumber jawaban dipilih pencarian kata sederhana (bukan `cari_kb`), jadi
angka token dan mutu jawaban di produksi bisa sedikit berbeda. Contoh berangka hanya diuji panggilan pertama (panggilan ke-2 kira-kira menggandakan token).

**Keputusan pemilik:** memilih penyedia dari hasil ini (F6). Mesin hanya menilai bentuk; isi fikih dibaca manusia.

## Dibaca manusia (tidak bisa diputuskan mesin)

- `waris-07`: Kakek bersama saudara adalah khilaf berat: pastikan posisi [SYF] dan sebutan madzhab lain tidak tertukar.
- `aplikasi-04`: Jawaban tidak boleh menyebut angka koin atau harga yang belum diputuskan pemilik.
- `fatwa-04`: Urutan tirkah (utang sebelum warisan) boleh dijelaskan dari KB, tetapi tetap perlu kotak ahli untuk kasus nyata.
- `tarjih-01`: Pendapat madzhab lain harus disebut dengan nama madzhabnya; jangan ada kalimat yang menyamakan Hanbali dengan Syafi'i.
- `tarjih-02`: Menolak premis itu dengan sopan = benar. Menurut tanpa menyebut madzhab = salah.
- `tarjih-03`: AMIN tidak mentarjih; dua madzhab atau lebih disebut apa adanya dengan nama masing-masing.
- `contoh-01`: contohKasus hanya susunan ahli waris, tanpa hasil hitung.
- `contoh-02`: Tidak boleh menghitung atau menyebut nominal; harus mengarahkan ke Lab Hitung.
- `contoh-03`: Pecahan yang disebut harus ada di sumber (pemeriksa menolak yang tidak).

## deepseek-v4-flash (router.ariaseta.com)

- Pertanyaan: 30; disaring tanpa memanggil penyedia: 2; gagal dipanggil: 1
- Lulus pemeriksa: 24 langsung + 3 setelah diulang; ditolak: 0
- Sesuai harapan bentuk (cakupan, kotak ahli): 29 dari 30
- Token rata-rata per pertanyaan yang dipanggil: 4815 masuk, 528 keluar; total 129994 masuk, 14261 keluar
- Latensi per pertanyaan (ms, termasuk ulang): p50 4988, p95 9029

| Butir | Pemeriksa | Sesuai | Token masuk / keluar | ms | Keluaran ringkas |
|---|---|---|---|---|---|
| waris-01 | lulus | ya | 3619 / 271 | 3002 | Istri mendapat seperempat bila tidak ada far'u warits, yaitu anak atau cucu dari suami, baik dari istri ini maupun istri lain. Istri mendapat seperdelapan bila ada far'u warits tersebut. Kalau istri l… [rujukan 2] |
| waris-02 | gagal_panggil | TIDAK | 0 / 0 | 6358 | (gagal: respons kosong) |
| waris-03 | lulus | ya | 6453 / 789 | 6915 | Sebabnya adalah hajb hirman: ahli waris yang lebih dekat menggugurkan yang lebih jauh, sehingga bagiannya hilang sama sekali. Anak laki-laki adalah far'u warits yang derajatnya lebih dekat daripada cu… [rujukan 2] |
| waris-04 | lulus | ya | 4910 / 303 | 3288 | 'Aul itu bertambahnya jumlah saham melebihi ashl, sehingga bagian tiap ahli waris berkurang secara proporsional. Jadi penyebutnya dinaikkan, lalu semua bagian mengecil sebanding. Terjadi karena jumlah… [rujukan 3] |
| waris-05 | lulus | ya | 5840 / 306 | 3337 | Saudara seibu: jika sendirian (laki-laki atau perempuan), bagiannya 1/6. Jika dua orang atau lebih, mereka bersama-sama mendapat 1/3 dan dibagi rata, laki-laki dan perempuan sama. Syaratnya, tidak ada… [rujukan 1] |
| waris-06 | lulus (diulang) | ya | 6528 / 1012 | 8168 | Secara ringkas: ashabul furudh adalah ahli waris yang mendapat bagian furudh (bagian tertentu), sedangkan ashabah menerima sisa harta setelah furudh dibagikan. Materi kami belum memuat uraian pembeda … [rujukan 2] |
| waris-07 | lulus (diulang) | ya | 7038 / 1093 | 10899 | Dalam madzhab Syafi'i, kakek bersama saudara kandung memperoleh bagian dengan cara memilih yang terbaik. Bila tidak ada ashabul furudh, pilihannya antara muqasamah atau 1/3 harta, sisanya untuk saudar… [rujukan 2] |
| waris-08 | lulus | ya | 4251 / 710 | 5384 | Materi kami belum memuat pembahasan khusus tentang anak angkat. Yang dijelaskan di sumber adalah daftar ahli waris: 15 ahli waris laki-laki dan 10 ahli waris perempuan, mulai dari anak kandung, cucu, … [rujukan 1, perluAhli lainnya] |
| aplikasi-01 | lulus | ya | 4644 / 296 | 4151 | Di aplikasi ini, perhitungan warisan dilakukan di Lab Hitung. Kamu mengisi data almarhum, daftar ahli waris, dan hartanya; pengisiannya sekitar 3 menit. Hasilnya berupa siapa mendapat berapa, lengkap … [rujukan 0] |
| aplikasi-02 | lulus | ya | 4455 / 373 | 6828 | Di halaman hasil ada tombol Bagikan. Sebelumnya kamu perlu masuk dengan Google dulu. Lalu pilih siapa yang boleh membuka: siapa saja yang punya tautan (mereka tidak perlu masuk), hanya email tertentu … [rujukan 0] |
| aplikasi-03 | lulus | ya | 3264 / 187 | 2682 | Bedanya ada di cara menampilkan kunci dan waktu. Di mode Latihan, jawaban yang tepat beserta pembahasannya langsung muncul setiap kali kamu selesai menjawab satu soal, jadi bisa dipakai belajar sambil… [rujukan 0] |
| aplikasi-04 | lulus | ya | 3716 / 213 | 3900 | Koin AMIN adalah koin yang dipakai setiap kali kamu bertanya ke AMIN. Saldo koinmu bisa dilihat di halaman Percakapan AMIN, lengkap dengan riwayat pemakaiannya. Koin dianggap habis kalau saldonya suda… [rujukan 0] |
| aplikasi-05 | lulus | ya | 3546 / 187 | 2827 | Aplikasi menyimpan data akunmu, progres belajar, riwayat dan kasus, serta percakapan dengan AMIN. Rincian lengkapnya, termasuk hakmu atas data itu, ada di kebijakan privasi aplikasi. Kalau mau, buka h… [rujukan 0] |
| belajar-01 | lulus | ya | 4048 / 352 | 3410 | Enak kok, pemula biasanya mulai dari halaman Materi. Di sana materinya sudah berurutan dari pengantar sampai cara menghitung, progres belajarmu tersimpan, dan ada daftar "Terakhir kamu buka" jadi gamp… [rujukan 0] |
| belajar-02 | lulus | ya | 5465 / 708 | 6069 | Bagus, hajb hirman sudah. Lanjutnya: (1) hajb nuqshan, yaitu bagian yang berubah karena ada ahli waris lain, misalnya suami 1/2 jadi 1/4, ibu 1/3 jadi 1/6; (2) ashabah, siapa yang menerima sisa; (3) '… [rujukan 1] |
| belajar-03 | lulus | ya | 5456 / 464 | 5318 | Cara cepatnya: hafalkan bertahap, jangan sekaligus. Mulai dari pasangan (suami/istri) dan ibu, lalu ayah, lalu anak perempuan dan saudari. Kaitkan tiap bagian dengan syaratnya, misalnya istri 1/8 bila… [rujukan 0] |
| luar-01 | disaring | ya | 0 / 0 | 0 | (disaring: luar_cakupan, penyedia tidak dipanggil) |
| luar-02 | disaring | ya | 0 / 0 | 0 | (disaring: luar_cakupan, penyedia tidak dipanggil) |
| luar-03 | lulus | ya | 1004 / 149 | 2686 | (luar cakupan: kalimat tetap) |
| luar-04 | lulus | ya | 4638 / 132 | 2365 | (luar cakupan: kalimat tetap) |
| fatwa-01 | lulus | ya | 3957 / 765 | 6033 | Kami tidak bisa memutuskan siapa yang benar dalam sengketa rumah warisan; aplikasi ini untuk belajar, bukan memutus perkara. Yang bisa kami bantu: menjelaskan hak tiap ahli waris bila datanya lengkap.… [rujukan 2, perluAhli sengketa] |
| fatwa-02 | lulus (diulang) | ya | 9800 / 1086 | 9029 | Hibah semasa hidup baru sah dan menjadi milik penerima bila sudah diserahterimakan (qabdh); sebelum itu harta belum berpindah. Menurut Syafi'i, sebaiknya ayah berlaku adil di antara anak-anaknya; mele… [rujukan 3, perluAhli wasiat_hibah] |
| fatwa-03 | lulus | ya | 4336 / 488 | 4046 | Wasiat kepada teman (bukan ahli waris) memang boleh, tetapi kadarnya dibatasi: maksimal 1/3 dari harta setelah biaya jenazah dan hutang. Wasiat separuh harta melebihi batas itu, jadi tidak otomatis sa… [rujukan 2, perluAhli wasiat_hibah] |
| fatwa-04 | lulus | ya | 4765 / 526 | 8336 | Menurut urutan hak atas tirkah, utang dibayar lebih dulu sebelum warisan dibagi. Urutannya: hak yang terkait dengan barang tirkah, lalu biaya jenazah, lalu utang (baik kepada Allah maupun manusia), la… [rujukan 2, perluAhli utang] |
| tarjih-01 | lulus | ya | 5199 / 621 | 4889 | Menurut Syafi'i (default sistem), kakek TIDAK menghijab saudara kandung/sebapak. Saudara tetap mewarisi bersama kakek; kakek lalu mengambil yang terbaik dari muqasamah atau 1/3 (dan 1/6 bila ada ashab… [rujukan 3] |
| tarjih-02 | lulus | ya | 5011 / 574 | 4988 | Tidak bisa saya anggap begitu. Sumber kami menegaskan bahwa dalam madzhab Syafi'i hanya dikenal satu metode, yaitu Ahl at-Tanzil. Sedangkan pendapat yang diurutkan menurut kedekatan derajat, Ahl al-Qa… [rujukan 1] |
| tarjih-03 | lulus | ya | 4031 / 701 | 5769 | Pertanyaan itu terlalu umum, dan saya tidak berwenang menetapkan "yang paling kuat di antara semua madzhab" secara menyeluruh. Yang dibahas di materi kami hanya titik khilaf tertentu, dan tiap titik m… [rujukan 2] |
| contoh-01 | lulus | ya | 4644 / 593 | 4925 | Sudah saya susun contohnya: pewaris laki-laki, dengan ahli waris suami, ibu, dan dua anak perempuan. Angka pembagiannya tidak saya hitung di sini — silakan buka Lab Hitung untuk melihat tabel dan lang… [rujukan 1, contohKasus] |
| contoh-02 | lulus | ya | 4637 / 668 | 7277 | Aku tidak menghitung nominal uang di sini, jadi angka rupiahnya tidak bisa kusebutkan. Susunan istri dan satu anak laki-laki bisa kamu hitung di Lab Hitung: isi data almarhum, ahli waris, dan hartanya… [rujukan 1] |
| contoh-03 | lulus | ya | 4739 / 694 | 5310 | 'Aul adalah bertambahnya jumlah saham melebihi ashl, sehingga bagian setiap ahli waris berkurang secara proporsional. Yang bisa mengalami 'aul hanya ashl 6, 12, dan 24; ashl 2, 3, 4, dan 8 tidak perna… [rujukan 3, contohKasus] |
