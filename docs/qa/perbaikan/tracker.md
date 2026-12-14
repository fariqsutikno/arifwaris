# Pelacak perbaikan QA v2

Sumber temuan: `docs/qa/laporan-qa-v2.md` (cari ID-nya untuk langkah memunculkan, saran, dan bukti). Cara kerja: `docs/qa/perbaikan/PROMPT-sonnet.md`.

**Status:** `[ ]` belum · `[~]` sedang dikerjakan (sesi terhenti di tengah) · `[x]` selesai · `[!]` butuh keputusan Opus/pemilik dulu · `[p]` ditunda (halaman depan Latihan sedang didesain ulang) · `[o]` dikerjakan pemilik, bukan agen

**Tanda:** 🧠 = menyentuh fikih atau teks hukum. Di gelombang 1/1b (status `[!]`): tunggu baris `Keputusan:` diisi Opus. Di gelombang 2–5: Sonnet boleh mengerjakan bagian tampilan/kode; begitu perlu mengubah aturan, angka hasil, atau kalimat hukum, ubah status jadi `[!]`, tulis pertanyaannya di `Keputusan:`, lanjut tugas berikutnya · 👤 = milik pemilik · ⏸ pada ID = halaman depan Latihan, lewati ID itu

Format baris selesai: `- [x] Txxx ... — commit abc1234 · cek: #/rute langkah singkat`


## Gelombang 1: buntu, data salah, celah

- [x] T001 Simpul pohon di wizard bisa diketuk — LAB-079 — commit f740c006 · cek: #/hitung jalan Belajar, langkah 3: ketuk simpul pohon membuka menu
  Petunjuk: komponen.css:1206 .pratinjau-isi{pointer-events:none}
- [x] T002 Kartu 'Saudara laki-laki kakek' tidak buntu: satu sumber daftar bagian — LAB-001, LAB-087 — commit a0d85675 · cek: #/hitung langkah 3, kakek dari ayah wafat: kartu saudara kakek kini punya Ya/Tidak
  Petunjuk: KanvasKeluarga.tsx:34 BAGIAN_YA_TIDAK vs isianBagian.ts:17
- [x] T003 Orang berstatus 'Belum tahu' tidak lolos diam-diam ke Periksa — LAB-002 — commit 9857dbc6 · cek: #/hitung langkah 3, tandai orang Belum tahu: catatan kartu kini jujur; Periksa: keterangan tidak lagi menjanjikan kemungkinan
- [x] T004 Nominal harta tidak jadi ×100 — LAB-003 — commit 232f9282 · cek: #/hitung langkah 2 (Harta): tempel "Rp 1.500.000,00" jadi 1.500.000; ketik "1,5" atau "-5" muncul pesan, angka tak berubah; modal Ubah harta di Hasil sama
  Petunjuk: IsianUang.tsx:51; juga modal 'Ubah harta' di Hasil
- [x] T005 Hapus kasus tidak hidup lagi — LAB-010 — commit ef71851f · cek: hero Lanjutkan/Beranda → #/riwayat → Hapus kasus itu → Beranda dan #/hitung tidak menawarkannya lagi (hapusKasus membersihkan arif-waris:kasus dan memancarkan peristiwa; Aplikasi meresetnya)
  Akar: kasus yang dihapus dari Kasusmu masih ada di state memori Aplikasi (`kasus`) dan di localStorage `arif-waris:kasus`, jadi hero Lanjutkan/Beranda (`kasusTerakhir = kasus ?? muatLokal()`, Aplikasi.tsx:163) menawarkannya lagi. Perbaikan: `hapusKasus` (kasusmu.ts) kosongkan `arif-waris:kasus` bila isinya sama dengan kasus yang dihapus, dan Aplikasi mereset state bila `keJson(kasus)` sama (prop `saatHapus` ke HalamanRiwayat/AwalHitung → DaftarKasus → BerkasKasus). Hunk Aplikasi tidak menimpa perubahan branch latihan.
- [x] T006 Kasus hilang tanpa kabar saat penyimpanan penuh — LAB-094 — commit d92c465c · cek: di konsol `Storage.prototype.setItem=()=>{throw new DOMException('x','QuotaExceededError')}` lalu ubah isian di #/hitung: spanduk 'Penyimpanan ... penuh' muncul
- [x] T007 Anggota hilang/ganda tanpa kabar di wizard — LAB-098, LAB-099 — commit 9fed18a1 · cek: #/hasil → Ubah jumlah pada peran yang anggotanya sudah diberi nama: tombol − membuka 'Hapus {nama}?'. Wizard kanvas langkah 3 (PenghitungOrang) sudah hanya membuang baris kosong. LAB-099 tidak terjadi: satu Simpan 'Tambah mertua…' memang menambah Paman + 3 penghubung (3→7), 10 klik beruntun hasilnya sama (idempoten). Tambahan (keputusan pemilik 2026-12-14): anak maksimal 30 per peran (ANAK_LK/ANAK_PR) lewat MAKS_ANAK + batasJumlah di checklist.ts (commit 4227b3e2); + dinonaktifkan di Ubah jumlah dengan teks diksi hitung.batas_anak, penghitung wizard menampilkan teks itu bila diklik di batas
- [x] T008 Alamat kasus B menampilkan kasus A — LAB-102 — commit 4227b3e2 (hash saat render dipakai efek pemulihan; ef71851f memuat uji) · cek: #/riwayat → buka kasus A lalu ubah hash ke #/hitung/B: tetap B dan memuat B
  AKAR TERBUKTI (tes gagal direproduksi, tersimpan di scratchpad `lab102.test.tsx`): di Aplikasi.tsx, efek sinkron URL (`tautanKasus(idSesi…)` → `history.replaceState`, ±baris 166) berjalan dalam commit yang sama dengan efek `idKasusDiUrl` (±baris 183) saat pindah dari #/riwayat ke #/hitung/B. Karena idSesi masih A, hash ditimpa ke #/hitung/A; efek kedua lalu membaca `window.location.hash` lewat `pulihDariUrl` (sudah A) sehingga memuat A. Perbaikan: (1) efek sinkron URL lewati bila `idKasusDiUrl && idKasusDiUrl !== idSesi`; (2) `pulihDariUrl` memakai id dari rute (`idKasusDiUrl`), bukan membaca ulang hash. Tambahkan tes lab102 ke __tests__.  
  Petunjuk: pakai superpowers:systematic-debugging
- [x] T009 Panah 'menghalangi' di Langkah demi langkah selalu kosong — HSL-174   — commit 1b367e2c · cek: Hasil kasus ayah+ibu+2 saudara kandung → Langkah demi langkah → tahap "Siapa yang mewarisi": label "menghalangi" dan panah di pohon
  Petunjuk: LangkahDemiLangkah.tsx:72 panah: []
- [x] T010 Sembunyikan nominal jebol di sinema dan suara — HSL-055 — commit 990c29e5 · cek: #/hasil → Sembunyikan nominal → Langkah demi langkah (Teks, Sinema, Tampilkan semua): tak ada 'RpNN', narasi memakai 'sejumlah itu', suara tak mengucapkan angka
- [x] T011 Narasi sinema harta sebagian (keputusan pemilik sudah ada di laporan) — HSL-050   — commit ded361df · cek: #/hasil kasus dengan 'Sudah ada yang menerima sebagian?' terisi → Langkah demi langkah → tahap 'Sisa bagian setelah penerimaan di muka': tak ada kalimat 'dihitung dari sisanya', ada baris sisa hak per orang
  Petunjuk: teks lewat diksi, bukan hardcode
- [x] T012 Dialog Kasusmu tak terjangkau di 390 — VIS-001 — commit 781bd0c5 · cek: #/riwayat atau kartu Kasusmu di 390: Hapus/Ganti nama → dialog menutup layar dan tombolnya bisa disentuh (DialogKonfirmasi dan DialogNama lewat portal ke body)
- [p] T013 Kanal 'Laporkan' benar-benar sampai — BRD-001
  Ditunda: bentrok dengan branch claude/saran-web-jurnal (apps/web/src/konten/umum.ts, layar/Hasil.tsx, ui/Dok.tsx). Akar: TAUTAN_LAPORAN placeholder `github.com/NAMA-ORG/...`. Branch itu sudah menggantinya dengan `import.meta.env.VITE_TAUTAN_LAPORAN` (kosong = tautan disembunyikan). Rencana setelah merge: pastikan Hasil.tsx:131/541 dan Dok.tsx:12 menyembunyikan tautan saat undefined, layar galat mesin ikut; sisa langkah pemilik: isi VITE_TAUTAN_LAPORAN (mailto/WA/formulir) saat build produksi.
- [x] T014 Jawaban FAQ privasi sesuai kenyataan — CPY-001 — commit 59c6df28 · cek: #/faq → Pakai aplikasi → 'Apakah data yang saya isi dikirim ke server?' menyebut akun Google, tautan bagikan, AMIN. Sisa langkah pemilik: terbitkan ulang entri FAQ ini ke DB (`perbaruiDiksi` dari snapshot) agar tampil di produksi.
- [x] T015 🧠 Kewajiban melebihi harta + janji 'setuju semua ahli waris' — LAB-009, LAB-052, LAB-053 — commit f957382a (+ engine potongTirkah) · cek: #/hitung → langkah Harta → 'Ada' kewajiban: harta 100 jt, jenazah 60, hutang 50 → 'Hutang terbayar Rp 40.000.000 · tidak tertutup tirkah Rp 10.000.000' + kalimat harta habis; wasiat 200 dari harta 100 → kelebihan sampai Rp 66.666.667 + 'Bagian wasiat di atas Rp 100.000.000…'; modal Ubah harta di Hasil sama. Sisa langkah pemilik: terbitkan 4 kunci diksi baru (hitung.kewajiban.*) ke DB. Catatan: hasil/KartuLain.tsx tetap menampilkan nilai mentah jenazah/hutang (file bentrok? tidak, tapi di luar cakupan).  
  Petunjuk: teks/aturan fikih: Opus tetapkan dari KB dulu
  Keputusan: [R01-1][R01-6] urutan potong tajhiz → hutang → wasiat → waris, **tiap pos dipotong dari sisa sebelumnya dan tidak pernah melebihi sisa itu** (fungsi murni satu sumber, dipakai wizard Harta + modal 'Ubah harta' di Hasil). Tampilkan per pos "terbayar" dan, bila kurang, baris "tidak tertutup tirkah Rp X" (tajhiz atau hutang). Contoh LAB-052: harta 100, jenazah 60, hutang 50 → "Hutang terbayar Rp 40.000.000 · tidak tertutup tirkah Rp 10.000.000". Bila sisa setelah hutang = 0: wasiat terbayar 0, "Untuk ahli waris Rp 0", dan kalimat kuning "Harta habis untuk biaya jenazah dan hutang, jadi tidak ada wasiat dan pembagian waris." [bab 1.5: hutang ≥ tirkah → tidak ada pembagian]. Jangan menulis apa pun tentang siapa yang menanggung sisa hutang (tidak ada di KB). Wasiat [R01-4][R01-9]: terbayar = min(wasiat, 1/3 × sisaSetelahHutang). Kalimat ijazah HANYA muncul bila sisaSetelahHutang > 0 dan wasiat > 1/3 sisa itu, dengan angka kelebihan = min(wasiat, sisaSetelahHutang) − 1/3 × sisaSetelahHutang: "Wasiat dipangkas ke sepertiga. Kelebihan sampai Rp X hanya bisa berlaku bila semua ahli waris menyetujuinya sesudah pewaris wafat; kalkulator ini tidak menghitung persetujuan itu." [K01-1][R01-7]. Bila wasiat > sisaSetelahHutang tambahkan: "Bagian wasiat di atas Rp {sisaSetelahHutang} tidak bisa dipenuhi dari tirkah." Lanjut tetap aktif (bukan galat). Uji: tiga contoh LAB-009/052/053 jadi unit test fungsi potongnya.
