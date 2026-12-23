# Orkestrasi konten Platform Waris

## Batas dan urutan gelombang

**Arahan terbaru pemilik, 2026-12-01:** lengkapi seluruh materi sampai modul 15 terlebih dahulu. Materi baru berstatus **draf — belum divalidasi**; QA bahasa dan verifikasi fikih independen dilakukan kemudian satu per satu. Pengecekan format dan contoh hitung tetap dijalankan. Status lolos-QA yang sudah tercatat tetap dipertahankan; catatan tertunda 1-1 tidak dianggap terselesaikan. Arahan ini menggantikan kewajiban QA sebelum melanjutkan modul berikutnya.
Materi modul 1 (pilot) → G-Pilot → materi modul 2–15 berurutan → soal per modul setelah materinya disetujui. Gelombang soal pertama ±30 soal → G-Soal. Pelajaran 15-4 terakhir; sumber docs/kb-khi/, tanpa hitungan KHI, bertanda "hukum positif, bukan fikih".

Hanya konten/ boleh ditulis. Jangan membuka .env*, menjalankan impor/bank/pulihkan/ekspor, push atau merge main, reset --hard, clean, stash, force push, atau menghapus cabang. Fikih hanya dari docs/kb/. Orkestrator mengatur; Penulis, QA-1, QA-2 berkonteks bersih. QA paralel pada versi sama, maksimal 3 putaran; lolos = mesin 0 galat, 0 WAJIB terbuka, rasa setara contoh.

## Aturan cabang
Satu cabang dan PR per modul: materi/modul-NN atau soal/modul-NN. Modul N dari cabang N−1 bila belum digabung, dari main terbaru bila sudah. Pemilik yang menggabungkan. Satu commit per pelajaran lolos QA.

