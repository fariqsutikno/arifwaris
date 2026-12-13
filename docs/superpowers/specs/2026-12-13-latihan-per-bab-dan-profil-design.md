# Spec: Latihan per bab, riwayat, mengerjakan, dan profil

Tanggal: 2026-12-13. Status: **draf, menunggu pemilik** (pertanyaan terbuka di bagian 12).

Acuan tampilan: `docs/design/mockup-latihan-per-bab.html` (commit `e01e5573`). Alasan tiap keputusan desain:
`docs/design/audit-halaman-latihan-2026-12-12.md` bagian 1–16.

**Aturan utama dari pemilik:** semua layar dibuat **sama persis dengan mockup**, kecuali kerangka aplikasi (navbar, footer,
menu akun, panel "Mockup" di atas, dan toast "Mockup: …"), yang tetap memakai komponen aplikasi sekarang.

Label bukti: **[Fakta]** = sudah dicek di repo hari ini (berkas:baris), **USULAN** = boleh diganti pemilik,
**PERLU KEPUTUSAN** = belum bisa dibangun sebelum dijawab.

Keputusan pemilik 2026-12-13 yang sudah masuk ke spec ini:
- **K1. Tamu.** Tamu tetap bisa latihan: Beri aku soal, tingkat per bab, riwayat, dan Lanjutkan, semuanya tersimpan di
  perangkat. Profil, julukan, papan peringkat, lencana, dan tautan publik baru ada setelah login. Saat login, data
  perangkat ikut tersinkron.
- **K2. Sumber angka.** Angka di profil (tingkat per bab, rekor, lencana) **dihitung server** dari kejadian yang ditulis
  server (`percobaan_soal` dan kejadian kuis). Satu-satunya angka dari perangkat adalah lama pengerjaan (`detik_aktif`).
- **K3. Kartu pratinjau WhatsApp** dibangun di tahap terakhir. Profil publik boleh rilis lebih dulu.

---

## 1. Ringkas: apa yang berubah

| Sekarang [Fakta] | Sesudah |
|---|---|
| `#/latihan` = hero + dua tab (Soal hitung / Kuis konsep), panel Soal acak, ubin bank per modul, papan kuis, riwayat soal (`apps/web/src/layar/belajar/Latihan.tsx:25-58`) | `#/latihan` = hero "Beri aku soal" + kotak nomor soal, Lanjutkan, daftar 15 bab dengan tingkat penguasaan |
| Soal dipilih lewat ubin modul dan dropdown | Satu pintu: dialog **Beri aku soal** (jenis, bab, tingkat, mode/jumlah, pilihan lain) |
| Tidak ada halaman per bab | `#/latihan/bab/<n>`: status, syarat naik tingkat, catatan, riwayat bab |
| Riwayat soal di bawah tab | `#/latihan/riwayat`: soal hitung + kuis, saringan jenis/hasil/bab |
| Mengerjakan soal di kalkulator mode Belajar dengan hero kalkulator | Bar kerja mockup: Simpan dan keluar, nomor soal, tingkat, stopwatch/batas waktu, sembunyikan waktu |
| Kode soal bank panjang (`G<versi>-<keluarga>-<muatan>`, `packages/latihan/src/bank/kodeSoal.ts:1`) | Nomor soal pendek 6 simbol (`4X2-9KZ`) yang bisa diketik |
| Profil = modal nama tampilan + ikut papan (`apps/web/src/akun/ModalProfil.tsx`) | Halaman profil `#/profil` dan publik `/@<nama-pengguna>`: identitas, Minggu ini, lencana + rekor, penguasaan radar/per bab, rekor waktu, hasil per tingkat, kalender, Di sekitarmu |
| Tidak ada tingkat penguasaan per bab | Belum mulai · Dicoba · Paham · Mahir · Dikuasai per bab |

Yang **tidak berubah**: penilaian tabel (`@waris/latihan`, `TabelLatihan`), tangga bantuan (`tanggaBantuan.ts`), XP server
(`xp_soal_baru`, `peristiwa_xp`), sesi kuis (`KuisKonsep.tsx`, `KartuSoalKuis.tsx`), papan peringkat `#/peringkat`.

---

## 2. Kosakata dan pemetaan data

### 2.1 "Bab" di mockup = modul kurikulum (15)

Mockup memakai 11 bab contoh. Aplikasi punya **15 modul** [Fakta, `snapshot.json` jenis `modul`]:

| Nomor | Judul modul | Soal hitung bank [Fakta, `SoalBank.tsx:22`] | Kuis |
|---|---|---|---|
| 1 | Pengantar | tidak | kuis kurasi (KB bab 1) |
| 2 | Siapa yang mewarisi | tidak | kuis kurasi (KB bab 2–3) |
| 3 | Bagian pasti | ya | kurasi (KB 4) + mesin |
| 4 | Ashabah | ya | kurasi (KB 5) + mesin |
| 5 | Hajb | ya | kurasi (KB 6) + mesin |
| 6 | Menghitung | ya | mesin |
| 7 | Tashih | ya | mesin |
| 8 | Dari saham ke rupiah | tidak | tidak ada |
| 9 | Kasus-kasus bernama | ya | tidak ada |
| 10 | Kakek dan saudara | ya | tidak ada |
| 11 | Munasakhat | ya | tidak ada |
| 12 | Dzawil arham | tidak | tidak ada |
| 13 | Prinsip ketidakpastian dan haml | ya | tidak ada |
| 14 | Mafqud, khuntsa, dan gharqa | ya | tidak ada |
| 15 | Kasus khusus lain | tidak | tidak ada |

- Teks layar memakai kata **"bab"** (seperti mockup); kode memakai `modul` (istilah yang sudah ada). Judul pendek per modul
  (mockup `BAB[].pendek`) ditambahkan ke konten modul sebagai `pendek` (USULAN: Pengantar, Ahli waris, Furudh, Ashabah, Hajb,
  Menghitung, Tashih, Nominal, Kasus bernama, Kakek, Munasakhat, Dzawil arham, Haml, Mafqud dkk., Kasus lain).
- **Pemetaan bab KB → modul** untuk soal kurasi (soal kurasi hanya punya `bab` KB, `packages/content/src/soal.ts:18,31`).
  Satu konstanta `MODUL_DARI_BAB_KB` di `@waris/content`, diturunkan dari kolom Sumber `docs/materi-kit/kerangka-kurikulum.md`:
  KB 1→1, 2→2, 3→2, 4→3, 5→4, 6→5, 7→9, 8→10, 9→6, 10→7, 11→8, 12→11, 13→13, 14→12. **PERLU KEPUTUSAN** kecil: KB 4–6
  juga dipakai modul 5 (pelajaran gabungan); usulan tetap ke modul utamanya.
