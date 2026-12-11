# Riset UX layar Peringkat: konsep sebelum mockup (2026-12-11)

Permintaan pemilik: rapikan papan peringkat, sesuai gaya Logivo, **tidak flat**, lebih informatif dan fungsional, nanti dibuat
beberapa alternatif. Dokumen ini berhenti di konsep; mockup dibuat setelah pemilik memilih arah (lihat bagian 7).

## 0. Batasan yang sudah diputuskan (tidak dibuka lagi di sini)

| Batasan | Sumber |
|---|---|
| Opt-out: semua yang login dan ber-XP tampil; bisa menyembunyikan diri | `docs/superpowers/specs/2026-09-27-streak-leaderboard-design.md`, revisi 2026-09-28 |
| **Tidak ada** liga dengan degradasi, peringkat kecepatan, papan per kelas, notifikasi "temanmu menyalipmu" | `riset-ux-model-percobaan-dan-keterlibatan-2026-11-20.md` bagian 7 |
| XP tidak pernah berkurang; XP bisa diperkirakan dari bobot soal (tanpa hadiah acak) | idem |
| Kehilangan streak tanpa animasi kehilangan, nada netral | idem |
| Isi soal rahasia sebelum dikerjakan: papan tidak boleh membocorkan soal/topik yang dikerjakan orang lain | memori `isi-soal-rahasia-sebelum-dikerjakan` |
| Gaya Logivo: latar sage, bingkai krem, hero gelap teal bergradien, panel kaca putih, pill hitam hanya aksi utama, ikon garis (bukan emoji), aksi sekunder = tautan teks | `token.css`, `mockup-hasil-gaya-logivo.html` |
| Tidak flat: ada lapisan, gerak dan suara tipis (ikut setelan Gerak & suara), tidak semua kotak sejajar; tapi kartu tanpa isi tidak dirender | memori `ui-hanya-yang-relevan` |

## 1. Audit layar sekarang (`apps/web/src/layar/Peringkat.tsx`)

| # | Temuan | Dampak |
|---|---|---|
| A1 | Satu daftar kartu putih identik dari #1 sampai #50; tidak ada hero, tidak ada titik fokus | Layar paling "flat" di aplikasi; tidak ikut gaya Logivo yang dipakai Beranda/Hasil |
| A2 | Posisi diri sendiri hanya tersorot (bayangan) di tengah daftar; di luar 50 besar muncul di bawah tanpa pemisah "…" (K-29) | Pertanyaan pertama pengguna ("aku di mana?") butuh gulir |
| A3 | Hanya angka XP mentah; tidak ada jarak, arah, atau perubahan | Tidak informatif: tidak tahu seberapa dekat ke target, naik atau turun |
| A4 | Tidak ada penjelasan cara dapat XP; lead "XP dari pelajaran, soal, dan kuis" tidak menyebut bobot | Tidak fungsional: papan tidak mengarahkan ke kegiatan belajar |
| A5 | "Minggu ini" kosong di awal pekan padahal "Sepanjang waktu" berisi (V-05); tidak ada keterangan kapan pekan mulai/berakhir | Kesan papan mati |
| A6 | Kontrol privasi = deretan tautan di atas tab; "Tampilkan namaku" langsung merekam persetujuan tanpa menyebut data yang tampil (K-13, BRD-005); sekilas muncul "Namamu disembunyikan" sebelum profil termuat (X-09) | Keputusan privasi tidak sadar; ada kedip status salah |
| A7 | Tab tanpa tabpanel dan navigasi panah (X-09); gagal muat tanpa "Coba lagi" (C1-129) | Aksesibilitas dan pemulihan galat |
| A8 | Streak tampil sebagai teks kecil di bawah nama; nilai XP baris #2 tertutup FAB di 360 px (G-18) | Informasi sekunder dan tumpang tindih di HP |
| A9 | Tamu: ajakan masuk hanya tautan; papan tetap tampil penuh | Wajar, tapi tamu tidak tahu apa untungnya ikut |

Catatan backend yang memengaruhi konsep (bukan tugas desain, dicatat agar konsep tidak bergantung padanya): papan dihitung
ulang tiap panggilan dan terbuka untuk anon (K-05, K-12, S1-021); push "peringkat pekan lalu" memakai aturan peserta yang
berbeda (K-09, S1-022).