## Papan status modul
| Modul | Cabang materi | PR | Target soal | Jumlah soal |
|---|---|---|---|---|
| 1 | materi/modul-01 | [draft #69](https://github.com/fariqsutikno/arifwaris/pull/69) | 70 | 0 |
| 2 | materi/modul-02 | [PR #75](https://github.com/fariqsutikno/arifwaris/pull/75) | 90 | 0 |
| 3 | materi/modul-03 | [PR #80](https://github.com/fariqsutikno/arifwaris/pull/80) | 80 | 0 |
| 4 | materi/modul-04 | belum | 70 | 0 |
| 5 | materi/modul-05 | belum | 90 | 0 |
| 6 | materi/modul-06 | belum | 60 | 0 |
| 7 | materi/modul-07 | belum | 50 | 0 |
| 8 | materi/modul-08 | belum | 50 | 0 |
| 9 | materi/modul-09 | belum | 50 | 0 |
| 10 | materi/modul-10 | belum | 70 | 0 |
| 11 | materi/modul-11 | belum | 70 | 0 |
| 12 | materi/modul-12 | belum | 70 | 0 |
| 13 | materi/modul-13 | belum | 60 | 0 |
| 14 | materi/modul-14 | belum | 70 | 0 |
| 15 | materi/modul-15 | belum | 40 | 0 |

## Papan status pelajaran
Draf ff19642 belum diperiksa dalam siklus ini.
| Pelajaran | Status | Catatan |
|---|---|---|
| 1-1-apa-itu-faraidh | ditahan (gerbang, ditunda) | G-KB: definisi fardhu kifayah tak ada KB; pemilik menunda keputusan istilah ke akhir (2026-12-01). 3 putaran; rasa setara contoh; mesin 0 galat/1 peringatan durasi |
| 1-2-harta-dibereskan-dulu | lolos-QA | 2 putaran; mesin 0 galat/0 peringatan; QA-1/QA-2 0 WAJIB, rasa setara contoh |
| 1-3-peta-besar | lolos-QA | 2 putaran; mesin 0 galat/0 peringatan; 0 WAJIB kedua QA, rasa setara contoh |
| 1-4-hibah-dan-harta-bersama | lolos-QA | 2 putaran; kedua QA bersih, rasa setara contoh; R19-5 kini dikenali pemeriksa (fix 734b942); cek folder 0 galat |
| 2-1-rukun-syarat-sebab | lolos-QA | commit a65fffc di materi/modul-02; 4 pemeriksaan QA-1 (10→7→4→0 temuan, 7→4→2→0 WAJIB), 3 QA-2 (1→0→1→0); mesin 0 galat; rasa setara contoh |
| 2-2-penghalang-waris | lolos-QA | commit b4cbdcc; QA-1 3 putaran (5→2→0), QA-2 2 (1→0); mesin 0 galat; rasa setara contoh |
| 2-3-daftar-ahli-waris | lolos-QA | commit b4cbdcc; QA-1 2 putaran (4→0; 4 SARAN terbuka), QA-2 2 (0 WAJIB); mesin 0 galat; rasa setara contoh |
| 2-4-tiga-cara-mewarisi | lolos-QA | commit 8ea61cf; QA-1 3 putaran (6→2→0), QA-2 3 (2→1→0); mesin 0 galat; rasa setara contoh |
| 3-1-enam-bagian-pasti | lolos-QA | 3 putaran + 2 verifikasi terbatas; QA-1 12 temuan (5 WAJIB, semua tertutup), QA-2 8 (2 WAJIB); mesin 0 galat/0 peringatan; rasa setara contoh |
| 3-2-orang-tua-kakek-nenek | lolos-QA | 3 putaran + 1 verifikasi penutup; QA-1 18 temuan (5 WAJIB, tertutup), QA-2 14 (3 WAJIB); mesin 0 galat/0 peringatan; rasa setara contoh; 2 SARAN terbuka (tabel ibu, frasa 'umariyyatain) |
| 3-3-anak-cucu-saudari | lolos-QA | 3 putaran + 1 verifikasi penutup; QA-1 18 temuan (7 WAJIB), QA-2 8 (1 WAJIB); mesin 0 galat/0 peringatan; rasa setara contoh |
| 3-4-saudara-saudari | lolos-QA | 3 putaran + 3 verifikasi terbatas; QA-1 14 temuan (6 WAJIB), QA-2 10 (4 WAJIB); mesin 0 galat/0 peringatan; rasa setara contoh |
| 4-1-tiga-jenis-ashabah | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 4-2-urutan-ashabah | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 4-3-ayah-kakek-dan-wala | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 5-1-hajb | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 5-2-tabel-hajb | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 6-1-ashlul-masalah | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 6-2-aul | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 6-3-radd | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 7-1-empat-hubungan-bilangan | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 7-2-tashih | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 8-1-ke-rupiah | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 8-2-takharuj | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 8-3-satu-kasus-utuh | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 9-1-umariyyatain | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 9-2-musyarrakah | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 10-1-kakek-dan-saudara | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 10-2-kakek-bersama-furudh | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 10-3-muaddah | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 10-4-akdariyyah | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 11-1-munasakhat | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 11-2-keadaan-pertama | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 11-3-keadaan-kedua | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 11-4-keadaan-ketiga | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 11-5-ikhtishar-dan-batas | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 12-1-dzawil-arham | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 12-2-tanzil | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 12-3-arham-sabq-dan-dua-jalur | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 12-4-arham-pasangan-dan-aul | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 13-1-taqdir-dan-mauquf | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 13-2-haml-syarat | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 13-3-haml-bagian-ditahan | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 13-4-haml-contoh | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 14-1-mafqud-pewaris | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 14-2-mafqud-ahli-waris | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 14-3-khuntsa-jihah | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 14-4-khuntsa-pola | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 14-5-gharqa | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 14-6-gharqa-hanbali | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 14-7-gabungan-ketidakpastian | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 15-1-murtad | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 15-2-lian-dan-zina | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 15-3-laqith | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |
| 15-4-fikih-dan-khi | draf — belum divalidasi | Isi tertulis; QA bahasa, verifikasi fikih, dan pendalaman ditunda sesuai arahan pemilik 2026-12-01 |

## Spec modul
Prasyarat minimum di bawah wajib ditautkan; tambahkan tautan khusus sesuai konsep yang disebut. Konsep lanjutan harus diberi pengantar singkat.

### Modul 1
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 1-1-apa-itu-faraidh | 01: 1.1, 1.2 | tidak ada |
| 1-2-harta-dibereskan-dulu | 01: 1.3, 1.4 | 1-1-apa-itu-faraidh |
| 1-3-peta-besar | 00.2; ringkas 01–11 | 1-2-harta-dibereskan-dulu |
| 1-4-hibah-dan-harta-bersama | 01: 1.6; 19 | 1-3-peta-besar |
Fakta wajib benar: 1–5, 14–17.
Topik wajib soal: `konsep:urutan-tirkah`, `konsep:wasiat`, `konsep:hibah-dan-harta-bersama`, `konsep:rukun-faraidh`.

### Modul 2
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 2-1-rukun-syarat-sebab | 02: 2.1–2.3 | 1-4-hibah-dan-harta-bersama |
| 2-2-penghalang-waris | 02: 2.4, 2.5 | 2-1-rukun-syarat-sebab |
| 2-3-daftar-ahli-waris | 03: 3.1–3.3 | 2-2-penghalang-waris |
| 2-4-tiga-cara-mewarisi | 03: 3.4, 3.5 | 2-3-daftar-ahli-waris |
Fakta wajib benar: 3, 9, 13, 17.
Topik wajib soal: `konsep:rukun-syarat-sebab`, `konsep:penghalang-waris`, `konsep:daftar-ahli-waris`, `konsep:tiga-cara-mewarisi`.

### Modul 3
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 3-1-enam-bagian-pasti | 04: 4.1–4.4, 4.14 | 2-4-tiga-cara-mewarisi |
| 3-2-orang-tua-kakek-nenek | 04: 4.5–4.8 | 3-1-enam-bagian-pasti |
| 3-3-anak-cucu-saudari | 04: 4.10, 4.11 | 3-2-orang-tua-kakek-nenek |
| 3-4-saudara-saudari | 04: 4.9, 4.12, 4.13 | 3-3-anak-cucu-saudari |
Fakta wajib benar: 6–7, 17.
Topik wajib soal: suami dan istri (1/2, 1/4, 1/8), ibu (tiga keadaan), ayah (tiga keadaan), nenek, anak dan cucu perempuan, saudari dan saudara seibu.

### Modul 4
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 4-1-tiga-jenis-ashabah | 05: 5.1, 5.2 | 3-4-saudara-saudari |
| 4-2-urutan-ashabah | 05: 5.3 | 4-1-tiga-jenis-ashabah |
| 4-3-ayah-kakek-dan-wala | 05: 5.4–5.6 | 4-2-urutan-ashabah |
Fakta wajib benar: 8–9, 17.
Topik wajib soal: `ashabahBilGhair`, `ashabahMaalGhair`, `konsep:urutan-ashabah`, aturan 2:1 dan pengecualiannya.

### Modul 5
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 5-1-hajb | 06: 6.1–6.3 | 4-3-ayah-kakek-dan-wala |
| 5-1b-hajb-hirman | 06: 6.4, 6.6 | 5-1-hajb |
| 5-2-tabel-hajb | 06: 6.5; 04: 4.11, 4.13; 05: 5.2; 16 kasus 17, 17b, 18 | 5-1b-hajb-hirman |
Fakta wajib benar: 6–9.
Topik wajib soal: `hajb:SAUDARA_KANDUNG`, `hajb:SAUDARA_SEIBU`, `hajb:CUCU_LK`, `hajb:CUCU_PR`, `hajb:KAKEK`, `hajb:SAUDARA_SEBAPAK`, `hajb:SAUDARI_SEBAPAK`, `hajb:PAMAN_KANDUNG`, empat pemicu nuqshan, mahjub tetap mengurangi, enam yang tidak pernah gugur.

### Modul 6
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 6-1-ashlul-masalah | 09: 9.1; 10: 10.2 (pengantar) | 5-2-tabel-hajb |
| 6-2-aul | 09: 9.2, 9.3 | 6-1-ashlul-masalah |
| 6-3-radd | 09: 9.4, 9.5 | 6-2-aul |
Fakta wajib benar: 8, 17.
Topik wajib soal: `aul:6>7` sampai `aul:6>10`, `aul:12>13`, `aul:12>15` atau `aul:12>17`, `aul:24>27`, `radd` tanpa dan dengan pasangan, ashl semua ashabah, angka yang mustahil.

### Modul 7
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 7-1-empat-hubungan-bilangan | 10: 10.2 | 6-3-radd |
| 7-2-tashih | 10: 10.1, 10.3, 10.4 | 7-1-empat-hubungan-bilangan |
Fakta wajib benar: seluruh daftar, tanpa butir khusus.
Topik wajib soal: `tashih`, `inkisar:1`, `inkisar:2`, `inkisar:3`, `konsep:nisab-arba`, kaidah angka 1.

### Modul 8
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 8-1-ke-rupiah | 11: 11.1 | 7-2-tashih |
| 8-2-takharuj | 11: 11.2 | 8-1-ke-rupiah |
| 8-3-satu-kasus-utuh | 00.2; 01–11 | 8-2-takharuj |
Fakta wajib benar: 4, 17.
Topik wajib soal: `konsep:ke-rupiah`, `konsep:pembulatan`, `konsep:takharuj`.

### Modul 9
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 9-1-umariyyatain | 07: 7.1 | 8-3-satu-kasus-utuh |
| 9-2-musyarrakah | 07: 7.2 | 9-1-umariyyatain |
Fakta wajib benar: 17.
Topik wajib soal: `bernama:umariyyatain`, `bernama:musyarrakah`.

### Modul 10
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 10-1-kakek-dan-saudara | 08: 8.1, 8.2 | 9-2-musyarrakah |
| 10-2-kakek-bersama-furudh | 08: 8.3 | 10-1-kakek-dan-saudara |
| 10-3-muaddah | 08: 8.4 | 10-2-kakek-bersama-furudh |
| 10-4-akdariyyah | 08: 8.5; 16 kasus 12 | 10-3-muaddah |
Fakta wajib benar: 6, 17.
Topik wajib soal: `kakekSaudara`, `bernama:muaddah`, `bernama:akdariyyah`.

### Modul 11
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 11-1-munasakhat | 12: 12.1, 12.2 (tabel kaidah pembeda) | 10-4-akdariyyah |
| 11-2-keadaan-pertama | 12: 12.2 keadaan 1; 16 kasus M7 | 11-1-munasakhat |
| 11-3-keadaan-kedua | 12: 12.2 keadaan 2, 12.3 | 11-2-keadaan-pertama |
| 11-4-keadaan-ketiga | 12: 12.2 keadaan 3, 12.3, 12.6 | 11-3-keadaan-kedua |
| 11-5-ikhtishar-dan-batas | 12: 12.4, 12.5 | 11-4-keadaan-ketiga |
Fakta wajib benar: 17.
Topik wajib soal: `munasakhat`, `munasakhat:2`, `munasakhat:3`, `keadaan:1`, `keadaan:2`, `keadaan:3`, `ikhtishar`.

### Modul 12
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 12-1-dzawil-arham | 14: 14.1–14.3 | 11-5-ikhtishar-dan-batas |
| 12-2-tanzil | 14: 14.4–14.6 | 12-1-dzawil-arham |
| 12-3-arham-sabq-dan-dua-jalur | 14: 14.7, 14.8 | 12-2-tanzil |
| 12-4-arham-pasangan-dan-aul | 14: 14.9, 14.10 | 12-3-arham-sabq-dan-dua-jalur |
Fakta wajib benar: 10–12, 17.
Topik wajib soal: `dzawilArham`, `tanzil:<KUNCI>`, `dzawilArham:pasangan`, `dzawilArham:duaJalur`.

### Modul 13
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 13-1-taqdir-dan-mauquf | 13: 13.0 | 12-4-arham-pasangan-dan-aul |
| 13-2-haml-syarat | 13a: 13a.1–13a.3 | 13-1-taqdir-dan-mauquf |
| 13-3-haml-bagian-ditahan | 13a: 13a.4, 13a.5 | 13-2-haml-syarat |
| 13-4-haml-contoh | 13a: 13a.7 | 13-3-haml-bagian-ditahan |
Fakta wajib benar: 17.
Topik wajib soal: `haml`, `mauquf`, `kelasD`, `dunia:<n>`.

### Modul 14
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 14-1-mafqud-pewaris | 13b: 13b.1, 13b.2 | 13-4-haml-contoh |
| 14-2-mafqud-ahli-waris | 13b: 13b.3, 13b.4, 13b.6 | 14-1-mafqud-pewaris |
| 14-3-khuntsa-jihah | 13c: 13c.1 | 14-2-mafqud-ahli-waris |
| 14-4-khuntsa-pola | 13c: 13c.2, 13c.4 | 14-3-khuntsa-jihah |
| 14-5-gharqa | 13d: 13d.1, 13d.2 | 14-4-khuntsa-pola |
| 14-6-gharqa-hanbali | 13d: 13d.3, 13d.4 | 14-5-gharqa |
| 14-7-gabungan-ketidakpastian | 13: 13.0b | 14-6-gharqa-hanbali |
Fakta wajib benar: 3, 17.
Topik wajib soal: `mafqud`, `khuntsa`, `gharqa:<keadaan>`, `mayit:<n>`.

### Modul 15
| Slug | Sumber KB sesuai kerangka | Prasyarat minimum |
|---|---|---|
| 15-1-murtad | 13: 13.5 | 14-7-gabungan-ketidakpastian |
| 15-2-lian-dan-zina | 13: 13.6 | 15-1-murtad |
| 15-3-laqith | 13: 13.7 | 15-2-lian-dan-zina |
| 15-4-fikih-dan-khi | KHI (bukan KB fikih): `docs/kb-khi/10_ahli_waris_pengganti.md`, `11_wasiat_wajibah.md`, `12_harta_bersama.md`, `13_butir_lain.md`, `20_matriks_beda_fikih.md`; fikih pembanding: 01: 1.6; 19 | 15-3-laqith |
Fakta wajib benar: 1–2, 16–17.
Topik wajib soal: `konsep:murtad`, `konsep:lian-dan-zina`, `konsep:laqith`, `konsep:fikih-dan-khi`.

## Kesalahan berulang
- Paragraf lebih abstrak/padat daripada contoh (1-1-b1, 1-3-b1, 1-4-b1): panduan-gaya4/8/9. Satu gagasan utama per paragraf; pertahankan syarat, pisahkan perubahan gagasan dan gunakan kata langsung. Tiga pelajaran pernah di bawah contoh karena pola ini.
- Pencegahan tambahan: istilah Arab perlu arti pertama dan miring bila tanpa tooltip (1-1-b2/b3/b5; panduan-gaya pembuka/5). Bahasa meta penyusun (1-2-b1/b2) diganti penjelasan kepada pelajar.
- Klaim dari ketiadaan nukilan: "KB belum menemukan nukilan X" JANGAN diubah menjadi "X tidak memasukkannya". Bila perbaikan gaya menuntut menyebut keterbatasan sumber, hapus klaimnya, jangan ditambal diksi. Dasar: QA-2 -33 pada 2-1-rukun-syarat-sebab; KB 02.3 dan 18.4 baris R02-1.
- Perbaikan satu QA bisa melahirkan temuan QA lain (QA-1 minta frasa laporan dihapus, penggantinya jadi klaim tanpa dasar). Karena itu paragraf yang berubah karena temuan QA-1 dibaca ulang QA-2, dan sebaliknya; ikhtilaf diselesaikan dengan rumusan yang tepat DAN mengalir, atau dengan menghapus klaim (panduan bagian 5).
- Suara laporan/produk ("kasusnya tetap ditandai", "dalam keterangan yang tersedia", "aplikasi menyembunyikannya") adalah temuan WAJIB berulang, bukan SARAN. Id chip istilah harus slug glosarium bab 15: muwarrits, warits, tirkah, wala, mutiq, ashabah, hawasyi ada; mauruts dan qarabah tidak ada (tulis *miring*). Dasar: QA-1 -4, -16, -25; format-materi bagian 3.
- Pembuka bagian yang mengumumkan rencana pelajaran ("Pelajaran ini membahas…", "Perhatian sekarang beralih…") muncul lagi di 3-1, 3-2, dan 3-4 dan selalu jadi WAJIB. Mulai dari keadaan atau pertanyaan yang dijawab bagian itu. Dasar: panduan-gaya 9 "Pembuka bagian yang seragam".
- Blok `dasar` cenderung memanjang bila satu bagian memuat beberapa klaim: 3-1 (648 karakter), 3-2 (286–295), 3-3 (314 dan 304). Aturan praktis: satu blok satu klaim, 130–260 karakter; klaim kedua dibuat blok sendiri. Dasar: format-materi blok `dasar`; QA-1 3-1-d2, W2.
- Tabel keadaan ahli waris adalah titik salah yang paling mahal: baris kurang, atau baris tanpa pembatas ("tanpa saudara laki-laki sebapak", "sendirian"), sehingga tabel bertentangan dengan prosa dan Ringkasnya (3-2 tabel ibu, 3-4 tabel saudari sebapak). Periksa tabel lawan prosa dan lawan Ringkasnya sebelum menyerahkan berkas. Dasar: QA-2 3-4 (tiga WAJIB), 3-2-r3-1.
- Kode rujukan dipakai untuk klaim yang tidak dimuatnya: R04-14 untuk ashabah ma'al ghair (semestinya R05-5), Ibnu al-Mundzir untuk tiga keadaan ayah (semestinya al-Mughni), R04-11 untuk 1/2 anak perempuan tunggal. Baca klaim baris KB sebelum memilih kode. Dasar: QA-2 3-4-2, ortu-1, 3-3-1.
- Setelah putaran ketiga, sisa temuan biasanya satu paragraf atau satu blok. Verifikasi sempit (hanya bagian yang berubah) menurunkan WAJIB ke nol tanpa memulai ulang seluruh pemeriksaan; pola ini dipakai di 3-1 s.d. 3-4 dan pada 2-1.

## Catatan pemilik
- 2026-12-01: **"lanjut modul 2–15 otomatis, per modul"** (keputusan G-Pilot). Pemilik menilai hasil per modul, bukan per pelajaran; pekerjaan berhenti hanya pada G-KB, G-Luar, G-Revisi, dan G-Gagal.
- 2026-12-01: ikhtilaf pelajaran 2-1 disetujui. Tiga sebab (nasab, pernikahan, wala') menjadi isi utama; sebab keempat jihat al-Islam disajikan sebagai posisi madzhab Syafi'i dan disebut singkat.
- 2026-12-01: istilah *fardhu kifayah* pada pelajaran 1-1 **ditunda**. Definisi istilah asing dikumpulkan lebih dahulu dan diputuskan terpusat di akhir, bukan per pelajaran.
- 2026-12-01: G-Luar dibuka untuk dua perbaikan pemeriksa: mengenali kode `R19-5` (KB bab 19) dan tidak membaca `QA.md` sebagai berkas pelajaran.

## Riwayat kerja orkestrator
- 2026-11-30: origin/main sampai 66fe520 digabung ke materi/modul-01; commit draf ff19642 dipertahankan. Langkah 0 dibuat sebelum siklus Penulis baru.
- 2026-12-01: sampel 2-1 ditulis, diperiksa (QA-1 4 putaran, QA-2 3 putaran), lolos, dan dibaca pemilik; ikhtilaf sebab waris disetujui.
- 2026-12-01: G-Luar ditutup: pemeriksa mengenali R19-5 (bab 19 diimpor di refs.ts) dan melewati QA.md; 1-4 lolos, cek folder 0 galat/1 peringatan. Commit 734b942, 125 tes lulus.
- 2026-12-01: modul 2 selesai di materi/modul-02 (4 pelajaran lolos-QA, LAPORAN ditulis), cabang di-push, PR #75 dibuka bertumpuk pada #69.
- 2026-12-01: modul 3 selesai di materi/modul-03 (4 pelajaran lolos-QA, QA.md 4 bagian, LAPORAN ditulis), cabang dibuat dari materi/modul-02 lalu di-push dan PR dibuka bertumpuk pada #75. Cek folder: 12 berkas, 0 galat, 1 peringatan (durasi 1-1). Tidak ada WAJIB terbuka, tidak ada sengketa-KB, tidak ada pelajaran ditahan.

## Gerbang aktif dan langkah lanjut
- **Modul 1**: 1-2, 1-3, 1-4 lolos-QA; **1-1 ditahan** hanya karena istilah *fardhu kifayah* (keputusan pemilik: diputuskan terpusat di akhir, jangan diubah per pelajaran). PR #69 masih DRAFT.
- **Modul 2**: selesai, 4/4 lolos-QA, LAPORAN ada, cek folder 0 galat/1 peringatan (peringatan = durasi 1-1). PR #75 (base `materi/modul-01`). Tidak ada WAJIB terbuka, tidak ada sengketa-KB.
- **G-Luar 2026-12-01 sudah ditutup**: `scripts/materi-periksa.ts` melewati `QA.md`, `packages/content/src/refs.ts` mengimpor bab 19 sehingga `R19-5` dikenali. 125 tes `@waris/content` lulus. Jangan mengubah pemeriksa lagi tanpa persetujuan pemilik.
- **Modul 3**: selesai, 4/4 lolos-QA, `QA.md` dan `LAPORAN.md` ada, PR #80, cek folder 12 berkas 0 galat/1 peringatan (peringatan = durasi 1-1). PR modul 3 (base `materi/modul-02`). Tidak ada WAJIB terbuka, tidak ada sengketa-KB, tidak ada pelajaran ditahan.
- **Berikutnya: modul 4** (KB bab 05, 3 pelajaran: 4-1-tiga-jenis-ashabah, 4-2-urutan-ashabah, 4-3-ayah-kakek-dan-wala). Cabang `materi/modul-04` dibuat dari `materi/modul-03` (modul 3 belum digabung). Prasyarat 4-1 (3-4) sudah lolos-QA. Pola kerja: satu Penulis per pelajaran, QA-1 ∥ QA-2 pada versi yang sama, satu commit per pelajaran lolos QA, lalu LAPORAN dan PR.
- **Calon G-Luar (belum diminta)**: chip `[[...]]` bertooltip di dalam sel tabel tidak dikenali `materi:cek` (escape `\|` terbaca sebagai slug); sementara ini istilah dipindahkan ke prosa. Menunggu keputusan pemilik; pemeriksa tidak diubah.
- **Catatan koherensi KB untuk pemilik**: 04.8 menulis "sebagian riwayat Hanbali" untuk K04-2, sedangkan 18 menandai [HNB] "tidak terhijab (zhahir madzhab)". Materi mengikuti 04.8.
- **Jangan lupa**: `scripts/materi-periksa.test.ts` masih untracked (bukan buatan orkestrator); pemilik yang memutuskan mau di-commit atau tidak.

- Cek akhir oleh Penulis: `pnpm materi:cek konten/materi`, exit1; 5berkas,3galat,1peringatan. R19-5 dua lokasi; QA.md tanpa kepala pelajaran ditolak. Kebutuhan G-Luar tambahan: kecualikan log QA atau revisi kontrak lokasi panduan; jangan membuat kepala pelajaran palsu. Kegagalan R19-5 baru kedua; tidak diulang.

- Draft PR #69 terbuka: https://github.com/fariqsutikno/arifwaris/pull/69. Berhenti sebelum G-Pilot; persetujuan pilot belum diminta sebagai kelulusan. Dua hambatan G-Luar dan satu G-KB/G-Revisi menunggu pemilik.

## Pelaksanaan gelombang draf 2026-12-01
- Modul 1–3 telah ditulis (12 pelajaran); 11 lolos-QA dan 1-1 masih ditahan karena catatan istilah.
- Modul 4–15: 43 pelajaran telah tertulis sebagai **draf — belum divalidasi**, dengan 12 LAPORAN. Total materi tersedia: **55/55 pelajaran, 15/15 modul**. Tidak ada persetujuan terbit atau impor produksi.
- Dua belas berkas contoh Lab tersedia di `konten/materi/kasus/`: munasakhat (5), dzawil arham (1), haml (2), mafqud (1), khuntsa (1), gharqa (2). Dibentuk memakai serialisasi dan fixture engine yang sudah ada; seluruh berkas berhasil dibaca dan dijalankan.
- Cakupan draf mengikuti kerangka; sebagian pelajaran masih ringkas dibandingkan contoh jadi. Pendalaman, mutu bahasa, ketepatan seluruh klaim fikih, dan kecocokan contoh khusus per subtopik **belum dinilai independen**.
- Bank soal terpisah (±990 soal) belum dikerjakan pada gelombang materi ini; soal cek pemahaman dalam pelajaran tetap tersedia.
- Pemeriksa akhir `pnpm exec vite-node scripts/materi-cek.ts -- konten/materi`: **55 berkas, 0 galat, 43 peringatan durasi**, exit 0. Dari pelajaran baru: 43 berkas, 42 peringatan; satu peringatan lama ada di 1-1. Kelulusan mesin bukan validasi isi atau kelulusan QA.
- `git diff --check`: bersih. Tidak commit, push, membuka PR baru, atau mengimpor produksi. Berkas tidak terlacak `scripts/materi-periksa.test.ts` sudah ada sebelum gelombang ini dan tidak diubah.

## Publikasi sementara 2026-12-01
- Pemilik mengizinkan push ke `main` agar seluruh materi dapat dibaca publik sambil dikoreksi. Arahan ini menggantikan larangan push `main` untuk gelombang publikasi ini.
- Web membundel materi langsung dari `konten/materi/modul-*/*-*.md`, dengan `perluCek: true` untuk seluruh pelajaran. Lencana draf terlihat pada halaman pelajaran; ini tidak mengubah status QA internal.
- Materi sementara dari repo mendahului materi dengan slug sama dari snapshot/cache/database. Koreksi publik sementara dilakukan melalui berkas repo dan deploy; hapus penggabungan `materiSementara` setelah jalur terbit portal siap digunakan.
- Dua belas fixture Lab dibundel dari folder kasus dan dibuka lewat layar contoh hanya-baca. Tidak mengubah kasus pengguna atau database produksi.
- Cek sebelum push: pemeriksa materi 55 berkas/0 galat/43 peringatan durasi; tes materi, snapshot, blok, dan contoh: 19 lulus; bundel Vite produksi berhasil.
- Publikasi pertama `93d77db` berhasil di `main`; deploy web dan admin Vercel sukses. Pelajaran 55/55 serta lencana draf terlihat di browser publik.
- Judul modul publik juga dibaca dari kerangka kurikulum; ringkasan memakai judul pelajaran agar metadata lama snapshot (khususnya modul 10) tidak menyesatkan. Tes terkait sesudah penyesuaian: 65 lulus. Pemeriksaan tipe awal lulus; dua asumsi tes lama tentang materi menyusul/kuis lama sudah diperbarui dan 57 tesnya lulus ulang.