- Soal bank membawa `modul[]` sendiri (`bank_soal.modul`, `tingkatModul.ts`). Soal berlabel beberapa modul **dihitung di
  tiap modulnya** (sama dengan aturan stok sekarang, `bank/dikerjakanBank.ts:1-2`).

### 2.2 Tingkat soal
`dasar | menengah | sulit` [Fakta, `bank_soal.tingkat`]. Teks layar: Dasar, Menengah, Sulit.

### 2.3 Hasil satu soal hitung (predikat)
Satu sumber: `PredikatSoal = 'mandiri' | 'petunjuk' | 'dibuka'` [Fakta, `apps/web/src/tanggaBantuan.ts:15`].

| Predikat kode | Teks mockup | Aturan |
|---|---|---|
| `mandiri` | Benar tanpa petunjuk | Benar penuh tanpa aksi `petunjuk`, `buka_kolom`, `lihat_jawaban` sebelumnya. **USULAN:** batas "Periksa salah ≤ 3" yang sekarang menentukan bonus XP tidak ikut menentukan predikat; salah berkali-kali tetap "tanpa petunjuk" |
| `petunjuk` | Benar dengan petunjuk | Benar penuh setelah minta petunjuk (belum membuka kolom/jawaban) |
| `dibuka` | Melihat jawaban | Membuka kolom atau jawaban sebelum benar |
| (tidak ada) | Belum selesai | Ada isian/percobaan, belum benar, belum dibuka |

Server menurunkan predikat dari `percobaan_soal` (keputusan K2). Fungsi SQL baru `hasil_soal(p_user)` memakai aturan
yang sama dengan `xp_soal_baru` (`supabase/migrations/20261124000001_tangga_bantuan.sql:77-`) supaya predikat dan XP tidak
pernah berbeda.

### 2.4 Tingkat penguasaan per bab

Lima tingkat: `0 Belum mulai · 1 Dicoba · 2 Paham · 3 Mahir · 4 Dikuasai`. Penjelasan tiap tingkat persis teks mockup
(`ARTI`). Fungsi murni baru `tingkatBab(rekapBab, aturan)` di `@waris/latihan` (tanpa I/O), dipakai layar tamu (data
perangkat) dan layar akun (data server). Naik bertingkat: tingkat k hanya tercapai bila semua syarat 1..k terpenuhi.

Syarat (angka dari mockup, dijadikan konstanta bernama di satu tempat):

| Naik ke | Bab punya soal hitung | Bab kuis saja |
|---|---|---|
| Dicoba | 1 soal hitung selesai **atau** 1 kuis bab | 1 kuis bab dikerjakan |
| Paham | 3 soal Dasar `mandiri` | nilai kuis bab terbaik ≥ 50% |
| Mahir | 3 soal Menengah `mandiri` **dan** kuis bab ≥ 70% | ≥ 70% |
| Dikuasai | 2 soal Sulit `mandiri` **dan** kuis bab ≥ 90% | ≥ 90% |

- **Diputuskan (P1, 2026-12-13):** kuis untuk bab yang belum punya akan ditambah pemilik belakangan; sampai itu, bab
  tanpa kuis dianggap **belum punya kuis**: syarat kuis dilewati dan baris syaratnya tidak ditampilkan. Begitu kuis bab
  itu ada, syaratnya otomatis berlaku (dibaca dari ketersediaan kuis, bukan daftar bab yang ditulis tangan). Bab tanpa soal
  hitung **dan** kuis: tampil "Belum ada latihan" tanpa meter, tidak bisa dibuka "Beri aku soal".
- **Kuis bab** = sesi kuis dengan tepat satu bab terkunci (dari halaman bab, atau dialog dengan satu bab terpilih).
  Nilai terbaik per bab = persen tertinggi dari sesi kuis bab. Kuis campuran beberapa bab tidak dihitung.
- Tingkat soal hitung berikutnya ("Soal berikutnya" dan pilihan Otomatis) = `aksiDisarankan` mockup: tingkat syarat
  pertama yang belum terpenuhi; bila syaratnya kuis, tingkat mengikuti tingkat bab (Dasar < Paham ≤ Menengah < Mahir ≤ Sulit).
- Uji wajib (tabel kasus + property): menambah soal `dibuka` tidak pernah menaikkan tingkat; tingkat tidak pernah turun
  karena menambah kejadian; bab tanpa kuis sesuai keputusan P1.

### 2.5 Waktu pengerjaan
- **Waktu aktif** = detik selama tab terlihat (`document.hidden === false`), mulai saat soal dibuka, berhenti saat
  benar/dibuka/keluar. Disimpan bersama isian di perangkat (`IsianSoal.detikAktif`, kolom baru) supaya Lanjutkan meneruskan.
- Dikirim ke server sebagai `detik_aktif` pada percobaan `periksa` yang benar (kolom baru `percobaan_soal.detik_aktif int`,
  check 0–86400). Angka ini **tidak dipercaya** untuk XP; hanya untuk rekor pribadi dan lencana Kilat.
- **Rekor** dan **rata-rata** hanya dari soal `mandiri`, per bab × tingkat. Rata-rata = 5 soal `mandiri` terakhir
  (`RATA_RATA_DARI = 5`, mockup). Soal berlabel beberapa bab masuk rekor tiap babnya.