## 2. Data yang tersedia vs perlu dibuat

| Informasi | Status |
|---|---|
| Peringkat, nama tampilan, avatar (bila diizinkan), XP periode, streak sekarang, penanda "saya" | **Ada** (`papan_peringkat`) |
| Jumlah peserta periode ini | Mudah: hitung baris (bila batas dinaikkan) atau satu kolom tambahan |
| Rincian XP pribadi per jenis (soal / kuis / pelajaran / hari aktif) | Sedang: `peristiwa_xp` sudah memisahkan sumber, perlu RPC pribadi |
| Peringkat pekan lalu (naik/turun) | Sedang: hitung ulang periode sebelumnya, atau simpan cuplikan tiap Senin |
| XP per hari dalam pekan ini (grafik kecil) | Sedang: dari `peristiwa_xp` milik sendiri saja |
| Papan "konsisten" (jumlah hari aktif pekan ini) | Sedang: dari data hari aktif yang sudah dipakai streak |

Prinsip: alternatif mockup boleh memakai data "sedang", tapi tiap alternatif wajib punya versi yang jalan dengan data **Ada**.

## 3. Temuan riset luar

| # | Temuan | Kekuatan bukti | Sumber |
|---|---|---|---|
| L1 | Efek papan peringkat pada belajar campuran; risiko utama ada di **posisi bawah papan absolut yang publik**: merasa tidak mampu, berhenti merespons | Kajian akademik, campuran | [Emerald INTR 2021-0897](https://www.emerald.com/insight/content/doi/10.1108/intr-12-2021-0897/full/html), [arXiv 2305.08346](https://arxiv.org/pdf/2305.08346) |
| L2 | **Papan relatif** (fokus ke rekan di sekitar posisimu) dianjurkan untuk kompetisi yang sehat, dan tampilan publik posisi bawah dibatasi | Satu studi pembanding absolut vs relatif | [Emerald INTR 2021-0897](https://www.emerald.com/insight/content/doi/10.1108/intr-12-2021-0897/full/html) |
| L3 | Gamifikasi bisa menggeser fokus dari belajar ke angka ("gamification misuse") | Kualitatif, 15 wawancara + forum | [arXiv 2203.16175](https://ar5iv.labs.arxiv.org/html/2203.16175) |
| L4 | Duolingo: liga 30 orang yang serupa, reset mingguan, zona naik/turun. Efektif untuk keterlibatan tapi ada laporan pengguna berhenti berusaha setelah turun di menit terakhir | Klaim perusahaan + laporan pengguna | [Blog Duolingo](https://blog.duolingo.com/duolingo-leagues-leaderboards/), [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/leagues), [Matt Mecham](https://mattmecham.substack.com/p/what-a-one-year-streak-in-duolingo-taught-me-about-community-gamification) |
| L5 | Strava: selain papan tercepat ada **Local Legend** (paling sering, bukan paling cepat) karena puncak papan makin mustahil dicapai; ada juga tampilan "My Results" (rekor pribadi) | Dokumentasi resmi + media | [Strava support](https://support.strava.com/hc/en-us/articles/216917447-My-Segment-Results), [Cycling Weekly](https://cyclingweekly.com/news/latest-news/stravas-latest-feature-local-legends-goes-live-today-459804) |

Kesimpulan untuk Arif Waris: degradasi (L4) sudah ditolak; yang bisa diambil adalah **fokus relatif** (L2), **papan kedua
berbasis konsistensi** (L5), dan **pembanding dengan diri sendiri** (L5 "My Results") supaya pengguna di posisi bawah tetap
punya kemajuan yang terlihat (L1). Papan harus mengarahkan ke kegiatan belajar, bukan ke angka (L3).

## 4. JTBD

| # | Saat… | Saya ingin… | Supaya… | Ukuran |
|---|---|---|---|---|
| P-a | membuka Peringkat setelah belajar | langsung tahu posisiku dan XP pekan ini | tahu usahaku tercatat | posisi + XP terlihat tanpa gulir, di HP 360 px |
| P-b | merasa tertinggal | melihat kemajuan yang bisa kucapai (target dekat, rekor sendiri), bukan jarak ke #1 | tetap termotivasi | ada satu target dekat yang realistis untuk tiap posisi |
| P-c | ingin naik | tahu kegiatan apa yang memberi XP dan berapa | memilih belajar apa berikutnya | bobot XP ≤ 1 ketukan; tautan ke Latihan/Belajar |
| P-d | ingin tahu siapa yang unggul | melihat teratas dan rekan di sekitarku | merasa ada komunitas | 3 teratas + tetangga terlihat |
| P-e | tidak nyaman tampil | tahu persis apa yang terlihat orang lain dan mengubahnya | privasi terjaga | status tampil/sembunyi + data yang tampil dijelaskan sebelum disetujui |
| P-f | tamu yang belum masuk | tahu untungnya masuk | memutuskan ikut | satu kalimat manfaat + pratinjau papan |
| P-g | belajar pelan tapi rutin | dihargai karena konsisten, bukan karena XP besar | tidak kalah oleh yang mengerjakan banyak soal sulit sekaligus | ada pengakuan untuk hari aktif |

## 5. HMW dan ide berskor

Skor 1–3: **Paham** (mudah dimengerti awam/SMP/lansia) · **Dampak** (ke JTBD) · **Usaha** (3 = murah).

**HMW-1: bagaimana posisiku jadi hal pertama yang terlihat tanpa membuat posisi bawah terasa memalukan? (P-a, P-b)**

| Ide | Paham | Dampak | Usaha | Catatan |
|---|---|---|---|---|
| 1a. Hero gelap "Pekanmu": posisi besar, XP, streak, dan satu target dekat | 3 | 3 | 3 | data Ada |
| 1b. Target dekat berupa ambang, bukan nama orang: "40 XP lagi ke 20 besar" / "ke 10 besar" | 3 | 3 | 3 | menghindari pola "menyalip" |
| 1c. Pembanding diri: "XP pekan ini vs pekan lalu" dan "pekan terbaikmu" | 3 | 3 | 2 | perlu data pekan lalu |
| 1d. Posisi ditampilkan sebagai kelompok bila di luar 50 besar ("di atas separuh peserta") | 2 | 2 | 2 | mengurangi rasa "#287" |

**HMW-2: bagaimana papan memberi tahu cara naik dan mengarahkan ke belajar? (P-c)**

| Ide | Paham | Dampak | Usaha | Catatan |
|---|---|---|---|---|
| 2a. Panel "Cara dapat XP": tabel bobot (soal dasar/menengah/sulit, kuis, pelajaran, hari aktif) dengan tautan ke tempatnya | 3 | 3 | 3 | data dari spec, satu sumber |
| 2b. Rincian XP-ku pekan ini per jenis (batang bertumpuk kecil) | 2 | 2 | 2 | perlu RPC pribadi |
| 2c. Grafik 7 hari XP-ku (titik per hari, hari aktif ditandai) | 3 | 2 | 2 | menjawab "kapan aku belajar" |

**HMW-3: bagaimana papan terasa hidup dan tidak flat tanpa tekanan sosial? (P-d)**

| Ide | Paham | Dampak | Usaha | Catatan |
|---|---|---|---|---|
| 3a. Panggung tiga teratas di dalam hero (ketinggian berbeda, avatar besar) | 3 | 2 | 3 | data Ada |
| 3b. "Di sekitarmu": 2 di atas dan 2 di bawah, tanpa ajakan mengalahkan | 3 | 3 | 3 | papan relatif (L2) |
| 3c. Peta sebaran XP: semua peserta sebagai titik pada satu garis, posisimu menyala | 2 | 2 | 2 | menunjukkan jarak, bukan cuma urutan |
| 3d. Gerak masuk berjenjang, angka XP menghitung naik, suara tipis saat XP pribadi bertambah | 3 | 2 | 2 | ikut setelan Gerak & suara; tanpa animasi saat turun |
| 3e. Penanda naik/turun peringkat dibanding pekan lalu (panah kecil) | 3 | 2 | 2 | turun ditampilkan netral, abu-abu |

**HMW-4: bagaimana yang rutin tapi pelan tetap dihargai? (P-g)**

| Ide | Paham | Dampak | Usaha | Catatan |
|---|---|---|---|---|
| 4a. Papan kedua "Paling rutin" = hari aktif pekan ini (0–7), seri diurutkan streak | 3 | 3 | 2 | pola Local Legend (L5) |
| 4b. Lencana "7 dari 7 hari" di baris | 3 | 2 | 3 | tanpa sistem lencana baru, hanya teks+ikon |

**HMW-5: bagaimana keputusan tampil/sembunyi jadi sadar dan tidak tersebar? (P-e, P-f)**

| Ide | Paham | Dampak | Usaha | Catatan |
|---|---|---|---|---|
| 5a. Satu baris status di hero: "Namamu tampil sebagai *Rani* · Atur" yang membuka dialog berisi pratinjau barisku + data yang terlihat publik | 3 | 3 | 2 | menutup K-13, BRD-005, X-09 |
| 5b. Tamu: hero berisi manfaat + pratinjau papan buram di belakang, satu pill "Masuk dengan Google" | 3 | 2 | 3 | pill hitam = aksi utama layar |

## 6. Arah konsep (calon alternatif mockup)

Semua arah memakai kerangka Logivo yang sama: bingkai krem, **hero gelap teal bergradien** di atas, panel kaca di bawahnya,
satu pill hitam hanya bila ada aksi utama. Yang membedakan adalah **apa yang jadi bintang di hero** dan **isi panel**.

### K1. "Pekanmu" (fokus diri) — usulan utama
- Hero: kiri posisi besar (#23 dari 140 peserta), XP pekan ini, streak; kanan kartu kaca target dekat dengan jalur
  progres ("40 XP lagi ke 20 besar") dan pembanding diri ("+60 XP dari pekan lalu").
- Panel: "Di sekitarmu" (3b) → "Cara dapat XP" (2a) → daftar lengkap terlipat ("Lihat semua peserta").
- Menjawab P-a, P-b, P-c paling kuat. Kelemahan: teratas kurang dirayakan.
- Data: Ada (pembanding pekan lalu opsional).

### K2. "Panggung" (rayakan teratas + posisimu menempel)
- Hero: panggung tiga teratas dengan tinggi berbeda, avatar besar, berkilau halus; di bawahnya pita kaca "Kamu #23 · 180 XP"
  yang ikut menempel saat daftar digulir.
- Panel: daftar 4–50 dalam satu panel kaca (baris rapat, bukan kartu terpisah), dengan pemisah "…" sebelum barismu.
- Menjawab P-d paling kuat; paling dekat dengan harapan umum orang terhadap "leaderboard". Risiko: kembali ke papan absolut (L1).
- Data: Ada.

### K3. "Peta XP" (jarak terlihat)
- Hero: satu garis horizontal berisi titik semua peserta (dikelompokkan bila padat), titikmu menyala oranye, penanda 10 besar
  dan 20 besar sebagai garis tipis; ketuk titik/kelompok untuk melihat nama.
- Panel: grafik 7 hari XP-ku (2c) + rincian per jenis (2b) + daftar.
- Paling informatif dan paling "tidak flat", tapi paling sulit dipahami awam/lansia (skor Paham 2).
- Data: titik = Ada; grafik dan rincian = Sedang.

### K4. "Dua papan: XP dan Rutin"
- Hero berisi dua kartu kaca bersebelahan: "Paling banyak XP" dan "Paling rutin" (hari aktif), masing-masing menampilkan
  posisimu; ketuk untuk mengganti papan di panel.
- Panel: daftar sesuai papan terpilih; di papan Rutin baris menampilkan 7 titik hari (terisi = aktif).
- Menjawab P-g, memberi jalan menang bagi yang pelan tapi rutin (L5). Menambah satu konsep baru yang perlu dijelaskan.
- Data: papan Rutin = Sedang.

### Unsur "tidak flat" yang dipakai bersama
- Kedalaman: hero gelap → kartu kaca di atas hero → panel putih menumpuk sedikit di atas tepi bawah hero (tidak sejajar rata).
- Variasi bentuk: panggung/target/peta di hero tidak berbentuk baris; daftar di panel tetap rapat dan tenang.
- Gerak: masuk berjenjang (±40 ms per baris), angka XP-ku menghitung naik sekali saat dibuka, jalur progres terisi; semua mati
  bila Gerak dimatikan atau `prefers-reduced-motion`.
- Suara: satu bunyi tipis hanya saat XP-ku bertambah sejak kunjungan terakhir; tanpa bunyi saat peringkat turun.
- Warna: oranye aksen hanya untuk "kamu"; tiga teratas memakai warna lembut berbeda (bukan emas/perak/perunggu mencolok).

### Perbaikan yang berlaku di semua arah
Pemisah "…" sebelum barismu (K-29) · keterangan "Pekan Senin–Ahad, mulai ulang Senin 00.00 WIB" · keadaan awal pekan:
tampilkan "Belum ada XP pekan ini, papan sepanjang waktu di bawah" (V-05) · tabpanel + panah (X-09) · "Coba lagi" saat gagal
(C1-129) · status privasi tidak berkedip sebelum profil termuat (X-09) · ruang bawah untuk FAB di 360 px (G-18).

## 7. Usulan dan pertanyaan untuk pemilik

**Usulan:** mockup tiga alternatif **K1, K2, K4**, masing-masing di HP 360 px dan laptop. K3 dijadikan unsur opsional
(peta kecil di panel K1) karena skor Paham-nya rendah untuk awam.

Perlu keputusan sebelum mockup:
1. Arah mana yang dibuat mockupnya (usulan: K1, K2, K4)?
2. Boleh memakai data "Sedang" di mockup (pembanding pekan lalu, papan Rutin, rincian XP), dengan catatan butuh kerja backend?
3. Panel "Cara dapat XP" ditampilkan terbuka atau terlipat?
4. Posisi di luar 50 besar: tetap angka (#287) atau kelompok ("di atas separuh peserta")?

## 8. Keputusan pemilik (2026-12-11)

1. Mockup boleh memakai data "Sedang" (pembanding pekan lalu, papan Rutin, rincian XP); dicatat sebagai kerja backend.
2. Panel "Cara dapat XP" **terlipat**.
3. Posisi di luar 50 besar diserahkan ke UX. Keputusan: angka pasti hanya tampil untuk dirinya sendiri di hero, selalu
   dengan konteks "dari N peserta"; bila di luar 50 besar, hero mendahulukan pembanding diri (XP pekan ini vs pekan lalu,
   hari aktif) dan target ambang ("20 XP lagi ke 50 besar"). Daftar publik tetap berhenti di 50, barismu disambung dengan "…".
4. Arah yang dibuat mockupnya: K1, K2, K4 (usulan, tidak dibantah).
5. **Papan tidak boleh memandulkan cara belajar** → bagian 9.

## 9. Penjaga cara belajar

Risikonya L3: pengguna mengejar angka, bukan paham. Penjaga yang wajib ada di semua alternatif:

| # | Penjaga | Alasan |
|---|---|---|
| B1 | Papan **tidak mengubah aturan XP**: tetap hanya pertama kali benar per konten, bantuan di tangga bantuan tetap mengurangi XP, jawaban salah 0 | Mengulang soal yang sama atau membuka jawaban tidak bisa dipakai menaikkan peringkat |
| B2 | Ajakan dari papan mengarah ke **langkah belajar berikutnya** milik pengguna (lanjutkan pelajaran yang terbuka, soal berikutnya di modul yang sedang dikerjakan), bukan "kerjakan soal termudah" | Target dekat jadi pintu ke kurikulum, bukan ke pengumpulan poin |
| B3 | "Cara dapat XP" menyebut bahwa XP ikut tingkat kesulitan dan berkurang bila memakai bantuan, dengan nada netral | Jujur soal aturan; tidak mendorong menghindari bantuan saat memang perlu, cukup memberi tahu |
| B4 | Papan **tidak tampil** di layar Belajar, Latihan, Kuis, atau Hasil; tidak ada angka peringkat di tengah sesi | Mekanik game hanya di jalur mandiri, tidak menyela saat berpikir |
| B5 | Tanpa hitung mundur berdetak, tanpa notifikasi baru dari papan, tanpa nama orang dalam target | Tekanan waktu dan sosial mendorong menebak cepat |
| B6 | Papan Rutin (K4) menghargai hari aktif, yang syaratnya tetap kegiatan belajar terbit (definisi spec) | Konsistensi lebih dekat ke kebiasaan belajar daripada jumlah XP |
| B7 | Tidak menampilkan soal, topik, atau modul yang dikerjakan orang lain; rincian per jenis hanya untuk diri sendiri | Isi soal rahasia; mencegah "ikut-ikutan soal yang XP-nya besar" |
| B8 | Rincian XP pribadi menampilkan **jenis kegiatan** (pelajaran, soal, kuis, hari aktif) supaya terlihat bila semua XP dari satu jenis | Pengguna sendiri bisa melihat keseimbangan belajarnya |

## 10. Audit mockup v1: AI slop dan data salah (2026-12-11)

Pemilik menilai mockup v1 "terlalu AI slop". Diaudit dengan aturan antislop UI; mockup ditulis ulang jadi v2.

**Ciri AI slop di v1 dan perbaikannya**

| Ciri v1 | Aturan | v2 |
|---|---|---|
| Pola titik-titik (dot grid) di atas hero | Background grid | Dihapus; hero memakai gradien Logivo yang sudah disetujui, tanpa tambahan |
| Kaca + blur di hampir semua permukaan (kartu target, pita, panel, kartu papan) | Glassmorphism berlebih | Tanpa blur. Satu ubin putih padat di hero (pola ubin "kamu" di Hasil); panel putih padat |
| Gradien di batang progres dan alas panggung, pendar oranye di juara 1 | Glow, gradien tanpa fungsi | Warna rata; juara 1 dibedakan dengan avatar putih dan alas lebih tinggi |
| Ikon di setiap judul, chip berikon, panah di tombol | Ikon generik, panah di semua tombol | Ikon dihapus; label teks cukup. Hari belajar memakai kotak huruf S S R K J S M yang membawa data |
| Avatar warna-warni pelangi | Terlalu banyak warna | Satu nada netral; oranye hanya untuk barismu dan batang target |
| Panah naik/turun di setiap baris, label "perlu backend" di dalam UI | Badge tanpa fungsi bagi pengguna | Naik/turun hanya untuk dirimu, dalam kalimat; catatan backend pindah ke luar bingkai |
| Angka menghitung naik, semua baris masuk berjenjang | Animasi bertumpuk | Gerak tinggal tiga: panel masuk sekali, batang terisi sekali, alas panggung naik sekali |
| Garis aksen kiri di barismu | Colored left stripe | Dihapus (sudah di v1.1) |
| Judul panel bergaya iklan ("XP-mu pekan ini dari mana") | Copy | Kalimat biasa: "Asal XP-mu pekan ini", "Posisimu di papan" |

**Data yang salah di v1**

| Salah | Penyebab | v2 |
|---|---|---|
| Rani #23 punya 180 XP, padahal #21 = 171 dan #22 = 156 (urutan terbalik) | XP Rani ditulis tangan, tidak dari daftar | Satu daftar 140 peserta dibangkitkan; Rani disisipkan dengan XP di antara dua tetangganya |
| "40 XP lagi ke 20 besar" tidak cocok dengan XP peringkat 20 | Target ditulis tangan | Target dihitung: XP peringkat ambang − XP-mu + 1 |
| Rincian XP (180) tidak cocok dengan XP di hero | Angka terpisah | Asal XP dibagi dari XP Rani, jumlahnya selalu sama |
| K4: posisimu di papan Rutin #6 muncul lagi sesudah "…" padahal sudah di daftar | Daftar disusun manual | Fungsi potong daftar: nomor unik dan urut, "⋮" hanya di celah sungguhan |
| Titik hari 7 untuk pekan yang baru berjalan | Tidak membedakan hari yang belum tiba | Kotak hari: terisi = belajar, garis = tidak, putus-putus = belum tiba (hari ini Jumat) |
| "Lanjutkan Pelajaran 4: Ashabah" | Judul karangan | Judul pelajaran sungguhan dari snapshot: "Harta dibereskan dulu, baru dibagi" |
| Di HP, papan Rutin menyembunyikan nama karena tujuh kotak hari | Lebar baris | Di bawah 440 px kotak hari di baris disembunyikan, cukup "4 hari" |

Diperiksa di browser: 9 kombinasi (3 alternatif × 3 keadaan) tanpa scroll samping di 362 px; susunan dua kolom di 1200 px;
urutan XP menurun tegas (tanpa seri), jumlah asal XP = XP di hero.
