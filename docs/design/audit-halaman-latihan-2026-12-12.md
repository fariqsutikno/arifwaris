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

## 9. Putaran 4 (2026-12-13): skor pemilik 60/100, dasar bentuk, urutan, penempatan

### Masukan pemilik yang diolah
1. Bentuk (daftar, kisi, chip, kartu), penempatan, dan urutan tiap elemen harus punya alasan, bukan hanya isinya.
2. Nomor soal bisa dimasukkan langsung di Latihan dan halaman bab, tidak harus lewat Riwayat.
3. Siapkan jalan untuk fitur **Tantang teman** (battle).
4. Soal hitung punya **stopwatch** (selalu mencatat) dan pilihan **batas waktu**, diatur di "Beri aku soal". Riwayat menunjukkan lama pengerjaan. Statistik waktu dipisah per bab dan tingkat, ada rekor.
5. Profil latihan dipindah keluar dari Latihan dan menjadi **profil pengguna** yang bisa dibagikan (portofolio, seperti LinkedIn).
6. Teks meta seperti "Soal hitung Menengah · 1 dari 4 kolom terisi · Tadi pagi, 07.15", "Soal hitung dan kuis", "Berikutnya: soal Dasar", "10 soal pilihan ganda tentang aturan…" tidak membantu. Kartu harus setara aplikasi yang dikenal rapi.
7. Soal pilihan tim tidak ditampilkan lagi (keputusan final).

