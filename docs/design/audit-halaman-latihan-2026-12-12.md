# Audit halaman Latihan (`#/latihan`) — 2026-12-12

Status: **tahap 1–4 (pahami pengguna → JTBD → HMW → audit)**. Mockup menunggu konfirmasi pemilik.
Bukti: dilihat langsung di browser (1440 dan 375, `localhost:5173`) + laporan QA v2 bagian 5.4 (LAT-001..025).

## 1. Pengguna (asumsi, mohon dicek)

| Persona | Kapan buka Latihan | Yang dicari |
|---|---|---|
| **Pelajar faraidh** (utama; santri/mahasiswa syariah) | Setelah selesai satu pelajaran, atau menjelang ujian | "Soal untuk bab yang barusan kupelajari", lalu tahu sudah paham atau belum |
| Awam penasaran | Iseng dari Beranda | "Coba satu soal gampang" |
| Pengajar (nanti, fitur Kelas) | Menyiapkan tugas | Kode soal yang bisa disebut ke murid |

Kosakata pengguna → hindari: "soal bab Hajb" (bukan "modul"), "gampang/sedang/susah" atau "Dasar/Menengah/Sulit" (sudah dipakai, oke),
"nomor soal" (bukan "G1-B-J0060CG000000000"), "lanjutkan" (bukan "riwayat"), "kuis" (oke). Hindari "engine", "bank", "generator" di layar.

## 2. JTBD

1. **Setelah belajar satu bab**, aku ingin langsung mengerjakan soal bab itu, supaya yakin sudah paham. *Ukuran: dari Latihan ke soal pertama ≤ 2 ketukan.*
2. **Saat waktu sempit**, aku ingin "kasih aku satu soal" tanpa memilih apa-apa. *≤ 1 ketukan.*
3. **Setelah beberapa hari**, aku ingin melanjutkan soal yang setengah jalan dan melihat bab mana yang masih lemah.
4. **Menjelang ujian**, aku ingin menguji konsep (kuis) bab tertentu dan melihat nilai terbaikku.
5. **Saat bertanya ke guru**, aku ingin menyebut soal dengan nomor pendek.

## 3. Audit (masalah saja)

### a. Cocok dengan alur belajar
- **A1 🔴 Pintu masuk terlalu banyak.** Di tab Soal hitung ada ≥ 4 jalan "acak": kotak "Soal acak" (23 soal kurasi), 11 ubin modul × 4 chip tingkat + "Acak dari bank" (55 pilihan), cuplikan "Acak lagi", lalu riwayat. 68 tombol/tautan di satu halaman. Tak ada jawaban untuk "mulai dari mana" (LAT-009).
- **A2 🟠 Tidak terhubung dengan Belajar.** Latihan tidak tahu bab apa yang terakhir dipelajari; akhir pelajaran tak menautkan ke soal bab itu (BLJ-015, LAT-016). JTBD 1 tak punya jalan pendek.
- **A3 🟠 "Lanjutkan" tersembunyi.** Riwayat soal ada di paling bawah, di bawah tab.

### b. Beban kognitif
- **B1 🔴 Tab Soal hitung/Kuis konsep ada di bawah.** Di HP 375 tab muncul di y ≈ 3.957 dari 4.123 px: orang harus menggulir seluruh bank untuk tahu ada kuis.
- **B2 🟠 Angka besar tanpa guna bagi pelajar.** "1.155.240 soal hitung berbeda" jadi elemen terbesar di halaman; angka berubah (1.155.240 vs 1.174.330 di teks yang sama saat dimuat) karena animasi hitung. Ini kebanggaan pembuat, bukan kebutuhan pelajar.
- **B3 🟠 Hero berganti isi per tab** (Soal acak ↔ rekomendasi paket kuis); di 375 tab `#/latihan` sempat menampilkan isi kuis. Orang tak punya titik tetap.
- **B4 🟡 "Belum ada yang kamu kerjakan" diulang 11 kali** di keadaan kosong (melanggar "keadaan kosong sesedikit mungkin").

