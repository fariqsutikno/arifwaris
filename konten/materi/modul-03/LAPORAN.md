# Modul 3: laporan

## Pelajaran

| Pelajaran | Status | Putaran QA-1 | Putaran QA-2 | Mesin |
|---|---|---|---|---|
| 3-1-enam-bagian-pasti | lolos-QA | 3 + 2 verifikasi terbatas (WAJIB 3→1→1→1→0) | 3 (WAJIB 1→1→0) | 0 galat |
| 3-2-orang-tua-kakek-nenek | lolos-QA | 3 + 1 verifikasi penutup (WAJIB 2→1→1→0) | 3 + 1 verifikasi penutup (WAJIB 1→1→1→0) | 0 galat |
| 3-3-anak-cucu-saudari | lolos-QA | 3 + 1 verifikasi penutup (WAJIB 3→2→2→0) | 3 + 2 verifikasi terbatas (WAJIB 1→0→0) | 0 galat |
| 3-4-saudara-saudari | lolos-QA | 3 + 3 verifikasi terbatas (WAJIB 4→1→1→0) | 2 + 3 verifikasi terbatas (WAJIB 3→0→0) | 0 galat |

Cek akhir seluruh folder (`pnpm materi:cek konten/materi`): 12 berkas, 0 galat, 1 peringatan — peringatan itu durasi 1-1 dari modul 1, bukan modul ini.

## Hasil QA

- Penulis, QA-1, dan QA-2 selalu sub-agen berkonteks bersih; orkestrator tidak menulis isi dan tidak memeriksa.
- Rata-rata 3 putaran QA-1 dan 2,5 putaran QA-2 per pelajaran, ditambah verifikasi sempit: putaran keempat dijalankan hanya pada bagian yang berubah setelah revisi terakhir (preseden 2-1 yang memakai 4 pemeriksaan QA-1).
- WAJIB terbanyak pada 3-4 (QA-1 6, QA-2 4). Sebab utamanya tabel keadaan saudari sebapak: tiga keadaan gugur belum lengkap dan satu baris tidak dibatasi "tanpa saudara laki-laki sebapak".
- Temuan yang ditolak: satu (3-4, usulan QA-1 pada kalimat syarat saudari kandung bertentangan dengan isi berkas sendiri; Penulis memakai rumusan lain yang menutup temuan).
- Temuan yang ditahan: tidak ada. Tidak ada sengketa-KB.

## Fakta wajib benar yang tersentuh

| Pelajaran | Butir | Status |
|---|---|---|
| 3-1 | 6, 7, 17 | syarat saudari kandung/sebapak menyebut kakek dan menautkan bab 08; ibu menghalangi semua nenek hanya ditautkan; tanpa KHI |
| 3-2 | 7, 17 | ibu menghalangi semua nenek utuh; nenek pihak ibu tetap mewarisi meski ayah ada; khilaf K04-1/K04-2 disebut dengan madzhab |
| 3-3 | 6, 9, 17 | syarat saudari tidak dirinci di sini (ditautkan ke 3-4); anak laki-laki tidak pernah terhijab hirman disebut eksplisit |
| 3-4 | 6, 9, 17 | kakek disebut pada syarat saudari kandung dan pembagian dialihkan ke bab 08, bukan disamakan dengan ayah; tanpa KHI |

## Istilah usulan (belum ada di glosarium)

Dipusatkan di sini sesuai keputusan pemilik 2026-12-01:
- 3-1: *far'u warits laki-laki* dan *far'u warits perempuan* dipakai sebagai padanan Indonesia untuk mudzakkar/muannats; keduanya belum punya slug sendiri.
- 3-2: *ummul ab* (ibu dari ayah) dipakai pada pembahasan khilaf K04-2 tanpa chip.
- 3-3: *qarib mubarak* ditulis miring pada penyebutan pertama (slug `qarib-mubarak` ada, tetapi belum dipakai sebagai chip).
- 3-4: tidak ada istilah baru; *kalalah*, *ashabah bil ghair*, *ashabah ma'al ghair*, *qarib masy'um* semuanya sudah ada di glosarium.

## Hal yang tidak ditemukan di KB

- **Kode rujukan untuk kaidah umum 04.14** tidak ada di tabel "Dasar dan Rujukan" bab 04. Blok `dasar` pada bagian kaidah umum 3-1 karena itu memakai R04-11, R04-14, dan R04-16, yang klaimnya memang menopang isi kalimat; tidak ada kode baru yang dikarang.
- **Alasan mengapa anak dari anak perempuan bukan far'u warits** tidak dinyatakan KB 4.2; 3-1 membatasi diri pada pernyataan KB 4.9 butir 4 dan tautan ke dzawil arham.
- **Bagian saudari kandung saat menjadi penerima sisa** tidak dijelaskan besarannya di KB; 3-4 hanya menulis "mengambil sisa" tanpa angka tambahan.
- **Contoh *qarib masy'um*** tidak ada di KB 4.11 sebagai kasus bernomor; 3-4 memakai susunan yang sama dengan kasus 17 bab 16 (suami, ibu, saudari kandung, saudara dan saudari sebapak).
- **Catatan pemeriksa (G-Luar, calon permintaan)**: chip `[[...]]` bertooltip di dalam sel tabel tidak dikenali `materi:cek` (escape `\|` terbaca sebagai slug); sementara ini istilah dipindahkan ke prosa. Pemeriksa tidak diubah.
- **Koherensi KB**: 04.8 menulis "sebagian riwayat Hanbali" untuk K04-2, sedangkan 18 menandai [HNB] "tidak terhijab (zhahir madzhab)". Materi mengikuti 04.8; perlu satu putusan redaksi KB (bukan keputusan orkestrator).

## Gerbang

- Tidak ada WAJIB terbuka; tidak ada sengketa-KB pada modul ini.
- SARAN yang dibiarkan terbuka: 3-2 (penanda "kecuali susunan 'umariyyatain" pada tabel ibu; frasa "bagian yang tidak berasal dari Al-Qur'an"), 3-4 ("muqasamah atau 1/3" belum menyebut lantai 1/6 akdariyyah).