### Riset tambahan
| Pertanyaan | Temuan | Sumber |
|---|---|---|
| Urutan isian di formulir | Urutkan supaya usaha paling kecil: yang dikenal dulu, yang penting dulu, **pertanyaan yang bergantung diletakkan setelah yang menentukannya**, sederhana ke rumit | [NN/g, 4 principles to reduce cognitive load](https://www.nngroup.com/articles/4-principles-reduce-cognitive-load/) |
| Kapan chip, radio, segmented | Segmented: 2–5 pilihan saling meniadakan dan pendek. Radio: satu pilihan dengan label panjang/penjelasan. Chip: banyak pilihan sekaligus (multi-select) atau saringan; saringan yang kategorinya bebas jangan dibuat segmented | [Apple HIG segmented](https://developer.apple.com/design/human-interface-guidelines/segmented-controls), [SAP chips](https://www.sap.com/design-system/fiori-design-android/v26-4/components/input-and-selection/chips/usage), [Innovaccer](https://design.innovaccer.com/components/segmentedControl/usage/), [Toyota](https://dx-playbook-prev.toyota-europe.com/cds/components/forms/segmented-control/) |
| Kartu status pesanan (Grab, Gojek) | Inti kartu = status sekarang + perkiraan berikutnya + satu aksi; kartu dipecah jadi bagian tetap (judul, status, kemajuan, aksi) supaya konsisten antar jenis | [Grab Live Activity](https://www.grab.com/inside-grab/stories/live-activities-grab-lock-screen-ios-apple/), [Grab Android](https://noise.getoto.net/2024/09/23/bringing-grabs-live-activity-to-android-enhancing-user-experience-through-custom-notifications/), [JET order tracking](https://medium.com/jetux/redesigning-our-global-order-tracking-experience-1f0fd7c91418) |
| Cara menulis kemajuan | Orang mempercepat usaha saat jarak ke tujuan makin dekat (goal-gradient); menyebut **sisa** lebih memotivasi daripada menyebut aturan | [Kivetz dkk. 2006](https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal), [Nunes & Drèze 2006](https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf) |
| Apakah tekanan waktu merugikan | Latihan berwaktu berisiko rendah tidak banyak menambah cemas dan memperkuat kelancaran, **asal setelah pelajar bisa menghitung dengan benar**; tekanan waktu menaikkan stres saat belajar | [EdWeek 2024](https://www.edweek.org/teaching-learning/do-timed-tasks-really-worsen-math-anxiety/2024/08), [York 2023](https://www.yorku.ca/ncepeda/publications/JWRM2023.pdf), [Frontiers 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5585192) |
| Rekor waktu yang adil | Speedcubing memakai rekor tunggal + rata-rata 5 terakhir (Ao5); Strava memberi rekor per segmen, bukan rekor global. Artinya waktu hanya dibandingkan pada lintasan yang sama | Praktik WCA dan Strava |
| Profil yang dibagikan | LeetCode: jumlah soal per tingkat kesulitan + kalender kiriman; LinkedIn: "lihat sebagai pengunjung"; Chess.com: tantang teman dari profilnya atau tautan pendek | [Chess.com bantuan](https://support.chess.com/article/1241-how-do-i-play-a-friend) |

### Prinsip menulis teks yang dipakai
- **Label + nilai**, bukan kalimat, untuk informasi yang dipindai ("Kolom Saham", "4:12"). Kalimat hanya untuk perintah.
- **Tandai pengecualian, bukan yang biasa.** Sembilan bab punya soal hitung dan kuis; hanya dua yang "Kuis saja" yang diberi tanda.
- **Sebut sisa, bukan aturan.** "1 soal Dasar lagi" menggantikan "Soal Dasar benar tanpa petunjuk 1 dari 3".
- Tidak ada teks yang mengulang apa yang sudah terlihat (judul "Kuis bab" sudah berarti pilihan ganda tentang aturan bab itu; arti jenis dijelaskan sekali di dialog lewat contoh).

### Keputusan per elemen: bentuk, letak, urutan

**Seluruh halaman Latihan**
| Elemen | Bentuk dan alasannya | Letak dan alasannya |
|---|---|---|
| Kotak **Nomor soal** | Isian teks + tombol, karena nomornya diketik/ditempel. Divalidasi dengan simbol cek | Di area judul **setiap** halaman Latihan (Latihan, bab, riwayat), di posisi yang sama, seperti kolom cari. Satu komponen di satu posisi tetap = mudah ditemukan ulang (konsistensi, hukum Jakob). Membuka nomor dari Riwayat tidak masuk akal karena nomor itu belum pernah dikerjakan |
| Avatar di navigasi → **Profil** | Ikon avatar, pola baku letak profil | Kanan atas, tempat yang diharapkan orang; profil bukan bagian Latihan |

**Halaman Latihan**, urutan dari aksi tercepat ke yang paling butuh usaha:
1. **Judul + Beri aku soal + Nomor soal.** Dua jalan masuk tercepat (satu ketuk, atau satu ketik).
2. **Lanjutkan** (hanya bila ada). Pekerjaan yang terputus paling mungkin ingin diselesaikan dan biayanya paling kecil (kerja sudah tersimpan).
3. **Pilih bab.** Paling butuh usaha (memindai 11 bab), jadi paling bawah.

| Elemen | Bentuk dan alasannya |
|---|---|
| Lanjutkan | **Kartu** dalam kisi `auto-fit`: tiap item benda tersendiri dengan satu aksi, jumlahnya kecil (maks. 3) dan tidak perlu dibandingkan. `auto-fit` membuat 1 kartu melebar penuh, jadi tidak ada kartu yatim. Isi kartu mengikuti pola kartu pesanan: **apa** (bab) → **jenis dan tingkat** (label, bukan chip yang bisa diklik) → **sampai mana** (garis 4 kolom bernama, "Lanjut di kolom Saham") → **waktu berjalan** → aksi **Lanjutkan**. "Buang" ditaruh sebagai tautan kecil karena jarang dipakai dan merusak |
| Pilih bab | **Daftar** (11 benda sejenis yang dibandingkan). Urutan tetap = urutan bab di Belajar, supaya posisi bab tidak pindah-pindah dan cocok dengan materi. Baris: nomor → judul → tingkat (meter + kata). Baris kedua hanya bila mengubah keputusan: "Dilatih 3 hari lalu" (jarak latihan menentukan perlu diulang atau tidak), tanda **Kuis saja** (pengecualian), tanda **Sedang dipelajari** (bab yang sedang dibaca di Belajar) |
| Arti tingkat | Tautan lipat, karena hanya perlu sekali |

**Dialog Beri aku soal**, urutan mengikuti ketergantungan (NN/g): jenis menentukan bab mana yang tersedia (bab 1–2 kuis saja) dan pilihan jumlah; bab menentukan tingkat otomatis; jenis dan tingkat menentukan apakah batas waktu masuk akal.
| Urutan | Elemen | Bentuk dan alasannya |
|---|---|---|
| 1 | Jenis | **Dua kartu pilihan** dengan contoh tampilan soal. Saling meniadakan, dan konsepnya belum dikenal, jadi perlu diperlihatkan (kenali, bukan ingat) |
| 2 | Bab | **Radio daftar** karena labelnya panjang dan tiap pilihan perlu keterangan; keterangan menyebut hasilnya ("Ashabah", "Hajb, 'Aul dan radd"), jadi pelajar tahu apa yang didapat sebelum memilih. "Pilih sendiri" membuka **chip** bab karena boleh pilih banyak |
| 3 | Tingkat | **Segmented** (Otomatis, Dasar, Menengah, Sulit): pendek, saling meniadakan, berurutan |
| 4 | Jumlah | **Segmented** (1/3/5 atau 5/10/20) |
| 5 | Pilihan lain (terlipat) | Ringkasannya ditulis di judul lipatan ("Stopwatch · boleh petunjuk · campur"), jadi pilihan tersembunyi tetap terlihat nilainya. Isinya: **Waktu** (segmented Stopwatch / Batas waktu → segmented 5/10/15 menit), Petunjuk, Utamakan. Waktu ditaruh di sini karena stopwatch selalu jalan dan batas waktu jarang dipakai |
| – | Tombol | Batal (garis) + Mulai (jingga) di kaki dialog, tetap terlihat saat isi digulir |

**Halaman bab**, urutan dari "apa yang harus kulakukan" ke "apa saja yang ada" ke "apa yang sudah terjadi" (piramida terbalik):
| Elemen | Bentuk dan alasannya |
|---|---|
| Kepala: nomor bab, judul, tingkat, aksi utama, nomor soal | Satu aksi utama = langkah yang disarankan |
| **Menuju [tingkat berikut]** | Tangga 1–4 bernomor (posisi) di atas, lalu tiap syarat sebagai baris: **titik-titik** untuk syarat hitungan kecil (●●○, lebih cepat dibaca daripada "1 dari 3"), garis dengan penanda 70% untuk syarat nilai, kalimat sisa ("1 soal Dasar lagi, tanpa petunjuk"), tombol per syarat |
| **Soal hitung** dan **Kuis bab** berdampingan | Dua jalur setara, dibandingkan, jadi dua kolom sama besar. Soal hitung berbentuk **tabel** (baris = tingkat, kolom = benar tanpa petunjuk, rekor waktu, aksi) karena isinya atribut yang dibandingkan antar tingkat. Kuis bab: meta "10 soal · sekitar 10 menit", nilai terbaik besar, dua cara mengerjakan |
| Riwayat di bab ini | Tabel ringkas 5 baris, sama dengan halaman Riwayat |

**Riwayat**: tabel karena tiap baris punya atribut yang sama dan dibandingkan. Urutan kolom: nomor soal (identitas) → bab → tingkat → hasil (paling sering dipindai) → **waktu** (soal hitung saja; tanda **Rekor** bila rekor bab dan tingkat itu) → kapan → Buka. Saringan berbentuk **chip** karena kategorinya bebas satu sama lain.

**Mengerjakan soal hitung** (baru, bagian atas layar saja): nomor soal, tingkat, **stopwatch** atau **sisa waktu**, tombol sembunyikan waktu (pelajar yang cemas tetap bisa fokus, waktu tetap dicatat), petunjuk, simpan dan keluar.
- Stopwatch menghitung **waktu aktif**: berhenti saat halaman ditinggal, supaya rekor tidak rusak karena ditinggal makan.
- Batas waktu habis tidak menggagalkan soal; soal ditandai "lewat batas" dan boleh diselesaikan (berisiko rendah, sesuai riset).
- Dialog menyarankan batas waktu hanya untuk tingkat yang sudah Paham.

**Statistik waktu (aturan)**
- Hanya soal hitung yang **benar tanpa petunjuk** yang masuk rekor dan rata-rata; dengan petunjuk atau melihat jawaban tidak dihitung.
- Dibandingkan hanya dalam pasangan **bab × tingkat**; tidak ada rata-rata waktu gabungan.
- Ditampilkan **rekor** (tercepat) dan **rata-rata 5 terakhir** (seperti Ao5), karena satu rekor bisa kebetulan.

**Profil (pengguna, bisa dibagikan)**
| Urutan | Elemen | Bentuk dan alasannya |
|---|---|---|
| 1 | Identitas: nama, @nama, belajar sejak, Bagikan, Lihat sebagai pengunjung | Orang membuka profil untuk tahu "siapa ini" |
| 2 | **Minggu ini** (hanya terlihat olehmu) | Pertanyaan pertama pemilik; ditandai pribadi |
| 3 | Penguasaan bab: batang ringkas + radar + daftar Kuat / Perlu dilatih | Pertanyaan pertama pengunjung: "sejauh mana dia menguasai?" |
| 4 | **Soal hitung selesai per tingkat** (Dasar/Menengah/Sulit) | Pola LeetCode; tingkat kesulitan memberi arti pada jumlah |
| 5 | **Rekor waktu**: tabel bab × tingkat, isi rekor dan rata-rata 5 | Dua dimensi = tabel |
| 6 | Hari berlatih (kalender) | Bukti konsistensi |
| 7 | Di sekitarmu minggu ini (hanya terlihat olehmu) | Dorongan pribadi, tidak pantas di portofolio |
- Profil publik **mati secara bawaan**; pemilik menyalakannya sendiri (privasi bawaan, UU PDP). Saat fitur ini dibangun, kebijakan privasi wajib diperbarui.

### Persiapan Tantang teman (belum ditampilkan di layar)
Elemen yang belum berfungsi tidak dipasang (tombol tanpa fungsi = cacat). Yang disiapkan putaran ini:
1. **Nomor soal deterministik** → dua orang bisa mengerjakan soal yang persis sama.
2. **Stopwatch waktu aktif** + aturan rekor → pembanding yang adil.
3. **Profil dengan @nama** → tempat menantang dan menerima tantangan.

Konsep nanti: tantangan **tidak serentak** (seperti catur harian Chess.com): penantang mengerjakan satu soal atau satu paket kuis, membagikan tautan, teman mengerjakan yang sama kapan saja. Pemenang ditentukan **benar dulu, lalu waktu**; memakai petunjuk = tidak ikut dibandingkan. Pintu masuk: layar hasil soal ("Tantang teman dengan soal ini") dan profil teman.

### Dibuang putaran ini
- Baris kedua "Soal hitung dan kuis", "Berikutnya: soal …" di daftar bab: tidak mengubah pilihan bab.
- Kalimat penjelas di panel kuis dan soal hitung: mengulang judul.
- Tautan Profil latihan di Latihan: profil pindah ke avatar.
- Soal pilihan tim: keputusan pemilik, tidak ditampilkan.

## 10. Putaran 5 (2026-12-13): masukan kecil pemilik

| Masukan | Keputusan | Alasan |
|---|---|---|
| "Dilatih 3 hari lalu" kurang jelas | "Terakhir latihan 3 hari lalu" | Subjeknya jelas: kapan pengguna terakhir berlatih di bab itu. |
| "Yang perlu dilatih" tidak menjelaskan sebabnya | Keterangan opsi: "Tingkatnya paling rendah: Hajb (Dicoba), ..." | Aturan pemilihannya ditampilkan apa adanya, jadi pengguna tahu kenapa bab itu terpilih. |
| Soal hitung tidak perlu ditanya jumlah | Pertanyaan jumlah hanya untuk kuis; tombol "Mulai soal" | Satu kasus sudah satu sesi utuh. Soal berikutnya ditawarkan setelah selesai. |
| Klik pilihan di dialog melompat ke atas | Posisi gulir dan fokus dipertahankan saat dialog digambar ulang | Bug, bukan keputusan desain. |
| "Semua latihan di bab ini" tidak jelas bedanya dengan riwayat | Judul jadi "Mulai soal baru" dan "Yang sudah kamu kerjakan" | Judul menyebut fungsi: memulai soal baru vs melihat yang sudah lewat. Tanpa kalimat penjelas tambahan. |
| "Hari ini 07.15" terlalu rinci | Waktu relatif: "45 menit lalu", "2 jam lalu", "1 hari lalu" | Untuk memilih kartu mana yang dilanjutkan, cukup tahu kira-kira kapan. |
| Nomor soal perlu masker | Huruf besar otomatis, O jadi 0, I/L jadi 1, simbol lain dibuang, tanda hubung muncul setelah 3 simbol | Mengikuti aturan Crockford Base32, jadi salah ketik yang umum langsung dibetulkan. |

Tentang lima tingkat penguasaan: susunannya diadaptasi dari tingkat penguasaan Khan Academy (Attempted, Familiar, Proficient, Mastered). Nama Indonesianya dan syarat angka tiap tingkat (jumlah soal, ambang kuis 50/70/90%) masih asumsi mockup, belum diuji ke pengguna; perlu keputusan pemilik.

## 11. Putaran 6 (2026-12-13): halaman bab disamakan, profil jadi portofolio

### Halaman bab

| Masukan | Keputusan | Alasan |
|---|---|---|
| "Mulai soal baru" membingungkan, tidak sama dengan "Beri aku soal" di depan | Bagian itu dihapus. Tombol utama di kepala bab = **Beri aku soal**, membuka dialog yang sama dengan bab ini terkunci (judul dialog menyebut babnya, pertanyaan "Dari bab mana?" hilang). Tombol "Kerjakan kuis" di syarat naik tingkat juga membuka dialog ini. | Satu konsep, satu pintu (konsistensi internal, Jakob's law). Pengguna yang sudah paham dialog di depan tidak perlu belajar cara kedua. |
| Di atas Latihan / Ujian berwaktu perlu tulisan "pilih mode" | Untuk kuis, **Pilih mode** jadi pertanyaan utama di dialog (bukan di "Pilihan lain"), dengan catatan beda keduanya. | Mode mengubah cara kuis berjalan, jadi bukan pilihan sampingan. Label pertanyaan menjawab "ini untuk apa". |
| Statistik waktu di bagian atas | Bagian pertama setelah kepala: **Catatanmu di bab ini**. Soal hitung: tabel Tingkat, Tanpa petunjuk, Rekor, Rata-rata (5 terakhir). Kuis: nilai terbaik + predikat + berapa kali. Disembunyikan bila belum ada catatan. | Waktu hanya sebanding dalam tingkat yang sama, jadi baris per tingkat. Tabel karena dua dimensi (tingkat × ukuran). Tanpa tombol: memulai soal lewat satu pintu di atas. |
| Bedanya dengan riwayat | Judul kembali "Riwayat di bab ini". | Sekarang pasangannya jelas: Catatan = ringkasan angka, Riwayat = daftar soal satu per satu. Nama sama dengan halaman Riwayat. |

### Profil

| Masukan | Keputusan | Alasan |
|---|---|---|
| "naik dari 4" diganti ikon | Panah naik/turun + selisih, hijau/merah; "sama" bila tidak berubah. Pembandingnya cukup sekali di subjudul bagian. | Pola kartu metrik umum (dashboard): angka besar, selisih kecil di sebelahnya. Teks pembanding tidak diulang di tiap kartu. Pembaca layar tetap dapat "naik dari minggu lalu". |
| "Hari ini sudah" membingungkan | Kartu **Hari berlatih**: 7 bulatan Senin sampai Minggu, centang bila berlatih, hari ini diberi cincin. | Pola pekan beruntun (Duolingo): dilihat sekilas, tanpa kalimat. |
| XP dan "Cara dapat XP" mengganggu kartu lain; XP perlu bisa dilihat orang | Total XP pindah ke **kepala profil** (publik) bersama Bab Mahir ke atas, Soal hitung selesai, Hari berlatih. "Cara dapat XP" jadi popover dari ikon (i). "Minggu ini" berisi XP didapat minggu ini. | Angka yang ditanyakan pengunjung ditaruh paling atas, seperti angka pengikut/koneksi di LinkedIn dan statistik di profil LeetCode. Penjelasan aturan hanya dibuka bila dicari, jadi tinggi kartu tidak berubah. |
| Daftar "Perlu dilatih" bisa memanjang dan menarik kartu radar | Tiap daftar paling banyak 3 baris + jumlah bab di judul + tautan "n bab lainnya" untuk membuka sisanya. | Tinggi tetap kira-kira setara radar apa pun datanya. Radar sudah menampilkan semua bab, jadi daftar cukup menyorot yang terpenting. |
| Hierarki daftar sama dengan judulnya | Judul kartu 19px Parkinsans tebal + "n bab"; isi baris 15px Host Grotesk biasa; tingkat 14px tebal berwarna. | Beda ukuran, jenis huruf, dan ketebalan sekaligus, supaya judul dan isi tidak terbaca setara. |
| Rekor waktu | Nama bab teks biasa, rekor tebal, rata-rata kecil abu di bawahnya, semua kolom rata kiri. | Rekor = angka utama, rata-rata = konteks. Kolom terakhir sebelumnya rata kanan sendirian. |
| Edit profil ala LinkedIn | Tautan **Edit profil** membuka dialog: foto (akun Google atau inisial), nama, nama pengguna (divalidasi), bio maks. 160 karakter dengan penghitung, kelas, dan siapa yang bisa melihat (pindahan centang "Profil publik"). Status Pribadi/Publik tampil di kepala. | Semua pengaturan identitas di satu tempat. Siluet abu menandai tempat foto Google karena mockup tidak memuat foto asli. |
| Ide representasi yang bisa dibagikan | **Bagikan profil** menampilkan pratinjau kartu yang muncul di WhatsApp/media sosial: nama, radar mini, XP, Bab Mahir ke atas, Soal hitung selesai. Bila profil pribadi, dialog menawarkan "Jadikan publik". | Pengguna melihat apa yang akan dilihat orang sebelum membagikan. |

### Disiapkan, belum dinyalakan

Saklar mockup **Fitur menyusul: lencana dan kelas** (`FITUR` di kode):
- **Lencana**: satu baris kartu (ikon garis, nama, tanggal didapat; yang belum didapat abu dengan syarat dan garis kemajuan). Pengunjung hanya melihat yang sudah didapat. Di layar sempit digeser ke samping, jadi tidak pernah ada lencana yatim.
- **Kelas**: satu baris di bawah bio, bisa disembunyikan dari Edit profil.

Keputusan pemilik yang masih terbuka: daftar dan syarat lencana, apakah radar mini dipakai di kartu bagikan, teks bio contoh.

## 12. Putaran 7 (2026-12-13): riset dulu, baru ubah

### Riset yang dipakai

| Pertanyaan | Temuan | Sumber |
|---|---|---|
| Berapa sumbu yang masih terbaca di radar? | Tidak ada angka baku. Kisaran yang disarankan 3–8 sumbu; di atas ~10–12 label berdesakan dan sumbu berdekatan sulit dibedakan. Garis yang menghubungkan titik antarkategori tidak bermakna. Untuk banyak kategori disarankan batang, tabel, atau heatmap/ubin. | [Highcharts](https://www.highcharts.com/blog/tutorials/radar-chart-explained-when-they-work-when-they-fail-and-how-to-use-them-right/), [Flourish](https://flourish.studio/blog/create-online-radar-spider-charts/), [Observable](https://observablehq.com/blog/avoid-radar-charts), [ThoughtSpot](https://www.thoughtspot.com/data-trends/data-visualization/radar-chart-guide) |
| Khan Academy menampilkan penguasaan bagaimana? | Ikon tingkat di samping tiap keterampilan, ringkasan "n dari total keterampilan Proficient". Satu penanda per keterampilan. | [Khan: mastery levels](https://support.khanacademy.org/hc/en-us/articles/115002552631) |
| Lencana: berguna atau hiasan? | Eksperimen lapangan 2 tahun (N = 1410 vs 1579): menambahkan lencana menaikkan aktivitas secara signifikan. Hamari juga mencatat bukti tentang *desain* lencana masih tipis. | [Hamari 2017](https://research.utu.fi/converis/portal/detail/Publication/27336812?lang=en_GB) |
| Bentuk lencana yang lazim | GitHub Achievements: satu lencana per jenis usaha, dengan tingkat perunggu/perak/emas. Duolingo memindahkan lencana ke satu "rak" di profil dan menambahkan rekor pribadi (XP harian tertinggi, beruntun terpanjang). | [daftar komunitas GitHub Achievements](https://github.com/topics/github-achievements), [Duolingo blog](https://blog.duolingo.com/achievement-badges) |
| Load more vs pagination vs geser | Untuk daftar kecil–sedang, tombol "Tampilkan lagi" lebih baik dari nomor halaman: target klik besar, pengguna menelusuri lebih banyak. | [NN/g](https://www.nngroup.com/articles/alternatives-pagination-listing-pages/), [Baymard via Smashing](https://smashingmagazine.com/2016/03/pagination-infinite-scrolling-load-more-buttons) |
| Kepala profil profesional | LinkedIn: foto, nama, headline, posisi dan institusi, lokasi, lalu angka koneksi. Posisi saat ini diambil dari bagian Pengalaman. | [LinkedIn Help](https://www.linkedin.com/help/billing/answer/38579), [Duke career guide](https://careerhub.students.duke.edu/resources/linkedin-guide/) |
| Kartu angka dengan pembanding | Sebut periode pembandingnya dengan kata biasa; satu pembanding per kartu; panah + warna paling dikenali; pada basis kecil, selisih absolut lebih aman dari persen. | [saasui.design](https://www.saasui.design/blog/saas-metric-kpi-card-ux-patterns), [NHS playbook](https://nhsbsa.github.io/nhsbsa-digital-playbook/data/data-visualisation/kpi-cards) |
| Legenda atau label langsung? | Legenda yang jauh dari data menurunkan pemahaman; label langsung lebih mudah selama tidak berdesakan. | [Springer 2011](https://link.springer.com/article/10.3758/s13414-011-0155-1), [EU data.europa](https://data.europa.eu/apps/data-visualisation-guide/direct-labelling) |
| Bagikan ala Strava | Strava: stiker statistik transparan untuk Instagram Stories, dan widget sematan untuk web/blog. Hanya aktivitas berprivasi "Everyone" yang bisa disematkan. | [Strava: sticker](https://support.strava.com/en-us/articles/17718841-how-do-i-share-my-strava-activity-to-instagram-stories-as-a-transparent-sticker), [Strava: widget](https://support.strava.com/hc/en-us/articles/216918527-Sharing-your-activities-with-a-Strava-Widget) |

### Keputusan

| Bagian | Keputusan | Dasar |
|---|---|---|
| Kepala profil | Urutan ala LinkedIn: foto, **nama**, **peran di institusi** (mis. "Mahasiswa di Prodi ..."), baris meta (@nama, bergabung, madzhab, kelas), lalu bio, lalu panel 4 angka bergaris pemisah. Bagikan dan Edit profil di kanan atas, sejajar nama. Status pribadi/publik dan "Lihat sebagai pengunjung" di baris kecil paling bawah (khusus pemilik). | Pengunjung pertama bertanya "siapa dia dan dari mana", baru "seberapa jauh". Madzhab dicantumkan karena kalkulator multi-madzhab: konteks penting untuk pengajar/kelas. |
| Angka kepala vs Minggu ini | Kepala = **total sejak bergabung**, publik, tanpa panah. Minggu ini = **7 hari terakhir**, hanya pemilik, tiap angka punya panah pembanding; judulnya menyebut "Panah: dibanding 7 hari sebelumnya". | Satu periode per kelompok angka; pembanding disebut dengan kata biasa. |
| Minggu ini rata | Satu kartu, 4 kolom sama lebar bergaris pemisah. Tiap kolom tiga baris yang sejajar: label, angka besar, pembanding (panah, atau titik 7 hari untuk Hari berlatih). 2×2 di layar sempit. | Mata membaca satu garis dasar; tidak ada kartu yang lebih tinggi sendiri. |
| XP | Popover memakai "+10 XP", "+5 XP", "+0 XP", "+2 XP". | Satuan dan tanda plus menjelaskan bahwa ini yang ditambahkan, bukan skor. |
| Penguasaan bab | **Radar dibuang**, diganti **peta bab**: satu ubin per bab (nomor, nama, meter, tingkat), urut kurikulum, ditaut ke halaman bab untuk pemilik. Daftar Kuat/Perlu dilatih juga dibuang. | 11 bab sudah di batas atas radar dan 15 bab jauh di atasnya. Ubin bertambah satu baris tiap ~4–5 bab, tidak pernah melebar, dan tetap menunjukkan bab mana yang lemah (warna dan kata tingkat). Pola satu penanda per keterampilan ala Khan. |
| Rekor pribadi (baru) | Tiga angka: beruntun terpanjang, soal Sulit tercepat (dengan babnya), jumlah kuis 100%. | Pola personal records Duolingo; jawaban untuk "apa lagi yang bisa dicantumkan" yang tetap terkait belajar. |
| Hasil soal hitung | Ganti 3 kolom + legenda bawah menjadi **satu baris per tingkat**: "Dasar ... 17 soal", garis porsi, lalu label langsung "● 12 tanpa petunjuk ● 3 dengan petunjuk ● 2 lihat jawaban". | Label langsung di samping warna; satuan "soal" ditulis. |
| Lencana | Di profil hanya **yang sudah didapat**, maksimal 6, bentuk ringkas (ikon bercincin + nama + tingkat). "Lihat semua lencana (10)" membuka modal: grup Sudah didapat / Belum didapat, tiap grup 4 dulu lalu "Tampilkan 4 lagi" (menambah di bawah, fokus pindah ke yang baru). Nama per jenis usaha bertingkat Perunggu/Perak/Emas: Istiqamah, Mandiri, Kilat, Teliti, Penjelajah, Penakluk 'Aul, Penuntas Radd, Penguasa Bab, Langkah Pertama, Penantang. Tanpa geser ke samping. | GitHub Achievements (tingkat), Duolingo (rak di profil), NN/g/Baymard (load more). Penantang disiapkan untuk Tantang teman. |
| Edit profil | Tambah Peran (pilihan), Kampus/pesantren/tempat kerja (teks bebas), Madzhab yang dipelajari. | Field "posisi + institusi" LinkedIn, disederhanakan. |
| Kartu bagikan | Radar mini diganti kisi ubin berwarna per bab + peran di institusi. | Konsisten dengan peta bab; tetap terbaca untuk 15 bab. |
| Halaman bab: urutan | Kembali: Menuju [tingkat] → Catatanmu di bab ini → Riwayat. | Permintaan pemilik; langkah berikutnya lebih penting dari arsip angka. |
| Halaman bab: fakta kepala | Tiga fakta yang **tidak ada di Catatanmu**: Soal berikutnya (tingkat), 5 soal terakhir (titik warna hasil + "n tanpa petunjuk"), Terakhir latihan. | Catatan = kumulatif per tingkat; kepala = keadaan sekarang (apa berikutnya, performa terbaru, jarak sejak latihan terakhir). |
| Catatanmu | Sel ditulis "**3** dari 3 soal" dan "3:39 dari 3 soal": angka tebal, satuan abu-abu. | Satuan disebut, hierarki tetap di angka. |
| Syarat naik tingkat | Titik hanya untuk target ≤ 5; di atas itu garis kemajuan + "12 / 20 soal". | Titik bisa dihitung sekilas sampai ~5; 20 titik tidak. |

### Yang sebelumnya belum didukung riset (jujur)

- Syarat angka tiap tingkat (3 soal, kuis 70/90%), nilai XP, rata-rata dari 5 soal, pilihan batas waktu 5/10/15 menit: masih asumsi.
- Kalender 12 minggu, titik 7 hari ala Duolingo, dan "Di sekitarmu minggu ini" (papan peringkat): pola dari produk lain, belum dicek risetnya. Papan peringkat terutama perlu dicek karena bisa menurunkan motivasi pelajar di posisi bawah.
- Radar di putaran sebelumnya dipilih tanpa riset; putaran ini menunjukkan itu keliru untuk 11–15 bab.

## 13. Putaran 8 (2026-12-13): profil dirombak

### Audit masalah (dari tangkapan layar pemilik)

| # | Masalah | Akibat |
|---|---|---|
| 1 | Kepala profil tiga kolom (foto, identitas, tombol) dengan bio dan baris pemilik terpisah di bawah | Mata melompat kiri-kanan-bawah; di HP tombol pindah ke baris sendiri dan terasa "rusak" |
| 2 | Madzhab tampil di profil | Itu preferensi pribadi, bukan pencapaian; pengunjung tidak butuh |
| 3 | Minggu ini: angka tanpa satuan ("59", "7"), pembanding "naik 44" tanpa satuan | Pembaca tidak tahu 59 itu soal, XP, atau persen |
| 4 | Minggu ini: baris di tiap kolom tidak sejajar, ada ruang kosong | Terlihat offset |
| 5 | Hari berlatih: 7 bulatan 24px berhuruf | Di HP jadi elemen paling besar di kartu, padahal informasi pelengkap |
| 6 | Lencana: ikon bulat + teks nama + tingkat dalam satu baris | Nama panjang ("Penakluk 'Aul Perunggu") membuat baris patah dan tidak rata |
| 7 | "Lihat semua lencana" | Terbaca "lencanaku", padahal isinya termasuk yang belum didapat |
| 8 | Radar dibuang di putaran 7 | Pemilik ingin tetap ada gambaran kemampuan sekilas, bukan hanya daftar ubin |
| 9 | Rekor waktu: satu baris per bab × 3 tingkat | Dengan 15 bab tabel jadi sangat panjang |
| 10 | Urutan bagian belum punya alasan | Pemilik meminta dicek secara psikologis dan pedagogis |

### JTBD

- **Pemilik**: "Saat membuka profilku, aku ingin tahu sekilas apakah minggu ini aku maju dan bagian mana yang masih lemah, supaya tahu harus latihan apa berikutnya."
- **Pengunjung (dosen, teman, calon rekan)**: "Saat menerima tautan profil seseorang, aku ingin tahu siapa dia dan seberapa jauh kemampuannya dalam faraidh, supaya bisa menilai atau mengajaknya belajar."

### HMW

1. Bagaimana kepala profil bisa terbaca dalam satu arah (atas ke bawah) di HP dan desktop, seperti media sosial yang sudah dikenal?
2. Bagaimana setiap angka langsung menjawab "angka apa ini" tanpa perlu membaca keterangan?
3. Bagaimana menampilkan kemampuan secara sekilas (radar) tanpa jadi tak terbaca ketika bab bertambah sampai 15?
4. Bagaimana lencana terlihat seperti benda yang layak dikumpulkan, tetap rapi berapa pun panjang namanya, dan tetap bisa dijelaskan di HP yang tidak punya hover?
5. Bagaimana rekor waktu 15 bab × 3 tingkat tetap pendek?
6. Bagaimana tautan ke daftar lencana jujur bahwa isinya termasuk yang belum didapat?

### Riset tambahan putaran ini

| Pertanyaan | Temuan | Sumber |
|---|---|---|
| Tooltip untuk info lencana? | Tooltip hanya untuk info tambahan, bukan satu-satunya jalan; di layar sentuh tidak ada hover. Info penting harus bisa dibuka dengan ketuk. | [NN/g: Tooltip guidelines](https://www.nngroup.com/articles/tooltip-guidelines/) |
| Isi rincian lencana | Lencana digital yang baik membawa **kriteria** (syarat), **bukti** (apa yang sudah dilakukan), dan penerbit. | [Open Badges 3.0 (1EdTech)](https://www.imsglobal.org/spec/ob/v3p0/) |
| Kemajuan menuju lencana | Pola "X dari Y" dan bilah kemajuan untuk pencapaian yang belum selesai. | [Steam: achievement progress](https://partner.steamgames.com/doc/features/achievements) |
| Bahaya lencana | Hadiah yang terlalu banyak dan terlalu mudah bisa menggeser motivasi dari belajar ke mengumpulkan (overjustification). Lencana berbasis kinerja nyata dan jumlahnya sedikit lebih aman. | [Deci, Koestner, Ryan 1999](https://doi.org/10.1037/0033-2909.125.6.627), [Hamari 2017](https://doi.org/10.1016/j.chb.2015.03.036) |
| Radar | Tetap terbaca sampai ~6–8 sumbu; di atas ~10 berdesakan (riset putaran 7). | Lihat bagian 12 |
| Kepala, KPI, label langsung, load more | Lihat tabel riset bagian 12 | |

### Keputusan

| Bagian | Keputusan | Dasar |
|---|---|---|
| Kepala profil | Foto besar di kiri (atas di HP), lalu **satu kolom**: nama, peran di institusi, meta (@nama · bergabung · kelas), bio, lalu baris aksi (Bagikan profil, Edit profil, Lihat sebagai pengunjung, status). Panel angka di bawah garis tipis, tanpa kotak. | HMW 1. Pola LinkedIn/GitHub: semua teks identitas di satu kolom, aksi setelah bio. |
| Madzhab | Dihapus dari profil dan dari Edit profil. | Permintaan pemilik: preferensi pribadi. Pilihan madzhab tetap di kalkulator. |
| Satuan di angka | Satuan menempel pada angka: "291 XP", "2/11 bab", "27 soal hitung", "32 hari". Minggu ini: "7 soal", "67 %", "59 XP", "6 dari 7 hari". Pembanding juga bersatuan: "↑ 3 soal", "↑ 42 poin", "↑ 44 XP"; arahkan kursor untuk melihat angka minggu lalu. | HMW 2. Pola kartu KPI: satuan dan periode disebut. Persen dibandingkan dalam "poin" supaya tidak tertukar dengan persen perubahan. |
| Minggu ini sejajar | Tiap kolom tiga baris tetap: label, angka, pembanding. Di HP berubah jadi daftar: label dan pembanding di kiri, angka besar rata kanan. | Masalah 4 dan 5. |
| Hari berlatih | Tujuh kotak kecil 14px tanpa huruf (nama hari di title); hari ini diberi cincin. | Masalah 5: pelengkap, bukan pusat perhatian. |
| Penguasaan: dua mode | **Per kelompok** (bawaan): radar 6 sumbu + daftar kelompok dengan bab di dalamnya. **Per bab**: ubin per bab (putaran 7). Pilihan lewat sakelar kecil. | HMW 3. Radar tetap ada (permintaan pemilik) tapi sumbunya kelompok, jadi tetap 6 walau bab jadi 15. Mode per bab untuk yang ingin rinci. |
| Lencana bergambar | Segi enam berbingkai logam (perunggu/perak/emas), isi berwarna khas per jenis, ikon putih, pita dengan angka romawi tingkat. Belum didapat = abu-abu. Di profil hanya gambar (tanpa teks), maks 8; nama + tingkat muncul saat diarahkan/difokus; **ketuk membuka rincian**. | HMW 4. Gambar tanpa teks tidak bisa patah. Tooltip hanya tambahan (NN/g); rincian lewat modal supaya jalan di HP. |
| Rincian lencana | Kriteria tiap tingkat, "Yang sudah kamu lakukan", tangga 3 tingkat, bilah "6 / 20 menuju Emas", tanggal didapat. | Kriteria + bukti (Open Badges), "X dari Y" (Steam). |
| Kaki lencana | Bilah kecil + "**7** dari 10 lencana didapat" + tautan "Lihat semua, termasuk yang belum didapat" (pengunjung: "Lihat daftar lencana"). Modal berjudul "Semua lencana". | HMW 6 dan masalah 7. |
| Rekor waktu | Satu tingkat sekali tampil (sakelar Dasar/Menengah/Sulit), 3 bab dulu, lalu "Tampilkan n bab lagi". | HMW 5. 15 bab × 3 tingkat jadi paling banyak 3 baris saat pertama dibuka. |
| Urutan bagian | Kepala (siapa) → Minggu ini (pemilik: bagaimana kabarku sekarang) → Penguasaan (apa yang dikuasai) → Lencana (apa yang diraih) → Rekor (seberapa cepat dan rapi) → Hasil soal hitung + Hari berlatih (seberapa rajin, rincian) → Di sekitarmu (pemilik) paling akhir. | Dari ringkas ke rinci (*overview first, details on demand*). Umpan balik diri sendiri lebih dulu dari perbandingan sosial: perbandingan dengan orang lain di akhir supaya tidak jadi bingkai pertama (lihat catatan papan peringkat di bagian 12). |

### ASUMSI yang perlu dikonfirmasi pemilik

- **Pengelompokan bab untuk radar**: Dasar-dasar (Tirkah, Ahli waris) · Furudh dan ashabah · Hajb · Hisab (Asal masalah, 'Aul dan radd) · Kasus khusus (Kakek, Kasus bernama, Haml dkk.) · Munasakhat. Nilai kelompok = rata-rata tingkat bab di dalamnya, dibulatkan ke bawah.
- Jumlah awal rekor waktu (3 bab) dan lencana di profil (8): dipilih supaya pendek di HP, belum diuji.
- Warna isi tiap lencana dan nama lencana: usulan, bebas diganti.

## 14. Putaran 9 (2026-12-13): profil dipoles

| Masalah | Keputusan |
|---|---|
| Kepala masih ramai | Angka total di kepala dihapus (sudah ada di Minggu ini dan bagian bawah). Status publik/pribadi digabung ke baris meta, bukan elemen terpisah. Urutan: nama, @nama pengguna + panggilan, peran, bio, meta, aksi. |
| Nama lengkap, panggilan, dan nama pengguna tertukar | Tiga peran jelas: **nama lengkap** = judul besar (juga di sertifikat); **@nama pengguna** = alamat unik, tampil dalam blok huruf monospace seperti GitHub/X; **nama panggilan** = untuk sapaan ("Dipanggil Aisyah"). Form Edit profil menjelaskan pemakaian tiap nama di bawah isiannya. |
| Titik hari tanpa nama hari | Huruf S S R K J S M di bawah tiap titik; hari ini ditebalkan. |
| Radar terlalu besar di HP | Lebar maksimal 320px di HP; viewBox dilebarkan supaya label panjang tidak terpotong. |
| Modal lencana kurang hidup | Panggung berwarna isi lencana dengan sinar berputar pelan (mati bila pengguna memilih kurangi gerak), lencana muncul dengan animasi singkat, chip tingkat. Bukti ("yang sudah kamu lakukan") jadi angka besar + bilah. Kriteria dan tangga digabung jadi satu daftar bertingkat: Didapat (tanggal) / n lagi / Terkunci. Fokus pindah ke judul, bukan ke tautan "Semua lencana". |

### Usulan pengelompokan radar (pilih lewat panel mockup "Kelompok radar")
| Usulan | Sumbu | Dasar pemikiran |
|---|---|---|
| A. 6 tema materi | Dasar-dasar, Furudh dan ashabah, Hajb, Hisab, Kasus khusus, Munasakhat | Mengikuti tema bab. |
| B. 5 langkah menghitung | Mengenal ahli waris, Menyaring (hajb), Membagi bagian, Menghitung angka, Kasus lanjutan | Mengikuti urutan kerja pipeline (bab 00.2): orang tahu di langkah mana ia lemah. |
| C. 4 jenis kemampuan | Memahami konsep, Menentukan bagian, Menghitung, Kasus khusus | Paling ringkas; mirip pembagian ranah kognitif (paham, menerapkan, menganalisis). |
| D. 8 sumbu rinci | Dasar-dasar, Furudh, Ashabah, Hajb, Hisab, Kakek, Munasakhat, Kasus khusus | Paling dekat ke per bab, masih di bawah batas ~8 sumbu. |

ASUMSI: belum ada yang diuji ke pengguna; pemilik memilih satu, sisanya dihapus.

### Urutan bagian profil (tetap)
Identitas, Minggu ini, Penguasaan, Lencana, Rekor, Hasil + hari berlatih, Di sekitarmu. Dari yang paling sering dicari (kemajuan terbaru) ke yang rinci; perbandingan sosial terakhir agar tidak jadi kesan pertama (Festinger 1954, teori perbandingan sosial; efek negatif perbandingan ke atas pada motivasi belajar).

## 15. Putaran 10 (2026-12-13): kelompok radar B, pencapaian naik, tata identitas

- **Radar**: pemilik memilih usulan B (5 langkah menghitung). Usulan A, C, D dihapus dari kode.
- **Urutan baru** (usul pemilik): Identitas, Minggu ini (pemilik), **Pencapaian** (Lencana + Rekor pribadi sebaris di laptop, bertumpuk di HP), Penguasaan + Rekor waktu, Hasil + Hari berlatih, Di sekitarmu.
  Dasar: bagian yang membanggakan (lencana, rekor) adalah alasan orang membagikan profil, dan pengunjung menilai profil dari layar pertama. Minggu ini tetap paling atas untuk pemilik karena jawab "aku sedang di mana". Rekor waktu pindah ke bawah Penguasaan karena ia tabel rinci per bab.
  Bila lencana mati (fitur menyusul), Rekor pribadi kembali melebar tiga kolom.
- **Tata identitas**, tiga usulan di panel mockup (ASUMSI, belum diuji):
  1. Satu kolom: fakta (bergabung, kelas, status) berikon di bawah bio.
  2. Fakta di samping: panel "tentang" di kanan, pola sidebar GitHub/LinkedIn. Teks utama lebih pendek.
  3. Rata tengah: foto di tengah, fakta jadi chip; pola profil aplikasi belajar seluler.
  Di HP ketiganya menjadi satu kolom; tata 2 tetap memakai panel.

## 16. Putaran 11 (2026-12-13): julukan, kepala rata tengah

- **Nama panggilan diganti julukan** (koreksi pemilik): nama bebas ala game ("SayurJengkol"), bukan nama sapaan. Tampil di kepala profil (ikon piala) dan **menggantikan nama di papan peringkat** "Di sekitarmu"; nama lengkap tidak ikut tampil di sana (lebih aman untuk privasi). Bila kosong, papan memakai @nama pengguna.
  Tiga nama: nama lengkap (judul profil, sertifikat), @nama pengguna (alamat unik), julukan (papan peringkat, tantangan).
- **Tata identitas rata tengah** dipilih pemilik; tata 1 dan 2 dihapus dari kode. Fakta (bergabung, kelas, status) tampil sebagai chip.
