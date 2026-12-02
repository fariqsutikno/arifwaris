# Modul 2: laporan

## Pelajaran

| Pelajaran | Status | Putaran QA-1 | Putaran QA-2 | Mesin |
|---|---|---|---|---|
| 2-1-rukun-syarat-sebab | lolos-QA | 4 (10→7→4→0 temuan; WAJIB 7→4→2→0) | 3 (1→0→1→0) | 0 galat |
| 2-2-penghalang-waris | lolos-QA | 3 (5→2→0; WAJIB 4→1→0) | 2 (1→0) | 0 galat |
| 2-3-daftar-ahli-waris | lolos-QA | 2 (4→0; WAJIB 2→0; 4 SARAN terbuka) | 2 (0 WAJIB) | 0 galat |
| 2-4-tiga-cara-mewarisi | lolos-QA | 3 (6→2→0) | 3 (2→1→0) | 0 galat |

Pelajaran 2-1 ditulis lebih dahulu sebagai sampel yang dibaca pemilik sebelum G-Pilot.

## Hasil QA

- Penulis, QA-1, dan QA-2 dijalankan sebagai sub-agen terpisah berkonteks bersih; orkestrator tidak menulis dan tidak memeriksa isi.
- Rata-rata 3 putaran QA-1 dan 2,5 putaran QA-2. WAJIB terbanyak pada 2-4 (rasa: pengulangan daftar dan kontradiksi "tiga kelompok" vs tabel empat baris; KB: R03-7 dipakai untuk klaim dzawil arham).
- Satu benturan QA-1/QA-2 pada 2-1: frasa "dalam keterangan yang tersedia" (diminta QA-1 dihapus) diganti menjadi klaim positif "Hanbali tidak memasukkan…" yang tidak berdasar KB; diselesaikan dengan menghapus klaim tentang Hanbali, bukan menambal diksi. Pola dicatat di konten/ORKESTRASI.md.
- Temuan yang ditolak: satu (2-1: pencatatan istilah di LAPORAN.md modul, ditunda ke laporan ini).
- Temuan yang ditahan: tidak ada.

## Fakta wajib benar yang tersentuh

| Pelajaran | Butir | Status |
|---|---|---|
| 2-1 | 3, 13, 14–15 | tiga jenis kematian utuh; talak raj'i ditulis tanpa kode R02-12 sesuai butir 13; status hadits disebut apa adanya |
| 2-2 | 3, 9, 14–15 | pembunuh/beda agama dirinci dari KB 2.4; anak laki-laki tidak terhalang hajb hirman tetapi mawani' berlaku; at-Tirmidzi "tidak sahih" dan Ibnu Majah hasan disebut sesuai R02-8 |
| 2-3 | 6, 9 | saudari kandung hanya disebut sebatas daftar diri; 15/10 = Raudhah/[SYF], 10/7 = [HNB] dan [MLK] |
| 2-4 | 10, 17 | dasar dzawil arham memakai R14-4/R14-5, bukan R03-7; tanpa KHI |

## Istilah usulan (belum ada di glosarium)

Dipusatkan di sini sesuai keputusan pemilik 2026-12-01 (definisi istilah diputuskan terpusat, bukan per pelajaran):
- 2-1: mauruts, qarabah, ushul, furu', jihat, jihat al-Islam, baitul mal, iddah, talak raj'i, talak ba'in, fasid, batil, hakiki, hukmi, taqdiri.
- 2-2: qatl, riqq, ikhtilaf ad-din, istibham waqt al-maut, daur, murtad, khatha', qishash, diyat, millah, qaul jadid, qaul qadim.
- 2-3 dan 2-4: mu'tiqah.

## Hal yang tidak ditemukan di KB

- **Rukun dan syarat (2-1)** tidak punya kode rujukan di tabel bab 02; blok `dasar` untuk keduanya tidak dibuat karena tidak ada kode yang sah.
- **Daur (2-2)** hanya satu kalimat di KB 2.4 tanpa contoh dan tanpa kasus uji bernomor; tidak dirinci lebih jauh.
- **Istibham waqt al-maut (2-2)** hanya menunjuk bab 13d; tidak dijelaskan ulang di modul 2.
- **Kasus uji bernomor untuk pembunuh dan beda agama** tidak ada di bab 16 (hanya uji negatif tanpa angka), sehingga blok `kasus` pada 2-2 memakai susunan biasa yang dihitung engine.
- **Susunan 10 laki-laki/7 perempuan (2-3)** hanya ada sebagai ringkasan nukilan lintas-madzhab di bab 03, bukan tabel tersendiri; daftarnya direkonstruksi dari kutipan Mughni dan 'Iqd dan sudah diperiksa QA-2.
- **Selisih kerangka vs KB pada 2-1**: kerangka menyebut "tiga sebab", KB 02.3 menyebut empat sebab menurut [SYF]. Disetujui pemilik 2026-12-01: tiga sebab sebagai isi utama, sebab keempat (jihat al-Islam) disebut sebagai posisi madzhab Syafi'i dan disertai catatan Maliki (menyebut) dan Hanafi (cukup tiga sebab).

## Gerbang

- Tidak ada WAJIB terbuka; tidak ada sengketa-KB pada modul ini.
- SARAN yang dibiarkan terbuka: 2-2 (3 butir) dan 2-3 (4 butir), semuanya soal diksi dan atribusi madzhab yang sudah tidak melanggar aturan tertulis.