### c. Bahasa
- **C1 🟠 Kode mentah** "G1-B-J0060CG000000000" di cuplikan (LAT-014); tak bisa disebut ke guru (JTBD 5).
- **C2 🟡** "Tiap soal punya kode unik, kunci jawabannya dihitung engine" — kata "engine".
- **C3 🟡** "Soal acak" (23 soal) vs "Soal acak dari bank" (1,18 juta): dua hal berbeda bernama hampir sama.

### d. Data dan status
- **D1 🟠** Topik bocor di pratinjau soal acak (LAT-005) — melanggar "isi soal rahasia".
- **D2 🟠** Sesi kuis & keadaan bantuan hilang saat muat ulang (LAT-002, LAT-006); kemajuan per bab tak terlihat di satu tempat.

### e. Visual / heuristik
- **E1 🟠 Kuis: `select` bawaan tanpa gaya**, label menempel ("Tingkat[select]Modul[select]"), tak sejajar dengan gaya Logivo.
- **E2 🟡** Hero gelap tinggi (≈ 40% layar di 1440) hanya berisi judul + satu kotak.

## 4. Referensi (pola, bukan untuk ditiru visualnya)

| Produk | Pola yang relevan |
|---|---|
| Duolingo — Practice hub | Satu kartu besar "Latihan pribadi" (sistem memilihkan), baru di bawahnya pilihan khusus. |
| Khan Academy — Course / unit | Latihan menempel di unit materi; tiap unit punya tingkat penguasaan (Familiar → Proficient → Mastered). |
| Brilliant | "Lanjutkan" selalu di posisi paling atas; daftar bab dengan progres sebagai baris. |
| Anki / Quizlet | Satu angka yang berguna: "12 kartu perlu diulang hari ini", bukan jumlah total kartu. |
| LeetCode | Nomor soal pendek dan stabil (#1, #217) untuk dibicarakan; tingkat ditandai warna + kata. |

## 5. HMW (diskor: Paham / Dampak / Usaha; 1–3)

1. **HMW pelajar mulai berlatih tanpa memilih?**
   a. Satu tombol "Beri aku soal" yang memilih bab terakhir dipelajari + tingkat yang cocok (3/3/2) ← **pilih**
   b. Kuis penempatan dulu (2/2/1)
   c. Tetap pilihan bebas, beri label "Mulai di sini" pada ubin Dasar (3/1/3)
2. **HMW latihan menyambung dengan Belajar?**
   a. Daftar **per bab** (urutan sama dengan Belajar): tiap baris = soal hitung + kuis bab itu + kemajuan (3/3/2) ← **pilih**
   b. Tautan "Latih bab ini" di akhir pelajaran saja (3/2/3) ← **ikut dipasang**
   c. Gabungkan Latihan ke dalam halaman Belajar (2/3/1)
3. **HMW soal hitung & kuis terlihat sejajar?**
   a. Hapus tab; tiap baris bab punya dua aksi "Soal hitung" dan "Kuis" (3/3/2) ← **pilih**
   b. Pindah tab ke atas (3/2/3)
4. **HMW jumlah 1,18 juta tetap jujur tapi tak mengganggu?**
   a. Satu baris kecil "Soal tak habis-habis: 1,18 juta soal" di bawah daftar (3/2/3) ← **pilih**
5. **HMW soal bisa disebut?** Alias pendek "Soal 4821" dari kode (butuh keputusan teknis, 2/2/2).

**Prinsip desain turunan:** satu aksi utama di atas · Lanjutkan selalu di paling atas bila ada · struktur = struktur Belajar (bab) · keadaan kosong ringkas · isi soal tetap rahasia (kode + tingkat saja).

## 6. Keputusan pemilik (2026-12-13) dan perubahan mockup

Masukan: pengguna harus bisa memilih tingkat dan lainnya; harus bisa melihat riwayat per bab; boleh multi-halaman;
"Beri aku soal" bisa diatur lebih rinci; "belum selesai" jadi bagian sendiri di atas pilihan bab; informasi dipoles.

Mockup `mockup-latihan-per-bab.html` (3 halaman, gaya Logivo):
- **Latihan**: hero dengan 3 angka (soal benar, bab dikuasai, perlu diulang) + "Beri aku soal" (jenis, tingkat, bab; "Pilihan lain": utamakan, jumlah, bantuan/mode) dengan kalimat ringkasan hasil pilihan. Bagian **Belum kamu selesaikan** (soal hitung + sesi kuis, progres, kapan terakhir, Tutup). **Pilih bab sendiri**: status kata + batang per tingkat.
- **Halaman bab**: saran langkah berikut, kartu per tingkat (benar dari dicoba, tanpa petunjuk, Kerjakan), kuis (terbaik, percobaan, mode latihan/ujian), soal pilihan tim, riwayat bab.
- **Riwayat**: saring bab, tingkat, hasil.

Hasil soal memakai 4 kata: Benar sendiri · Benar dengan petunjuk · Melihat jawaban · Belum selesai.
**Asumsi yang perlu diputuskan:** aturan "Dikuasai" (≥3 benar sendiri di Menengah/Sulit + kuis ≥70%); pemetaan bab ↔ modul bank; nomor pendek "Soal 4821"; menyimpan sesi kuis setengah jalan (sekarang hilang, LAT-002).

## 7. Riset putaran 2 (2026-12-13)

Masukan pemilik: kartu bab membingungkan (tiga batang tak rata, maksud halaman bab tak jelas); "Beri aku soal" cukup tombol lalu modal; jelaskan beda soal hitung dan kuis konsep; kuis = paket dan jumlah soal bisa dipilih; ganti papan peringkat dengan **profil latihan** (kuat di mana, grafik laba-laba, statistik, XP, peringkat kecil); nomor soal untuk 1 juta lebih soal.

### Temuan riset

| Pertanyaan | Temuan | Sumber |
|---|---|---|
| Bagaimana platform soal menampilkan daftar? | LeetCode: tabel dengan kolom Status, Judul, Penerimaan, Tingkat; saring per tingkat, status, topik; "Smart List" berbasis aturan; kemajuan study plan tampil di atas daftar. | [LeetCode My List](https://support.leetcode.com/hc/en-us/articles/360013577094-How-to-use-My-List), [catatan rilis](https://leetcode.com/discuss/post/5736503/Feature-Release-Notes/), [study plan](https://leetcode.com/discuss/post/3482910/feature-updates-plan-your-coding-journey-to-achieve-more/) |
| Profil LeetCode | Jumlah selesai per tingkat (Easy/Medium/Hard) sebagai lingkaran, kalender aktivitas (hari aktif, beruntun), keterampilan dikelompokkan Fundamental/Intermediate/Advanced dengan "×N". | [leetcode-stats-api](https://github.com/JeremyTsaii/leetcode-stats-api), [Leetcode-Metrics-App](https://github.com/qwertykaran/Leetcode-Metrics-App), [contoh profil](https://leetcode.com/u/Sizhe_Fu/) |
| HackerRank | Lencana keterampilan bertingkat bintang; laporan per tingkat Foundational/Intermediate/Expert. | [rilis Jan 2025](https://www.hackerrank.com/release/january-2025-updates), [SkillUp](https://hackerrank-knowledge-base.help.usepylon.com/articles/4624433684-hackerrank-skillup) |
| Tingkat penguasaan | Khan Academy: tiap keterampilan punya satu tingkat (Belum mulai, Dicoba, Familiar, Proficient, Mastered); naik bila semua benar; persentase penguasaan = keterampilan di Proficient/Mastered. Satu status per keterampilan, bukan banyak batang. | [Khan: mastery levels](https://support.khanacademy.org/hc/en-us/articles/115002552631), [mastery %](https://support.khanacademy.org/hc/en-us/articles/48411237993357-How-is-my-mastery-percentage-calculated) |
| Pintu latihan | Duolingo Practice Hub: satu kartu harian di atas ("Today's Review"), lalu koleksi (Kesalahan, dll.); pengguna ingin melihat kesalahan dan melatih yang lemah. | [Duolingo Practice Hub](https://blog.duolingo.com/guide-to-duolingo-practice-hub/), [riset pelajar](https://blog.duolingo.com/how-duolingo-works-with-learners/) |
| Progressive disclosure | Tampilkan pilihan utama dulu, pindahkan pilihan sekunder ke layar/lapis berikutnya; satu pintu saja ke pilihan lanjutan. | [NN/g](https://www.nngroup.com/articles/progressive-disclosure/) |
| Grafik laba-laba | Dikritik: sulit dibandingkan antarsumbu, bentuk menyesatkan; pengganti umum = batang. Dibela untuk "kesan keseluruhan satu orang". | [Observable](https://observablehq.com/blog/avoid-radar-charts), [Scott Logic](https://blog.scottlogic.com/2011/09/23/a-critique-of-radar-charts), [Carta](https://carta.com/data/linkedin-radar-charts-should-be-bar-charts/), [StatsBomb](https://blogarchive.statsbomb.com/articles/soccer/revisiting-radars/) |
| Papan peringkat | Peringkat tinggi memotivasi, peringkat bawah menurunkan usaha; mitigasi: tampilkan peringkat relatif (tetangga terdekat). | [TUNI GaLA 2020](https://trepo.tuni.fi/bitstream/10024/130150/1/GaLA_Conf_2020_paper_leaderboard.pdf), [Wharton](https://knowledge.wharton.upenn.edu/article/why-its-sometimes-better-not-to-tell-employees-where-they-stand/), [Macmillan](https://community.macmillanlearning.com/t5/learning-stories-blog/the-double-edged-sword-of-competition-fueling-student-success-or/m-p/22707) |
| Kode yang bisa diucap/diketik | Crockford Base32: 32 simbol tanpa I, L, O, U; tanda hubung boleh; simbol cek mod 37 menangkap salah ketik dan tertukar. Proquint: suku kata KVKVK ("lusab-babad"), enak diucap tapi dirancang untuk bunyi Indo-Eropa. | [IETF base32-for-humans](https://datatracker.ietf.org/doc/html/draft-crockford-davis-base32-for-humans-01), [connect2id](https://connect2id.com/blog/how-to-generate-human-friendly-identifiers), [Proquint](https://arxiv.org/html/0901.4016) |

### Keputusan desain yang diturunkan

1. **Kartu bab = satu status penguasaan** (gaya Khan), bukan tiga batang: *Belum mulai → Dicoba → Paham → Mahir → Dikuasai*, ditampilkan sebagai meter 4 ruas + satu kalimat "Lanjut di: Menengah". Tinggi kartu seragam.
2. **Halaman bab dibuka dengan kalimat tujuan**: "Di sini: soal per tingkat, kuis bab, dan riwayatmu di bab ini", plus syarat naik tingkat yang tertulis.
3. **"Beri aku soal" = tombol → dialog** dengan dua lapis: jenis + bab + tingkat terlihat; jumlah, utamakan, bantuan di "Pilihan lain" (satu pintu).
4. **Penjelasan dua jenis latihan** di dialog dan di halaman (kartu kecil): soal hitung = isi tabel pembagian satu kasus; kuis konsep = paket pilihan ganda tentang aturan dan istilah.
5. **Kuis = paket**; pengguna memilih 5/10/20 soal; per bab tetap ada paket bab.
6. **Halaman Profil latihan** menggantikan Papan peringkat sebagai pintu: grafik laba-laba per bab **didampingi daftar batang** (angka tepat, ramah pembaca layar), kalimat "kuat di / perlu dilatih", statistik (soal, benar sendiri, tingkat, hari aktif, XP), kalender aktivitas, lalu peringkat **relatif** kecil (5 orang di sekitarmu) dengan opsi sembunyikan nama.
7. **Nomor soal: Crockford Base32 6 simbol** (5 data + 1 cek), ditulis `7KQ-M4X`. 5 simbol = 33,5 juta kemungkinan, cukup untuk 1,18 juta soal dan pertumbuhan 28×; simbol cek menolak salah ketik sebelum mencari. **Tanpa awalan bab** supaya topik tidak bocor. Soal pilihan tim tetap `H-17`. Alternatif dicatat: angka urut ("Soal 482.113", mudah tapi mudah salah sebut dan menebak urutan generator), suku kata ("bakos-milan", enak diucap, risiko kata tak pantas, perlu daftar larangan).

**Asumsi baru:** syarat tiap tingkat penguasaan (lihat mockup, angka bisa diubah); XP tetap dari sistem sekarang.

## 8. Putaran 3 (2026-12-13): skor pemilik 30/100, desain ulang dari kebutuhan

### Diagnosis (kenapa putaran 2 gagal)
1. **Elemen tanpa kebutuhan.** Angka di hero Latihan, kalimat "Soalnya tidak akan habis", bagian "Dua jenis latihan", "Soal pilihan tim", "Papan peringkat lengkap": tidak menjawab pertanyaan apa pun yang dimiliki pelajar saat itu.
2. **Teks berisi aturan sistem, bukan arti bagi pelajar.** "Untuk Mahir: 3 soal Menengah benar sendiri dan kuis bab ≥ 70%" adalah rumus, bukan informasi; "XP · benar sendiri 10…" sama.
3. **Kartu dipakai untuk daftar.** NN/g: daftar lebih mudah dipindai dan dibandingkan karena posisi elemennya tetap; kartu cocok untuk menjelajah isi yang beragam ([NN/g cards](https://www.nngroup.com/articles/cards-component/), [card vs list](https://www.nngroup.com/videos/card-view-vs-list-view/)). 11 bab dan 3 soal tertunda adalah daftar, dan kartu 2 kolom menyisakan kartu yatim.
4. **Aksi tidak konsisten.** Tabel memakai "Pembahasan", "Kerjakan ulang", "Lanjutkan" bergantian; pelajar harus membaca tiap baris untuk tahu apa yang terjadi.
5. **Penjelasan diceritakan, bukan diperlihatkan.** "Satu kasus keluarga, kamu mengisi tabel…" tidak membantu memilih; contoh tampilan soal membantu.

### Aturan kerja putaran ini
Setiap elemen harus menjawab satu pertanyaan nyata pelajar pada saat itu, dan mengarah ke satu tindakan. Kalau tidak, dibuang.

### Daftar elemen dan dasarnya

| Halaman | Elemen | Pertanyaan pelajar yang dijawab | Dasar |
|---|---|---|---|
| Latihan | Tombol **Beri aku soal** (satu-satunya tombol utama) | "Aku mau latihan, mulai dari mana?" | Satu aksi utama per layar; Hick: makin sedikit pilihan, makin cepat memutuskan ([NN/g Hick](https://www.nngroup.com/videos/hicks-law-long-menus/)) |
| Latihan | Tautan Profil latihan, Riwayat soal | "Aku sudah sejauh mana? Soal yang kemarin mana?" | Pintu ke halaman sendiri, bukan ringkasan yang ditumpuk di hero |
| Latihan | **Belum selesai** (daftar, hanya bila ada) | "Tadi aku berhenti di mana?" | Duolingo menaruh sesi lanjutan di paling atas ([Practice Hub](https://blog.duolingo.com/guide-to-duolingo-practice-hub/)) |
| Latihan | **Pilih bab** (daftar 11 baris: nama, tingkat, langkah berikutnya) | "Bab mana yang mau kulatih, dan apa yang harus kulakukan di sana?" | Daftar untuk memindai dan membandingkan (NN/g); satu tingkat per bab ala Khan ([mastery](https://support.khanacademy.org/hc/en-us/articles/115002552631)) |
| Latihan | Tautan **Arti tingkat** (dibuka bila perlu) | "Paham, Mahir, Dikuasai itu apa?" | Definisi dalam bentuk kemampuan, ditampilkan saat diminta (progressive disclosure) |
| Dialog | Pilihan jenis dengan **contoh tampilan soal** | "Soal hitung dan kuis konsep bedanya apa?" | Diperlihatkan, bukan diceritakan; keputusan diambil di tempat ini |
| Dialog | Bab, tingkat, jumlah; sisanya di "Pilihan lain" | "Aku mau soal yang mana?" | Progressive disclosure, satu pintu ke pilihan lanjutan ([NN/g](https://www.nngroup.com/articles/progressive-disclosure/)) |
| Dialog | Pilihan otomatis langsung dijelaskan ("Ashabah: Menengah") | "Kalau kupilih 'sesuai penguasaanku', aku dapat apa?" | Status sistem terlihat (heuristik Nielsen 1) |
| Bab | Tombol utama = langkah yang disarankan | "Apa yang sebaiknya kukerjakan sekarang?" | Satu aksi utama |
| Bab | **Tangga 1–4** + daftar syarat menuju tingkat berikutnya dengan kemajuan ("0 dari 3") dan aksinya | "Aku di mana, dan kurang apa untuk naik?" | Exercism: pelajar mengeluh syarat tidak menunjukkan mana yang sudah dipenuhi ([forum](https://forum.exercism.org/t/make-it-more-obvious-which-exercises-i-havent-done-yet-that-block-me/10230)) |
| Bab | Dua panel sejajar: **Soal hitung** (per tingkat) dan **Kuis bab** | "Di bab ini aku bisa latihan apa saja?" | Dua jalur yang berbeda dibuat terlihat setara dan terpisah |
| Bab | Riwayat bab (5 terbaru) dengan satu aksi seragam "Buka" | "Soal di bab ini yang pernah kukerjakan?" | Konsistensi (heuristik 4) |
| Riwayat | Kotak "Punya nomor soal?" | "Guru memberi nomor soal, di mana kubuka?" | Kebutuhan nyata kelas; nomor Crockford dengan cek salah ketik |
| Riwayat | Saring jenis dan hasil | "Soal mana yang dulu salah?" | Duolingo: pelajar ingin melihat kesalahannya |
| Profil | Kalimat ringkas + satu batang 11 bab menurut tingkat | "Secara keseluruhan aku sudah sejauh mana?" | Satu gambaran keseluruhan, bukan tiga angka lepas |
| Profil | **Minggu ini**: soal selesai, benar tanpa petunjuk, hari beruntun, XP, masing-masing dibanding minggu lalu | "Aku makin rajin dan makin mandiri, atau tidak?" | Kebiasaan harian lebih menentukan daripada jumlah ([Duolingo streak](https://blog.duolingo.com/how-duolingo-streak-builds-habit)); angka tanpa pembanding tidak bermakna |
| Profil | Grafik laba-laba (sumbu bernama) + daftar **Kuat** dan **Perlu dilatih** dengan aksi | "Aku kuat di mana, lemah di mana, lalu apa?" | Laba-laba hanya untuk kesan keseluruhan; angka pasti dan aksi ada di daftar ([kritik radar](https://observablehq.com/blog/avoid-radar-charts)) |
| Profil | Kalender ala GitHub (12 minggu, label hari dan bulan, legenda) | "Seberapa rutin aku berlatih?" | Pola baku yang sudah dikenal ([anatomi](https://dev.to/dev48v/i-rebuilt-githubs-contribution-graph-in-css-grid-3faf)) |
| Profil | 5 orang di sekitar XP-mu minggu ini, tanpa papan lengkap | "Aku perlu dorongan sedikit" | Peringkat bawah menurunkan usaha; peringkat relatif mengurangi efek itu ([TUNI](https://trepo.tuni.fi/bitstream/10024/130150/1/GaLA_Conf_2020_paper_leaderboard.pdf)) |

### Dibuang dan alasannya
- Angka di hero Latihan: tidak menjawab "mulai dari mana"; pindah ke Profil.
- "Soalnya tidak akan habis, 1,18 juta…": tidak mengubah keputusan apa pun.
- Bagian "Dua jenis latihan": diganti contoh tampilan di dialog, tempat keputusan diambil.
- "Soal pilihan tim": "tim" tidak dikenal pelajar dan pembedaannya tidak dibutuhkan; soal kurasi ikut diberikan lewat "Beri aku soal". **Perlu keputusan pemilik** bila soal kurasi tetap ingin ditonjolkan.
- "Papan peringkat lengkap": keputusan pemilik, fokus ke kemajuan diri.
- Rumus XP di kartu: pindah ke "Cara dapat XP" yang dibuka bila perlu.
