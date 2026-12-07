# Blueprint naskah jurnal: ARIF Waris

Tanggal: 2026-12-08 · Status: konsep, belum ada naskah · Riset pustaka: penelusuran web 2026-12-08 (perlu dibaca utuh sebelum dikutip)

**Judul (pilihan pemilik)**
*ARIF Waris: A Multi-Representation Web Platform for Islamic Inheritance (Faraidh) as an Interactive Digital Laboratory*

ARIF = Aplikasi Representasi Ilmu Faraidh. "Representasi" berarti satu kasus waris disajikan dalam banyak
bentuk yang saling terhubung: hitungan, penjelasan, silsilah, perbandingan madzhab, dan latihan.

---

## 1. Positioning

**Satu kalimat.** ARIF Waris bukan kalkulator waris. ARIF Waris adalah *laboratorium*: satu mesin hitung
yang eksak dan bisa ditelusuri ke sumber fikih, lalu menampilkan hasilnya dalam lima representasi yang
dijamin konsisten karena semuanya diturunkan dari satu jejak keputusan yang sama.

**Melawan apa.** Ada tiga jenis solusi yang sudah ada. ARIF berdiri di tengahnya:

| Jenis | Contoh | Kekuatan | Yang kurang |
|---|---|---|---|
| Kalkulator web/Android lokal | JOIN 2017, JURIKOM 2019, Satya Informatika 2024, i-Waris 2025 | Mudah dipakai | Satu pendapat, hasil berupa angka saja, kasus khusus terbatas, tidak bisa diperiksa |
| Formalisasi/algoritma | Al-Kharaj 2026 (kerangka modular), Abdelwahab 2026 (model-teoretik) | Ketat secara teori | Berhenti di pseudocode atau teorema, tanpa produk, tanpa pengguna, tanpa pendidikan |
| LLM untuk waris | Bouchekif dkk. 2025, MAWARITH 2026, Fanar-Sadiq 2026 | Bisa menerima bahasa alami | Sering salah di 'aul, radd, dan hitungan; tidak deterministik |

**Posisi ARIF:** ketat seperti formalisasi, bisa dipakai seperti kalkulator, dan menjelaskan seperti guru.
AI (AMIN) hanya pintu masuk bahasa alami di depan mesin. Angkanya tetap dari mesin, bukan dari LLM.
Literatur LLM sendiri menunjukkan mengapa pembagian kerja ini perlu.

**Pembaca sasaran.** Pengembang edukasi Islam, peneliti *computational fiqh*, dosen dan mahasiswa hukum keluarga Islam.

---

## 2. Masalah dan celah penelitian

1. **Kalkulator yang ada tidak bisa diperiksa.** Pengguna mendapat angka, tetapi tidak tahu alasan dan
   rujukannya. Untuk hukum yang khilafnya nyata, ini masalah kepercayaan.
2. **Hampir semuanya satu pendapat.** Kalkulator komersial mengklaim mendukung empat madzhab, tetapi tidak
   ada rincian perbedaannya dan tidak ada yang memverifikasi. Di literatur, Fanar-Sadiq memang mengeluarkan
   distribusi paralel per madzhab, tetapi hanya sebagai komponen sistem tanya-jawab, bukan alat belajar.
3. **Formalisasi tidak sampai ke pengguna.** Makalah 2026 sudah membuktikan waris bisa diformalkan, tetapi
   belum ada yang menjembatani formalisasi dengan pembelajaran.
4. **LLM belum bisa diandalkan.** MAWARITH dan QIAS 2026 melaporkan kesalahan sistematis pada alokasi bagian,
   'aul, dan radd.
5. **Media belajar faraidh masih satu bentuk.** Kebanyakan berupa video atau kalkulator untuk tingkat MA.
   Teori representasi ganda (Ainsworth, DeFT) belum pernah dipakai untuk merancang alat belajar faraidh.

**Celah:** belum ada platform yang menggabungkan (a) mesin hitung eksak dan bisa diaudit, (b) multi-madzhab
dengan asal-usul tiap perbedaan, dan (c) banyak representasi yang dirancang dengan teori pembelajaran.

---

## 3. Novelty (inti naskah)

Klaim disusun dari yang paling kuat. Tiga klaim pertama harus muncul di abstrak.

### N1. Representasi yang diturunkan dari jejak (*trace-derived multi-representation*), klaim utama
Semua representasi (tabel hitungan, narasi langkah, silsilah, perbandingan madzhab, soal latihan) dibuat
dari satu `LangkahJejak` terstruktur yang dipancarkan mesin. Akibatnya:
- konsistensi antar-representasi **dijamin oleh konstruksi**, bukan dicek manual;
- teori DeFT menyebut representasi ganda sering gagal karena pelajar tidak bisa menghubungkannya.
  Di ARIF, tiap angka bisa ditelusuri ke orang, keputusan, dan rujukannya di semua tampilan.