- Batas waktu (5/10/15 menit) hanya hitung mundur di layar; waktu habis tidak menggagalkan soal (teks mockup "lewat
  batas, lanjutkan saja").

### 2.6 Nomor soal pendek
- Format: 5 simbol Crockford Base32 + 1 simbol cek (mod 37), ditulis `XXX-XXX`. Algoritme persis mockup (`kodeSoal`,
  `cekKode`, `masker`): `nomor = urutan × 2654435761 mod 2^25`, kapasitas 33.554.432 soal.
- Bank berisi 1,18 juta soal dengan kode panjang. Nomor pendek tidak bisa diturunkan dari kode tanpa tabrakan, jadi
  **tabel baru `nomor_soal`** (`urutan bigint identity`, `soal_id text unique`, `dibuat`). Nomor diberikan **saat soal pertama
  kali dibuka siapa pun**, lewat RPC `nomor_untuk_soal(soal_id)` (security definer; menolak soal_id yang tidak ada di
  `bank_soal` atau `entri_konten`). Pencarian balik `soal_dari_nomor(teks)`.
- Fungsi murni `nomorDariUrutan`, `urutanDariNomor`, `periksaNomor`, `maskerNomor` di `@waris/latihan`, diuji: bijektif
  untuk 0..2^25−1, simbol cek menangkap salah ketik satu simbol dan dua simbol bertukar tempat.
- Luring/tamu tanpa jaringan: nomor tampil "–" sampai tersambung; soal tetap bisa dikerjakan. Kotak "Punya nomor soal?"
  menampilkan "Butuh internet untuk membuka nomor soal" bila gagal tersambung.
- Kode panjang tetap jadi alamat teknis `#/latihan/soal/<kode>` [Fakta, `rute.ts:66`]; nomor hanya untuk manusia.

### 2.7 Tiga nama
| Nama | Kolom | Dipakai di |
|---|---|---|
| Nama lengkap | `profil.nama_lengkap` (baru, 1–60) | judul profil, kartu bagikan, sertifikat nanti |
| Nama pengguna | `profil.nama_pengguna` (baru, unik, `^[a-z0-9._]{3,30}$`) | alamat `/@nama` |
| Julukan | `profil.nama_tampilan` [Fakta, sudah ada, 1–40] | papan peringkat, Di sekitarmu, tantangan |

Julukan memakai kolom yang sudah ada (tidak ada migrasi data); hanya label di layar berganti jadi "Julukan" dan batasnya
diperketat ke 20 karakter untuk isian baru (check lama 40 dibiarkan supaya data lama sah).

---

## 3. Rute

| Alamat | Layar | Catatan |
|---|---|---|
| `#/latihan` | Latihan | menggantikan tab hitung |
| `#/latihan/kuis` | dialihkan ke `#/latihan` | alamat lama tetap terbuka |
| `#/latihan/kuis/<paket>` | sesi kuis [Fakta, sudah ada] | |
| `#/latihan/bab/<n>` | halaman bab | n = nomor modul 1–15; di luar itu → Latihan |
| `#/latihan/riwayat` | Riwayat | `?bab=<n>` mengisi saringan bab |
| `#/latihan/soal/<kode>` | Mengerjakan | [Fakta, sudah ada]; bar kerja baru |
| `#/profil` | profil pemilik | tamu → ajakan login |
| `/@<nama-pengguna>` | profil publik | butuh rewrite Vercel `/@:nama` → `/index.html`; `bacaRute` membaca `location.pathname` sekali saat muat |

Tipe `Rute` di `apps/web/src/rute.ts` ditambah `{ halaman: 'latihan'; layar: 'utama' | 'riwayat'; bab?: number }`,
`{ halaman: 'profil'; namaPengguna?: string }`. `tautanLatihan` tetap satu pintu pembuat alamat.

---

## 4. Layar Latihan (`#/latihan`)

Komponen baru `layar/latihan/HalamanLatihan.tsx` menggantikan `layar/belajar/Latihan.tsx` (yang tersisa hanya pembagi ke
`SesiKuis`). Struktur dan teks persis mockup `halamanLatihan()`:

1. **Hero**: judul "Latihan"; lead "Kami pilihkan soal dari bab yang sedang kamu pelajari, sesuai tingkatmu." (pengguna
   kosong: "Mulai dengan satu soal. Kami pilihkan yang cocok untuk pemula."); tombol utama **Beri aku soal**; di kanan
   kotak **Punya nomor soal?** (masker, validasi, pesan galat persis `cekKode`). Nomor sah → buka soal; tidak ditemukan di
   server → "Nomor ini tidak ada. Mungkin ada huruf yang tertukar."
2. **Lanjutkan** (hanya bila ada): kartu soal hitung terputus dan sesi kuis terputus, urut terbaru, isi kartu persis
   mockup `kartuLanjut`: judul bab, label jenis + tingkat, tombol X "Buang … dari Lanjutkan", bar segmen (hitung = jumlah
   kolom tabel soal itu, kuis = soal terjawab/jumlah), "Lanjut di kolom **X**" / "Lanjut di soal **n** dari m", waktu aktif,
   waktu relatif (`sejak`), tombol Lanjutkan.
   - Sumber: soal hitung = `soalTerputus` [Fakta, `statusSoal.ts:20`]; kuis = penyimpanan baru `sesiKuisTertunda`
     (perangkat saja, seperti isian soal).
   - Buang (X) = hapus isian/sesi tertunda di perangkat. **USULAN**: tanpa dialog konfirmasi, dengan toast "Dihapus dari
     Lanjutkan" + **Urungkan** (pola toast yang sudah ada di mockup).
   - Jumlah kartu: semua yang ada, kisi menyesuaikan (`--n`). **USULAN** batas 6 kartu, sisanya di Riwayat (filter Belum
     selesai).
3. **Pilih bab**: judul + lipatan "Apa arti Dicoba, Paham, Mahir, Dikuasai?" (isi `artiTingkat` + catatan bab kuis saja);
   daftar 15 baris `barisBab`: nomor, judul modul, label "Sedang dipelajari" (2.8), "Kuis saja" (bab tanpa soal hitung),
   "Terakhir latihan …", meter 4 batang + nama tingkat, panah. Seluruh baris = tautan ke halaman bab.

### 4.1 "Bab yang sedang dipelajari"
Modul dari pelajaran Belajar terakhir yang dibuka (`bacaAktivitas`, `preferensi.ts:64`); bila tidak ada, modul pertama
yang punya soal hitung (3). Bila modul itu tidak punya latihan, ambil modul berlatihan berikutnya.

### 4.2 Isi soal tetap rahasia
Aturan pemilik (isi soal rahasia sebelum dikerjakan): kartu dan daftar **tidak** menampilkan susunan ahli waris, topik,
atau judul kasus sebelum soal selesai [Fakta, `judulSoal.ts`]. Mockup menampilkan **nama bab** di kartu Lanjutkan dan
kolom Bab Riwayat untuk soal yang belum selesai. **Diputuskan (P2, 2026-12-13):** nama bab **selalu** tampil, termasuk soal
acak; yang rahasia hanya isi soal (susunan ahli waris, topik, judul kasus).

---

## 5. Dialog Beri aku soal

Komponen baru `layar/latihan/DialogBeriSoal.tsx` memakai `ui/Dialog.tsx` [Fakta, ada]. Urutan isian, teks, catatan,
dan keadaan persis mockup `gambarDialog()`:

| Isian | Pilihan | Aturan |
|---|---|---|
| Mau latihan apa? | Soal hitung · Kuis konsep (kartu dengan contoh mini) | Disembunyikan bila bab terkunci tidak punya soal hitung |
| Dari bab mana? | Yang sedang kupelajari · Yang perlu dilatih · Pilih sendiri (chip bab) · Semua bab | Disembunyikan bila dibuka dari halaman bab (judul "Bab n · Judul"). Pengguna kosong: tanpa "Yang perlu dilatih". "Yang perlu dilatih" = 2 bab tingkat 1–2 terendah (`babLemah`). Bab tanpa jenis terpilih tidak muncul di chip |
| Tingkat (hitung) | Otomatis · Dasar · Menengah · Sulit | Otomatis: catatan per bab (≤ 3 bab) atau "Tiap bab diberi tingkat sesuai penguasaanmu di bab itu." |
| Pilih mode (kuis) | Latihan · Ujian berwaktu | Memetakan ke mode sesi kuis yang sudah ada [Fakta, `KuisKonsep.tsx:2-5`] |
| Berapa soal? (kuis) | 5 · 10 · 20, "Sekitar n menit" | Bila bab terkunci: jumlah = semua soal kuis bab itu (kurasi) atau 10 (mesin) |
| Pilihan lain (lipatan, ringkasan di summary) | Waktu: Stopwatch · Batas waktu (5/10/15 menit); Petunjuk: Boleh minta · Tanpa petunjuk; Utamakan: Campur · Belum pernah dilihat · Pernah salah | Catatan batas waktu berubah bila semua bab terpilih sudah Paham. "Pernah salah" hilang untuk pengguna kosong |
| Kaki | Batal · Mulai soal / Mulai kuis | Tanpa bab → toast "Pilih minimal satu bab dulu." |

- Gambar ulang dialog **tidak** memindah posisi gulir dan fokus (`gambarUlangDialog`).
- Pilihan terakhir diingat di perangkat (`simpanPilihan`, sudah ada).
- **Mulai soal**: pilih bab (acak bila lebih dari satu, berbobot sama), tingkat, lalu ambil soal:
  - Utamakan **Campur**: `cari_soal(p_jumlah=1, p_benih, p_tingkat, p_modul)` [Fakta, `bank_soal.sql`].
  - **Belum pernah dilihat**: sama, tetapi kode yang ada di riwayat pengguna dilewati (ambil 5, pilih yang pertama belum
    pernah; bila semua sudah, pakai yang pertama dan beri toast "Semua soal di sini pernah kamu lihat").
  - **Pernah salah**: dari riwayat pengguna sendiri, soal bab/tingkat itu dengan predikat `petunjuk` atau `dibuka`, acak.
    Bila kosong, jatuh ke Campur dengan toast.
  - Soal kurasi (`H-01`…) ikut kandidat bila bab/tingkat cocok (USULAN: peluang setara satu soal bank).
- **Mulai kuis**: kurasi bila bab punya soal kurasi, mesin (`cari_soal` bentuk kuis) untuk sisanya, campur bila kurang.
  Paket kuis menjadi sesi dinamis: kode paket baru `bab-<n>` (kuis bab, dihitung tingkat) dan `campur-<benih>`.
- **Tanpa petunjuk**: `TabelLatihan` menerima prop `tanpaBantuan` yang menyembunyikan "Butuh petunjuk?" dan "Lihat
  jawaban" sampai soal selesai atau pengguna keluar. **USULAN**: "Lihat jawaban" tetap ada di menu kecil supaya tidak buntu.

---

## 6. Mengerjakan soal hitung

Layar soal yang ada (kalkulator mode Belajar, `#/latihan/soal/<kode>`) mengganti heronya dengan **bar kerja** mockup
`halamanKerjakan()`:

- Kiri: tautan **Simpan dan keluar** (isian + waktu aktif tersimpan; kembali ke halaman asal; toast "Tersimpan di
  Lanjutkan, waktu m:ss").
- Tengah: nomor soal (monospace) + label tingkat.
- Kanan: tombol **Sembunyikan / Tampilkan waktu** (pilihan diingat di perangkat) dan angka waktu: stopwatch "m:ss waktu
  aktif", atau batas waktu "m:ss sisa waktu" → setelah habis "m:ss lewat batas, lanjutkan saja" (kelas `habis`).
  `aria-live="off"` supaya pembaca layar tidak membaca tiap detik.
- Isi: teks kasus + `TabelLatihan` yang sudah ada. Tombol **Minta petunjuk** = tangga bantuan yang ada [Fakta,
  `tanggaBantuan.ts`]. Teks toast mockup "Hasil soal ini dicatat 'dengan petunjuk' dan tidak masuk rekor waktu" dipakai
  sebagai keterangan saat petunjuk pertama dibuka.
- Setelah benar: penutup soal yang sudah ada (`hasil/PenutupSoal.tsx`) ditambah baris waktu ("Waktumu 4:12. Rekor baru
  untuk Menengah di bab ini" bila rekor). **USULAN**, mockup belum menggambar penutup.

---

## 7. Halaman bab (`#/latihan/bab/<n>`)

Komponen baru `layar/latihan/HalamanBab.tsx`, persis mockup `halamanBab()`:

1. **Hero**: tautan "Semua bab"; "Bab n dari 15"; judul modul; meter + nama tingkat; **faktaBab** (hanya bila pernah
   latihan): Soal berikutnya (tingkat otomatis; bab hitung saja), "n soal terakhir" dengan titik warna hasil (≤ 5, urut
   lama → baru) + "k tanpa petunjuk", Terakhir latihan; tombol **Beri aku soal** (bab terkunci) + tautan **Baca
   materinya** (pelajaran pertama modul itu di Belajar); kotak nomor soal.
2. **Menuju {tingkat berikutnya}** (atau "Tingkat penguasaan" bila Dikuasai): anak tangga 4 langkah (lewat/kini) + **Yang
   perlu kamu lakukan**: satu baris per syarat dengan visual (titik ≤ 5, garis + angka di atas itu; ambang kuis dengan
   garis target), teks, keterangan, dan tombol garis **Kerjakan** / **Kerjakan kuis** atau tanda "Terpenuhi".
   Tombol Kerjakan langsung membuka satu soal bab itu di tingkat syarat (tanpa dialog).
3. **Catatanmu di bab ini** (bila ada riwayat): kartu Soal hitung (tabel per tingkat: Tanpa petunjuk "k dari n soal",
   Rekor, Rata-rata "dari n soal") dan kartu Kuis bab (nilai terbaik besar, predikat · dikerjakan n kali). Bab kuis saja:
   satu kartu.
4. **Riwayat di bab ini**: 5 terbaru (`tabelRiwayat` tanpa kolom Bab) + "Lihat semua (n)" ke Riwayat dengan saringan bab.
   Kosong: "Belum ada yang kamu kerjakan di bab ini."

Predikat kuis memakai `predikatDari` yang sudah ada [Fakta, `skorKuis.ts`]; ambang mockup (90/70/50) sama.

---

## 8. Riwayat (`#/latihan/riwayat`)

Komponen baru `layar/latihan/HalamanRiwayat.tsx`, persis mockup `halamanRiwayat()`:

- Hero: "Riwayat soal", lead "Soal hitung dan kuis yang pernah kamu buka. Yang terbaru di atas.", kotak nomor.
- Saringan chip: Jenis (Semua/Soal hitung/Kuis), Hasil (Semua/Melihat jawaban/Dengan petunjuk/Belum selesai; memilih hasil
  memaksa jenis = hitung), Bab (chip hapus bila ada). Kosong karena saringan: "Tidak ada yang cocok dengan saringan ini.
  Tampilkan semua". Kosong total: "Belum ada riwayat. Soal yang kamu buka akan tercatat di sini."
- Tabel kolom: Nomor soal · Bab · Tingkat · Hasil (titik warna + label) · Waktu (+ label **Rekor** berikon piala bila
  waktu itu rekor bab × tingkat; soal belum selesai "m:ss berjalan") · Kapan · Buka.
  Kuis: "Kuis n soal" · bab · – · "p% · predikat" · – · kapan · Buka.
- **Buka**: hitung selesai → soal dalam mode tinjau (jawaban, pembahasan, kerjakan ulang; fitur pembahasan sudah ada);
  hitung belum selesai → lanjutkan; kuis → layar hasil sesi kuis (skor + pembahasan tiap soal; butuh jawaban tersimpan,
  bagian 10.3).
- Muat bertahap: 30 baris pertama + "Tampilkan 30 lagi" (USULAN; mockup tidak menggambar riwayat panjang).
- Sumber: tamu = perangkat; login = RPC `riwayat_latihan_saya(p_sebelum, p_batas)` digabung dengan yang belum tersinkron.

---

## 9. Profil

### 9.1 Pemilik (`#/profil`) dan pengunjung (`/@nama`)

Komponen baru `layar/profil/HalamanProfil.tsx`, urutan dan isi persis mockup `halamanProfil()` (putaran 10–11):

1. **Kepala rata tengah**: foto (Google atau inisial, 104px, 80px di HP); nama lengkap (h1); baris `@nama-pengguna` dalam
   blok monospace + julukan berikon piala; peran "di" institusi; bio; chip fakta (Bergabung bulan tahun · kelas bila ada
   dan dipilih tampil · status Profil publik/pribadi, status hanya pemilik); aksi: **Bagikan profil** (tombol utama),
   **Edit profil**, **Lihat sebagai pengunjung** (pengunjung asli tidak melihat aksi ini; mode pratinjau menampilkan
   "Kembali ke tampilan pemilik").
2. **Minggu ini** (hanya pemilik, label "Hanya kamu", keterangan "Dibanding minggu lalu"): Soal dikerjakan, Benar tanpa
   petunjuk (%), XP didapat, Hari berlatih (k dari 7 hari + 7 kotak berhuruf S S R K J S M, hari ini bercincin). Panah naik/
   turun dengan satuan ("↑ 3 soal", "↑ 42 poin", "↑ 44 XP"), title "Minggu lalu: …", "belum ada pembanding" bila minggu
   lalu kosong. Di HP jadi daftar label kiri, angka kanan.
   - "Minggu ini" = 7 hari terakhir termasuk hari ini (zona waktu profil), pembanding 7 hari sebelumnya. Huruf hari
     mengikuti hari sebenarnya (kotak terakhir = hari ini).
   - XP dari `peristiwa_xp` [Fakta]; hari berlatih dari `hari_aktif` [Fakta].
3. **Pencapaian**: Lencana (bila fitur lencana nyala) dan **Rekor pribadi** sebaris di laptop, bertumpuk di HP. Lencana mati
   → Rekor pribadi melebar 3 kolom. Rekor pribadi: hari berlatih berturut-turut terpanjang (`streak_terpanjang` [Fakta]),
   soal Sulit tercepat (+ bab), kuis bab nilai 100% (n kali).
4. **Penguasaan** dengan saklar **Per kelompok** (bawaan) / **Per bab**:
   - Per kelompok: radar 5 sumbu (keputusan pemilik, usulan B) + daftar kelompok (nama, bab anggota, meter + tingkat).
     Nilai kelompok = rata-rata tingkat bab anggota, dibulatkan ke bawah untuk label. Pemetaan 15 modul (**USULAN**, mohon
     dicek): Mengenal ahli waris = 1, 2 · Menyaring (hajb) = 5 · Membagi bagian = 3, 4 · Menghitung angka = 6, 7, 8 ·
     Kasus lanjutan = 9–15. Bab tanpa latihan tidak ikut rata-rata.
   - Per bab: bar tumpuk + legenda jumlah bab per tingkat, ubin 15 bab (nomor, nama pendek, meter + tingkat); pemilik:
     ubin = tautan ke halaman bab; pengunjung: bukan tautan.
   - Radar: SVG buatan sendiri (tanpa pustaka), label 2 baris bila > 10 huruf, lebar maks 320px di HP, `aria-label` berisi
     semua kelompok + tingkat.
   - **Rekor waktu soal hitung** di bawahnya: tab Dasar/Menengah/Sulit, 3 bab pertama + "Tampilkan n bab lagi" (3 per muat),
     kolom Bab · Rekor · Rata-rata (dari n soal), kosong "Belum ada rekor di tingkat X."
5. **Hasil soal hitung** (per tingkat: jumlah soal, bar porsi tanpa petunjuk/dengan petunjuk/lihat jawaban, label di samping
   warna) dan **Hari berlatih** (kalender 12 minggu, Senin di atas, label bulan, 4 tingkat warna, "n soal dalam k hari",
   legenda Sedikit–Banyak; kalender bisa digulir menyamping di HP).
6. **Di sekitarmu minggu ini** (hanya pemilik, "Hanya kamu"): 5 baris peringkat pekan ini di sekitar pengguna (2 di atas, 2
   di bawah), nama = **julukan**, baris sendiri "julukan (kamu)". Tautan **Sembunyikan namaku dari orang lain** = keluar dari
   papan (mencatat persetujuan, `aturPersetujuan('papan_peringkat', false)` [Fakta, `ModalProfil.tsx:41`]). Bila belum ikut
   papan: kartu ajakan ikut (bukan daftar).
7. **Kosong** (belum pernah menyelesaikan soal): kartu "Profilmu masih kosong" + ikon target + kalimat + tombol Beri aku soal.

### 9.2 Lencana (di balik saklar `pengaturan_fitur.lencana`, bawaan mati)

- Gambar segi enam SVG (bingkai Perunggu/Perak/Emas/Terkunci gradasi, isi warna khas per lencana, ikon garis putih, pita
  angka romawi), persis `gambarLencana`.
- Di profil: rak lencana yang didapat (maks 8, urut tingkat tertinggi), tooltip nama · tingkat saat hover/fokus, ketuk =
  rincian; kaki: bar + "**7** dari 10 lencana didapat" + **Lihat semua lencana**.
- Dialog **Semua lencana**: Sudah didapat / Belum didapat (6 per muat, "Tampilkan n lagi", fokus pindah ke lencana pertama
  yang baru muncul).
- Dialog **rincian**: panggung berwarna + sinar berputar (mati bila `prefers-reduced-motion`), lencana muncul beranimasi,
  chip tingkat · tanggal, "Naik tingkat sesuai jumlah …", kotak "Yang sudah kamu/dia lakukan" (angka besar + bar + "n lagi
  menuju X"), tangga tingkat (Didapat tanggal / n lagi / Terkunci). Fokus awal ke judul.
- Katalog (angka mockup, konstanta di satu tempat):

| Lencana | Diukur | Ambang | Sumber server |
|---|---|---|---|
| Istiqamah | hari berturut-turut berlatih | 7 · 30 · 100 | `streak_terpanjang` |
| Mandiri | soal hitung benar tanpa petunjuk | 10 · 50 · 200 | `hasil_soal` |
| Kilat | kali memecahkan rekor waktumu | 1 · 5 · 20 | urutan `detik_aktif` mandiri per bab × tingkat |
| Teliti | kuis bab nilai 100% | 1 · 5 · 15 | sesi kuis bab |
| Penjelajah | bab yang sudah dicoba | 3 · 7 · 11 | tingkat bab ≥ 1 |
| Penakluk 'Aul | soal 'aul benar tanpa petunjuk | 5 · 20 · 50 | label bank `aul` |
| Penuntas Radd | soal radd benar tanpa petunjuk | 5 · 20 · 50 | label bank `radd` |
| Penguasa Bab | bab Dikuasai | 1 · 5 · 11 | tingkat bab = 4 |
| Langkah Pertama | soal hitung pertama | 1 | `hasil_soal` |
| Penantang | tantangan teman dimenangkan | 1 · 10 · 50 | **belum ada fitur Tantang teman; lencana disembunyikan sampai ada** |

- Tanggal didapat = waktu kejadian yang pertama kali melewati ambang (dihitung server, RPC `lencana_pengguna(p_user)`).
- **Bentrok dengan rencana lama (PERLU KEPUTUSAN P3):** `rencana-implementasi-penilaian-kelas/05-ujian-dan-keterlibatan.md`
  bagian 5 punya lencana penyelesaian bab (D15), rekor beruntun 20/50/100 (D19), lencana kecepatan berambang detik (D21),
  dan kemahiran Beginner/Intermediate/Advanced (D11). Usulan: katalog mockup ini **menggantikan** D15/D19/D21 untuk latihan
  mandiri, dan tingkat bab (2.4) menggantikan D11. Rencana kelas (pengajar melihat lencana dalam periode kelas, D14/D20)
  tetap berlaku nanti.

### 9.3 Edit profil
Dialog persis mockup `gambarEdit()`: Foto profil (Foto akun Google / Inisial nama, pratinjau langsung), Nama lengkap
(+ "Tampil besar di profilmu dan di sertifikat."), Julukan (+ keterangan papan peringkat), Nama pengguna (awalan
`<DOMAIN_PUBLIK>/@`, galat pola, **galat baru "Nama pengguna ini sudah dipakai."**), Peran (Pelajar atau santri, Mahasiswa,
Dosen atau pengajar, Praktisi hukum, Karyawan, Lainnya), Kampus/pesantren/tempat kerja (+ pratinjau "Peran di ..."), Bio
(maks 160, penghitung), Kelas (bila ada), **Siapa yang bisa melihat profilmu** (Hanya kamu / Siapa pun yang punya
tautannya). Batal · Simpan.

- Foto: satu pilihan untuk profil **dan** papan peringkat (catatan "Dipakai di profil dan papan peringkat."); centang lama
  "Tampilkan foto profil Google" di papan dihapus.
- **Diputuskan (P4, 2026-12-13): Pengaturan akun** persis mockup `gambarPengaturan()`. Avatar navbar membuka menu akun
  (Profil · Pengaturan akun · Papan peringkat · Keluar, menggantikan menu `TombolAkun`). Dialog berisi isian lama
  `ModalProfil`, dikelompokkan: tautan "Edit profil" di atas; **Papan peringkat** (Tampilkan julukanku di papan peringkat +
  keterangan, mencatat persetujuan seperti sekarang); **Notifikasi** (dua centang push, hanya bila perangkat mendukung);
  **Zona waktu** (WIB/WITA/WIT + zona perangkat bila lain, keterangan pukul 00.00/02.00); **Tautan yang sedang dibagikan**
  (`DaftarTautanDibagikan`, Buka · Hentikan; kosong: "Belum ada kasus yang kamu bagikan."); **Data dan privasi** (Unduh
  dataku · Kebijakan privasi · Hapus akun). Hapus akun: dialog konfirmasi, ketik `hapus akunku`; tombol tidak dinonaktifkan,
  salah ketik memunculkan "Ketik persis: hapus akunku". Batal · Simpan.
- Login pertama: nama lengkap = nama Google, nama pengguna = usulan dari email/nama yang belum dipakai, julukan = nama depan
  (perilaku sekarang [Fakta, `ModalProfil.tsx:1-3`]), profil **pribadi**.

### 9.4 Bagikan profil
Dialog persis `gambarBagikan()`: bila pribadi → "Profilmu masih pribadi, jadi tautannya belum bisa dibuka orang lain." +
**Jadikan publik**; bila publik → kartu pratinjau (foto, nama, peran, peta 15 bab berwarna, XP, bab Mahir ke atas, soal
hitung selesai, `Arif Waris · <DOMAIN_PUBLIK>/@nama`) + kolom tautan + **Salin tautan** (Web Share API di HP bila ada).

### 9.5 Yang terlihat pengunjung
Identitas, Pencapaian, Penguasaan, Rekor waktu, Hasil per tingkat, Hari berlatih. **Tidak** terlihat: Minggu ini, Di
sekitarmu, status pribadi, aksi pemilik, riwayat soal, nomor soal. Profil pribadi atau nama tidak ada → layar "Profil ini
tidak tersedia" (sama untuk keduanya, supaya nama pengguna tidak bisa ditebak keberadaannya).

---

## 10. Data dan server

### 10.1 Migrasi baru (satu berkas per kelompok, urut)

1. `profil` tambah kolom: `nama_lengkap text` (1–60, trim), `nama_pengguna citext unique` (pola 2.7, daftar nama terlarang:
   admin, arif, arifwaris, api, profil, latihan, …), `peran text` (salah satu daftar), `institusi text` (≤ 80), `bio text`
   (≤ 160), `publik boolean not null default false`. Foto memakai `tampilkan_avatar` yang sudah ada (Google = true).
2. `percobaan_soal` tambah `detik_aktif int check (detik_aktif between 0 and 86400)`; `catat_percobaan` menerima
   `p_detik_aktif`; edge function `catat-percobaan` meneruskan (validasi di `penilai.ts`, `KUNCI_SAH` ditambah).
3. `nomor_soal` + RPC `nomor_untuk_soal`, `soal_dari_nomor` (2.6). Batas laju: maks 60 nomor baru per menit per IP/pengguna
   lewat edge function, bukan RPC terbuka (USULAN, mencegah pengisian tabel oleh skrip).
4. **Kejadian kuis.** Tabel `jawaban_kuis` (`id`, `user_id`, `id_sesi uuid`, `soal_kode`, `modul smallint[]`, `benar`,
   `indeks_pilihan`, `mode`, `diterima_pada`) dan `sesi_kuis` (`id`, `user_id`, `kode_paket`, `modul_terkunci smallint`
   nullable, `jumlah_soal`, `mode`, `dimulai`, `selesai` nullable). Ditulis **hanya** oleh edge function `catat-percobaan`
   (service role), yang menilai benar/salah: soal kurasi dari revisi terbit [Fakta, `catat-percobaan/index.ts:81-96`], soal
   mesin dari kodenya (soal kuis mesin deterministik dari kode). XP kuis tetap lewat `log_kegiatan` seperti sekarang; kuis
   mesin **tetap tanpa XP** [Fakta, `SoalKuisBank.tsx:3`] kecuali pemilik memilih lain (P5).
5. Fungsi baca (security definer, `search_path = public`):
   - `hasil_soal(p_user)` → per soal: `soal_id`, `modul[]`, `tingkat`, `label[]`, `predikat`, `detik_aktif`, `selesai_pada`.
     Modul/tingkat/label dari `bank_soal` (soal bank) atau revisi + `MODUL_DARI_BAB_KB` (soal kurasi; disalin ke SQL sebagai
     tabel kecil `modul_bab_kb`, satu sumber diuji sama dengan konstanta TS).
   - `rekap_latihan(p_user)` → per modul: jumlah selesai, `mandiri` per tingkat, dicoba per tingkat, kuis bab terbaik dan
     jumlah, hari terakhir; rekor dan rata-rata per modul × tingkat; total per tingkat per predikat; hitungan per hari 12
     minggu; Minggu ini dan minggu lalu.
   - `riwayat_latihan_saya(p_sebelum timestamptz, p_batas int)` → baris hitung + kuis bercampur, terbaru dulu.
   - `profil_publik(p_nama_pengguna)` → identitas aman + `rekap_latihan` + lencana, **hanya bila `publik`**; bisa dipanggil
     `anon`. Tidak pernah mengembalikan email, user_id, zona waktu, Minggu ini, atau riwayat.
   - `sekitar_saya()` → 5 baris (2 di atas, saya, 2 di bawah): peringkat, julukan, xp pekan ini, `saya`. Hanya peserta papan.
   - `lencana_pengguna(p_user)` (9.2).
   - `nama_pengguna_tersedia(p_nama)`.
6. Indeks: `percobaan_soal (user_id, diterima_pada)`, `jawaban_kuis (user_id, id_sesi)`, `sesi_kuis (user_id, selesai)`.
7. Unduh data saya dan hapus akun [Fakta, sudah ada] **wajib** memasukkan kolom profil baru, `jawaban_kuis`, `sesi_kuis`.
   `nomor_soal` bukan data pribadi.

### 10.2 Tamu dan sinkron saat login (K1)
- Tamu: soal hitung tetap dinilai di perangkat seperti sekarang; hasil per soal (predikat, detik, modul, tingkat, waktu)
  disimpan di penyimpanan perangkat baru `hasilLatihanLokal`, kuis di `sesiKuisLokal`. Tingkat bab, riwayat, Lanjutkan,
  catatan bab memakai fungsi murni yang sama dengan data server.
- Saat login: percobaan lokal yang belum terkirim masuk antrean (`akun/antrean.ts` [Fakta]) dan dinilai ulang server;
  **server tetap penentu** (bila berbeda, hasil server dipakai). Hasil lama tanpa percobaan (dari sebelum fitur ini) tidak
  dinaikkan ke profil publik.
- Profil, julukan, papan, lencana: tamu melihat ajakan login di `#/profil` (USULAN: kartu dengan teks "Masuk untuk
  menyimpan kemajuanmu dan punya profil" + tombol Masuk dengan Google).

### 10.3 Sesi kuis
- `KuisKonsep.tsx` (sesi) tetap; tambah: kirim `id_sesi` + `mode` + `modul_terkunci` pada tiap jawaban; buka/tutup sesi
  (`sesi_kuis`); simpan sesi terputus di perangkat untuk Lanjutkan; layar hasil sesi bisa dibuka lagi dari Riwayat
  (jawaban dari `jawaban_kuis` atau perangkat).
- Rekor paket lokal (`bacaRekorPaket`) [Fakta, `progres.ts:79`] diganti nilai terbaik kuis bab dari server (tamu: lokal).

---

## 11. Kode yang dibuang, dipindah, dibiarkan

| Berkas [Fakta] | Nasib |
|---|---|
| `layar/belajar/Latihan.tsx` | tinggal pembagi ke `SesiKuis`; halaman diganti `layar/latihan/HalamanLatihan.tsx` |
| `SoalAcak.tsx`, `soalAcak.ts`, `SoalBank.tsx`, `UbinModulBank.tsx`, `SoalBankRingkasan.tsx`, `SoalBankCuplikan.tsx` | dihapus setelah dialog Beri aku soal jalan; logika ambil soal pindah ke `latihan/ambilSoal.ts` |
| `PapanKuis.tsx`, `rekomendasiKuis.ts`, `SoalKuisBank.tsx` | dihapus; kuis lewat dialog |
| `RiwayatSoal.tsx` | diganti `HalamanRiwayat.tsx` + kartu Lanjutkan |
| `statusSoal.ts`, `judulSoal.ts`, `isianSoal.ts`, `tanggaBantuan.ts`, `TabelLatihan.tsx`, `KuisKonsep.tsx`, `KartuSoalKuis.tsx` | dipakai ulang |
| `akun/ModalProfil.tsx` | dipecah: Edit profil (baru) + Pengaturan akun (isian lama) |
| Uji `latihan.test.tsx`, `soalBank.test.tsx`, `soalAcak.test.ts`, `soalKuisBank.test.tsx`, `rekomendasiKuis.test.ts` | ditulis ulang untuk layar baru; uji perilaku yang masih berlaku dipindah, bukan dibuang |
| Diksi `latihan.*` | kunci yang tidak terpakai dibersihkan; teks baru lewat `pnpm diksi:tambah` (tidak di-hardcode) |

---

## 12. Pertanyaan terbuka (perlu jawaban sebelum tahap yang bersangkutan)

| Kode | Pertanyaan | Usulan | Menghalangi |
|---|---|---|---|
| P1 | Bab tanpa kuis (8–15) tidak bisa Mahir/Dikuasai | **Diputuskan:** anggap belum punya kuis, syarat kuis dilewati; kuis menyusul dari pemilik | T0 |
| P2 | Nama bab di kartu Lanjutkan/Riwayat untuk soal acak yang belum selesai bocorkan isi? | **Diputuskan:** nama bab selalu tampil; isi soal tetap rahasia | T1 |
| P3 | Katalog lencana dan tingkat bab mockup menggantikan D11/D15/D19/D21 rencana lama? | Ya untuk latihan mandiri | T5 |
| P4 | Letak Pengaturan akun (ikut papan, push, zona waktu, unduh/hapus) | **Diputuskan:** menu akun di navbar → dialog Pengaturan akun, persis mockup (9.3) | T4 |
| P5 | Kuis mesin memberi XP? | Tidak (tetap seperti sekarang) | T3 |
| P6 | Pemetaan 15 bab ke 5 kelompok radar (9.1) | **Diputuskan:** seperti tertulis | T4 |
| P7 | Kebijakan privasi: profil publik memuat nama lengkap, peran, institusi, bio, dan kemajuan belajar | **Diputuskan:** perbarui kebijakan + persetujuan saat pertama kali **Jadikan publik**; wajib sebelum T5 rilis | T5 |
| P8 | Domain tautan belum aktif | **Diputuskan:** satu pintu. `DOMAIN_PUBLIK` dibaca sekali dari env build (`VITE_DOMAIN_PUBLIK`) di modul konfigurasi web, diteruskan ke tautan profil, Bagikan, Salin, awalan Edit profil, OG, dan kartu WA; tidak ada domain tertulis di tempat lain (uji: grep domain di `apps/web/src` hanya kena modul itu). Ganti domain = ganti satu nilai | T5 |

---

## 13. Rencana tahapan

Tiap tahap = satu cabang + satu PR, bisa dirilis sendiri, diuji sendiri. Perkiraan = dugaan satu pengembang dibantu agen.

| Tahap | Isi | Syarat selesai | Dugaan |
|---|---|---|---|
| **T0 Fondasi** | Konstanta modul (pendek, `MODUL_DARI_BAB_KB`), `tingkatBab` + syarat, rekor/rata-rata, nomor soal (murni, `@waris/latihan`); migrasi 10.1 butir 2, 3, 5 (`hasil_soal`, `rekap_latihan`, `riwayat_latihan_saya`), 6 | Uji tabel kasus + property (2.4, 2.6) hijau; uji SQL `supabase/tests` untuk `hasil_soal` sama predikatnya dengan `xp_soal_baru` di semua kasus `xp-kasus.json` | 4–5 hari |
| **T1 Latihan + dialog** | Halaman Latihan, Lanjutkan (hitung), Pilih bab, dialog Beri aku soal (hitung + kuis lama), kotak nomor soal, rute baru, pengalihan alamat lama | Semua isian dialog bekerja di tamu dan akun; Mulai soal membuka soal sesuai bab/tingkat; nomor soal salah ketik ditolak dengan pesan mockup; 375px tanpa luber | 5–6 hari |
| **T2 Mengerjakan** | Bar kerja, waktu aktif (berhenti saat tab tersembunyi), batas waktu, sembunyikan, Simpan dan keluar, `detik_aktif` terkirim, Tanpa petunjuk | Waktu tidak bertambah saat tab tersembunyi (uji dengan jam palsu); lanjut dari Lanjutkan meneruskan detik; batas habis tidak menggagalkan | 3 hari |
| **T3 Kuis + Bab + Riwayat** | Kejadian kuis (10.1 butir 4, 10.3), Lanjutkan kuis, halaman bab, Riwayat + tinjau soal/kuis | Tingkat bab naik tepat saat syarat terakhir terpenuhi (uji ujung ke ujung); saringan riwayat sesuai mockup; Buka kuis menampilkan pembahasan sesi itu | 6–7 hari |
| **T4 Profil pemilik** | Migrasi 10.1 butir 1, Edit profil, Pengaturan akun (pindahan), kepala, Minggu ini, Rekor pribadi, Penguasaan radar/per bab, Rekor waktu, Hasil per tingkat, kalender, Di sekitarmu (`sekitar_saya`), kosong | Angka profil sama dengan hitungan manual dari kejadian uji; pengguna lama tetap punya julukan dan setelan papan; unduh/hapus akun memuat kolom baru | 6–7 hari |
| **T5 Profil publik + Bagikan** | `profil_publik`, rewrite `/@:nama`, Lihat sebagai pengunjung, Bagikan, Jadikan publik + persetujuan (P7) | Profil pribadi dan nama tak ada memberi layar yang sama; `anon` tidak bisa membaca kolom di luar daftar 9.5 (uji RLS); kebijakan privasi diperbarui | 3–4 hari |
| **T6 Lencana** | `lencana_pengguna`, rak, Semua lencana, rincian, saklar `pengaturan_fitur.lencana` | Tanggal didapat benar di uji kejadian; saklar mati = tidak ada jejak lencana di layar; reduced motion mematikan animasi | 3–4 hari |
| **T7 Kartu WhatsApp** | Fungsi Vercel untuk `/@:nama`: meta Open Graph + gambar kartu (bot), halaman aplikasi (manusia) | Pratinjau WhatsApp/Telegram menampilkan kartu; profil pribadi tidak membocorkan isi di meta | 2–3 hari |

Urutan wajib: T0 → T1 → T2 → T3 → T4 → T5; T6 sesudah T4; T7 sesudah T5. T2 dan awal T3 (kejadian kuis server) boleh
paralel bila berkasnya tidak bersinggungan.

### Uji yang berlaku di semua tahap
- Uji layar memakai Testing Library seperti uji yang ada; tiap teks dari diksi.
- Cek tampilan di 1280px dan 375px (tanpa luber horizontal), keyboard (semua aksi bisa difokus, Enter/Spasi), pembaca layar
  (label meter, radar, bar segmen, titik hari sama dengan mockup), `prefers-reduced-motion`.
- Tidak ada emoji; ikon SVG garis (mockup `I`); aksi sekunder berupa teks/tautan, tombol berbingkai hanya aksi utama dan
  tombol di baris syarat (keputusan pemilik putaran latihan).
- Gaya mengikuti token Logivo yang ada di `apps/web/src/gaya`; nilai warna mockup (meter, lencana, kalender) dijadikan
  token bernama, bukan literal di komponen.