- [x] T016 🧠 Mawani' dan wala' yang tak didukung → TIDAK_DIDUKUNG terlihat — LAB-055, LAB-056 — commit 677757e8 · cek: #/hitung → langkah Keluarga → kartu 'Hal lain' dan 'Kerabat jauh': catatan kecil 'Belum didukung kalkulator ini…' + tautan ke pelajaran 2-2. Sisa langkah pemilik: terbitkan 2 kunci diksi baru (hitung.kanvas.belum_didukung*) ke DB lewat konten:pulihkan. Catatan: kalimat pembuka kartu dibiarkan (sudah sama maknanya); layar latihan LangkahKondisi tak diubah.
  Keputusan: Mesin tidak diubah (mawani' tetap ikhtilaf din + qatl, [R02-4][R02-9]). Kartu "Hal lain" (wizard dan Periksa): kalimat pembuka cukup "Ada yang beda agama, atau ikut menyebabkan kematian almarhum?" lalu di bawah pilihan satu baris teks kecil + tautan ke materi bab 2: "Belum didukung kalkulator ini: perbudakan, murtad, anak li'an atau anak zina, dan wala' (orang yang memerdekakan almarhum). Kalau kasusmu memuat salah satunya, hasil di sini tidak berlaku untuk kasus itu." Rujukan anotasi di kode: riqq [R02-2], murtad 13.5 [R13-13] (butuh putusan resmi), li'an/zina [R13-11][R13-12], wala' [R05-7]. Kalimat yang sama satu kali di menu "Kerabat lain/hubungan jauh" untuk wala' (LAB-056). Tambah lewat diksi, bukan hardcode. Jangan tambah input MUTIQ/riqq/murtad sekarang (fitur baru, bukan perbaikan).
- [p] T017 🧠 Hasil munasakhat M9 salah diam-diam — PRK-001
  Ditunda: bentrok dengan branch claude/saran-web-jurnal (apps/web/src/keadaanOrang.ts; juga packages/latihan/src/grafAhliWaris.ts bila perlu). Akar: wizard `aturDikandung` (keadaanOrang.ts:139) menghapus kunci saat dijawab 'sudah ada sebelum semua almarhum', jadi engine tak bisa membedakan 'belum ditanya' dari 'sudah dijawab'. Rencana: engine dan keadaanOrang harus berubah SEKALIGUS (kalau engine saja, wizard terjebak PERLU_INPUT KAPAN_DIKANDUNG tanpa jalan keluar): (1) test-first uji negatif M9 tanpa kolom; (2) types.ts:294 jadi `Record<IdOrang, IdOrang | null>`, munasakhat.ts:167/197 abaikan null, deteksi anak pernikahan baru → PERLU_INPUT KAPAN_DIKANDUNG [R13-1]; (3) keadaanOrang.ts:139 tulis null; cek silsilah.ts:44, ujiHipotetis.ts:59, latihan/kasus.ts:46/138 (bacaDikandung) agar tahan null. Kerjakan setelah branch saran-web-jurnal di-merge.
  Keputusan: Dasar: bab 00 konvensi 4 (data kurang → PERLU_INPUT) + [R13-1] (ahli waris harus sudah ada/dikandung saat mayit wafat). (1) Tipe `dikandungSetelahWafat` jadi `Record<IdOrang, IdOrang | null>`; `null` = sudah dijawab "sudah ada sebelum semua almarhum". `aturDikandung` (keadaanOrang.ts:138) menulis `null`, tidak lagi menghapus kunci; `grafPada` (munasakhat.ts:197) mengabaikan nilai `null`. (2) `hitungMunasakhat` mengembalikan `PERLU_INPUT` (jenis baru `KAPAN_DIKANDUNG`, idOrang) bila ada orang P yang: anak dari pernikahan N, salah satu pasangan di N adalah pasangan dari mayit yang wafat lebih dulu (janda/duda yang menikah lagi, N tidak memuat mayit itu), dan P tidak punya kunci di peta. M9 tanpa kolom → PERLU_INPUT; M9 dengan peta seperti fixture M9 sekarang → 75/693 tetap. (3) UI: PERLU_INPUT ini memunculkan pertanyaan yang sudah ada ("Anak ini sudah ada waktu … wafat?"); impor tanpa kolom ikut lewat jalur yang sama. Regresi: M9 bab 16 + satu uji negatif tanpa kolom.
- [x] T018 🧠 Kunci soal K-4.3-3 salah (ganti stem atau kunci) — BLJ-017 — commit a5ef1a1d · cek: #/belajar/4-3-ayah-kakek-dan-wala → soal 3: stem satu anak perempuan, kunci Ayah; engine ibu 1, anak 3, ayah 2 dari 6 (ayah 1/3) cocok. Sisa langkah pemilik: sinkronkan materi ke DB bila perlu.
  Petunjuk: 1/6+1/6+2/3=1, tak ada sisa; pemilik pilih opsi
  Keputusan: (pemilik memilih ganti stem, 2026-12-13) Ubah `konten/materi/modul-04/4-3-ayah-kakek-dan-wala.md` soal K-4.3-3: tanya → "Ibu, ayah, dan satu anak perempuan hadir. Siapa yang mengambil sisa setelah bagian pasti, dan mengapa?"; umpan kunci "Ayah…" tetap; umpan pilihan "Tidak seorang pun…" → "Belum tepat. Ibu 1/6, ayah 1/6, anak perempuan 1/2: jumlahnya 5/6, jadi masih ada sisa 1/6 ([[#2]])."; pilihan "Dua anak perempuan, karena 2:1" → "Anak perempuan, karena ia keturunan" dengan umpan "Belum tepat. Anak perempuan sendirian mendapat bagian pasti 1/2, bukan sisa ([[#3]])."; pembahasan → "Anak perempuan 1/2, ibu 1/6, ayah 1/6; sisa 1/6 diambil ayah sebagai ashabah karena keturunan almarhum hanya perempuan. Ayah menerima 1/6 + 1/6 = 1/3."; rujukan → "R04-4, R04-5, R04-11". Cek `pnpm materi:cek` dan hitung ulang lewat engine.
- [x] T019a 🧠 Persetujuan PDP: gerbang usia 18+ dan catatan push — SEC-012 — commit 47688787, c80efe99 · cek: masuk akun tanpa catatan → dialog kebijakan memuat centang "18 tahun ke atas…"; Setuju tanpa centang → pesan di bawah centang, tidak tersimpan; dicentang → kebijakan_privasi + usia_18 tercatat. Izin push diberikan/dicabut mencatat `push` sebelum langganan disimpan/dihapus. kelas_berbagi_nilai dibiarkan (komentar di akun/persetujuan.ts).
- [x] T019b 🧠 Tidak ada sinkron sebelum setuju (sebagian) — SEC-013 — commit 0675caf7, c2c63f6e, 09059c4c · cek: tamu isi kasus → masuk → sebelum Setuju tak ada tulis/baca riwayat server (mulaiSinkron berhenti, galat baca persetujuan = tidak sinkron); setelah Setuju sinkron jalan dari DialogPersetujuan; Profil punya sakelar "Simpan riwayat kasus di akun"; "Boleh pakai nama samaran." di daftar nama ahli waris. Gerbang ditaruh di `mulaiSinkron` (bukan Aplikasi.tsx) karena Aplikasi.tsx bentrok dengan branch saran-web-jurnal.
- [p] T019c 🧠 Sisa SEC-013 di Aplikasi.tsx — ditunda: bentrok dengan branch saran-web-jurnal (apps/web/src/Aplikasi.tsx). Rencana setelah branch itu di-merge: (1) tolak (saatKeluar) jangan memanggil keluarDanBersihkan yang menghapus data lokal; cukup keluar sesi dan biarkan data perangkat utuh; (2) bila ingin, pindahkan pembacaan persetujuan ke satu tempat di Aplikasi dan hapus pembacaan ganda (kini ada di mulaiSinkron dan efek Aplikasi); (3) segarkan daftar setelah sinkron pasca-Setuju (kini hanya `() => undefined`); (4) anjuran nama samaran bila form nama utama ternyata ada di file yang bentrok (sekarang di LangkahAhliWaris.tsx saja).
- [x] T019d 🧠 AMIN tidak mengirim teks sebelum setuju — SEC-018 — commit 9fb78a01, 31c5a7a9, 2205adbb · cek: buka AMIN tanpa persetujuan ai_konteks → blok "Setujui dulu sebelum bertanya"; kirim → pertanyaan tidak terkirim, ketikan tetap; "Saya setuju" → kirim jalan. Edge function menolak 403 PERLU_PERSETUJUAN (dibaca dari tabel). Peringatan statis "Jangan tulis nama asli atau nominal sungguhan." di bawah kotak. Penyamaran otomatis tidak dikerjakan (tugas lanjut bila perlu). Sisa langkah pemilik: deploy edge function `amin`.
- [o] T020 👤 Cabut baca anon tabel yang tak perlu (bank_soal dll.) — SEC-002, SEC-003  
  Petunjuk: Sonnet hanya menulis file migrasi; pemilik yang menerapkan ke Supabase
- [o] T021 👤 Putar CRON_RAHASIA — SEC-001  
  Petunjuk: dikerjakan pemilik sendiri
- [x] T271 Hapus satu digit di isian uang membagi angka 100 — regresi T004 (review gelombang 1)
  Akar: `bacaRupiah` (apps/web/src/layar/wizard/bacaRupiah.ts:11) membaca `.dd` di ujung sebagai sen, padahal tampilan memakai titik ribuan id-ID. Backspace pada "15.000" → "15.00" → 15n (bukan 1.500); "1.000" → "1.00" → 1n. Terbukti: bacaRupiah('15.00')=15, ('1.0')=1. Perbaikan: titik selalu pemisah ribuan saat mengetik/menghapus; sen hanya `,d`/`,dd` (format id-ID). Bila ingin tetap menerima tempelan gaya Inggris "1000.00", bedakan lewat `event.nativeEvent.inputType === 'insertFromPaste'` di IsianUang.tsx, bukan di bacaRupiah. Tambah uji: '15.00' (hapus) → 1500, '1.00' → 100, 'Rp 1.500.000,00' tetap 1.500.000.
  Selesai: 45aa2b63 · cek: #/hitung langkah harta: ketik 15000, hapus satu digit → 1.500
- [x] T272 🧠 Narasi tirkah (Langkah demi langkah, cerita, ringkas, Arab, KartuLain) belum memakai potongTirkah — LAB-052, LAB-009 (review gelombang 1)
  Akar: jejak TIRKAH (packages/engine/src/types.ts:169) hanya membawa `tajhiz`/`hutang` mentah. explain/skrip.ts:69 `kurangi` memakai nilai mentah → kasus harta 100, jenazah 60, hutang 50 menarasikan "Rp40.000.000 − Rp50.000.000 = −Rp10.000.000". Makna `wasiatButuhIjazah` kini = ijazahKelebihan (dibatasi sisa), jadi bila hutang ≥ harta dan wasiat > 0 nilainya 0 dan cerita.ts:57 jatuh ke `harta.wasiat_dijalankan` ("Wasiat … sebesar Rp0 dijalankan karena tidak melebihi sepertiga harta (Rp0)"); ringkas.ts:38 serupa (`wasiat.cukup`). Perbaikan: tambah `tajhizTerbayar, hutangTerbayar, tajhizTakTertutup, hutangTakTertutup, wasiatTakTerpenuhi` ke jejak TIRKAH dari `potongTirkah` (tirkah.ts:36); skrip/cerita/ringkas/arab memakai nilai terbayar dan, bila sisaSetelahHutang = 0 dengan wasiat > 0, menarasikan "harta habis, tidak ada wasiat" (kunci narasi baru lewat `pnpm diksi:tambah`, isi mengikuti Keputusan T015); KartuLain.tsx:112 dan RingkasanSamping.tsx:14 ikut. Uji emas explain untuk LAB-052, LAB-009, LAB-053 (belum ada kasus emas wasiat > sisa).
  Selesai: 5a7dcac7 · cek: #/hitung → harta 100 jt, jenazah 60, hutang 50 → Langkah demi langkah/cerita/ringkas: 'hutang Rp40.000.000 … tersisa Rp0' + 'Harta habis untuk biaya jenazah dan hutang…'; wasiat 200 dari 100 → 'Bagian wasiat di atas Rp100.000.000 tidak bisa dipenuhi dari tirkah.' Mode Arab: angka terbayar saja, redaksi Arab untuk dua kalimat baru belum ada (tim keilmuan). 8 kunci diksi baru (narasi.*.harta.habis dan wasiat_melebihi_sisa) perlu diterbitkan ke DB oleh pemilik.
- [x] T273 🧠 Antrean akun terkirim saat Keluar walau persetujuan belum ada — SEC-013 (review gelombang 1)
  Akar: gerbang T019b hanya di `mulaiSinkron`. `kirimSebelumKeluar` (akun/sinkron.ts:56, dipanggil TombolAkun.tsx:38) memanggil `kirimAntrean` tanpa cek. Akun lama yang kini wajib menyetujui `usia_18` masih punya `akunLokal`, jadi `antre()` (antrean.ts:52) terus mengantrekan dan isinya terkirim saat Keluar sebelum Setuju. Perbaikan: `kirimSebelumKeluar` cek `sudahDisetujui(repo.pengguna)` dulu (kembalikan jumlah antrean bila belum), atau `antre()` tak menulis sebelum persetujuan tercatat di sesi ini. Tambah uji di sinkron-akun.test.ts.
  Selesai: db844313 · cek: akun lama belum setuju usia_18 → Keluar tidak mengirim apa pun
- [x] T274 Spanduk "penyimpanan penuh" muncul lagi tiap ketikan setelah ditutup — LAB-094 (review gelombang 1)
  Akar: `simpanMentah`/`simpanLokal`/`simpanTersimpan` memancarkan PERISTIWA_PENYIMPANAN_PENUH tiap tulisan gagal; PeringatanPenyimpanan.tsx:11 menyalakan lagi `ada` setiap kali. Di mode privat/penyimpanan mati spanduk tak bisa ditutup. Perbaikan: simpan status "sudah ditutup" (state modul) dan hanya tampil lagi setelah ada tulisan yang sempat berhasil, atau sekali per muat halaman.
  Selesai: 765ce936 · cek: mode privat: ketik → spanduk muncul, tutup → tidak muncul lagi
- [x] T275 Hapus kasus: Urungkan tidak mengembalikan kasus berjalan; kasus lain berisi sama ikut direset — LAB-010 (review gelombang 1)
  Akar: `umumkanKasusDihapus` (kasusmu.ts:90) mengosongkan `arif-waris:kasus` dan Aplikasi.tsx:198 mereset sesi, tetapi `pulihkanKasus` tidak memulihkan keduanya, jadi setelah Urungkan hero Lanjutkan hilang (kasus tetap ada di Kasusmu). Penyaring Aplikasi juga mereset bila JSON sama walau id beda (dua kasus identik). Perbaikan: cadangan menyimpan apakah kasus itu yang berjalan dan `pulihkanKasus` menulis ulang `arif-waris:kasus`; di Aplikasi cocokkan id dulu, JSON hanya bila `idSesi` belum tercatat di riwayat. Aplikasi.tsx: cek bentrok saran-web-jurnal dulu.
  Selesai: 3e480dc5 · cek: #/hitung hasil → Hapus kasus → Urungkan → hero Lanjutkan kembali
- [x] T276 Sisa LAB-102: efek sinkron URL masih menimpa hash ke kasus lama sebelum pemulihan — LAB-102 (review gelombang 1)
  Akar: T008 hanya mengerjakan poin (2) akar (hashSaatRender). Poin (1) belum: efek sinkron URL (Aplikasi.tsx:170) tetap `replaceState` ke `#/hitung/A` saat hash sudah B. Bila B tak ditemukan, alamat menunjuk A sementara toast "kasus tidak ditemukan"; entri riwayat peramban B tertimpa A. Perbaikan satu baris: `if (!diKalkulator || (idKasusDiUrl && idKasusDiUrl !== idSesi)) return;` dan tambah `idKasusDiUrl` ke dependensi. Aplikasi.tsx: cek bentrok saran-web-jurnal dulu.

## Gelombang 1b: siap sesi penelitian dan lintas peramban

  Selesai: 3e480dc5 · cek: di kasus A ubah hash ke #/hitung/xyz → alamat tetap, toast tidak ditemukan
- [x] T022a 🧠 Modul sesi penelitian (tanpa pemasangan) — RIS-001 — commit 331c1fe6 · `apps/web/src/sesiPenelitian.ts` + tes (kode sah, bersihkan penyimpanan+IndexedDB, log tanpa isi input, CSV/nama berkas, unduh).
- [p] T022b 🧠 Pasang sesi penelitian: rute `#/sesi?p=P3`, layar konfirmasi Mulai/Batal, penanda pojok + menu (Unduh CSV/JSON, Akhiri sesi), `pasangPencatat()` — ditunda: bentrok dengan branch saran-web-jurnal (rute.ts, main.tsx, Aplikasi.tsx). Rencana: setelah branch itu di-merge, tambah rute tersembunyi di rute.ts, komponen `PenandaSesi` dipasang di Aplikasi.tsx (dan panggil `pasangPencatat` di efeknya), teks UI lewat `pnpm diksi:tambah`; ikuti spec-sesi-penelitian.md. Logika sudah siap di sesiPenelitian.ts.
- [x] T023a Lookbehind di terjemah.ts diganti tangkap-dan-pasang-kembali — KIN-001 — commit 6c8656f1 · cek: tes web hijau; `grep -E '\(\?<[=!]'` di src web tinggal tes diksi.
- [p] T023b Top-level await main.tsx + `build.target`/browserslist — ditunda: bentrok dengan branch saran-web-jurnal (main.tsx, vite.config.ts). Rencana: bungkus boot di fungsi `async function mulai()` (tanpa TLA), turunkan target ke `['es2020','safari14']`, uji WebKit/BrowserStack sebelum peserta ponsel.
- [x] T024 Tur Hasil tidak jalan di rute latihan; popup dijepit ke viewport dengan tinggi nyata — LAT-030 — commit 63730b04 · cek: hapus `arif-waris:tur:hasil`, buka `#/latihan/soal/<kode>` → tak ada tirai, klik pertama langsung bekerja; di Lab tur tetap jalan dan tombol Lanjut/Lewati di dalam layar 1440x900.
- [x] T025 `.konfirmasi-isi` pakai `color:var(--ink)`; token `--aksen-tua` (#a8420f) didefinisikan di token.css — LAT-034 — commit 060a6f20 · cek: `#/latihan` → Soal acak → Kerjakan saat ada kasus berjalan → teks dialog "Buka kasus ini?" terbaca.
- [p] T026 Disclaimer di Hasil — HSL-194 — ditunda: bentrok dengan branch saran-web-jurnal (layar/Hasil.tsx). Rencana: pita satu baris di bawah judul "Nah, ini pembagiannya": "Perhitungan awal menurut madzhab Syafi'i, bukan fatwa. Cocokkan dengan ustadz/pengadilan agama sebelum membagi." + tautan ke Syarat; teks lewat `pnpm diksi:tambah`.
- [p] T027 Kerangka muat + `<noscript>` + pesan peramban tak didukung — PWA-003 — ditunda: bentrok dengan branch saran-web-jurnal (index.html, main.tsx; sw.js bila perlu). Rencana: kerangka statis + `<noscript>` di `#akar` index.html; skrip deteksi fitur kecil (tanpa sintaks baru) yang menampilkan pesan bila peramban tak mendukung; hilangkan penahan `await bacaCache()` sebelum render (render dulu, pasang snapshot sesudahnya) atau pasang BatasGalat sebelum boot.
- [o] T028 👤 Skrip T1-T3 artikel disesuaikan UI — RIS-002, RIS-003, RIS-004, RIS-005  
  Petunjuk: dokumen artikel, bukan kode; pemilik/Opus
- [x] T277 🧠 Log sesi penelitian memuat nama dan nominal yang diketik peserta — RIS-001 (review gelombang 1b)
  Akar: `teksKlik` (sesiPenelitian.ts:43) mencatat textContent/aria-label tombol. Banyak tombol memuat isian peserta: nama ahli waris ("Hapus Fatimah?", kartu orang, chip pohon) dan nominal ("Rp 40.000.000" di baris Hasil). spec-sesi-penelitian.md:20 melarang nama/nominal yang diketik masuk log. Perbaikan: utamakan atribut statis `data-log` bila ada; selain itu samarkan rupiah dan deret angka (`/Rp\s?[\d.]+/`, `/\d{4,}/` → "…") dan ganti nama orang dari kasus berjalan (`muatLokal()?.graf.orang[*].nama`) dengan peran/"[nama]". Tambah uji di sesiPenelitian.test.ts: tombol "Hapus Fatimah" dengan kasus berisi Fatimah → teks tanpa "Fatimah"; "Rp 40.000.000" → tanpa angka.

## Gelombang 2: Laboratorium dan awam (🟠)

  Selesai: a01c434a · cek: #/sesi?p=P1, hapus "Fatimah" → log tanpa nama/nominal
- [p] T029 Hasil setelah "Ubah jumlah" / Hasil, "Ubah jumlah" dan "Reset skenario" — HSL-001, HSL-002
  Keputusan: HSL-001 sudah dikerjakan di branch claude/saran-web-jurnal (hasil/perubahan.ts + PanelPerubahan + tautan 'Kembali' di Hasil.tsx, W-02), belum ter-merge ke sini; mengerjakannya lagi akan bentrok di Hasil.tsx. Pertanyaan: (a) tunggu merge branch itu lalu kerjakan sisa HSL-002 (susunan awal bertahan setelah muat ulang/tutup kasus — panel itu hanya hidup di memori halaman; 'Reset skenario' tetap membuka kasus baru dan menyimpan isian sekarang sebagai 'data belum lengkap'), atau (b) saya duplikasi di sini? Usul saya: (a).
  Diputuskan 2026-12-15: (a) tunggu merge branch claude/saran-web-jurnal, lalu kerjakan sisa HSL-002.
- [x] T030 🧠 Hasil, modal orang "Ubah jumlah" / Hasil, kartu "Bandingkan madzhab" — HSL-003, HSL-004
  Selesai sisa (HSL-004): 2d3c8c3a · cek: #/hitung → kasus anak perempuan + ibu → Hasil → 'Bandingkan madzhab' → kolom Syafi'i terisi, tiga kolom 'Belum didukung' + catatan 'Madzhab Hanbali dan Hanafi dan Maliki belum bisa menghitung kasus ini.'. Catatan: 'takLengkap' hanya bila tak ada satu pun madzhab OK (bukan <2), supaya kasus uji radd dari keputusan tetap menampilkan tabel. 2 kunci diksi baru (hitung.banding_madzhab_belum_didukung, _sebagian). Sisa radd non-Syafi'i = T278.
  Selesai bagian tampilan: 1378262a · cek: #/hitung → kasus apa pun → kartu 'Bandingkan madzhab' (bawah 'Pelajari cara menghitungnya') → tabel empat madzhab bila ada beda, atau kalimat 'Keempat madzhab memberi pembagian yang sama' / 'belum bisa dihitung di semua madzhab'; ketuk Ahli waris → 'Ubah jumlah' → 'Tambah atau kurangi jenis ahli waris lain' → tambah Ayah, hasil langsung berubah. 3 kunci diksi baru (hitung.banding_madzhab_sama, _tak_lengkap, hitung.ubah_jenis_lain) perlu diterbitkan ke DB.
  Keputusan: sisa HSL-004 menyentuh fikih: kasus radd (B09-B11) di Hanbali/Hanafi/Maliki tetap TIDAK_DIDUKUNG sehingga tabel banding tak muncul ('belum bisa dihitung di semua madzhab'). Isi overlay radd untuk tiga madzhab itu butuh keputusan/KB (K09-1): dikerjakan sebagai tugas engine tersendiri, atau cukup tampilkan kolom yang bisa dihitung saja dan tandai kolom sisanya 'belum didukung'? Saya belum mengubah apa pun di engine.
  Diputuskan Opus 2026-12-15: (1) kerjakan sekarang, tampilan saja: `hitungBanding` (BandingMadzhab.tsx) tidak lagi membatalkan seluruh tabel bila satu madzhab bukan OK. Madzhab yang OK tetap jadi kolom; kolom madzhab yang TIDAK_DIDUKUNG/PERLU_INPUT diisi teks 'Belum didukung' di tiap sel (kunci baru `hitung.banding_madzhab_belum_didukung`), judul kolomnya tetap bisa diketuk. Penentuan 'berbeda' hanya membandingkan kolom yang OK. Bila ada kolom tak didukung, tampilkan SEMUA penerima (jangan saring baris yang sama) dan satu catatan di bawah tabel: 'Madzhab {daftar} belum bisa menghitung kasus ini.' (kunci baru `hitung.banding_madzhab_sebagian`, {daftar} = nama madzhab digabung ' dan '). `banding_madzhab_tak_lengkap` hanya dipakai bila kurang dari 2 madzhab OK. Uji: kasus anak perempuan + ibu (radd) → tabel dengan kolom Syafi'i terisi, tiga kolom 'Belum didukung'. (2) Isi overlay radd [HNB]/[HNF]/[MLK] di engine = tugas baru T278 (blocked: tanya pemilik), tidak dikerjakan di T030.
- [x] T031 Tabel faraidh, akdariyyah (B12) dan jadd wal  / Qarib masy'um (B17) — HSL-005, HSL-006
  Selesai: 89aa9fed · cek: Lab Hitung kasus perempuan: suami, ibu, kakek, saudari kandung → Hasil: kakek/saudari 'Bagian gabungan 2/3, dibagi dengan …'; istri + kakek + 3 saudara kandung → kakek 'Sepertiga dari sisa, yaitu 1/4 dari seluruh harta'; suami, ibu, saudari kandung, saudara sebapak → sebapak masuk 'Tidak mendapat bagian' dengan 'Tidak ada sisa untuknya…', modalnya tanpa 'Kenapa mendapat sisa?'. 3 kunci diksi baru (hitung.bagian_gabungan_fardh, sepertiga_sisa_fardh, tidak_ada_sisa_untuknya) perlu diterbitkan ke DB. Catatan: narasi tahap 2 explain ('Tidak ada yang terhalang') tidak diubah; benar menurut status engine (mereka ahli waris dengan saham 0). Dua kalimat label (gabungan, sepertiga sisa) deskriptif dari data jejak, bukan aturan baru; mohon dicek peninjau fikih.
- [x] T032 🧠 Madzhab Hanbali, musyarrakah (B13) / Hasil Hanafi (B04, B12) — HSL-007, HSL-008
  Selesai sisa (HSL-007, HSL-008): 435adeb4 · cek: B04 (suami, ibu, kakek) madzhab Hanafi → tetap terhitung, jejak ibu memuat R07-1; kakek + ibunya ayah + anak laki-laki → Hanafi/Maliki 'belum didukung' (R04-6), Syafi'i/Hanbali jalan; B13 madzhab Hanbali → Langkah 'Siapa yang mewarisi': kalimat khilaf lalu 'Menurut madzhab Syafi'i dan Maliki, saudara kandung digabung…' dan 'saudara kandung tidak terhalang, tetapi tidak mendapat bagian…'. Ref R04-6 dipasang di langkah fardh nenek (bagian.ts), bukan hajb.ts (tak ada langkah jejak untuk 'tidak terhalang'). Snapshot emas explain: hanya refs fardh ibu +R07-1. 3 kunci diksi baru (…isi_khilaf.k07_1_banding, narasi.langkah.ahli_waris.tanpa_bagian.narasi/.papan).
  Selesai bagian HSL-007 (tampilan): 5423fd2c · cek: kasus B13 (suami, ibu, 2 saudara seibu, saudara kandung) → madzhab Hanbali → ketuk saudara kandung → Langkah → 'Kenapa begitu?': tak ada lagi 'Rujukan K07-1 belum tersedia di KB.', dan 'Urutan ashabah menurut Syafi'i' (bukan '[SYF]'); sama untuk Hanafi kakek (K05-1). Kalimat khilaf 'Menurut madzhab Hanbali, saudara kandung tidak digabung…' sudah ada. Tidak ada kunci diksi baru. Belum: kalimat pembanding eksplisit 'Syafi'i menggabungkan…' dan tahap 2 'tidak digabung' lalu '5 orang mewarisi' (saudara kandung ahli waris dengan bagian 0; wording tahap 2 menyentuh narasi).
  Keputusan: HSL-008: Hanafi menghitung suami+ibu+kakek sama dengan Syafi'i dan berlabel 'Pasti', sedangkan KB 18.4 menandai R04-6 [HNF] belum dikaji (bagian.ts:218). Pertanyaan: (a) Hanafi pada kasus ini dikembalikan TIDAK_DIDUKUNG / diberi lencana 'belum dikaji', atau (b) dibiarkan sama dengan Syafi'i dan KB 18 ditulis ulang? Butuh peninjau fikih.
  Diputuskan Opus 2026-12-15 (dari KB, tanpa aturan baru): HSL-008 = (b) hasil Hanafi B04 dibiarkan, karena sudah berdasar KB: kakek [HNF] = ayah (K05-1, Mabsuth 29/180) dan ibu 1/3 penuh bersama kakek = R07-1, yang di 18.4 berstatus 'ya' untuk [HNF] ("dengan kakek 1/3 penuh menurut jumhur"). Yang belum dikaji untuk [HNF] tinggal butir 3 R04-6 (kakek tidak menghijab ibunya ayah). Kerjakan: (1) bagian.ts:102 — bila ibu dapat 1/3 penuh padahal ada pasangan + kakek dan tanpa far'u warits/jam' ikhwah, refs jadi ['R04-4', 'R07-1'] dan komentar `// [R07-1] dengan kakek ibu 1/3 penuh (bukan 'umariyyatain)`; komentar bagian.ts:218 ditambah '; ibu 1/3 penuh bersama kakek ikut R07-1 (18.4: ya untuk [HNF])'. (2) hajb.ts cabang NENEK_DARI_AYAH: bila ada kakek efektif tetapi nenek itu tidak lewat kakek (`olehKakek` kosong, kakek.length > 0), keputusan 'tidak dihijab kakek' membawa ref 'R04-6' (butir 3, Raudhah 6/12), sehingga [HNF] (dan [MLK], 18.4 'tidak') otomatis TIDAK_DIDUKUNG dengan alasan umum; [HNB] tetap jalan (18.4 'ya'). Uji: kakek + ibunya ayah + anak laki-laki → Syafi'i/Hanbali OK, Hanafi TIDAK_DIDUKUNG; B04 Hanafi tetap OK dengan ref R07-1 di jejak ibu. Sisa HSL-007: (3) setelah kalimat khilaf K07-1 yang sudah ada (Hanbali/Hanafi), tambah satu kalimat pembanding lewat diksi baru `narasi.cerita.ahli_waris.isi_khilaf.k07_1_banding`: 'Menurut madzhab Syafi'i dan Maliki, saudara kandung digabung dengan saudara seibu dalam sepertiga (musyarrakah).' (K07-1: [SYF] tasyrik, [MLK] tasyrik 'Iqd 3/1243–1244). (4) Tahap 2: bila ada ahli waris tak terhalang yang sahamnya 0 karena tidak ada sisa, sesudah 'N orang mewarisi' tambahkan '{nama} tidak terhalang, tetapi tidak mendapat bagian karena harta habis dibagi kepada ashabul furudh.' (diksi baru, `pnpm diksi:tambah`; perbarui snapshot emas). Angka hasil tidak berubah.
- [x] T033 🧠 Hero Hasil dan kaki halaman, madzhab non-Syaf / Lab Hitung → Hasil, dzawil arham dan cicit (B — HSL-009, HSL-010
  Selesai HSL-010 (a): e107f09c · cek: #/hitung → pewaris, tambah hanya Bibi (dari ibu) dan Bibi (dari ayah) lewat 'Tambah hubungan' → bisa lanjut ke Hasil (dzawil arham); langkah Keluarga memuat 'Kerabat lain, seperti bibi atau cicit? …'. 1 kunci diksi baru (hitung.petunjuk_kerabat_lain). Sisa: kaki halaman HSL-009 tetap [p] menunggu merge claude/saran-web-jurnal; teks FAQ/R03-7 = T279.
  Selesai HSL-009 (chip): f0f96ad0 · cek: kasus apa pun → ganti madzhab Hanbali → hero chip 'Sesuai Hanbali' (Syafi'i tetap 'Pasti'). Kaki 'Hasil ini menurut madzhab Syafi'i' sudah diperbaiki di branch claude/saran-web-jurnal (kunci hasil.kaki_menurut_madzhab, baris yang sama di Hasil.tsx), tidak diduplikasi di sini: [p] menunggu merge. 1 kunci diksi baru: hasil.status_sesuai_madzhab.
  Keputusan: HSL-010: (a) kerabat jauh (khalah, 'ammah, cicit) tak bisa dimasukkan di wizard: fitur baru (bagian kerabat jauh di Keluarga + jalur dzawil arham di hasil), apakah dikerjakan sebagai tugas fitur tersendiri? (b) FAQ 'Kasus apa yang belum bisa dihitung?' (slug kasus-apa-yang-belum-bisa-dihitung) dan entri R03-7 masih menyebut anak dalam kandungan, orang hilang, khuntsa, wafat bersamaan, dzawil arham 'belum dihitung', padahal engine sudah mendukung haml/mafqud/khuntsa/gharqa: itu isi DB (admin), bukan kode; mohon pemilik merevisi lewat portal admin.
  Diputuskan Opus 2026-12-15: HSL-010 (a) bukan fitur baru: pohon sudah bisa menambah bibi (khalah/'ammah) dan cicit lewat 'Tambah hubungan' (hubunganPohon.ts), tetapi `adaAhliWaris` (validasi.ts:55) hanya menghitung jenis checklist, jadi kasus yang isinya hanya dzawil arham (atau cicit lewat anak perempuan) tidak bisa ke Hasil. Kerjakan: `adaAhliWaris = kasus => kerabatDari(kasus, kasus.graf.idPewaris).some(id => kasus.graf.orang[id]!.statusHidup !== 'wafat')` (pakai ulang keadaanOrang.ts:28; mencakup ahli waris, mahjub, DZAWIL_ARHAM). Engine sudah menangani dzawil arham [SYF] (bab 14) dan TIDAK_DIDUKUNG di madzhab lain (18.4 R14-3/R14-5 'tidak'). Tambah di langkah 3 (ringkasan/keterangan kanvas) satu tautan teks, bukan tombol: 'Kerabat lain, seperti bibi atau cicit? Ketuk seseorang di pohon, lalu Tambah hubungan.' (kunci baru `hitung.petunjuk_kerabat_lain`). Uji: kasus hanya khalah + 'ammah → bolehDiHasil true, Hasil menampilkan jalur dzawil arham; cicit dari cucu laki-laki terhitung CUCU_LK. (b) teks FAQ dan entri R03-7 di DB = milik pemilik, dipecah ke T279. Kaki halaman HSL-009 tetap menunggu merge claude/saran-web-jurnal (lihat T029).
- [!] T278 🧠 Overlay radd K09-1 untuk Hanbali, Hanafi, Maliki (sisa HSL-004) — dari T030
  Keputusan: blocked: tanya pemilik. Yang sudah ada di KB 18.2 K09-1: [HNB] radd mutlak kecuali pasangan (Mughni 6/295); [HNF] wala' → radd (kecuali pasangan) → dzawil arham (Mabsuth 29/175); [MLK] baitul mal bila imam adil, bila tidak: dzawil arham dan radd ('Iqd 3/1247). Yang belum: 18.4 menandai R09-7 (cara bagi radd: satu orang ambil semua; satu kelompok sama rata; beberapa kelompok sebanding saham), R09-8, R09-9 'tidak' untuk ketiganya ('tidak diverifikasi; ikut K09-1'). Pertanyaan: (1) Boleh R09-7 dan R09-9 ditandai 'ya' untuk [HNB] dan [HNF] di KB 18.4 setelah dicek ke Mughni 6/295 dan Mabsuth 29/175 (halaman yang sudah dikutip)? R09-8 untuk keduanya diganti overlay K09-1 (radd tanpa syarat baitul mal). (2) [MLK]: kutipan 'Iqd menyebut dzawil arham lebih dulu lalu radd; mana yang didahulukan bila keduanya ada, dan apakah default sistem memakai cabang 'imam tidak adil' (alasan sama dengan default [SYF] di 9.4)? Kalau belum ada nukilan, [MLK] tetap TIDAK_DIDUKUNG. Setelah dijawab: tambah field `radd` di AturanMadzhab (rulesets) dan pakai ref 'K09-1' di tahap radd untuk madzhab itu; uji B09–B11 di Hanbali/Hanafi (hasil sama dengan [SYF] bila tanpa pasangan dan tanpa dzawil arham).
- [o] T279 👤 🧠 Revisi teks DB lewat portal admin: FAQ 'Kasus apa yang belum bisa dihitung?' (slug kasus-apa-yang-belum-bisa-dihitung) dan entri R03-7 — HSL-010b; catatan KB 18.4 R04-6 — HSL-008
  Usulan isi (pemilik memutuskan redaksi): yang SUDAH dihitung: anak dalam kandungan (bab 13a), orang hilang (13b), khuntsa (13c), wafat bersamaan (13d), dzawil arham menurut Syafi'i (bab 14). Yang BELUM: radd dan dzawil arham untuk Hanafi/Maliki (dan radd Hanbali sampai T278 selesai); kasus dengan terlalu banyak kemungkinan, aplikasi meminta data dilengkapi; murtad di luar cakupan. Entri R03-7 cukup kaidahnya (hanya saudara seibu, laki-laki lewat perempuan yang mewarisi) tanpa klaim 'belum dihitung'. KB 18.4 baris R04-6 kolom Dasar: tambahkan '[HNF] butir 1 = K05-1, butir 2 ikut R07-1 (ya), butir 3 belum dikaji' supaya sesuai keputusan T032.
- [x] T034 🧠 Kartu TIDAK_DIDUKUNG dan PERLU_INPUT / Langkah demi langkah: tashih, bagian awal, ra — HSL-011 (HSL-012 dipecah ke T034b)
  Selesai: 7452ee8f · cek: B09 → madzhab Maliki → 'Pembagian sisa (radd) belum tersedia untuk madzhab Maliki.' (tanpa R09-7); kasus ayah 'belum tahu' hidup/wafat → 'Apakah Ayah masih hidup saat … wafat?' tanpa '(bab 13b)'. 5 kunci diksi baru (hasil.alasan.belum_tersedia_radd, _dzawil_arham, _umum, tanya_masih_hidup, tanya_agama) perlu diterbitkan. Belum: tombol 'Ubah data' masih ke langkah 1, bukan lompat ke bagian orang itu; kalimat engine lain hanya dibersihkan lewat regex (bersihkanKodeTeknis), idealnya dipindah ke diksi (CPY-028).
- [ ] T034b 🧠 Pecah narasi tashih/radd/bagian awal jadi tahap lebih ringan (maks. satu istilah baru per tahap) — HSL-012
  Ditunda: perubahan skrip explain + snapshot emas, lebih dari ±1 jam dan menyentuh urutan penjelasan hukum; kerjakan terpisah.
- [x] T035 🧠 "Kenapa begitu?" / Modal orang, pelajaran, FAQ, glosarium — HSL-013, HSL-014
  Selesai HSL-014 (a): e86cb499 · cek: #/belajar pelajaran apa pun, FAQ, glosarium, kuis, modal orang → tak ada lagi 'Draf, belum direview tim keilmuan'; Beranda (footer 'Tentang ARIF') memuat pernyataan materi disusun dengan bantuan AI dan dikoreksi tim pengembang. 1 kunci diksi baru (beranda.tentang_materi_ai). Sisa HSL-013 (penjelasan per rujukan) = konten, bukan kode.
  Selesai bagian tampilan: 834f1acd · cek: Hasil → ketuk orang → 'Kenapa begitu?' → dalil: sumber tampil 'Al-Bukhari no. 2742; Muslim no. 1628, …' tanpa 'hadits:bukhari:…'/'shamela:…'; lencana draf di modal orang, pelajaran, FAQ, kuis, glosarium kini satu redaksi 'Draf, belum direview tim keilmuan'. Tanpa kunci diksi baru.
  Keputusan: HSL-014: lencana 'tim keilmuan' masih tampil di mana-mana. Pilih: (a) hapus lencana dari modal/pelajaran/FAQ/glosarium dan taruh satu pernyataan di Tentang, atau (b) tetap tapi ganti klaim 'tim keilmuan' (alur itu tidak ada, materi ditulis GPT dan dikoreksi tim pemilik) menjadi mis. 'Draf, belum diperiksa ulang'? Ini soal klaim status ke publik. Juga HSL-013 sisa: 'satu alasan awam dulu' di atas sumber butuh isi penjelasan per rujukan (konten, bukan kode).
  Diputuskan pemilik 2026-12-15: (a) hapus lencana 'tim keilmuan'/draf dari modal, pelajaran, FAQ, glosarium; taruh satu pernyataan jujur di halaman Tentang (materi disusun dengan bantuan AI dan dikoreksi tim pengembang, rujukan ke KB). Teks lewat diksi.
- [ ] T036 Mode العربية, Hasil dan Langkah / Hero Hasil, chip "Pasti" — HSL-015, HSL-016
  Selesai HSL-016: d6d09653 · cek: #/hitung → kasus dengan harta 0 → Hasil: chip 'Menunggu harta' (bukan 'Pasti') dan ubin 'Harta dibagi: Belum diisi / Isi harta untuk melihat rupiah'. 3 kunci diksi baru (hasil.status_menunggu_harta, hasil.harta_belum_diisi, hasil.harta_belum_diisi_ket) perlu diterbitkan. Sisa (bagian 'Bagianmu' di hero tetap ••••).
  Keputusan: HSL-015 (mode العربية): separuh Hasil dan seluruh narasi langkah/Sinema tetap Indonesia. Pilih: (a) terjemahkan (butuh teks Arab ratusan kunci, saya tidak mengarang kalimat hukum Arab; perlu paket instruksi GPT seperti materi), atau (b) tampilkan catatan 'sebagian layar belum berbahasa Arab' dan sembunyikan Sinema di mode Arab? Usul saya: (b) dulu.
  Diputuskan pemilik 2026-12-15: (a) terjemahkan. Buat paket instruksi GPT (pola docs materi-ditulis-gpt) berisi daftar kunci diksi yang belum berbahasa Arab + glosarium + larangan mengarang kalimat hukum; agen hanya menyiapkan paket dan jalur impor, terjemahan diisi pemilik/GPT. Sampai terjemahan masuk, jangan sembunyikan apa pun.
- [ ] T037 🧠 Tutup modal orang, Bagikan, Pilih madzhab, la / Dialog Bagikan (tamu) — HSL-017, HSL-018
  Selesai sebagian: 9c0d7327 + fix susulan · cek: Hasil → ketuk orang (atau Langkah demi langkah, Pilih madzhab, Bagikan tautan, Ubah harta) → Esc → fokus kembali ke tombol pemicu (bukan BODY); Bagikan (tamu) → daftar teks menyebut 'Kakak/adik … tidak mendapat bagian. Terhalang oleh Ayah.'; 'Hapus kasus ini' untuk tamu: 'Dihapus dari perangkat ini.' (tanpa 'akunmu'). Hook ui/fokus.ts (useKembalikanFokus) dipasang di 8 dialog. 2 kunci diksi baru: hasil.ringkasan_teks.baris_terhalang, hasil.bagikan_lembar.hapus_kasus_ket_perangkat. Belum: latar tidak `inert` (dialog tanpa jebakan fokus penuh, HSL-042 terpisah).
  Keputusan: HSL-018: (a) kalimat penutup teks Bagikan 'Alasan tiap bagian: buka tautan hasil.' menjanjikan tautan yang tidak ada di teks; saya tidak mengubahnya karena baris itu dan tesnya bentrok dengan branch claude/saran-web-jurnal (yang menambah baris jejak persis di atasnya). Usul: setelah branch itu merge, ganti kalimat jadi 'Mohon dicek ulang ke ustadz.' kalau tautan tidak disertakan. (b) 'Hapus kasus ini' (tombol/tautan merah) dipindah keluar lembar Bagikan ke kaki Hasil? Usul: ya, karena tempatnya tak terduga.
  Diputuskan 2026-12-15: (a) ganti kalimat penutup setelah merge branch latihan (bagian itu tetap [p] bila bentrok); (b) ya, pindahkan 'Hapus kasus ini' keluar lembar Bagikan ke kaki Hasil sebagai tautan teks merah.
- [p] T038 🧠 Cetak dan Unduh / Hasil di HP 390/360 — HSL-019, HSL-020
  Selesai HSL-020: 92162600 · cek: 390 → #/hitung → 'Istri dan anak' → Hasil: baris 'Istri' kini di y≈630 (sebelumnya 716, di balik bar bawah); bilah atas dua baris, ubin harta dua baris; di 360 tab Tabel ada petunjuk 'Geser ke samping untuk melihat kolom lainnya.'; 'Ahli waris' di kartu info tak lagi menulis '0 tidak mendapat'. 2 kunci diksi baru: hasil.geser_tabel, hasil.ringkas_ahli_waris_semua. HSL-019 (cetak): [p] menunggu merge branch claude/saran-web-jurnal (sudah menambah gaya/cetak.css dan tombol Cetak di lembar Bagikan); sisa setelah merge: nama berkas unduhan memuat judul/tanggal.
- [x] T039 Pohon pratinjau Hasil / Hasil gharqa (TC-B37, B38) — HSL-021, HSL-022
  Selesai: d4d70177 · cek: 360/390 → Hasil → pohon pratinjau: skala tidak turun di bawah 0,75 (teks simpul ≥ ±11 px; pohon yang lebih lebar dari panel digeser). Gharqa (dua anak, keduanya 'bersamaan' wafat): kolom 'Harta Anak laki-laki 1/2' dan kalimat 'dari …' bernomor. Tanpa kunci diksi baru.
- [ ] T040 Hasil munasakhat M2, modal Istri dan teks Bag / Hasil haml (TC-B50) — HSL-023, HSL-024
  Selesai HSL-024: 3264b557 · cek: Lab Hitung → ahli waris + anak dalam kandungan, 'hitung sekarang', harta bukan kelipatan (mis. Rp 1.200.007) → Hasil: baris 'Sisa pembulatan' tampil di bawah 'Ditahan' sehingga daftar menutup ke total. Tanpa kunci diksi baru.
  Ditunda HSL-023 (munasakhat M2): perlu baris baru 'istri 9 (3×3) + ibu 7 (1×7) = 16' dan modal Istri/teks Bagikan yang menjelaskan kasus berlapis, yaitu kalimat penjelasan baru di Munasakhat.tsx/modal; lebih dari ±1 jam, belum dikerjakan.
  Keputusan: HSL-023: boleh saya tulis rumus 'bagian dari mayit pertama × pengali + bagian dari mayit kedua × pengali' sebagai kalimat tampilan murni dari angka tabel munasakhat (tanpa aturan baru)? Usul: ya, satu baris di ubin 'Urutan pembagian' + satu kalimat di teks Bagikan ('Anak perempuan wafat sebelum harta dibagi').
  Diputuskan 2026-12-15: ya, kalimat tampilan murni dari angka tabel munasakhat, tanpa aturan baru.
- [ ] T041 Hasil, modal penjelasan orang (mis. Anak pere / Hasil: daftar, hero, teks Bagikan — HSL-032, HSL-033
  Selesai HSL-032: 99dcb670 · cek: 390 → kasus apa pun → ketuk 'Anak perempuan' → modal: tak ada gulir samping (isi 388/388), blok 'Dasar' satu kolom penuh. Akar: kelas .dasar dari materi.css (display:flex) menempel ke li.titik-modal.dasar, ditambah grid .isi-modal tanpa minmax(0,1fr). Tanpa kunci diksi baru.
  Keputusan: HSL-033 (label sudut pandang): daftar/Bagikan menulis 'Istri', 'Ibu' menurut mayit, sedangkan Periksa menurut pengguna. Pilih (a) tambah kata 'almarhum' di label daftar dan teks Bagikan ('Ibu almarhum', 'Istri almarhum'), atau (b) pakai nama bila diisi dan 'Ibu (dari almarhum)'? Mengubah label berdampak ke banyak snapshot/tes dan satu baris pesan Bagikan yang juga diubah branch claude/saran-web-jurnal, jadi saya tunda sampai merge dan keputusan.
  Diputuskan pemilik 2026-12-15: label = nama orang sebagai label utama + peran kecil di bawahnya dengan keterangan almarhum, mis. 'Fatimah' / 'Ibu almarhum Ahmad' (tanpa nama → peran + 'almarhum'). Berlaku di daftar, modal, teks Bagikan. Hunk yang bentrok dengan branch latihan tetap [p].
- [ ] T042 Teks Bagikan (tamu), alur awam / Hasil, panel "Sudah ada yang menerima sebagia — HSL-034, HSL-035
  Selesai HSL-034: b6a4376c · cek: Hasil kasus dengan utang (mis. harta Rp 750 jt, utang Rp 50 jt) → Bagikan → pratinjau: 'Harta yang dibagi: Rp 700.000.000 (dari harta Rp 750.000.000, dikurangi biaya jenazah, utang, dan wasiat Rp 50.000.000)' dan baris 'Sisa pembulatan: Rp …' bila ada. 2 kunci diksi baru: hasil.ringkasan_teks.harta_dipotong, hasil.ringkasan_teks.pembulatan. Nama almarhum kosong: sisa HSL-034 (branch jurnal sudah memakai sebutanAlmarhum).
  Keputusan: HSL-035 (panel 'Sudah ada yang menerima sebagian?'): panel hanya mengisi tabel kecil, hero dan daftar tetap memakai harta penuh. Usul: (a) tambah kolom 'Masih diterima' di daftar utama dan ubin hero 'Masih dibagi', daftar tetap menampilkan hak penuh; atau (b) panel diberi satu kalimat penjelas 'Daftar di bawah menunjukkan hak penuh, bukan sisa'. Saya condong ke (b) dulu (murah, jujur); (a) menyentuh model tampilan dan lapis munasakhat.
  Diputuskan pemilik 2026-12-15: (b) satu kalimat penjelas di panel: daftar di bawah menunjukkan hak penuh, bukan sisa yang masih diterima. Lewat diksi.
- [x] T043 Hasil **1024**, kartu "Siapa dapat berapa?",  / Langkah demi langkah (Teks/Sinema), #/hitung/ — HSL-036, HSL-042
  Selesai HSL-042: 226bb6a3 · cek: #/hitung/<kasus> → Langkah demi langkah → Tab 14x: fokus tetap di dalam dialog; Esc, panah kiri/kanan bekerja walau fokus di luar. Selesai HSL-036: 226bb6a3 (CSS: alasan dibatasi clamp(120px,32vw,240px); belum dilihat di layar 1024, cek: kasus dengan satu anak beda agama, Hasil di 1024, alasan tak menumpuk nama). Tanpa kunci diksi.
- [ ] T044 🧠 Lainnya > "Rekam video" / Rekam video, durasi dan ukuran — HSL-043, HSL-044
  Selesai HSL-043, HSL-044: 226bb6a3 · cek: Lainnya → Rekam video: keterangan 'tanpa suara · ±N menit · ±M MB, berhenti sendiri'; saat merekam muncul tautan 'Berhenti merekam'; bitrate 4 → 1,5 Mbps; saat merekam narasi tak diucapkan (video bisu), lama langkah = lama baca. Kunci diksi baru: langkah.rekam_taksiran, langkah.rekam_berhenti.
  Keputusan: HSL-043 alternatif: rekaman bisu dijujurkan lewat label. Apakah pemilik ingin video bersuara (butuh rekam audio tab, hanya sebagian peramban) atau takarir selalu tampil di video? Usul: biarkan bisu + label jujur, takarir sudah tampil di panggung.
  Diputuskan 2026-12-15: biarkan bisu + label jujur (sudah dikerjakan); tandai selesai bila HSL-043/044 sudah beres.
- [x] T045 Adegan terakhir sinema (tahap rupiah / hasil  / Bar bawah saat sinema diputar — HSL-045, HSL-046
  Selesai HSL-045, HSL-046: 226bb6a3 · cek: sinema kasus Istri+Anak sampai langkah terakhir: tabel babak terakhir (nama, bagian, asal masalah, tashih, Rp) tampil di atas kalimat penutup; diam 3 dtk: bar redup (bukan hilang), tetap bisa diketuk, fokus keyboard membuatnya terang penuh. Tanpa kunci diksi.
- [ ] T046 🧠 Papan/takarir istilah Arab / Sinema di 390, tabel bertahap (M2 tahap 7 lan — HSL-047, HSL-048
  Selesai HSL-048: 226bb6a3 · cek: 390 → sinema kasus Istri+Anak, mundur dari akhir ke tahap Tashih/Nominal: kolom yang sedang terisi tergulir ke dalam pandangan (kanan -19 px dari tepi, dalam padding).
  Keputusan: HSL-047 (istilah Arab tanpa arti awam: kalalah, tabayun, tadakhul, hajb nuqshan, mu'ashshib, ru'us): perlu kalimat arti awam baru di narasi packages/explain; definisinya harus dari glosarium KB (docs/kb/15). Usul: satu klausa 'artinya ...' per istilah, diambil dari kolom arti awam glosarium, hanya saat istilah pertama muncul. Setujui sumber glosarium dan diksi?
  Diputuskan 2026-12-15: ya, satu klausa 'artinya …' per istilah pada kemunculan pertama, diambil dari docs/kb/15_glosarium.md (arti awam), lewat diksi narasi.*.
- [x] T047 Bilah kemajuan sinema, 390 / Sinema di ponsel lanskap 844 x 390 (M. t-seba — HSL-049, HSL-051
  Selesai HSL-049, HSL-051: 226bb6a3 · cek: 390 → sinema: ruas tahap jadi penanda saja (lompat lewat Lainnya), 'Kembali' tinggi 44 px; 844x390 lanskap: kepala dan bar dirapatkan, panggung bisa digulir, papan terlihat. Tanpa kunci diksi.
- [ ] T048 🧠 Tombol Kembali peramban/Android saat dialog t / Visual pohon di tahap "Siapa yang mewarisi" ( — HSL-052, HSL-053
  Selesai HSL-052: 226bb6a3 · cek: Hasil kasus apa pun → Langkah demi langkah → tombol Kembali peramban: dialog tertutup, hash tetap. Berlaku juga di Ubah nama kasus, Bagikan, Madzhab, modal orang/harta/jumlah (hook di ui/fokus.ts). Catatan: dialog yang menutup dirinya lalu membuka dialog lain dalam satu ketukan meninggalkan satu entri riwayat kosong; DialogKonfirmasi/Penjaga sengaja tidak ikut.
  Selesai HSL-053 sebagian: 226bb6a3 · cek: Langkah demi langkah (Teks atau Sinema) kasus Istri+Anak, tahap 'Siapa yang mewarisi': pohon hanya menyorot, bagian tampil '?' sampai kolom Bagian terisi, Rp baru setelah Nominal terisi. Tanpa kunci diksi. Belum: H2-008 (pohon q-hajb menarik panah bertahap).
  Keputusan: H2-008 (bagian HSL-053): usul sorot bertahap pohon q-hajb (langkah 1 netral, 'menghalangi' menarik panah, terhalang ditandai sesudahnya). Itu mengubah data visual linimasa di packages/explain, bukan hanya tampilan. Boleh saya ubah urutan sorot linimasa untuk tahap hajb?
  Diputuskan 2026-12-15: boleh mengubah urutan sorot linimasa tahap hajb di packages/explain (data visual, bukan aturan); snapshot emas yang berubah dijelaskan di commit.
- [ ] T049 Putar otomatis dengan suara, bila ucapan gaga / Penyaluran dua pengaturan suara — HSL-054, HSL-056
- [ ] T050 Sinema, tahap penggabungan munasakhat (M2 tah / Tabel faraidh di Hasil (TabelFaraidh.tsx) — HSL-057, HSL-080
- [ ] T051 Semua tabel faraidh kecuali tabel Latihan: Ha / Layar penuh: geser dengan keyboard — HSL-081, HSL-086
- [ ] T052 Layar penuh di layar sentuh / Layar penuh: "Pas ke layar" pada keluarga bes — HSL-087, HSL-089
- [ ] T053 Membuka Sinema (#/hitung/<id>, Langkah demi l / Seluruh Sinema, papan keyboard — HSL-096, HSL-097
- [ ] T054 Panel "Lainnya" saat Sinema diputar / Tombol Kembali sampai langkah 1 (Sinema, semu — HSL-098, HSL-099
- [ ] T055 🧠 Pohon di Sinema, 390 (q-hajb tahap 2 langkah  / Papan/caption utama Sinema, perpindahan antar — HSL-100, HSL-101
- [ ] T056 🧠 Takarir/suara Sinema, satuan dan nama (q-aul, / Tahap 3 kasus radd (q-radd, langkah 3.2-3.3) — HSL-102, HSL-103
- [ ] T057 Akdariyyah dan Musyarrakah di Sinema (q-akd,  / Istilah bergaris titik di papan Sinema (mis.  — HSL-104, HSL-105
- [ ] T058 Pertama kali membuka Sinema (semua kasus) / Urutan Tab di dialog Sinema — HSL-106, HSL-107
- [ ] T059 🧠 Gambar kotak harta di tahap 'aul dan radd (q- / Lainnya > Rekam video, dibatalkan — HSL-108, HSL-109
- [ ] T060 Rekam video, dialog ditutup saat menunggu izi / Rekam video, pengguna memakai tombol "Berhent — HSL-110, HSL-111
- [ ] T061 Lompat tahap dan kasus tanpa langkah / Adegan penutup kasus 60 ahli waris (h3-banyak — HSL-112, HSL-113
- [ ] T062 🧠 Putar otomatis kasus besar (h3-banyak langkah / Gharqa (wafat bersamaan), tahap "Harta almarh — HSL-114, HSL-115
- [ ] T063 🧠 Pohon layar penuh, legenda #/hitung/<id> → La / Hasil, pohon, kasus dengan anak mafqud (p2-st — HSL-140, HSL-141
- [ ] T064 🧠 Hasil dan layar penuh, pewaris dengan ≥2 istr / Pohon Hasil dan contoh materi (#/lab/contoh/5 — HSL-142, HSL-143
- [ ] T065 Label generasi lintas layar (Wizard langkah 3 / Pohon di Hasil, bacaan pembaca layar — HSL-144, HSL-145
- [ ] T066 Simpul "Tidak mewarisi" tanpa alasan (dzawil  / Garis pohon poligami: sambungan menumpuk (p2- — HSL-146, HSL-147
- [ ] T067 🧠 Sinema/Teks, semua kasus non-Syafi'i (#/hitun / Sinema dzawil arham + istri (h4-dza-syafii ta — HSL-157, HSL-161
- [ ] T068 🧠 Sinema dzawil arham (h4-dza-syafii, 26 langka / Modal orang, Paman terhalang saudara sebapak  — HSL-169, HSL-176
- [ ] T069 Dialog Langkah demi langkah (Teks atau Sinema / Langkah demi langkah (Teks), istilah bergaris — HSL-177, HSL-180
- [ ] T070 🧠 Langkah demi langkah, tahap "Supaya bagian ja / Langkah demi langkah → "Kenapa begitu?" → "Li — HSL-182, HSL-183
- [ ] T071 🧠 Langkah demi langkah, tahap "Harta yang dibag / "Kenapa begitu?" pada langkah dasar "Harta ya — HSL-184, HSL-185
- [ ] T072 🧠 Langkah demi langkah, tahap "Bagian awal tiap / Modal orang, tab "Hitungan → Rupiah", saat ad — HSL-186, HSL-188
- [ ] T073 Wizard Keluarga, kartu Istri / Penghitung "Paman kandung ayah" — LAB-004, LAB-005
- [ ] T074 Wizard Keluarga, urutan dan relevansi kartu / Kartu orang "Sudah meninggal" — LAB-006, LAB-007
- [ ] T075 Kartu "Kamu" (langkah 3 akhir) / Awal Lab, 6 tombol kartu dan tombol "Buka" — LAB-008, LAB-011
- [ ] T076 Awal Lab, templat "Istri dan anak" dan "Ibu d / Awal Lab, Kasusmu — LAB-012, LAB-013
- [ ] T077 Awal Lab, Impor file / URL rekaan #/hitung/xyz, /langkah/99, #/asdf — LAB-014, LAB-015
- [ ] T078 Seluruh wizard dan "Ubah data" / Pintu Lab ("Belajar atau latihan soal" / "Kas — LAB-016, LAB-017
- [ ] T079 Langkah 1, nama almarhum / Langkah Harta, mode "Rinci per jenis" — LAB-018, LAB-019
- [ ] T080 Dialog "Hapus Suami?", dialog Kasusmu (Beri n / Wizard, kartu Anak setelah Istri hamil — LAB-020, LAB-021
- [ ] T081 Pertanyaan "apakah Ibu/Istri sedang hamil?" / Dialog "Janin Ibu dari siapa?" — LAB-022, LAB-023
- [ ] T082 Khuntsa dan wafat bersamaan via wizard / Pertanyaan "Ada yang hilang tanpa kabar?" → d — LAB-024, LAB-025
- [ ] T083 Pohon mini Keluarga / Navigasi Lab Hitung — LAB-026, LAB-027
- [ ] T084 🧠 Kasusmu #/riwayat / Kasusmu, mode العربية — LAB-028, LAB-029
- [ ] T085 Jalan "Belajar", menu "Tambah mertua, menantu / Dialog tambah kerabat dari menu hubungan jauh — LAB-054, LAB-057
- [ ] T086 🧠 Wizard Keluarga, Ibu "Sudah meninggal" lalu " / Hasil, dialog "Pilih madzhab" — LAB-058, LAB-059
- [ ] T087 🧠 Navigasi Back dari Hasil / Wizard "Kasus keluarga", kartu "Anak dari Ibu — LAB-060, LAB-061
- [ ] T088 Kartu "Anak dari Ibu" / Pintu cepat "Belajar atau latihan soal", lang — LAB-062, LAB-089
- [ ] T089 Impor berkas → wizard (#/hitung) / Penyimpanan kasus lintas tab — LAB-092, LAB-097
- [ ] T090 🧠 Hapus kasus: Hasil (lewat Bagikan) vs Kasusmu / Pintu cepat, langkah 4 Periksa — LAB-103, LAB-106
- [ ] T091 Wizard langkah 3 "Keluarga", menandai anak wa / Wizard "Hal lain" (hitung.kondisi_*, hitung.k — LAB-109, LAB-111
- [ ] T092 🧠 Daftar penerima dan Periksa kasus berlapis / Tabel munasakhat, dialog Istri, M3, M10-M12 — PRK-002, PRK-003
- [ ] T093 Periksa /langkah/4 / Contoh jadi #/lab/contoh/<pelajaran>/<n> — PRK-004, PRK-005
- [ ] T094 Mafqud via wizard / Hasil kasus berlapis (T2) #/hitung/<id> — PRK-006, PRK-012
- [ ] T095 🧠 Prasyarat 12-1, 11-1, 6-3 / Durasi dan panjang 5-1 — BLJ-001, BLJ-002
- [ ] T096 🧠 1-1, 7-2, 12-1 / Pelajaran 4-3, 12-3 — BLJ-003, BLJ-004
- [ ] T097 Pelajaran dan umpan balik kuis (5-1 tabel 2b, / Kuis inline di pelajaran (1-1) — BLJ-007, BLJ-009
- [ ] T098 Penandaan selesai / Seluruh bank kuis pelajaran (227 soal, modul  — BLJ-010, BLJ-018
- [ ] T099 🧠 41 soal di 10-1..10-4 dan modul 12-15 (19 pel / 12-2 tanzil, tabel dan soal ke-3 — BLJ-021, BLJ-022
- [ ] T100 Soal 14-5, 12-4, 15-x, 10-1, 13-3 / 1-4 hibah dan harta bersama — BLJ-023, BLJ-025
- [ ] T101 Modul 12-15 (19 pelajaran) / 20 pelajaran berblok kasus-berkas — BLJ-027, BLJ-028
- [ ] T102 Tabel pelajaran di HP (390), contoh #/belajar / Pohon materi (Belajar 11–15) — BLJ-034, BLJ-036
- [ ] T103 🧠 Belajar, "Daftar materi" (laci, ≤860 px) / Berkas pelajaran sumber (55) — BLJ-038, BLJ-039
- [ ] T104 🧠 Pelajaran tahap hitung (7-2, 6-3, 6-1, 6-2, 7 / Pelajaran sumber, tooltip istilah — BLJ-040, BLJ-041
- [ ] T105 Pelajaran snapshot 1-1 "Apa itu faraidh?" (pe — BLJ-042
- [ ] T106 Kuis konsep, mode ujian, "Selesaikan" / Sesi kuis, muat ulang — LAT-001, LAT-002
- [ ] T107 Kuis mode ujian, hasil / Kuis mode "langsung" — LAT-003, LAT-004
- [ ] T108 🧠 Soal acak (pratinjau) / Soal hitung, tangga bantuan — LAT-005 ⏸, LAT-006
- [ ] T109 Umpan balik salah / Penyimpanan progres — LAT-007, LAT-008
- [ ] T110 Latihan, jalur "acak" dan kode soal / Latihan soal H-17, tabel isian (1440) — LAT-009 ⏸, LAT-013
- [ ] T111 Latihan, paket kuis konsep (#/latihan/kuis) / Soal Hitung H-14 (al-Akdariyyah), Tabelmu dan — LAT-016 ⏸, LAT-020
- [ ] T112 🧠 Soal Hitung, panel "Cara mengisi" tabel (H-16 / Soal Hitung, kartu "Pembahasan langkah demi l — LAT-021, LAT-022
- [ ] T113 🧠 Kuis konsep, mode ujian, ringkasan skor dan b / Pembahasan kuis konsep, "Dalil" → "Buka di Ru — LAT-023, LAT-024
- [ ] T114 Latihan, tab Kuis, filter "Semua tingkat" dan / Kuis konsep #/latihan/kuis/<paket> mode latih — LAT-026 ⏸, LAT-031
- [ ] T115 🧠 Menu, beranda, AMIN, hasil / Dialog penjaga, riwayat — CPY-002, CPY-003
- [ ] T116 Seluruh Lab vs Belajar / Belajar, Latihan, Hasil — CPY-004, CPY-005
- [ ] T117 🧠 Bilah simpan Hasil vs Lab; aksi berkas / Rujukan, Harta, Bagikan, panel KHI — CPY-006, CPY-007
- [ ] T118 Layar galat mesin, validasi wizard, impor / Modal Ubah harta, Ubah jumlah — CPY-008, CPY-009
- [ ] T119 🧠 Impor berkas rusak / FAQ madzhab dan cakupan — CPY-010, CPY-011
- [ ] T120 Panel "Kalau menurut KHI" / Mode العربية seluruh situs — CPY-013, CPY-014
- [ ] T121 🧠 Hasil PERLU_INPUT dan TIDAK_DIDUKUNG, kartu " / Penjelasan dalil di Hasil/Lab (layar/Penjelas — CPY-028, CPY-029
- [ ] T122 🧠 Penjelasan hasil (kasus dzawil arham, radd ke / Pintu masuk Lab (hero #/hitung) dan beberapa  — CPY-039, CPY-043
- [ ] T123 Awal Lab dan awal wizard (Siapa nama almarhum — CPY-044
- [ ] T124 Beranda "Tentang tim" / Beranda ubin Latihan — BRD-002, BRD-003
- [ ] T125 Beranda hero / Peringkat, opt-in — BRD-004, BRD-005
- [ ] T126 🧠 Tanya jawab (fatwa), FAQ madzhab / Teks bagikan WhatsApp — BRD-006, BRD-007
- [ ] T127 🧠 Rujukan / Rujukan, saring — BRD-008, BRD-009
- [ ] T128 Tur Hasil, langkah 3 "Pelajari langkahnya" / Beranda tamu 390, di bawah demo — BRD-015, BRD-023
- [ ] T129 Beranda tamu 390, kesan 5 detik / Streak (header, kartu Beranda, #/peringkat) — BRD-024, BRD-032
- [ ] T130 Hari aktif dan streak / Bank soal (1,18 juta soal) dan papan mingguan — BRD-033, BRD-034
- [ ] T131 #/peringkat, tab "Sepanjang waktu", "Peringka / Notifikasi push dan lonceng: streak terancam — BRD-035, BRD-038
- [ ] T132 Notifikasi peringkat turun (lonceng/push) — BRD-040
- [ ] T133 🧠 Hasil kasus besar #/hitung/<id> (64 penerima) / Pohon "Layar penuh" di Hasil besar — KIN-002, KIN-003
- [ ] T134 🧠 Kuis K-03 (pembahasan), R02-8, #/rujukan hadi — DAL-001

## Gelombang 3: Visual dan gaya Logivo

- [ ] T135 **Header semua halaman, 768×1024** / **Header semua halaman, 1024×768 (dan ±800)** / Wizard, **360×640 dan 390×844** — VIS-002, VIS-003, VIS-004
- [ ] T136 🧠 Dialog "Pilih madzhab" dan panel notifikasi,  / Pelampung "Nemu masalah? Laporkan" di Hasil * / Hasil "Apa yang dipakai di hitungan ini?", ** — VIS-005, VIS-006, VIS-007
- [ ] T137 🧠 Pohon dan tabel Hasil, **390** (juga 1440-360 / Stepper wizard, **390/360** / Hero Latihan, Belajar, Lab, Riwayat, **390-14 — VIS-008, VIS-009, VIS-010
- [ ] T138 Latihan: tabel isian H-01, kuis, mode ujian,  / Mode العربية, Beranda/Hasil/Kasusmu, **390/36 / Periksa dan Hasil, **360** — VIS-011, VIS-012, VIS-013
- [ ] T139 Toast, hash, ikon header / Belajar, nav Latihan, wizard / Kasusmu dan pohon mini — VIS-014, VIS-015, VIS-016
- [ ] T140 Animasi masuk / Beranda dan semua halaman di **1200** dengan  / Rujukan di 360 — VIS-017, VIS-018, VIS-019
- [ ] T141 Layar penuh pohon di 360 / Seluruh layout / Hero Beranda, 360 → 1440 — VIS-020, VIS-021, VIS-022
- [ ] T142 Pelampung "Nemu masalah? Laporkan" (.dok-lapo / Materi, nomor bagian ("01", "02", "03"…) / Beranda (kartu contoh hidup) dan Lab (hero),  — VIS-023, VIS-024, VIS-025
- [ ] T143 Beranda (pilih contoh), Materi (peta bab dan  / Penggulir horizontal / Semua layar, tepi atas (390) — VIS-026, VIS-027, VIS-028
- [ ] T144 Peringkat #/peringkat / Kebijakan privasi #/privasi / Syarat layanan #/syarat — GAY-001, GAY-002, GAY-003
- [ ] T145 Privasi, Syarat / Seluruh aplikasi, kaki halaman / Kepala (nav) lintas halaman — GAY-004, GAY-005, GAY-006
- [ ] T146 🧠 FAQ, Tanya jawab, Glosarium, AMIN / Gaya global, sisa neobrutalism / Semua tombol .aw-btn — GAY-007, GAY-008, GAY-009
- [ ] T147 🧠 Belajar (bagian riwayat dan reset) / Aksi sekunder lain berbingkai / Kasusmu (#/riwayat) — GAY-010, GAY-011, GAY-012
- [ ] T148 Peringkat / Peringkat, keadaan kosong/galat/memuat / Peringkat: ajakan masuk — GAY-013, GAY-014, GAY-015
- [ ] T149 🧠 Tipografi judul halaman / Kembali dan Bagikan lintas halaman / Pesan di #/k/<slug> (tidak ada/perlu masuk/di — GAY-016, GAY-017, GAY-018
- [ ] T150 #/lab/contoh/<slug>/<i> tak valid / Percakapan AMIN #/amin / Tebal garis — GAY-019, GAY-020, GAY-021
- [ ] T151 Warna di luar token / Simbol teks ✓ dan ★ / Mode belajar di Hasil — GAY-022, GAY-023, GAY-024
- [ ] T152 Confetti / Peringkat / Privasi/Syarat — GAY-025, GAY-026, GAY-027
- [ ] T153 🧠 Satu halaman "Tentang" / Komponen Pesan / Dialog "Ubah …" dari menu simpul pohon — GAY-028, GAY-029, GAY-030
- [ ] T154 Chip harta di Periksa (.jeda .harta), chip or / Ubin Lab (.ubin-h.mint), pratinjau bagikan, u / Hero Beranda, Belajar, Materi, Lab, Wizard, L — GAY-031, GAY-032, GAY-033
- [ ] T155 Benar/berhasil di Latihan, Periksa, keluarga, / CSS global — GAY-034, GAY-035, GAY-036
- [ ] T156 Seluruh teks / Label dan keterangan kecil / Tombol info kecil (.tombol-info), seluruh UI  — GAY-037, GAY-038, GAY-039
- [ ] T157 🧠 CSS global / Semua dialog/laci/lembar (Madzhab, Tambah ana / Susunan lapisan — GAY-040, GAY-041, GAY-042
- [ ] T158 Aksi sekunder berwujud teks (keputusan produk / Hover dan aktif komponen sejenis / Keadaan nonaktif — GAY-043, GAY-044, GAY-045
- [ ] T159 Fokus keyboard pada baris bagian, alur, info, / Header (semua halaman), Glosarium, Materi, FA / h2 pada halaman-halaman — GAY-046, GAY-047, GAY-048
- [ ] T160 Pengerasan sistem desain / Komponen bersama / Tipografi dan bentuk — GAY-049, GAY-050, GAY-051
- [ ] T161 🧠 Semua dialog kecuali dua, Hasil dan Belajar / Dialog Hasil, Lab, Belajar (dua keluarga komp / Hasil, "Ubah harta" (modal-latar); juga Ubah  — GAY-052, GAY-053, GAY-054
- [ ] T162 🧠 Hasil, "Ubah harta" (dan modal-latar berisian / Pilih madzhab (Hasil); Tambah anak (pohon lay / Penutup dialog — GAY-055, GAY-056, GAY-057
- [ ] T163 🧠 Seluruh aksi destruktif / Umpan balik simpan/salin/bagikan/unduh/tambah / Pohon layar penuh, menu "Bagikan" — GAY-058, GAY-059, GAY-060
- [ ] T164 🧠 Seluruh aksi destruktif / Dialog di HP — GAY-061, GAY-062

## Gelombang 4: Rapi (🟡/💡)

- [ ] T165 🧠 Daftar dan tabel / Kartu TIDAK_DIDUKUNG dan dialog madzhab / Langkah demi langkah / Modal, daftar, kontrol — HSL-025, HSL-026, HSL-027, HSL-028
- [ ] T166 A11y dan struktur / Lain-lain / Peluang / Hasil kasus 2/3 mayit, menandai anak wafat (1 — HSL-029, HSL-030, HSL-031, HSL-037
- [ ] T167 🧠 Banding madzhab, kasus yang sama di empat mad / Modal orang di Hasil, kasus radd / Hasil T1 setelah menambah ayah (1440) / Langkah demi langkah munasakhat — HSL-038, HSL-039, HSL-040, HSL-041
- [ ] T168 🧠 Berkas rekaman / Papan sinema (judul 24 px tengah) / Pengucapan suara / Panel Lainnya + kartu Hasil — HSL-058, HSL-059, HSL-060, HSL-061
- [ ] T169 Kepala dialog di 390 / Struktur semantik sinema / Tombol "Suara: nyala/mati" di Lainnya / "Kecepatan 1×" — HSL-062, HSL-063, HSL-064, HSL-065
- [ ] T170 Format rupiah di sinema / Sebutan orang di sinema / Tahap 1 (harta) / Sinema di 1440 x 900 — HSL-066, HSL-067, HSL-068, HSL-069
- [ ] T171 🧠 Tombol Lanjut/Panah kanan di langkah terakhir / Ketahanan ucapkan / Alasan hajb di tahap "Siapa yang mewarisi" (t / Kecepatan dan posisi tak diingat — HSL-070, HSL-071, HSL-072, HSL-073
- [ ] T172 🧠 Menutup di tengah rekaman / Kontrol Suara/Kecepatan di dalam "Lainnya" / Seluruh sinema / Jeda lalu Putar — HSL-074, HSL-075, HSL-076, HSL-077
- [ ] T173 🧠 Teks > Lainnya > "Tampilkan semua" / Nama mode "Sinema" / Tabel di sinema vs tabel Hasil (t-dasar) / Tabel Hasil dan sinema, kasus ada selisih pem — HSL-078, HSL-079, HSL-082, HSL-083
- [ ] T174 Hasil di 360 dengan angka sangat besar / Tabel Hasil, sel bagian / Layar penuh: tombol zoom / Pohon munasakhat (Hasil, qa-munas) — HSL-084, HSL-085, HSL-088, HSL-090
- [ ] T175 Dialog Bagikan: "Unduh file kasus" / Hasil, simpul "Terhalang" pada cucu / Menu Bagikan layar penuh: semantik / Pohon: peta dan filter — HSL-091, HSL-092, HSL-093, HSL-094
- [ ] T176 Zoom layar penuh / Pintasan keyboard pemutar / Panggung Sinema, klik/ketuk / Simpul "Terhalang" di pohon Sinema (1024 dan  — HSL-095, HSL-116, HSL-117, HSL-118
- [ ] T177 🧠 Langkah tanpa visual di Sinema (q-aul 8 dari  / Tempo adegan tanpa suara (lamaBacaMs) / Kesinambungan objek antar-langkah (q-aul taha / Munasakhat di Sinema (q-mnsk, M2, 71 langkah, — HSL-119, HSL-120, HSL-121, HSL-122
- [ ] T178 Kontrol Sinema: tanpa petunjuk dan penanda ge / Suara saat melangkah manual / Tabel bagian di Sinema untuk kelompok (q-aul  / Awal video rekaman — HSL-123, HSL-124, HSL-125, HSL-126
- [ ] T179 Unduh video / Penomoran urut di narasi (h3-banyak) / Ganti bahasa saat Sinema terbuka / Gharqa, "Almarhum pertama / kedua" — HSL-127, HSL-128, HSL-129, HSL-130
- [ ] T180 Tahap "Siapa yang mewarisi", pasangan / Kalimat penutup / Satu ahli waris saja (h3-satu, suami) / Taqdir (khuntsa, haml, mafqud) — HSL-131, HSL-132, HSL-133, HSL-134
- [ ] T181 🧠 Nada papan dan titik / Tak ada pantauan siklus hidup / findIndex di bilah kemajuan / Arah gerak saat Kembali dan Lanjut — HSL-135, HSL-136, HSL-137, HSL-138
- [ ] T182 HP: gestur Sinema / Hasil, pohon: label peran di dalam kurung / Pohon Hasil, istilah satu orang dua nama / Modal orang (ketuk simpul) untuk simpul wafat — HSL-139, HSL-148, HSL-149, HSL-150
- [ ] T183 Wizard langkah 3 dan Hasil, pewaris perempuan / Hasil 1440, kasus sedang (p2-kakek, 11 simpul / Hasil: pembukaan otomatis / Perubahan pohon (tambah/hapus orang) di wizar — HSL-151, HSL-152, HSL-153, HSL-154
- [ ] T184 🧠 Kasusmu #/riwayat: gambar mini pohon / Pohon: jenis kelamin dan identitas / Sinema tahap "Siapa yang mewarisi", Hanafi, k / Sinema satu ahli waris (h4-kakek-hanafi tahap — HSL-155, HSL-156, HSL-158, HSL-159
- [ ] T185 🧠 Sinema tahap "Bagian awal tiap orang", kakek  / Sinema dzawil arham tanpa nama (h4-dza-syafii / Takarir taqdir (narasi.taqdir.pembukaan.belum / Takarir 'aul (narasi.langkah.aul.contoh.naras — HSL-160, HSL-162, HSL-163, HSL-164
- [ ] T186 🧠 Takarir mani' (narasi.langkah.ahli_waris.dasa / Takarir dzawil arham dan radd (narasi.langkah / Sinema terbuka lalu madzhab diganti (lewat la / Sinema radd dengan pasangan (h4-nol tahap 4 l — HSL-165, HSL-166, HSL-167, HSL-168
- [ ] T187 Sinema, panel "Lainnya" / Rekam video, pesan galat (langkah.rekam_gagal / Rekam video, jalan sukses (aliran tiruan canv / Menu Rekam video di peramban tanpa CropTarget — HSL-170, HSL-171, HSL-172, HSL-173
- [ ] T188 🧠 Modal orang (ketuk simpul terhalang) di Hasil / Takarir tashih (narasi.langkah.tashih.potong, / Takarir/papan harta (narasi.langkah.harta.das / Langkah demi langkah, peralihan tahap "Memeri — HSL-175, HSL-178, HSL-179, HSL-181
- [ ] T189 Langkah demi langkah, buka ulang / Pemilih "Sisa pembulatan", opsi Rp 1 / Narasi suara (tombol pemutar di Sinema/Hasil) / Hasil, lembar Bagikan → "Hapus kasus ini" → B — HSL-187, HSL-189, HSL-190, HSL-191
- [ ] T190 Hasil, daftar, tabel, pohon, Sinema, narasi,  / Langkah demi langkah (teks, Sinema), Hasil, w — HSL-192, HSL-193
- [ ] T191 🧠 Tombol Lanjut, peta bagian / Dialog penjaga dan "Reset skenario" / Kasusmu di 1440 / Kartu "Hal lain" — LAB-030, LAB-031, LAB-032, LAB-033
- [ ] T192 Penghitung Istri / Penghitung anak / Kartu dan nama orang / Tahun wafat — LAB-034, LAB-035, LAB-036, LAB-037
- [ ] T193 Jawaban "Sudah pernah dibagi" / Semua langkah / Stepper dan tur / Teks kontekstual Kakek-nenek — LAB-038, LAB-039, LAB-040, LAB-041
- [ ] T194 Awal Lab dari Hasil / Nama merek / Mafqud / Kasusmu — LAB-042, LAB-043, LAB-044, LAB-045
- [ ] T195 Impor berkas valid / Templat "Istri dan anak" / Ganti bahasa / Mafqud — LAB-046, LAB-047, LAB-048, LAB-049
- [ ] T196 Impor / Dialog bayi / Wizard langkah 1, jawaban "Tidak tahu" / Langkah Harta, tombol "Rinci per jenis" — LAB-050, LAB-051, LAB-063, LAB-064
- [ ] T197 Wizard, hapus baris (Istri 2) / Jalan "Belajar", bagian "Kerabat lain", tauta / Wizard Keluarga, pertanyaan hamil pada kartu  / Jalan "Belajar", langkah 1 — LAB-065, LAB-066, LAB-067, LAB-068
- [ ] T198 🧠 Jalan "Belajar", penanda pewaris perempuan / Hasil, "Sudah ada yang menerima sebagian?" / Dialog tambah kerabat dari menu (Bibi vs Cici / Hasil, kasus hanya Suami (K09-1) — LAB-069, LAB-070, LAB-071, LAB-072
- [ ] T199 Dialog "Siapa yang sedang hamil?" dan "Tambah / Hasil, harta sangat kecil / Panel "Ringkasan kasus" (wizard), label "AHLI / Panel "Ringkasan kasus", "KONDISI KHUSUS" — LAB-073, LAB-074, LAB-075, LAB-076
- [ ] T200 Langkah Harta / Kartu Ibu/Ayah "Sudah meninggal" → "Sesudah" / Wizard Keluarga, urutan layar di 390 / Jalan Belajar, menu simpul Istri → Hapus (Ist — LAB-077, LAB-078, LAB-080, LAB-081
- [ ] T201 🧠 Wizard langkah 4, "Beda agama / Ikut menyebab / Wizard, layar penuh pohon ("Lihat pohon lengk / Dialog "Ubah …" dari menu simpul (jenis kelam / Wizard, "Reset skenario" di langkah 3 (kasus  — LAB-082, LAB-083, LAB-084, LAB-085
- [ ] T202 Menu simpul pohon / Kartu Paman kandung ayah setelah + / Impor berkas kasus — LAB-086, LAB-088, LAB-090, LAB-091
- [ ] T203 🧠 #/hitung/<id> (Hasil) untuk kasus belum lengk / Isian harta vs tahun wafat / Isian nama (wizard) / Kasusmu #/riwayat pohon mini — LAB-093, LAB-095, LAB-096, LAB-100
- [ ] T204 🧠 Kasusmu #/riwayat, tombol "Buka" / Wizard "Keluarga": pintu cepat vs wizard sung / Pertanyaan "beda agama / ikut menyebabkan kem / Periksa: pintu cepat vs wizard sungguhan — LAB-101, LAB-104, LAB-105, LAB-107
- [ ] T205 🧠 Kasusmu, kartu kasus / #/riwayat (Kasusmu kosong) / Alur Lab dan pesan "simpan dan lanjutkan" — LAB-108, LAB-110, LAB-112
- [ ] T206 Penamaan dan istilah / Status simpan dan "Ubah data" / Lain-lain / Periksa — PRK-007, PRK-008, PRK-009, PRK-010
- [ ] T207 Halaman "Contoh tidak ditemukan" #/lab/contoh — PRK-011
- [ ] T208 🧠 Materi 1-1, 5-1, 6-2, 7-2, 11-1, 12-1 / Prasyarat dan "Lanjutkan" / Kuis 1-1 / Widget "Coba sendiri" (1-1) — BLJ-005, BLJ-006, BLJ-008, BLJ-011
- [ ] T209 🧠 1-1 / #/belajar / Blok dalil di pelajaran / Akhir pelajaran — BLJ-012, BLJ-013, BLJ-014, BLJ-015
- [ ] T210 🧠 Awal pelajaran / tandaiPelajaranSelesai / 6-3 radd, kasus pembuka / 6-3 radd (dan sebagian modul 4-7) — BLJ-016, BLJ-019, BLJ-020, BLJ-024
- [ ] T211 🧠 8-1 ke rupiah / Seluruh materi / Blok video (54 blok) / 6-2 aul, kepala berkas — BLJ-026, BLJ-029, BLJ-030, BLJ-031
- [ ] T212 🧠 Pemeriksa konten pnpm materi:cek / Kuis inline / Tabel pelajaran (3-1, 8-1, 9-1) / Simulasi materi 5.1 — BLJ-032, BLJ-033, BLJ-035, BLJ-037
- [ ] T213 Pelajaran 2-2 dan kuis K-03 / Pelajaran 15-2 "Anak li'an dan anak zina" — BLJ-043, BLJ-044
- [ ] T214 Kuis dan kotak isian / Beranda ubin "Lanjutkan soal" / Soal hitung / Latihan, awal dan dialog "Buka kasus ini?" — LAT-010, LAT-011 ⏸, LAT-012, LAT-014 ⏸
- [ ] T215 Kuis konsep (mode latihan) / Tabel isian Latihan, kotak angka / Tabel isian H-01, kepala kolom vs sel / Modal simpul di soal Latihan (#/latihan/soal/ — LAT-015, LAT-017, LAT-018, LAT-019
- [ ] T216 Soal Hitung selesai (H-16, H-05), muat ulang / #/latihan, saat dimuat / Soal #/latihan/soal/H-17 / Predikat kuis dan label hasil — LAT-025, LAT-027 ⏸, LAT-028, LAT-029
- [ ] T217 🧠 Kuis: dialog Dalil, Soal berikutnya / Tabel isian di 390 — LAT-032, LAT-033
- [ ] T218 🧠 Konsistensi istilah (bagian 3.1) / Untuk awam (jargon, kalimat panjang, angka ta / Hero beranda / Register (gaul) — CPY-015, CPY-016, CPY-017, CPY-018
- [ ] T219 🧠 Ejaan dan tipografi / Label vs tujuan / Pesan galat dan kosong / Arab dan keputusan produk — CPY-019, CPY-020, CPY-021, CPY-022
- [ ] T220 🧠 Peluang pencegahan / Wizard Harta (#/hitung/<id>/langkah/2), hero  / Wizard Harta, Hasil, Sinema, Munasakhat / Hasil, Bagikan, Sinema radd/dzawil arham, KHI — CPY-023, CPY-024, CPY-025, CPY-026
- [ ] T221 🧠 Belajar (daftar modul, kartu cheatsheet) / Lab Hitung, tur, Belajar, Hasil / Judul dan label (Belajar, Harta, cheatsheet,  / Materi 1-2 dan modul "Selanjutnya"; kredit di — CPY-027, CPY-030, CPY-031, CPY-032
- [ ] T222 🧠 Rujukan (filter "Bab KB"), Belajar / Belajar, Latihan, Hasil / Hasil (kartu bagikan teks, narasi), Belajar / Teks privasi, Lab (daftar kasus), Syarat, Bag — CPY-033, CPY-034, CPY-035, CPY-036
- [ ] T223 🧠 Glosarium UI usulan (laporan v2 §8.2) / Judul tab, kaki beranda, Syarat vs artikel / Teks pendamping perhitungan (narasi.nisab.*,  / hitung.dasar_aul, narasi.cerita.penyesuaian.a — CPY-037, CPY-038, CPY-040, CPY-041
- [ ] T224 Kata tak lazim awam: "tegak" (baitul mal "dia / Keadaan janin dan bayi (hitung.janin.*) — CPY-042, CPY-045
- [ ] T225 🧠 Beranda dan kepala / Ganti bahasa / Tur / Peringkat, FAQ, Rujukan — BRD-010, BRD-011, BRD-012, BRD-013
- [ ] T226 🧠 Peringkat dan Beranda / Glosarium 360 / Privasi dan Syarat di 360 / Beranda 1440×900 dan 390 — BRD-014, BRD-016, BRD-017, BRD-018
- [ ] T227 Tur Lab ("Empat langkah saja") / Beranda, ponsel dan tablet saat pengguna belu / Beranda, "Tentang" tim pengembang / Beranda kaki "Tentang Kalkulator Waris" — BRD-019, BRD-020, BRD-021, BRD-022
- [ ] T228 🧠 Beranda tamu / Beranda, bagian "Tentang" dan header kanan at / Beranda 1440, detik 0-5 / #/peringkat (tamu, 1440) — BRD-025, BRD-026, BRD-027, BRD-028
- [ ] T229 🧠 #/rujukan (1440) / Notifikasi (lonceng, tamu) / Glosarium, istilah permainan (XP, streak, che / Hero Peringkat untuk peringkat rendah — BRD-029, BRD-030, BRD-031, BRD-036
- [ ] T230 HariPekan (tujuh kotak Sen–Min) / Jam kirim push / Mematikan notifikasi / Pengingat streak lokal di lonceng — BRD-037, BRD-039, BRD-041, BRD-042
- [ ] T231 Desain motivasi secara umum — BRD-043
- [ ] T232 🧠 Hasil T1 vs Tabel 7 artikel — RIS-006
- [ ] T233 Latihan, "Acak soal" / "Acak lagi" (#/latihan / gaya/komponen.css:121, wizard.css:46 (:has()) / color-mix(in srgb, var(--ink) 74%, transparen / gaya/latihan.css:13,245 — KIN-004, KIN-005, KIN-006, KIN-007
- [ ] T234 progres.ts:40,62, layar/Hasil.tsx:295-307 (cr / Sinema, suara (narasiSuara.ts:20-31) / Menu "Rekam video" Sinema (iPhone, Firefox, S / Konfigurasi build — KIN-008, KIN-009, KIN-010, KIN-011
- [ ] T235 Pembaruan versi + sw.js / Manifest dan metadata / sw.js dan registrasi / #/<rute-tak-dikenal> — PWA-001, PWA-005, PWA-006, PWA-009
- [ ] T236 index.html dan manifest / sw.js simpanDari / Header cache / Service worker (sw.js:3) — PWA-010, PWA-011, PWA-012, PWA-013

## Gelombang 5: Keamanan, PDP, admin, dalil, PWA

- [ ] T237 catat-percobaan jalur kuis/pelajaran, ai-bant / Kasus dibagikan / impor JSON / SQL peringkat_minggu → push "peringkat_pekan" — SEC-004, SEC-005, SEC-006
- [ ] T238 Edge catat-percobaan, amin / atur_persetujuan, revisiSoal / Grant tabel, Auth, hapus-akun — SEC-007, SEC-008, SEC-009
- [ ] T239 tautan_bagikan_tersedia, papan anon, CORS / papan_peringkat / Retensi data (semua tabel) — SEC-010, SEC-011, SEC-014
- [ ] T240 🧠 Tulis langsung pengguna (riwayat_hitung, pref / Streak/XP hari aktif / progres_belajar, progres_latihan (server) dan — SEC-015, SEC-016, SEC-017
- [ ] T241 Penanganan galat klien / AMIN saringCepat / peran_pengguna — SEC-019, SEC-020, SEC-021
- [ ] T242 Advisor anon_security_definer_function_execut / Hapus akun vs bukti persetujuan / Seluruh situs (vercel.json, index.html) — SEC-022, SEC-023, SEC-024
- [ ] T243 🧠 Keluar akun di perangkat bersama / #/privasi bagian "Kontak pengendali data" / Dialog persetujuan pertama masuk (privasi.dia — SEC-025, SEC-026, SEC-027
- [ ] T244 🧠 Seluruh kebijakan, bagian data / Bagian "Anak di bawah umur", Syarat "Akun" / Bagian "Hakmu" — SEC-028, SEC-029, SEC-030
- [ ] T245 Transfer luar negeri (privasi.lokasi_isi, pri / Tujuan (privasi.tujuan_isi) / privasi.keamanan_isi vs privasi.pakai_isi — SEC-031, SEC-032, SEC-033
- [ ] T246 🧠 privasi.hak_isi (portabilitas) / Dialog persetujuan versi baru / Peralatan: kebijakan hanya ada di rute hash # — SEC-034, SEC-035, SEC-036
- [ ] T247 🧠 Dialog persetujuan, Riwayat, Keluar akun / localStorage seluruh aplikasi (arif-waris:*) / Simpan kasus lintas perangkat (tersimpan.ts:w — SEC-037, SEC-038, SEC-039
- [ ] T248 gabung.ts kasus tersimpan / gabung.ts kunci id / Antrean (antrean.ts:31,128,140) — SEC-040, SEC-041, SEC-042
- [ ] T249 sinkron.ts:23-24 akun berbeda tanpa keluar — SEC-043
- [ ] T250 Gerbang / saat memuat / Layar "Belum punya akses" / Keamanan sisi klien/hosting — ADM-001, ADM-002, ADM-003
- [ ] T251 Kelola peran #/peran / Antrean review, butir teks aplikasi / Antrean review — ADM-004, ADM-005, ADM-006
- [ ] T252 Gerbang login — ADM-007, ADM-008, ADM-009
- [ ] T253 main.tsx / Seluruh portal / Judul halaman — ADM-010, ADM-011, ADM-012
- [ ] T254 Beranda / Beranda, daftar — ADM-013, ADM-014, ADM-015
- [ ] T255 🧠 Semua layar yang mengonfirmasi / Kembalikan massal/daftar / Antrean/editor, AksiReview — ADM-016, ADM-017, ADM-018
- [ ] T256 🧠 Antrean review & editor / Aturan pengecoh / Editor entri (materi panjang) — ADM-019, ADM-020, ADM-021
- [ ] T257 🧠 Editor materi, mode Markdown / Pemeriksa isi pelajaran / Dialog "Sunting teks" (teks aplikasi) — ADM-022, ADM-023, ADM-024
- [ ] T258 Dialog "Sunting teks" untuk admin / Dialog "Sunting teks" / Teks aplikasi — ADM-025, ADM-026, ADM-027
- [ ] T259 Teks aplikasi / Panel Teks — ADM-028, ADM-029, ADM-030
- [ ] T260 🧠 Menu Teks aplikasi → tab kosong / Editor Entri (Modul, FAQ dst) / Editor entri, jenis ahwal & soal — ADM-031, ADM-032, ADM-033
- [ ] T261 Editor entri, tab admin "Kode mentah" / "Salin JSON" / Rute — ADM-034, ADM-035, ADM-036
- [ ] T262 Aksi non-admin pada rute admin / Ajuan saya, lebar 390 / Pesan galat — ADM-037, ADM-038, ADM-039
- [ ] T263 Panduan konten / Aksi massal / Seluruh portal — ADM-040, ADM-041, ADM-042
- [ ] T264 🧠 Editor & antrean / Kelola peran / Pengaturan — ADM-043, ADM-044, ADM-045
- [ ] T265 🧠 Gaya / Konten data / Antrean/ daftar/riwayat — ADM-046, ADM-047, ADM-048
- [ ] T266 🧠 R13-2 (haml: tanda hidup) / R09-5 Minbariyyah / R14-2 «الخال وارث من لا وارث له» — DAL-002, DAL-003, DAL-004
- [ ] T267 🧠 Rujukan, kartu ayat An-Nisa 11, 12, 176 (Kart / Teks Arab ayat di syahid dan KB / Rujukan, kartu ayat — DAL-005, DAL-006, DAL-007
- [ ] T268 🧠 Kartu ayat 12 "Satu saudara seibu mendapat 1/ / Rujukan, catatan "Nomor hadits bisa berbeda a / Dialog Dalil — DAL-008, DAL-009, DAL-010
- [ ] T269 Offline / Font / Bundel dist/assets — PWA-002, PWA-004, PWA-007
- [ ] T270 🧠 Seluruh aplikasi, document.title — PWA-008