Sejauh penelusuran ini, belum ada sistem faraidh yang memisahkan "keputusan" (data) dari "penjelasan" (teks)
seperti ini, juga tidak di makalah algoritmik 2026.

### N2. Multi-madzhab sebagai *overlay* dengan asal-usul per titik khilaf
Default Syafi'i diverifikasi ke teks primer. Hanbali, Hanafi, dan Maliki ditulis sebagai *overlay*: hanya
titik yang berbeda, masing-masing satu baris di matriks khilaf (±130 baris) beserta status sumbernya
(`primer`/`sekunder`). Hasil per madzhab bisa dibandingkan berdampingan, dan perbedaannya bisa ditunjuk ke
baris matriks. Pembeda dari Fanar-Sadiq: perbedaannya terdokumentasi dan bisa diaudit, bukan hanya keluaran paralel.

### N3. Eksak, deterministik, dan bisa diaudit
- Pecahan berbasis `bigint`, tanpa `number` di jalur hitung, uang dalam satuan terkecil, selisih pembulatan dilaporkan.
- Pipeline delapan tahap (tirkah → mawani' → hajb → furudh/ashabah → ashl → 'aul/radd → tashih → nominal),
  tiap tahap fungsi murni yang diuji sendiri.
- Invarian fikih jadi assertion (mis. 'aul hanya 6→7..10, 12→13/15/17, 24→27).
- Tiap cabang kode diberi anotasi rujukan `[Rxx-y]` ke basis pengetahuan.
- Aturan yang tidak ada di KB menghasilkan `TIDAK_DIDUKUNG`/`PERLU_INPUT`. Mesin tidak menebak.

### N4. Laboratorium: bisa dimanipulasi, dengan mesin sebagai kunci jawaban (pendukung)
Pengguna mengubah keadaan ahli waris dan melihat semua angka berubah. Bank soal ±1,18 juta kasus dibangkitkan
dan dikunci oleh mesin yang sama, sehingga latihan tidak terbatas dan selalu benar.

### Yang TIDAK boleh diklaim
- "Pertama di dunia". Tulis "sejauh penelusuran kami".
- Keunggulan AI/AMIN. Masih dalam pengembangan, masukkan ke *future work*.
- KHI sebagai kalkulator. KHI hanya panel informasi pembanding.
- Kebenaran fikih [HNB]/[HNF]/[MLK] setara [SYF]. Sebut sumbernya sekunder.
- Efektivitas pembelajaran, kecuali sudah ada uji pengguna (lihat bagian 5).

---

## 4. Kontribusi (untuk akhir bab Pendahuluan)

1. Arsitektur mesin faraidh deterministik dengan jejak keputusan terstruktur dan rujukan per keputusan.
2. Model *overlay* multi-madzhab dengan matriks khilaf yang bisa ditelusuri.
3. Rancangan lima representasi yang diturunkan dari jejak, dipetakan ke kerangka DeFT.
4. Evaluasi: kebenaran hitung pada kasus baku dan benchmark publik, serta uji pengguna.

**Pertanyaan penelitian**
- RQ1. Seberapa benar mesin pada kasus baku literatur dan benchmark publik dibanding kalkulator lain dan LLM?
- RQ2. Apakah representasi yang diturunkan dari jejak tetap konsisten untuk semua kasus uji?
- RQ3. Bagaimana kebergunaan platform dan pengaruhnya terhadap pemahaman faraidh pengguna?

---

## 5. Metode dan evaluasi

| Evaluasi | Cara | Status | Bobot ke reviewer |
|---|---|---|---|
| E1. Kebenaran, kasus baku | Regression suite bab 16 KB + kasus klasik (umariyyah, musyarakah, akdariyyah, dll.) | Sudah ada (±260 berkas uji) | Wajib |
| E2. Kebenaran, benchmark publik | Jalankan mesin pada subset MAWARITH (12.500 kasus, GitHub) yang sesuai [SYF]; bandingkan dengan skor LLM yang dilaporkan | **Belum**, perlu adaptor input | **Paling menaikkan kelas jurnal** |
| E3. Konsistensi representasi | Property test: Σ saham = tashih, angka di tabel = narasi = silsilah, untuk kasus acak dari bank soal | Sebagian sudah (invarian) | Menguatkan N1 |
| E4. Kebergunaan | SUS, 20–30 responden (mahasiswa HKI/santri + umum) | Belum | Wajib untuk jurnal informatika/edukasi |
| E5. Pemahaman | Pre-test/post-test, idealnya kelompok kontrol (kalkulator biasa vs ARIF) | Belum | Wajib kalau mengklaim manfaat belajar |
| E6. Validasi ahli | Uji isi oleh 2–3 dosen faraidh | Belum | Menjawab keraguan reviewer syariah |

Catatan E2: periksa dulu madzhab acuan MAWARITH. Kalau tidak sepenuhnya Syafi'i, pakai hanya kasus yang
hasilnya sama di semua madzhab, atau pakai overlay yang sesuai, dan laporkan kasus yang dikecualikan.

---

## 6. Kerangka naskah (IMRaD, ±6.000–8.000 kata)

1. **Introduction.** Waris = hukum yang kompleks dan rawan khilaf → kalkulator tidak bisa diperiksa, LLM
   tidak andal, media belajar satu bentuk → celah → kontribusi 1–4.
2. **Related work.** Lima kelompok: kalkulator lokal, formalisasi 2026, LLM dan benchmark, multi-madzhab,
   representasi ganda dan *virtual lab*. Tutup dengan tabel perbandingan fitur (bagian 1).
3. **System design.**
   3.1 Basis pengetahuan dan anotasi rujukan · 3.2 Pipeline delapan tahap dan invarian ·
   3.3 Aritmetika eksak · 3.4 Overlay madzhab · 3.5 Jejak dan lima representasi (diagram DeFT) ·
   3.6 Bank soal dari mesin.
4. **Evaluation.** E1–E6 sesuai yang tersedia.
5. **Discussion.** Batasan: verifikasi primer baru [SYF], dzawil arham dan haml terbatas, KHI hanya
   informasi. Ancaman validitas.
6. **Conclusion and future work.** AMIN (bahasa alami → graf keluarga → mesin), fitur kelas.

**Gambar yang wajib ada:** arsitektur pipeline; satu kasus yang sama dalam lima representasi; tabel
perbandingan fitur; diagram matriks khilaf → overlay.

---

## 7. Draf abstrak (EN, ±200 kata, angka berkurung = isi setelah evaluasi)

> Islamic inheritance (faraidh) calculators help users get numbers but rarely show why, usually follow a
> single school of law, and cannot be audited. Large language models, meanwhile, still fail on core
> mechanisms such as 'awl and radd. We present ARIF Waris, a web platform that treats faraidh as an
> interactive digital laboratory. At its core is a deterministic engine that computes shares with exact
> rational arithmetic in an eight-stage pipeline, enforces juristic invariants as assertions, and
> annotates every decision with a reference to a curated knowledge base. The Shafi'i ruleset is the
> verified default; Hanbali, Hanafi, and Maliki rulings are layered as overlays, each traceable to a row of
> a disagreement matrix. Every decision is emitted as a structured trace, from which five synchronized
> representations are derived: a calculation table, a step-by-step narrative, a family tree, a cross-school
> comparison, and generated practice problems. Grounded in the DeFT framework for multiple representations,
> this design guarantees consistency across views by construction. The engine reproduced [all N] classical
> cases and achieved [X%] on [a subset of] the MAWARITH benchmark, compared with [Y%] reported for LLMs. A
> usability study with [n] participants yielded a SUS score of [S], and [learning gain]. We discuss
> limitations and an AI front-end that maps natural-language stories to the engine.

---

## 8. Target jurnal dan potensi SINTA

Peringkat di bawah dari halaman jurnal/pustaka kampus. **Cek ulang di sinta.kemdiktisaintek.go.id sebelum submit**,
karena peringkat berubah tiap siklus akreditasi.

| Jalur | Jurnal | Peringkat (sumber web) | Kecocokan |
|---|---|---|---|
| Informatika | JOIN (Jurnal Online Informatika), UIN SGD | S2 (SK 2019, perlu cek) | Sangat cocok: pernah memuat kalkulator waris 2017, jadi ARIF bisa diposisikan sebagai lompatan dari karya di jurnal yang sama |
| Informatika | Jurnal RESTI | S2 | Cocok kalau E2 kuat |
| Informatika | Register (Jurnal Ilmiah Teknologi Sistem Informasi) | S1 (perlu cek) | Butuh E2 + E4/E5 lengkap, bahasa Inggris |
| Hukum Islam | Samarah (UIN Ar-Raniry) | S1, Scopus | Hanya kalau naskah dibingkai sebagai formalisasi khilaf, bukan rekayasa |
| Hukum Islam | Al-Ahwal (UIN Suka) | S1 (sejak 2023) | Sama dengan Samarah |
| Pendidikan | Jurnal teknologi pendidikan/PAI | belum ditelusuri | Kalau E5 jadi fokus utama |

**Perkiraan realistis** (bukan janji, tergantung evaluasi dan kualitas tulisan):

| Kelengkapan evaluasi | Potensi |
|---|---|
| E1 + E3 + demo saja | SINTA 3–4 |
| E1 + E3 + E4 (SUS) + E6 | **SINTA 2**, target utama: JOIN atau RESTI |
| Semua di atas + E2 (MAWARITH) + E5, berbahasa Inggris | SINTA 1 / Scopus Q3–Q4 |

Rekomendasi: bidik **SINTA 2 di jalur informatika (JOIN)** dulu. E2 adalah investasi tunggal yang paling
menaikkan kelas, karena memberi angka pembanding langsung terhadap LLM, topik yang sedang ramai di 2026.

---

## 9. Risiko dan persiapan

- **Kebaruan bergerak cepat.** Ada tiga makalah komputasi fikih/waris di arXiv dalam setengah tahun terakhir
  (Abdelwahab 2026, MAWARITH 2026, Fanar-Sadiq 2026). Baca utuh dan kutip; posisikan ARIF sebagai pelengkap
  (produk + pendidikan + audit), bukan pesaing teorema.
- **Reviewer syariah** akan bertanya sumber. Jawab dengan anotasi `[Rxx-y]`, status primer/sekunder, dan E6.
- **Reviewer informatika** akan bertanya "apa bedanya dengan kalkulator 2017?". Jawab dengan tabel fitur dan E2.
- **Etika uji pengguna:** persetujuan responden; data anonim.
- **Satu naskah, satu klaim utama.** Kalau terlalu panjang, pecah: naskah A (mesin + E1/E2, jurnal informatika),
  naskah B (representasi + E4/E5, jurnal pendidikan).

---

## 10. Pustaka awal (hasil penelusuran, baca utuh sebelum dikutip)

**Kalkulator lokal**
- Minarni dkk. 2017, aplikasi waris web *forward chaining*, JOIN. https://join.if.uinsgd.ac.id/index.php/join/article/download/v2i210/80/400
- Zufria & Azhari 2017, aplikasi faroidh berbasis web, Query UINSU. https://jurnal.uinsu.ac.id/index.php/query/article/download/659/469
- Harmen dkk. 2019, JURIKOM 6(5). https://garuda.kemdiktisaintek.go.id/documents/detail/1675108
- Aplikasi waris CodeIgniter 4, Jurnal Satya Informatika 9(1) 2024. https://ojs-teknik.usni.ac.id/index.php/jsk/article/download/634/489/605
- i-Waris di MA, Tarbawiyah 9(2) 2025. https://e-journal.metrouniv.ac.id/tarbawiyah/article/download/11331/4995

**Formalisasi dan algoritma**
- Hantanty dkk. 2026, *A Modular Algorithmic Framework for Islamic Inheritance*, Al-Kharaj 8(1). https://ejournal.iainpalopo.ac.id/index.php/alkharaj/article/view/9731
- Abdelwahab 2026, *A Model-Theoretic Formalization of Al-Khwārizmī's ʿilm al-farāʾiḍ*, arXiv:2610.33629. https://arxiv.org/abs/2610.33629
- *Theoretical Foundations of Computational Islamic Jurisprudence*, arXiv:2611.18593. https://arxiv.org/pdf/2611.18593
- Akkila & Abu Naser 2016, sistem pakar waris (ditemukan sebagai kutipan, belum dibaca)

**LLM dan benchmark**
- Bouchekif dkk. 2025, *Assessing LLMs on Islamic Legal Reasoning*, arXiv:2509.01081. https://arxiv.org/abs/2509.01081
- MAWARITH 2026, arXiv:2603.07539 (12.500 kasus, solusi bertahap, metrik MIR-E). https://arxiv.org/abs/2603.07539
- *Benchmarking LLMs in Arabic Islamic Inheritance Cases*, arXiv:2508.15796. https://arxiv.org/abs/2508.15796
- Fanar-Sadiq 2026, ACL Industry (distribusi paralel per madzhab). https://aclanthology.org/2026.acl-industry.109.pdf

**Representasi ganda**
- Ainsworth 2006, *DeFT: A conceptual framework for considering learning with multiple representations*, Learning and Instruction. https://nottingham-repository.worktribe.com/output/23577631/deft-a-conceptual-framework-for-considering-learning-with-multiple-representations
- Van Labeke & Ainsworth, *Applying the DeFT Framework to the Design of Multi-Representational Instructional Simulations*. https://oro.open.ac.uk/34586

**Jurnal sasaran**
- JOIN, About. https://join.if.uinsgd.ac.id/index.php/join/about
- Daftar jurnal (RESTI S2, Register S1), Perpustakaan Ciputra. https://www.ciputra.ac.id/library/information-system-for-business-2/
- Samarah. https://jurnal.ar-raniry.ac.id/index.php/samarah
- Al-Ahwal. https://ejournal.uin-suka.ac.id/syariah/Ahwal/about
