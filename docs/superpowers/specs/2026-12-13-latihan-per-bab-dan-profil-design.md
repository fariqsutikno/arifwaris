# Spec: Latihan per bab, riwayat, mengerjakan, dan profil

Tanggal: 2026-12-13. Status: **siap dibangun mulai T0**; sisa pertanyaan terbuka di bagian 12 punya bawaan dan
hanya menghalangi tahap yang disebut di kolomnya.

Acuan tampilan: **`docs/design/mockup-latihan-per-bab-v2.html`** (commit `035113c7` atau sesudahnya). Versi 1
(`mockup-latihan-per-bab.html`) hanya pembanding; semua yang ada di v1 sudah ikut di v2, jadi bila keduanya berbeda, **v2
yang berlaku**. Alasan tiap keputusan desain: `docs/design/audit-halaman-latihan-2026-12-12.md` bagian 1–16. Prompt dan aset
ilustrasi lencana: `docs/design/prompt-ikon-lencana.md`, `docs/design/aset-lencana/`.

**Aturan utama dari pemilik:** semua layar dibuat **sama persis dengan mockup**, kecuali kerangka aplikasi (navbar, footer,
panel "Mockup" di atas, saklar "Fitur menyusul", dan toast "Mockup: …"), yang tetap memakai komponen aplikasi sekarang.
Menu akun **ikut** mockup (bagian 9.3). Nama fungsi di mockup (`kartuLevel`, `gambarDetailLencana`, …) disebut di spec ini
supaya pelaksana bisa membuka kodenya dan menyalin struktur, teks, dan urutan elemen.

### Cara menjalankan spec ini (untuk agen pelaksana)

1. Baca dulu: `CLAUDE.md` repo, spec ini, bagian mockup yang disebut tahapnya, dan `docs/design/spec-model-percobaan-dan-penilaian.md`
   4A.2, 4A.4, 4A.6, 4A.11 (dasar Soal hari ini, kecakapan, dan daftar pola gelap terlarang).
2. Kerjakan **satu tahap per cabang** sesuai bagian 13, urut. Jangan mengerjakan tahap yang kolom "Menghalangi" di bagian 12
   masih terbuka tanpa bawaan.
3. Uji dulu, baru logika: tulis tabel kasus dan uji layar dari syarat selesai tahap itu, pastikan merah, lalu buat hijau.
4. Semua teks layar lewat diksi (`pnpm diksi:tambah <file.json>`), tidak di-hardcode. Teks diambil **persis** dari mockup v2.
5. Commit setiap perubahan yang berdiri sendiri, hanya berkas sendiri; tidak membaca atau mengubah `.env*`; tidak memakai
   perintah git yang merusak (reset --hard, push --force, checkout -- berkas orang lain).
6. Label di spec: **[Fakta]** boleh langsung dipakai; **USULAN** dipakai sebagai bawaan dan ditandai komentar `// USULAN spec 2026-12-13 §x`
   di kode; **PERLU KEPUTUSAN** = berhenti dan tanya pemilik bila tahapnya terhalang.
7. Sebelum menyatakan tahap selesai: jalankan uji, cek 1280px dan 375px di peramban, dan cocokkan dengan daftar 4A.6.

Label bukti: **[Fakta]** = sudah dicek di repo hari ini (berkas:baris), **USULAN** = boleh diganti pemilik,
**PERLU KEPUTUSAN** = belum bisa dibangun sebelum dijawab.

Keputusan pemilik 2026-12-13 yang sudah masuk ke spec ini:
- **K1. Tamu.** Tamu tetap bisa latihan: Beri aku soal, tingkat per bab, riwayat, dan Lanjutkan, semuanya tersimpan di
  perangkat. Profil, julukan, papan peringkat, lencana, dan tautan publik baru ada setelah login. Saat login, data
  perangkat ikut tersinkron.
- **K2. Sumber angka.** Angka di profil (tingkat per bab, rekor, lencana) **dihitung server** dari kejadian yang ditulis
  server (`percobaan_soal` dan kejadian kuis). Satu-satunya angka dari perangkat adalah lama pengerjaan (`detik_aktif`).
- **K3. Kartu pratinjau WhatsApp** dibangun di tahap terakhir (T8). Profil publik boleh rilis lebih dulu.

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
| Tidak ada Soal hari ini | Kartu **Soal hari ini** di atas halaman Latihan: satu soal per hari + 7 titik minggu ini (4.3) |
| Tidak ada level | **Level A1–C2** dari tingkat bab (9.6), chip di kepala profil |
| Tidak ada profil kecakapan | **Kecakapan** 4 dimensi: Kaidah, Hisab, Prosedur, Kelancaran (9.7) |
| Tidak ada lencana | **21 lencana tetap** + satu lencana musim per bulan hijriah, langsung aktif (tidak menunggu fitur kelas); Juara Tantangan menyusul fitur Tantang teman (9.2) |
| Menu akun `TombolAkun` | Avatar membuka menu akun di bawahnya: Profil · Pengaturan akun · Papan peringkat · Keluar (9.3) |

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
- **Tingkat yang sudah dicapai tidak hilang** (USULAN, P9). Saat kuis bab baru ditambahkan, syarat kuisnya bisa membuat hasil
  hitungan turun (bab yang tadinya Mahir tanpa kuis). Supaya level dan lencana tidak pernah turun (9.6), server menyimpan
  tingkat tertinggi yang pernah dicapai di tabel `capaian_bab` (10.1 butir 8) dan layar memakai
  `max(tingkat dihitung sekarang, tingkat tersimpan)`. Tamu: hal yang sama di penyimpanan perangkat. Baris syarat di halaman
  bab tetap menampilkan syarat yang belum terpenuhi apa adanya (pelajar bisa melengkapinya), tanpa menurunkan label.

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

Komponen baru `layar/latihanSoal/HalamanLatihan.tsx` menggantikan `layar/belajar/Latihan.tsx` (yang tersisa hanya pembagi ke
`SesiKuis`). Struktur dan teks persis mockup `halamanLatihan()`:

1. **Hero**: judul "Latihan"; lead "Kami pilihkan soal dari bab yang sedang kamu pelajari, sesuai tingkatmu." (pengguna
   kosong: "Mulai dengan satu soal. Kami pilihkan yang cocok untuk pemula."); tombol utama **Beri aku soal**; di kanan
   kotak **Punya nomor soal?** (masker, validasi, pesan galat persis `cekKode`). Nomor sah → buka soal; tidak ditemukan di
   server → "Nomor ini tidak ada. Mungkin ada huruf yang tertukar."
1a. **Soal hari ini** (pengguna yang sudah pernah menyelesaikan soal; pengguna kosong tidak melihatnya): rincian di 4.3. Dibangun di T7; sebelum itu bagian ini tidak dirender.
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

### 4.3 Soal hari ini

Dasar: spec penilaian 4A.4 (satu soal per hari, tetap sepanjang hari, tanpa bonus XP), disesuaikan ke bab dan tingkat bab.
Tampilan persis mockup v2 `kartuSoalHariIni()` (versi tenang, kartu biasa; **jangan** membuat versi gelap/tebal).

**Tampilan**
- Kepala bagian: h2 "Soal hari ini", keterangan kanan "Berganti pukul 00.00".
- Kartu `soalHariIni` 3 kolom: ubin tanggal (bulan singkat di atas berlatar `--orange-soft`, tanggal 22px; `aria-label`
  "Minggu, 13 Desember") · teks (h3 16px tebal 600 = judul; baris meta abu "Soal hitung · {Tingkat} · {nomor soal}"; kalimat
  alasan) · tombol `pil kecil` **Kerjakan** yang langsung membuka soal itu (tanpa dialog).
- Baris bawah `shPekan`: 7 lingkaran 22px Senin–Minggu berhuruf S S R K J S M; hari yang Soal hari ininya selesai = latar
  `--ok-soft` + centang; hari ini bercincin; teks "{n} soal hari ini minggu ini". `aria-label` "Soal hari ini yang dikerjakan
  minggu ini: n dari 7".
- Sesudah selesai: h3 "Beres untuk hari ini"; kalimat menurut predikat: `mandiri` "Benar tanpa petunjuk. Soal berikutnya
  muncul besok.", `petunjuk` "Benar dengan petunjuk. Soal berikutnya muncul besok.", `dibuka` "Jawabannya sudah kamu lihat.
  Soal berikutnya muncul besok." (dua kalimat terakhir USULAN); tombol diganti tanda "Selesai" bercentang.
- HP (≤ 560px): ubin tanggal + teks dua kolom, tombol selebar kartu di bawahnya, titik minggu di bawah lagi.

**Pemilihan soal** (fungsi murni baru di `@waris/latihan`, `soalHariIni.ts`):

```ts
type AlasanSoalHariIni = 'pulihkan' | 'menujuMahir' | 'lanjutan';
interface PermintaanSoalHariIni { modul: number; tingkat: Tingkat; labelUtama?: string; alasan: AlasanSoalHariIni; kemarin: boolean }
function rencanaSoalHariIni(hasil: HasilSoal[], tingkatBab: TingkatBab[], babSedang: number, tanggal: string): PermintaanSoalHariIni
```

Urutan prioritas, ambil yang pertama ada:
1. `pulihkan`: soal ber-predikat `dibuka` (atau ada Periksa salah lalu ditinggal) yang selesai/terakhir disentuh **≥ 1 hari**
   sebelum `tanggal` dan **belum dipulihkan** (belum ada soal `mandiri` dengan `labelUtama` dan modul sama sesudahnya). Yang
   paling baru dulu. Soal yang diminta = soal serupa: modul dan `labelUtama` sama, tingkat sama.
2. `menujuMahir`: bab tingkat Paham yang belum Mahir, nomor bab terkecil; tingkat = Menengah.
3. `lanjutan`: bab yang sedang dipelajari (4.1), tingkat = `aksiDisarankan` (2.4).

Judul dan alasan (diksi; nomor 1 persis mockup, 2–3 USULAN):

| Alasan | Judul | Kalimat |
|---|---|---|
| `pulihkan` | "Soal serupa di bab {judul modul}" | `kemarin`: "Kemarin kamu melihat jawaban di bab ini. Selesaikan yang serupa supaya benar-benar paham." Lainnya: "Beberapa hari lalu kamu melihat jawaban di bab ini. …" (sisa kalimat sama) |
| `menujuMahir` | "Satu langkah menuju Mahir di bab {judul modul}" | "Kamu sudah Paham di bab ini. Soal Menengah tanpa petunjuk membawamu ke Mahir." |
| `lanjutan` | "Soal berikutnya di bab {judul modul}" | "Lanjutan dari bab yang sedang kamu pelajari." |

Soal di judul hanya menyebut bab, tidak pernah susunan ahli waris (aturan 4.2).

**Tetap sepanjang hari**
- Akun: edge function baru `soal-hari-ini` (GET, butuh login) membaca baris hari ini dari tabel `soal_hari_ini` (10.1 butir 11);
  bila belum ada: hitung tanggal dari `profil.zona_waktu` [Fakta, `20260927000006_peringkat.sql:12`], jalankan
  `rencanaSoalHariIni` (data dari `hasil_soal`), ambil soal lewat `cari_soal` dengan `p_benih` = hash(user_id, tanggal), simpan
  (`insert … on conflict do nothing`, lalu baca ulang, supaya dua permintaan bersamaan tetap memberi soal yang sama).
  Selesai = soal itu punya predikat di `hasil_soal` dengan `selesai_pada` di tanggal itu (zona profil).
- Tamu: rencana yang sama dari data perangkat dan tanggal perangkat (tidak ada hadiah yang bisa dicurangi), hasil disimpan di
  `soalHariIniLokal` { tanggal, kode, alasan }.
- Rencana pemilihan dijalankan di klien untuk tamu dan di edge function untuk akun (fungsi baru ditambahkan ke daftar bundel
  `pnpm fungsi:bundel` [Fakta, `scripts/bundel-fungsi.ts:23`]), jadi satu sumber.

**Larangan (4A.6)**: tanpa bonus XP (XP biasa saja: soal ulang 0 XP), tanpa notifikasi khusus, tanpa hitung mundur, tidak ada
kalimat rasa bersalah bila kemarin terlewat; hari yang terlewat hanya lingkaran kosong.

---

## 5. Dialog Beri aku soal

Komponen baru `layar/latihanSoal/DialogBeriSoal.tsx` memakai `ui/Dialog.tsx` [Fakta, ada]. Urutan isian, teks, catatan,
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

Komponen baru `layar/latihanSoal/HalamanBab.tsx`, persis mockup `halamanBab()`:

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

Komponen baru `layar/latihanSoal/HalamanRiwayat.tsx`, persis mockup `halamanRiwayat()`:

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

Komponen baru `layar/profil/HalamanProfil.tsx`, urutan dan isi persis mockup v2 `halamanProfil()`. Urutan bagian:
kepala → Minggu ini → Pencapaian (Lencana + Rekor pribadi) → **Level + Kecakapan** → Penguasaan (+ Rekor waktu) → Hasil soal
hitung + Hari berlatih → Di sekitarmu.

1. **Kepala rata tengah**: foto (Google atau inisial, 104px, 80px di HP); nama lengkap (h1); baris `@nama-pengguna` dalam
   blok monospace + julukan berikon piala; peran "di" institusi; bio; chip fakta (**Level {kode}** berikon target, hanya bila
   level ≥ A1 · Bergabung bulan tahun · kelas bila ada dan dipilih tampil · status Profil publik/pribadi, status hanya
   pemilik); aksi: **Bagikan profil** (tombol utama), **Edit profil**, **Lihat sebagai pengunjung** (pengunjung asli tidak
   melihat aksi ini; mode pratinjau menampilkan "Kembali ke tampilan pemilik").
2. **Minggu ini** (hanya pemilik, label "Hanya kamu", keterangan "Dibanding minggu lalu"): Soal dikerjakan, Benar tanpa
   petunjuk (%), XP didapat, Hari berlatih (k dari 7 hari + 7 kotak berhuruf S S R K J S M, hari ini bercincin). Panah naik/
   turun dengan satuan ("↑ 3 soal", "↑ 42 poin", "↑ 44 XP"), title "Minggu lalu: …", "belum ada pembanding" bila minggu
   lalu kosong. Di HP jadi daftar label kiri, angka kanan.
   - "Minggu ini" = 7 hari terakhir termasuk hari ini (zona waktu profil), pembanding 7 hari sebelumnya. Huruf hari
     mengikuti hari sebenarnya (kotak terakhir = hari ini).
   - XP dari `peristiwa_xp` [Fakta]; hari berlatih dari `hari_aktif` [Fakta].
3. **Pencapaian**: Lencana (9.2) dan **Rekor pribadi** sebaris di laptop, bertumpuk di HP. Pengguna yang baru
   mengerjakan kuis bisa belum punya lencana (Pembuka butuh soal hitung): rak diganti kalimat "Selesaikan satu soal hitung
   untuk lencana pertamamu." + tautan Lihat semua lencana (USULAN). Rekor pribadi: hari berlatih berturut-turut terpanjang (`streak_terpanjang` [Fakta]),
   soal Sulit tercepat (+ bab), kuis bab nilai 100% (n kali).
3a. **Level** (kiri) dan **Kecakapan** (kanan), sebaris di laptop, bertumpuk di HP. Kepala Level bertautan "Cara kerja
   level"; kepala Kecakapan bertautan "Cara menilai". Rincian di 9.6 dan 9.7.
4. **Penguasaan** dengan saklar **Per kelompok** (bawaan) / **Per bab**:
   - Per kelompok: radar 5 sumbu (keputusan pemilik, usulan B) + daftar kelompok (nama, bab anggota, meter + tingkat).
     Nilai kelompok = rata-rata tingkat bab anggota, dibulatkan ke bawah untuk label. Pemetaan 15 modul (**USULAN**, mohon
     dicek): Mengenal ahli waris = 1, 2 · Menyaring (hajb) = 5 · Membagi bagian = 3, 4 · Menghitung angka = 6, 7, 8 ·
     Kasus lanjutan = 9–15. Bab tanpa latihan tidak ikut rata-rata.
   - Per bab: bar tumpuk + legenda jumlah bab per tingkat, ubin 15 bab (nomor, nama pendek, meter + tingkat); pemilik:
     ubin = tautan ke halaman bab; pengunjung: bukan tautan.
   - Radar: SVG buatan sendiri (tanpa pustaka), label 2 baris bila > 10 huruf, lebar maks 320px di HP, `aria-label` berisi
     semua kelompok + tingkat.
   - **Rekor waktu soal hitung** di kartu kedua di bawahnya (masih bagian Penguasaan): tab Dasar/Menengah/Sulit, 3 bab pertama + "Tampilkan n bab lagi" (3 per muat),
     kolom Bab · Rekor · Rata-rata (dari n soal), kosong "Belum ada rekor di tingkat X."
5. **Hasil soal hitung** (per tingkat: jumlah soal, bar porsi tanpa petunjuk/dengan petunjuk/lihat jawaban, label di samping
   warna) dan **Hari berlatih** (kalender 12 minggu, Senin di atas, label bulan, 4 tingkat warna, "n soal dalam k hari",
   legenda Sedikit–Banyak; kalender bisa digulir menyamping di HP).
6. **Di sekitarmu minggu ini** (hanya pemilik, "Hanya kamu"): 5 baris peringkat pekan ini di sekitar pengguna (2 di atas, 2
   di bawah), nama = **julukan**, baris sendiri "julukan (kamu)". Tautan **Sembunyikan namaku dari orang lain** = keluar dari
   papan (mencatat persetujuan, `aturPersetujuan('papan_peringkat', false)` [Fakta, `ModalProfil.tsx:41`]). Bila belum ikut
   papan: kartu ajakan ikut (bukan daftar).
7. **Kosong** (belum pernah menyelesaikan soal): kartu "Profilmu masih kosong" + ikon target + kalimat + tombol Beri aku soal.

### 9.2 Lencana (aktif sejak rilis, tidak di balik saklar)

Keputusan pemilik 2026-12-13: lencana ada sekarang, tidak menunggu fitur kelas; lencana = **misi** (hal yang dikerjakan),
bukan "selesaikan satu bab"; nama bergaya gelar game, **tanpa istilah ibadah** (kecuali nama bulan seperti Ramadhan/Rajab).
Riset dasar: lencana berpengaruh pada capaian belajar, efek motivasinya belum pasti; jadi lencana diikat ke perilaku belajar
yang baik (tanpa petunjuk, kembali setelah melihat jawaban), sedikit yang langka, dan tampil porsi pelajar yang sudah
mendapatkannya.

**Bentuk data** (satu sumber: `packages/latihan/src/lencana/katalog.ts`; teks lewat diksi `lencana.<kunci>.*`):

```ts
type KelompokLencana = 'perjalanan' | 'kecermatan' | 'misiKasus' | 'momenLangka' | 'bersamaTeman' | 'tantanganBulanan';
interface DefinisiLencana {
  kunci: string;            // slug, sama dengan nama berkas ilustrasi: 'tak-putus'
  kelompok: KelompokLencana;
  ikon: NamaIkon;           // ikon garis cadangan bila ilustrasi belum ada (set ikon mockup `I`)
  warnaDalam: string;       // token warna, nilai dari kolom "Dalam" di tabel bawah
  batas: number[];          // 1 angka = sekali dapat; 3 angka = Perunggu, Perak, Emas
  ukur: PengukurLencana;    // fungsi murni: (rekap: RekapLencana) => number (nilai kemajuan sekarang)
}
```

Teks misi per ambang memakai diksi berparameter `{n}`, persis kolom Misi di bawah (dari mockup `LENCANA[].misi`).

**Katalog tetap** (kelompok · nama · kunci · misi · batas · ukuran dari data server · warna dalam):

| Kelompok | Nama | Kunci | Misi (teks layar) | Batas | Diukur dari | Dalam |
|---|---|---|---|---|---|---|
| Perjalanan | Pembuka | `pembuka` | Menyelesaikan soal hitung pertama | 1 | jumlah soal hitung ber-predikat apa pun | #1f4d5c |
| | Tak Putus | `tak-putus` | Berlatih {n} hari berturut-turut | 7 · 30 · 100 | `streak_terpanjang` [Fakta] | #0f5a4a |
| | Pengembara | `pengembara` | Mencoba {n} bab berbeda | 3 · 7 · 11 | jumlah modul tingkat ≥ Dicoba | #0f3a38 |
| | Penguasa Bab | `penguasa-bab` | Membawa {n} bab sampai tingkat Dikuasai | 1 · 5 · 11 | jumlah modul di `capaian_bab` tingkat 4 | #5a3d0f |
| | Pulang Kampung | `pulang-kampung` | Kembali berlatih setelah jeda 30 hari atau lebih | 1 | ada dua `hari_aktif` berurutan berjarak ≥ 30 hari | #35506b |
| Kecermatan | Berdikari | `berdikari` | Menyelesaikan {n} soal hitung tanpa petunjuk | 10 · 50 · 200 | jumlah `mandiri` | #16466b |
| | Tangan Dingin | `tangan-dingin` | Benar {n} soal beruntun di Periksa pertama, tanpa petunjuk | 10 · 25 · 50 | runtun terpanjang soal selesai yang Periksa pertamanya benar dan `mandiri` (urut `selesai_pada`; soal lain yang selesai memutus runtun, soal ditinggal tidak) | #4b2a66 |
| | Penembak Jitu | `penembak-jitu` | Benar di Periksa pertama pada {n} soal Sulit | 1 · 10 · 25 | jumlah soal Sulit yang Periksa pertamanya benar penuh | #6b3a12 |
| | Pantang Menyerah | `pantang-menyerah` | {n} kali menyelesaikan soal serupa sendiri setelah melihat jawaban | 1 · 10 · 30 | jumlah soal `dibuka` yang kemudian dipulihkan (definisi pulih sama dengan 4.3 butir 1; satu soal dibuka = paling banyak satu kali) | #2f4a1c |
| | Kilat | `kilat` | Memecahkan rekor waktu sendiri {n} kali | 1 · 5 · 20 | per modul × tingkat, urut `selesai_pada`: soal `mandiri` yang `detik_aktif`-nya lebih kecil dari semua sebelumnya; soal pertama di sel itu tidak dihitung | #7a2e12 |
| | Perfeksionis | `perfeksionis` | Mendapat nilai 100% di {n} kuis bab | 1 · 5 · 15 | jumlah sesi kuis bab bernilai 100% | #5c2a4f |
| Misi kasus | Penjinak 'Aul | `penjinak-aul` | Menyelesaikan {n} soal 'aul tanpa petunjuk | 5 · 20 · 50 | `mandiri` berlabel `aul:*` [Fakta, `bank/bangunBank.ts:57`] | #6b2440 |
| | Ahli Radd | `ahli-radd` | Menyelesaikan {n} soal radd tanpa petunjuk | 5 · 20 · 50 | `mandiri` berlabel `radd` | #24504a |
| | Ahli Tashih | `ahli-tashih` | lihat P12 | 1 · 10 · 25 | `mandiri` berlabel `inkisar:<n>` [Fakta, `bank/labelSoal.ts:15,70`], ambang n di P12 | #3d3a6b |
| | Lintas Generasi | `lintas-generasi` | Menyelesaikan {n} soal munasakhat tanpa petunjuk | 1 · 10 · 25 | `mandiri` berlabel `munasakhat:*` | #4a3320 |
| | Kolektor Kasus Masyhur | `kolektor-kasus` | Menyelesaikan {n} kasus bernama yang berbeda | 1 · 3 · 5 | jumlah nilai berbeda label `bernama:*` pada soal ber-predikat `mandiri` atau `petunjuk` | #5a1f1f |
| Momen langka | Burung Hantu | `burung-hantu` | Menjawab benar satu soal antara pukul 00.00 dan 03.00 | 1 | `selesai_pada` benar, jam lokal zona profil 00:00–02:59 | #1d2650 |
| | Ayam Jago | `ayam-jago` | Menjawab benar satu soal antara pukul 04.00 dan 06.00 | 1 | sama, 04:00–05:59 | #7a4a12 |
| | Pelari Maraton | `pelari-maraton` | Menyelesaikan 5 soal Sulit tanpa petunjuk dalam satu hari | 1 | maks per tanggal lokal jumlah Sulit `mandiri` ≥ 5 | #7a1f2b |
| | Pejuang Akhir Pekan | `pejuang-akhir-pekan` | Berlatih tiap Sabtu dan Minggu selama 4 pekan berturut-turut | 1 | 4 pekan berurutan yang Sabtu dan Minggunya ada di `hari_aktif` | #264d3a |
| | Ramadhan | `ramadhan` | Berlatih 20 hari selama bulan Ramadhan | 1 | jumlah `hari_aktif` di rentang Ramadhan satu tahun hijriah (dari `kalender_hijriah`) ≥ 20 | #3b2a5c |
| Bersama teman | Juara Tantangan | `juara-tantangan` | Memenangkan {n} tantangan dari teman | 1 · 10 · 50 | **tidak dibangun**: fitur Tantang teman belum ada; kelompok ini tidak dirender sampai ada | #3b3f45 |

"Benar" pada momen langka = soal hitung ber-predikat `mandiri` atau `petunjuk`, atau jawaban kuis benar. Semua waktu memakai
waktu terima server (`diterima_pada`), bukan jam perangkat, kecuali `detik_aktif` (K2).

**Tantangan bulanan (musim)**
- Satu misi per bulan hijriah, hanya bisa didapat selama bulan itu. Nama "Musim {bulan} {tahun}" (contoh "Musim Rajab 1448").
- Data di tabel `musim_tantangan` (10.1 butir 10), bukan kode: `kunci`, `tahun_hijriah`, `bulan_hijriah`, `jenis_misi`,
  `parameter jsonb`, `ambang`, `warna_dalam`. `jenis_misi` dari daftar tertutup yang diukur fungsi yang sama dengan katalog
  tetap, dibatasi rentang bulan itu: `hari_berlatih`, `soal_mandiri`, `soal_berlabel` (parameter: daftar label, cocok salah
  satu), `soal_sulit_mandiri`. Contoh mockup: Rajab = `soal_berlabel` ['aul:*','radd'] ambang 15; Jumadil Akhir =
  `hari_berlatih` ambang 12.
- Isi misi tiap bulan = keputusan pemilik (P13). Tanpa baris musim untuk bulan berjalan = tidak ada musim, tidak ada yang
  dirender.
- Musim yang terlewat **tidak ditampilkan** (tidak ada daftar "yang kamu lewatkan"). Musim berjalan tampil di Semua lencana
  dengan teks "Berjalan, {nilai}/{ambang}" dan tidak pernah berlabel Langka. Tanpa notifikasi hitung mundur.
- Batas bulan dari tabel `kalender_hijriah` (`tahun`, `bulan`, `mulai date`, `selesai date`), diisi admin per tahun; sumber
  kalender (Kemenag atau Ummul Qura) = P11.

**Kapan dihitung** (keputusan K2: server)
- Fungsi murni `evaluasiLencana(rekap: RekapLencana, katalog, musimAktif, sekarang) → { kunci, tingkat }[]` di
  `@waris/latihan/lencana`. `RekapLencana` = daftar `hasil_soal` + sesi kuis + `hari_aktif` + `capaian_bab` + zona waktu.
- Edge function `catat-percobaan` memanggilnya **setelah** percobaan yang menyelesaikan soal (benar atau dibuka) dan setelah
  sesi kuis selesai, lalu `insert … on conflict do nothing` ke `lencana_didapat (user_id, kunci, tingkat, didapat_pada)`.
  Baris tidak pernah dihapus atau diturunkan (lencana tidak dicabut). `didapat_pada` = `diterima_pada` kejadian pemicunya.
- Tamu: tidak ada lencana (K1); layar profil tamu = ajakan login. Saat login, kejadian tersinkron dinilai ulang server dan
  lencana dihitung dari situ.
- Pengukur yang butuh semua riwayat pengguna (runtun, rekor) membaca `hasil_soal(user)`; `ponytail:` baca penuh per soal
  selesai, ganti ke rekap bertahap bila satu pengguna lewat ±5.000 soal.

**Porsi pelajar ("X% pelajar sudah mendapatkannya")**
- RPC `porsi_lencana()` (security definer, boleh `anon`): per (kunci, tingkat) = jumlah pengguna di `lencana_didapat` /
  jumlah pengguna yang punya minimal satu soal selesai, dibulatkan ke bawah ke persen bulat; tingkat 1 untuk lencana
  bertingkat. Tanpa data per orang.
- **Langka** = porsi < 5% (`AMBANG_LANGKA_PERSEN`) dan bukan musim berjalan.
- USULAN: selama jumlah pelajar < 50, baris porsi dan label Langka tidak dirender (angka dari sedikit orang menyesatkan).

**Gambar lencana** (`KomponenLencana`, SVG, persis mockup `gambarLencana()`)
- Segi enam luar = logam tingkat (gradasi `lgKunci`/`lgPerunggu`/`lgPerak`/`lgEmas`, salin `<defs>` mockup); segi enam dalam =
  `warnaDalam` (abu `#dfe5dc` bila terkunci); kilap tipis di sisi atas; pita romawi I/II/III di bawah hanya untuk lencana
  bertingkat yang sudah didapat.
- Ilustrasi tengah = `<image>` 58×58 di (21, 23) viewBox 100×112, dari `apps/web/public/lencana/<kunci>.webp` (256px).
  Terkunci: `filter: grayscale(1); opacity: .55`. Belum ada berkas ilustrasi → ikon garis putih (`ikon`) di posisi yang sama,
  seperti mockup. Daftar kunci yang sudah punya berkas = satu konstanta `LENCANA_BERILUSTRASI`, bukan cek jaringan.
- Berkas awal: salin `docs/design/aset-lencana/lencana-{pembuka,tak-putus,pengembara}.webp` → `apps/web/public/lencana/`
  tanpa awalan `lencana-`. Ilustrasi lain menyusul dari pemilik lewat `docs/design/prompt-ikon-lencana.md` (P14); kode tidak
  menunggu.
- `aria-hidden` pada SVG; nama dan tingkat ada di teks atau `aria-label` tombol pembungkus.

**Di profil** (mockup `bagianLencana()`)
- Rak maks 8 lencana yang didapat, urut tingkat tertinggi lalu tanggal terbaru; tooltip "{nama} · {tingkat}" saat hover/fokus;
  ketuk = rincian. Kaki: bar + "**n** dari {jumlah katalog aktif} lencana didapat" + tautan **Lihat semua lencana**.
  Jumlah katalog aktif = katalog tetap yang dirender (21) + musim berjalan + musim yang sudah didapat.

**Dialog Semua lencana** (mockup `gambarDaftarLencana()`)
- Sub: "{n} dari {m} sudah didapat. Pilih lencana untuk melihat cara mendapatkannya."
- Per kelompok (urutan tabel, kelompok kosong tidak dirender): h3 "{Kelompok} {didapat}/{jumlah}", kisi ubin: lencana +
  nama + keterangan (Perunggu/Perak/Emas, "Didapat", "Belum didapat", atau "Berjalan, n/m") + label **Langka** bila berlaku.

**Dialog rincian** (mockup `gambarDetailLencana()`)
- Atas: tautan "Semua lencana" (kembali) dan tombol tutup.
- Panggung berwarna `warnaDalam`: sinar berputar (mati bila `prefers-reduced-motion`), lencana beranimasi muncul, judul nama
  (fokus awal), chip "{tingkat} · {tanggal}" atau "Belum didapat", kalimat misi:
  sekali dapat → misi + (musim berjalan dan belum didapat) "Berlangsung sampai {tanggal}."; bertingkat → "Misi: …" (belum
  didapat) / "Berikutnya: …" / "Semua tingkat sudah didapat."; lalu baris porsi (Langka + "X% pelajar sudah mendapatkannya").
- Musim berjalan belum didapat: kotak "Kemajuan musim ini" + "**n** dari m" + bar.
- Bertingkat: h3 "Tingkatan" + daftar 3 baris (lencana kecil di tingkat itu, nama tingkat + kalimat misi, status kanan):
  sudah didapat = centang + tanggal hijau; tingkat berikutnya = lencana abu + bar kemajuan + "{sisa} lagi"; sesudahnya =
  redup + gembok + "Terkunci". **Tidak ada** kotak "Kemajuan kamu" (dibuang pemilik).
- Pengunjung melihat rincian yang sama dengan kata "dia" (bukan "kamu") di kalimat yang menyebut pelaku.

**Pengganti rencana lama** (keputusan P3): katalog ini menggantikan lencana penyelesaian bab (D15), rekor beruntun Ujian
(D19), dan lencana kecepatan berambang detik (D21) untuk latihan mandiri; Kilat = memecahkan rekor sendiri, bukan ambang
detik. Tingkat bab (2.4) + level (9.6) menggantikan label Beginner/Intermediate/Advanced (D11). Lencana dalam periode kelas
(D14/D20) tetap rencana fitur kelas.

### 9.3 Edit profil
Dialog persis mockup `gambarEdit()`: Foto profil (Foto akun Google / Inisial nama, pratinjau langsung), Nama lengkap
(+ "Tampil besar di profilmu dan di sertifikat."), Julukan (+ keterangan papan peringkat), Nama pengguna (awalan
`<DOMAIN_PUBLIK>/@`, galat pola, **galat baru "Nama pengguna ini sudah dipakai."**), Peran (Pelajar atau santri, Mahasiswa,
Dosen atau pengajar, Praktisi hukum, Karyawan, Lainnya), Kampus/pesantren/tempat kerja (+ pratinjau "Peran di ..."), Bio
(maks 160, penghitung), Kelas (bila ada), **Siapa yang bisa melihat profilmu** (Hanya kamu / Siapa pun yang punya
tautannya). Batal · Simpan.

- Foto: satu pilihan untuk profil **dan** papan peringkat (catatan "Dipakai di profil dan papan peringkat."); centang lama
  "Tampilkan foto profil Google" di papan dihapus. **Unggah foto sendiri tidak dibangun** (keputusan pemilik 2026-12-13).
- **Diputuskan (P4, 2026-12-13): Pengaturan akun** persis mockup `gambarPengaturan()`. Avatar navbar membuka menu akun
  (Profil · Pengaturan akun · Papan peringkat · Keluar, menggantikan menu `TombolAkun`). Dialog berisi isian lama
  `ModalProfil`, dikelompokkan: tautan "Edit profil" di atas; **Papan peringkat** (Tampilkan julukanku di papan peringkat +
  keterangan, mencatat persetujuan seperti sekarang); **Notifikasi** (dua centang push, hanya bila perangkat mendukung);
  **Zona waktu** (WIB/WITA/WIT + zona perangkat bila lain, keterangan pukul 00.00/02.00); **Tautan yang sedang dibagikan**
  (`DaftarTautanDibagikan`, Buka · Hentikan; kosong: "Belum ada kasus yang kamu bagikan."); **Data dan privasi** (Unduh
  dataku · Kebijakan privasi · Hapus akun). Hapus akun: dialog konfirmasi, ketik `hapus akunku`; tombol tidak dinonaktifkan,
  salah ketik memunculkan "Ketik persis: hapus akunku". Batal · Simpan.
  - Baris tautan dibagikan: kiri kode kasus (monospace) + keterangan akses kecil di bawahnya; kanan tautan **Buka** dan
    **Hentikan** (merah) sebaris.
  - Data dan privasi = daftar baris bertautan (`barisAtur`), tiap baris judul tebal + keterangan kecil + panah kanan:
    "Unduh dataku" / "Salinan semua datamu dalam satu berkas"; "Kebijakan privasi" / "Apa yang kami simpan dan untuk apa";
    "Hapus akun" (merah) / "Akun dan semua datamu dihapus, tidak bisa dikembalikan".
  - Menu akun dan letaknya: 9.8.
- Login pertama: nama lengkap = nama Google, nama pengguna = usulan dari email/nama yang belum dipakai, julukan = nama depan
  (perilaku sekarang [Fakta, `ModalProfil.tsx:1-3`]), profil **pribadi**.

### 9.4 Bagikan profil
Dialog persis `gambarBagikan()`: bila pribadi → "Profilmu masih pribadi, jadi tautannya belum bisa dibuka orang lain." +
**Jadikan publik**; bila publik → kartu pratinjau (foto, nama, peran, peta 15 bab berwarna, XP, bab Mahir ke atas, soal
hitung selesai, `Arif Waris · <DOMAIN_PUBLIK>/@nama`) + kolom tautan + **Salin tautan** (Web Share API di HP bila ada).

### 9.5 Yang terlihat pengunjung
Identitas (termasuk chip Level), Pencapaian (lencana + rekor pribadi), Level, Kecakapan (status saja, **tanpa** kotak tips),
Penguasaan, Rekor waktu, Hasil per tingkat, Hari berlatih. **Tidak** terlihat: Minggu ini, Di sekitarmu, tips kecakapan,
status pribadi, aksi pemilik, riwayat soal, nomor soal, Soal hari ini. Profil pribadi atau nama tidak ada → layar "Profil ini
tidak tersedia" (sama untuk keduanya, supaya nama pengguna tidak bisa ditebak keberadaannya).

### 9.6 Level A1–C2

Dasar: spec penilaian 4A.10, peta modul → level keputusan pemilik 2026-11-25 (riset kelas 15a), ambang 60% diputuskan
2026-12-13. Level = ringkasan cakupan bab; dihitung dari tingkat bab (2.4), bukan dari kejadian langsung.

**Data** (konstanta di `@waris/content`, satu sumber, karena ini peta kurikulum):

| Kode | "Bisa …" (teks layar) | Modul |
|---|---|---|
| A1 | mengenali ahli waris dan bagian pastinya pada kasus sederhana | 1, 2, 3 |
| A2 | menentukan ashabah dan hajb dengan benar | 4, 5 |
| B1 | menghitung asal masalah, 'aul, radd, dan tashih | 6, 7, 8 |
| B2 | menyelesaikan kasus bernama dan kakek bersama saudara | 9, 10 |
| C1 | menyelesaikan munasakhat dan dzawil arham | 11, 12 |
| C2 | menyelesaikan kasus haml, mafqud, khuntsa, dan gharqa | 13, 14, 15 |

(Mockup memakai 11 bab contoh, jadi angka babnya beda; teks "Bisa …" persis mockup `LEVEL_PELAJAR`.)

**Aturan** (fungsi murni `levelPelajar(tingkatPerModul: Map<number, TingkatBab>, petaLevel, babBerlatihan: Set<number>): number`
di `@waris/latihan`, mengembalikan indeks 0–5 atau −1):
- Level L tercapai bila **semua** modul di level ≤ L minimal Paham **dan** ≥ 60% modul level L Mahir
  (`PORSI_MAHIR_UNTUK_LEVEL = 0.6`). Naik berurutan: L hanya tercapai bila L−1 tercapai.
- Modul tanpa latihan (tanpa soal hitung dan tanpa kuis; saat ini 8, 12, 15) **tidak ikut** syarat maupun pembagi, sejalan
  dengan P1; begitu modul itu punya latihan, otomatis ikut. Level yang semua modulnya tanpa latihan dilewati (dianggap
  terpenuhi bila level di bawahnya terpenuhi); uji kasus wajib untuk ini.
- Tingkat bab yang dipakai = tingkat tersimpan (2.4, `capaian_bab`), jadi level **tidak pernah turun**, termasuk karena lama
  tidak berlatih.
- Uji: tabel kasus (contoh mockup: 2 dari 3 modul A1 Mahir + semua Paham → A1; 1 dari 3 → belum ada level) + property
  (menaikkan tingkat satu modul tidak pernah menurunkan level).

**Tampilan** (mockup `kartuLevel()`, `gambarInfoLevel()`)
- Kartu: kode besar (`lvKode`) + "Bisa {…}." (belum ada level: "–" + "Belum ada level. Capai Paham di bab A1 dan Mahir di
  sebagian besarnya."); tangga 6 kotak A1–C2 (`aria-label` "Enam level", tercapai terisi, level sekarang `aria-current="step"`);
  "Menuju {kode berikutnya}" + daftar modul yang belum memenuhi syarat: meter + nama pendek + "perlu {tingkat}, sekarang
  {tingkat}". C2 tercapai: bagian Menuju tidak dirender.
- Dialog **Cara kerja level** (dari tautan kepala bagian): sub "Enam level, dari A1 sampai C2, meniru tingkatan kemampuan
  bahasa. Tiap level mencakup beberapa bab."; daftar berikon: Naik (aturan), Tidak turun hanya karena lama tidak berlatih,
  Levelmu tampil di profil, termasuk bila profilmu publik; lalu daftar enam level (chip kode, "Bisa …", nama pendek modulnya,
  label "Levelmu" pada level sekarang).
- Chip "Level {kode}" di kepala profil (9.1).

### 9.7 Kecakapan

Dasar: spec penilaian 4A.11 (D22). Data dimensi per kolom sudah ada: Q-matriks kolom → tahapan → dimensi [Fakta,
`packages/latihan/src/tabel/qMatriks.ts:1-17`] dan `benarEcf` per sel [Fakta, `tabel/nilai.ts:2,47`].

**Yang tampil**: empat dimensi berurutan Kaidah, Hisab, Prosedur, Kelancaran. **Penalaran tidak dirender** sampai jenis soal
penalaran ada (kartu tanpa isi tidak dirender).

| Dimensi | Penjelasan (isi popover, persis mockup `KECAKAPAN[].info`) |
|---|---|
| Kaidah | Tahu siapa saja yang mendapat warisan dan berapa bagian masing-masing. |
| Hisab | Menghitung angkanya: asal masalah, 'aul, radd, dan tashih. |
| Prosedur | Mengerjakan kasus bertahap, misalnya ada ahli waris yang meninggal sebelum harta dibagi (munasakhat). |
| Kelancaran | Seberapa cepat kamu menyelesaikan soal dengan benar. Soal yang memakai petunjuk tidak dihitung. |

**Status**: 0 "Belum cukup bukti" · 1 "Paham" · 2 "Mahir" · 3 "Dikuasai", tampil sebagai 3 titik + kata. Status 0
menambah "{n} dari 3 soal".

**Aturan** (fungsi murni `profilKecakapan(hasilSel, hasilSoal, aturan: AturanKecakapan, rentang)` di `@waris/latihan`;
semua ambang di satu objek `ATURAN_KECAKAPAN`):
- Rentang: 30 hari terakhir dari tanggal server (`RENTANG_KECAKAPAN_HARI = 30`, **ASUMSI**, P10).
- Hanya sel yang diisi pelajar sendiri: kolom yang dibuka lewat "Buka kolom"/"Lihat jawaban" tidak dihitung.
- Minimal 3 soal yang menyentuh dimensi itu (`SOAL_MIN_PER_KECAKAPAN = 3`); kurang = status 0.
- Kaidah memakai `benar`; Hisab dan Prosedur memakai `benarEcf` (salah kaidah tidak menurunkan hisab, 4A.11).
- USULAN ambang (dikalibrasi sesudah ada data): Paham ≥ 70% sel benar; Mahir ≥ 85% dan ≥ 1 soal Menengah atau Sulit yang
  menyentuh dimensi itu; Dikuasai ≥ 90% dan ≥ 2 soal Sulit.
- Kelancaran (USULAN): median `detik_aktif` soal `mandiri` dalam rentang dibanding patokan per tingkat (Dasar 30, Menengah
  45, Sulit 60 detik; patokan 4A.10). Rata-rata rasio median/patokan ≤ 3 → Paham, ≤ 2 → Mahir, ≤ 1 → Dikuasai. Patokan
  diganti median populasi sesudah ada ≥ 50 pelajar per tingkat.
- Dihitung server (edge function, bundel sama) dan dikembalikan oleh `rekap_latihan`; profil publik ikut menampilkan status
  (tanpa jumlah sel).

**Tampilan** (mockup `kartuKecakapan()`, `gambarCaraNilai()`)
- Baris: nama + tombol (i) "Apa itu {nama}?" yang membuka popover berjangkar (9.8); titik; status. HP: nama di baris sendiri.
- **Tips** (hanya pemilik): kotak berlatar amber lembut, ikon lampu, judul "Tips {dimensi}", satu kalimat, tautan aksi yang
  membuka satu soal berlatih kolom itu. Dipilih dari kolom dengan sel salah terbanyak dalam rentang. Isi tips = **konten**
  (berkas baru `packages/content/src/tipsKolom.ts`, kunci = `idJudul` kolom, ditulis tim pemilik; contoh mockup untuk tashih).
  Kolom tanpa tips atau belum ada kesalahan → kotak tidak dirender. Tidak ada kalimat "paling sering keliru di …" (dibuang
  pemilik).
- Dialog **Cara menilai kecakapan**: daftar 4 butir berikon persis mockup: kalender "Sebulan terakhir", mata "Hasil kerja
  sendiri", target "Minimal 3 soal", naik "Naik bertahap" (teks penjelasannya persis `gambarCaraNilai()`). Teks butir pertama
  ikut P10 bila rentang berubah.

### 9.8 Popover dan menu (perilaku bersama)

- **Popover info berjangkar** (i) kecakapan dan info XP: laptop = popover native (`popover` + `popovertarget` pada
  `<button>`, bukan `<a>`) diletakkan **di bawah pemicunya**: `top = bawah pemicu + 8px`, `left = kiri pemicu − 12px`,
  dijepit ke `[16px, lebar layar − 300px − 16px]` (`LEBAR_POP_JANGKAR = 300`, `TEPI_LAYAR = 16`). Posisi dihitung pada
  `beforetoggle` (mockup memakai listener tangkap; di React cukup handler `onBeforeToggle` + ref pemicu). Tombol Tutup di
  dalam.
- HP (≤ 560px, `matchMedia`): popover yang sama tampil di tengah dengan latar redup (bentuk modal). Tidak ada komponen
  dialog kedua.
- **Menu akun**: avatar navbar = `<button popovertarget>`; menu muncul di bawah avatar, rata kanan dengan avatar, dijepit
  16px dari tepi layar. Isi: Profil · Pengaturan akun · Papan peringkat · Keluar. Pengaturan akun menutup menu lalu
  membuka dialog.
- Esc menutup, fokus kembali ke pemicu (perilaku native popover; uji keyboard).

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
   - `hasil_soal(p_user)` → per soal: `soal_id`, `modul[]`, `tingkat`, `label[]`, `predikat`, `detik_aktif`, `selesai_pada`,
     `periksa_pertama_benar boolean` (Periksa pertama langsung benar penuh, untuk Tangan Dingin/Penembak Jitu),
     `ada_periksa_salah boolean`, `terakhir_disentuh` (untuk soal yang belum selesai; dipakai Soal hari ini 4.3).
     Modul/tingkat/label dari `bank_soal` (soal bank) atau revisi + `MODUL_DARI_BAB_KB` (soal kurasi; disalin ke SQL sebagai
     tabel kecil `modul_bab_kb`, satu sumber diuji sama dengan konstanta TS).
   - `rekap_latihan(p_user)` → per modul: jumlah selesai, `mandiri` per tingkat, dicoba per tingkat, kuis bab terbaik dan
     jumlah, hari terakhir; rekor dan rata-rata per modul × tingkat; total per tingkat per predikat; hitungan per hari 12
     minggu; Minggu ini dan minggu lalu; `capaian_bab`; `kecakapan_pengguna`; titik Soal hari ini 7 hari minggu ini
     (hanya pemilik).
   - `riwayat_latihan_saya(p_sebelum timestamptz, p_batas int)` → baris hitung + kuis bercampur, terbaru dulu.
   - `profil_publik(p_nama_pengguna)` → identitas aman + `rekap_latihan` + lencana, **hanya bila `publik`**; bisa dipanggil
     `anon`. Tidak pernah mengembalikan email, user_id, zona waktu, Minggu ini, atau riwayat.
   - `sekitar_saya()` → 5 baris (2 di atas, saya, 2 di bawah): peringkat, julukan, xp pekan ini, `saya`. Hanya peserta papan.
   - `lencana_pengguna(p_user)` → baris `lencana_didapat` pengguna + kemajuan tiap lencana yang belum penuh (nilai `ukur`
     terakhir, disimpan bersama saat evaluasi di butir 12). Dipanggil juga oleh `profil_publik`.
   - `porsi_lencana()` (9.2), boleh `anon`.
   - `nama_pengguna_tersedia(p_nama)`.
6. Indeks: `percobaan_soal (user_id, diterima_pada)`, `jawaban_kuis (user_id, id_sesi)`, `sesi_kuis (user_id, selesai)`.
7. Unduh data saya dan hapus akun [Fakta, sudah ada] **wajib** memasukkan kolom profil baru, `jawaban_kuis`, `sesi_kuis`,
   `capaian_bab`, `kecakapan_pengguna`, `lencana_didapat`, `soal_hari_ini`. `nomor_soal`, `musim_tantangan`,
   `kalender_hijriah` bukan data pribadi.
8. `capaian_bab (user_id, modul smallint, tingkat smallint check 1..4, dicapai_pada timestamptz, primary key (user_id, modul,
   tingkat))`: satu baris per tingkat yang pernah dicapai, tidak pernah dihapus (2.4, P9). RLS: pemilik baca; tulis hanya
   service role.
9. `lencana_didapat (user_id, kunci text, tingkat smallint, didapat_pada timestamptz, primary key (user_id, kunci, tingkat))`
   + `kemajuan_lencana (user_id, kunci, nilai int, diperbarui timestamptz, primary key (user_id, kunci))`. RLS sama dengan
   butir 8. Indeks `lencana_didapat (kunci, tingkat)` untuk `porsi_lencana`.
10. `kalender_hijriah (tahun smallint, bulan smallint 1..12, mulai date, selesai date, primary key (tahun, bulan))` dan
    `musim_tantangan (kunci text pk, tahun_hijriah, bulan_hijriah, jenis_misi text check in (...), parameter jsonb,
    ambang int, warna_dalam text)`, fk ke `kalender_hijriah`. Baca: semua (`anon` boleh); tulis: admin (pola
    `pengaturan_fitur` [Fakta, `20261204000001_pengaturan_fitur.sql`]). Pengisian awal: Ramadhan dan bulan berjalan 1448
    (sumber P11).
11. `soal_hari_ini (user_id, tanggal date, soal_id text, alasan text, primary key (user_id, tanggal))`. RLS: pemilik baca;
    tulis hanya edge function `soal-hari-ini`.
12. `kecakapan_pengguna (user_id, dimensi text, status smallint 0..3, jumlah_soal int, dihitung_pada timestamptz, primary key
    (user_id, dimensi))`.
13. **Pembaruan capaian** (bukan migrasi, kode edge function): orkestrator `perbaruiCapaianPengguna(user)` di
    `catat-percobaan`, dipanggil sesudah percobaan yang menyelesaikan soal dan sesudah sesi kuis selesai. Urutan: baca
    `hasil_soal` + kuis + `hari_aktif` + zona → `tingkatBab` per modul → tulis `capaian_bab` yang lebih tinggi →
    `profilKecakapan` → tulis `kecakapan_pengguna` → `evaluasiLencana` (memakai `capaian_bab` terbaru dan musim aktif) →
    tulis `lencana_didapat` + `kemajuan_lencana`. Semua fungsi murni dari `@waris/latihan`, dibundel (satu sumber dengan
    layar tamu). Gagal di langkah ini tidak menggagalkan pencatatan percobaan (dicatat ke log, dicoba lagi di penyelesaian
    berikutnya). Kecakapan karena itu = 30 hari sebelum penyelesaian terakhir; pengguna yang berhenti berlatih tetap melihat
    status terakhirnya (sejalan dengan "tidak turun karena jeda"; ikut P10).
    Level tidak disimpan: dihitung di klien dengan `levelPelajar` dari `capaian_bab` yang dikembalikan `rekap_latihan` /
    `profil_publik` (masukannya data server, jadi tidak bisa dicurangi).

### 10.2 Tamu dan sinkron saat login (K1)
- Tamu: soal hitung tetap dinilai di perangkat seperti sekarang; hasil per soal (predikat, detik, modul, tingkat, waktu)
  disimpan di penyimpanan perangkat baru `hasilLatihanLokal`, kuis di `sesiKuisLokal`. Tingkat bab, riwayat, Lanjutkan,
  catatan bab memakai fungsi murni yang sama dengan data server.
- Saat login: percobaan lokal yang belum terkirim masuk antrean (`akun/antrean.ts` [Fakta]) dan dinilai ulang server;
  **server tetap penentu** (bila berbeda, hasil server dipakai). Hasil lama tanpa percobaan (dari sebelum fitur ini) tidak
  dinaikkan ke profil publik.
- Soal hari ini tamu: `soalHariIniLokal` (4.3). Level tamu dari tingkat bab perangkat (tanpa `capaian_bab`; tingkat tertinggi
  perangkat disimpan di `capaianBabLokal`). Kecakapan dan lencana: hanya akun.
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
| `layar/belajar/Latihan.tsx` | tinggal pembagi ke `SesiKuis`; halaman diganti `layar/latihanSoal/HalamanLatihan.tsx` |
| `SoalAcak.tsx`, `soalAcak.ts`, `SoalBank.tsx`, `UbinModulBank.tsx`, `SoalBankRingkasan.tsx`, `SoalBankCuplikan.tsx` | dihapus setelah dialog Beri aku soal jalan; logika ambil soal pindah ke `latihan/ambilSoal.ts` |
| `PapanKuis.tsx`, `rekomendasiKuis.ts`, `SoalKuisBank.tsx` | dihapus; kuis lewat dialog |
| `RiwayatSoal.tsx` | diganti `HalamanRiwayat.tsx` + kartu Lanjutkan |
| `statusSoal.ts`, `judulSoal.ts`, `isianSoal.ts`, `tanggaBantuan.ts`, `TabelLatihan.tsx`, `KuisKonsep.tsx`, `KartuSoalKuis.tsx` | dipakai ulang |
| `akun/ModalProfil.tsx` | dipecah: Edit profil (baru) + Pengaturan akun (isian lama) |
| `akun/TombolAkun.tsx` | menunya diganti `akun/MenuAkun.tsx` (9.8); tombol masuk untuk tamu tetap |
| `akun/TautanDibagikanSaya.tsx` | dipakai ulang di Pengaturan akun dengan tata letak baris 9.3 |
| Uji `latihan.test.tsx`, `soalBank.test.tsx`, `soalAcak.test.ts`, `soalKuisBank.test.tsx`, `rekomendasiKuis.test.ts` | ditulis ulang untuk layar baru; uji perilaku yang masih berlaku dipindah, bukan dibuang |
| Diksi `latihan.*` | kunci yang tidak terpakai dibersihkan; teks baru lewat `pnpm diksi:tambah` (tidak di-hardcode) |

---

## 12. Pertanyaan terbuka (perlu jawaban sebelum tahap yang bersangkutan)

Bila kolom Usulan berlabel "bawaan", pelaksana memakai bawaan itu tanpa menunggu dan menandai kodenya (aturan 6 di atas).

| Kode | Pertanyaan | Usulan | Menghalangi |
|---|---|---|---|
| P1 | Bab tanpa kuis (8–15) tidak bisa Mahir/Dikuasai | **Diputuskan:** anggap belum punya kuis, syarat kuis dilewati; kuis menyusul dari pemilik | T0 |
| P2 | Nama bab di kartu Lanjutkan/Riwayat untuk soal acak yang belum selesai bocorkan isi? | **Diputuskan:** nama bab selalu tampil; isi soal tetap rahasia | T1 |
| P3 | Katalog lencana dan tingkat bab menggantikan D11/D15/D19/D21 rencana lama? | **Diputuskan (2026-12-13):** ya untuk latihan mandiri; katalog v2 (9.2), Kilat = memecahkan rekor sendiri | – |
| P4 | Letak Pengaturan akun | **Diputuskan:** menu akun di navbar → dialog Pengaturan akun, persis mockup (9.3, 9.8) | – |
| P5 | Kuis mesin memberi XP? | Bawaan: **tidak** (perilaku sekarang dipertahankan). Pemilik belum menjawab tegas; membalik = satu baris di edge function | tidak menghalangi |
| P6 | Pemetaan 15 bab ke 5 kelompok radar (9.1) | **Diputuskan:** seperti tertulis | – |
| P7 | Kebijakan privasi: profil publik memuat nama lengkap, peran, institusi, bio, kemajuan belajar, **level, kecakapan, dan lencana** | **Diputuskan:** perbarui kebijakan + persetujuan saat pertama kali **Jadikan publik**; wajib sebelum T5 rilis. Kebijakan juga menyebut bahwa jam berlatih dipakai untuk lencana momen langka | T5 |
| P8 | Domain tautan belum aktif | **Diputuskan:** satu pintu. `DOMAIN_PUBLIK` dibaca sekali dari env build (`VITE_DOMAIN_PUBLIK`) di modul konfigurasi web, diteruskan ke tautan profil, Bagikan, Salin, awalan Edit profil, OG, dan kartu WA; tidak ada domain tertulis di tempat lain (uji: grep domain di `apps/web/src` hanya kena modul itu). Ganti domain = ganti satu nilai | T5 |
| P9 | Tingkat bab yang sudah dicapai disimpan (tidak turun saat kuis baru ditambahkan)? | Bawaan: **ya**, tabel `capaian_bab` (2.4) | tidak menghalangi |
| P10 | Rentang kecakapan "sebulan terakhir" (30 hari) | Bawaan: 30 hari sebelum penyelesaian terakhir (10.1 butir 13). **ASUMSI** sejak mockup, belum diputuskan | tidak menghalangi |
| P11 | Sumber kalender hijriah (Kemenag/isbat atau Ummul Qura) | Usulan: Kemenag (pengguna Indonesia), diisi admin per tahun di `kalender_hijriah` | T6b (musim + Ramadhan) |
| P12 | Ahli Tashih: data bank menandai `inkisar:<n>` = jumlah **kelompok yang inkisar**, bukan jumlah kelompok ahli waris; teks mockup "melibatkan 3 kelompok ahli waris atau lebih" tidak bisa diukur langsung | Usulan: ukur `inkisar:<n>` dengan n ≥ 2, teks jadi "Menyelesaikan {n} soal tashih dengan inkisar di 2 kelompok atau lebih" | T6 (hanya lencana ini; sisanya jalan) |
| P13 | Isi misi tantangan bulanan per bulan | Pemilik mengisi; contoh mockup Rajab ('aul/radd 15 soal) dan Jumadil Akhir (12 hari) | T6b |
| P14 | 19 ilustrasi lencana sisanya | Pemilik meminta ke GPT lewat `prompt-ikon-lencana.md`; kode memakai ikon garis sampai berkas ada | tidak menghalangi |
| P15 | Jumlah kasus bernama di bank cukup untuk Kolektor (ambang 5)? | Pelaksana menghitung nilai berbeda `bernama:*` di `bank_soal` saat T6; bila < 5, ambang diturunkan ke jumlah itu dan dilaporkan ke pemilik | T6 (hanya lencana ini) |

---

## 13. Rencana tahapan

Tiap tahap = satu cabang + satu PR, bisa dirilis sendiri, diuji sendiri. Perkiraan = dugaan satu pengembang dibantu agen.
Model agen: implementasi Sonnet; review diff inti (fungsi murni, SQL, RLS, edge function) oleh Opus sebelum gabung.

| Tahap | Isi | Syarat selesai | Dugaan |
|---|---|---|---|
| **T0 Fondasi** | Konstanta modul (pendek, `MODUL_DARI_BAB_KB`, peta level 9.6), `tingkatBab` + syarat, rekor/rata-rata, nomor soal, `levelPelajar` (murni, `@waris/latihan`); migrasi 10.1 butir 2, 3, 5 (`hasil_soal` dengan kolom baru, `rekap_latihan`, `riwayat_latihan_saya`), 6, 8 | Uji tabel kasus + property (2.4, 2.6, 9.6) hijau; uji SQL `supabase/tests` untuk `hasil_soal` sama predikatnya dengan `xp_soal_baru` di semua kasus `xp-kasus.json` | 4–5 hari |
| **T1 Latihan + dialog** | Halaman Latihan, Lanjutkan (hitung), Pilih bab, dialog Beri aku soal (hitung + kuis lama), kotak nomor soal, rute baru, pengalihan alamat lama | Semua isian dialog bekerja di tamu dan akun; Mulai soal membuka soal sesuai bab/tingkat; nomor soal salah ketik ditolak dengan pesan mockup; 375px tanpa luber | 5–6 hari |
| **T2 Mengerjakan** | Bar kerja, waktu aktif (berhenti saat tab tersembunyi), batas waktu, sembunyikan, Simpan dan keluar, `detik_aktif` terkirim, Tanpa petunjuk | Waktu tidak bertambah saat tab tersembunyi (uji dengan jam palsu); lanjut dari Lanjutkan meneruskan detik; batas habis tidak menggagalkan | 3 hari |
| **T3 Kuis + Bab + Riwayat** | Kejadian kuis (10.1 butir 4, 10.3), Lanjutkan kuis, halaman bab, Riwayat + tinjau soal/kuis; orkestrator `perbaruiCapaianPengguna` versi pertama (hanya `capaian_bab`) | Tingkat bab naik tepat saat syarat terakhir terpenuhi (uji ujung ke ujung); `capaian_bab` tidak pernah turun; saringan riwayat sesuai mockup; Buka kuis menampilkan pembahasan sesi itu | 6–7 hari |
| **T4 Profil pemilik** | Migrasi 10.1 butir 1 dan 12, Edit profil, Pengaturan akun + menu akun (9.3, 9.8), kepala + chip Level, Minggu ini, Rekor pribadi, **Level** (9.6), **Kecakapan** + tips + Cara menilai (9.7; orkestrator ditambah `profilKecakapan`), Penguasaan radar/per bab, Rekor waktu, Hasil per tingkat, kalender, Di sekitarmu (`sekitar_saya`), kosong. Rak lencana belum (tempatnya dibiarkan untuk T6; Rekor pribadi melebar) | Angka profil sama dengan hitungan manual dari kejadian uji; uji tabel `profilKecakapan` (batas 3 soal, sel dibuka tidak dihitung, `benarEcf` untuk hisab); popover (i) berjangkar di 1280px dan tampil tengah di 375px; pengguna lama tetap punya julukan dan setelan papan; unduh/hapus akun memuat kolom baru | 7–8 hari |
| **T5 Profil publik + Bagikan** | `profil_publik`, rewrite `/@:nama`, Lihat sebagai pengunjung, Bagikan, Jadikan publik + persetujuan (P7) | Profil pribadi dan nama tak ada memberi layar yang sama; `anon` tidak bisa membaca kolom di luar daftar 9.5 (uji RLS); tips kecakapan tidak pernah ada di jawaban `profil_publik`; kebijakan privasi diperbarui | 3–4 hari |
| **T6 Lencana tetap** | Migrasi 10.1 butir 9; katalog 9.2 (tanpa Juara Tantangan, tanpa Ramadhan dan musim); `evaluasiLencana` + pengukur; orkestrator ditambah lencana; `lencana_pengguna`, `porsi_lencana`; `KomponenLencana`, rak, Semua lencana, rincian; salin 3 ilustrasi ke `apps/web/public/lencana/` | Uji tabel per pengukur (satu kasus "tepat di ambang" dan satu "kurang satu" per lencana); tanggal didapat = waktu kejadian pemicu; lencana tidak pernah hilang; porsi benar di data uji dan tersembunyi bila pelajar < 50; reduced motion mematikan animasi; ilustrasi dan ikon cadangan sama ukurannya | 5–6 hari |
| **T6b Ramadhan + musim** | Migrasi 10.1 butir 10; lencana Ramadhan; tantangan bulanan (9.2) | Musim berjalan tampil "Berjalan, n/m" dan tidak Langka; musim lewat yang tidak didapat tidak tampil; uji batas tanggal awal/akhir bulan di zona profil | 2–3 hari, sesudah P11 dan P13 |
| **T7 Soal hari ini** | `rencanaSoalHariIni` (murni), migrasi 10.1 butir 11, edge function `soal-hari-ini`, kartu di Latihan (4.3), tamu `soalHariIniLokal` | Dua permintaan di hari yang sama memberi soal sama (termasuk bersamaan); berganti tepat pukul 00.00 zona profil; urutan prioritas sesuai tabel kasus; tanpa XP tambahan; lolos daftar 4A.6 | 3–4 hari |
| **T8 Kartu WhatsApp** | Fungsi Vercel untuk `/@:nama`: meta Open Graph + gambar kartu (bot), halaman aplikasi (manusia) | Pratinjau WhatsApp/Telegram menampilkan kartu; profil pribadi tidak membocorkan isi di meta | 2–3 hari |

Urutan wajib: T0 → T1 → T2 → T3 → T4 → T5; T6 sesudah T4; T6b sesudah T6; T7 sesudah T3; T8 sesudah T5. T2 dan awal T3
(kejadian kuis server) boleh paralel bila berkasnya tidak bersinggungan; T6 dan T7 boleh paralel (berkas terpisah, keduanya
menambah ke daftar bundel: gabungkan dengan hati-hati).

### Berkas baru per tahap (pegangan pelaksana)

| Tahap | Berkas |
|---|---|
| T0 | `packages/latihan/src/penguasaan/tingkatBab.ts`, `rekorWaktu.ts`, `levelPelajar.ts`; `packages/latihan/src/nomor/nomorSoal.ts`; `packages/content/src/kurikulum.ts` (baru: `MODUL_DARI_BAB_KB`, `LEVEL_PELAJAR`; `pendek` masuk konten modul, 2.1); migrasi `supabase/migrations/2026121x…_hasil_soal.sql`, `…_nomor_soal.sql`, `…_capaian_bab.sql`; uji di `__tests__` paket (pola yang ada) + `supabase/tests/hasil_soal.test.sql` |
| T1 | `apps/web/src/layar/latihanSoal/HalamanLatihan.tsx`, `DialogBeriSoal.tsx`, `KotakNomorSoal.tsx`, `KartuLanjut.tsx`, `BarisBab.tsx`, `ambilSoal.ts` |
| T2 | `apps/web/src/layar/latihanSoal/BarKerja.tsx`, `waktuAktif.ts` (jam disuntik untuk uji) |
| T3 | `HalamanBab.tsx`, `HalamanRiwayat.tsx`; `supabase/functions/catat-percobaan/capaian.ts` (orkestrator); migrasi kuis |
| T4 | `apps/web/src/layar/profil/HalamanProfil.tsx`, `KartuLevel.tsx`, `KartuKecakapan.tsx`, `DialogCaraNilai.tsx`, `DialogInfoLevel.tsx`, `Radar.tsx`, `KalenderBerlatih.tsx`; `apps/web/src/akun/MenuAkun.tsx`, `DialogPengaturan.tsx`, `DialogEditProfil.tsx`; `apps/web/src/ui/PopoverJangkar.tsx` (9.8); `packages/latihan/src/kecakapan/profilKecakapan.ts`; `packages/content/src/tipsKolom.ts` |
| T5 | `apps/web/src/layar/profil/DialogBagikanProfil.tsx` (`layar/DialogBagikan.tsx` sudah dipakai untuk kasus); migrasi `profil_publik`; `vercel.json` rewrite |
| T6 | `packages/latihan/src/lencana/katalog.ts`, `pengukur.ts`, `evaluasiLencana.ts`; `apps/web/src/layar/profil/KomponenLencana.tsx`, `RakLencana.tsx`, `DialogSemuaLencana.tsx`, `DialogRincianLencana.tsx`; `apps/web/public/lencana/*.webp`; migrasi `lencana_didapat` |
| T6b | migrasi `kalender_hijriah` + `musim_tantangan`; `packages/latihan/src/lencana/musim.ts` |
| T7 | `packages/latihan/src/soalHariIni.ts`; `supabase/functions/soal-hari-ini/index.ts`; `apps/web/src/layar/latihanSoal/KartuSoalHariIni.tsx` |

Folder `layar/latihan/` [Fakta] sudah dipakai untuk latihan isian kalkulator (`RingkasanLatihan.tsx` dkk.), jadi layar baru
masuk `layar/latihanSoal/`. Nama berkas boleh disesuaikan dengan pola folder yang sudah ada bila berbeda; satu tanggung jawab per berkas tetap.

### Uji yang berlaku di semua tahap
- Uji layar memakai Testing Library seperti uji yang ada; tiap teks dari diksi.
- Cek tampilan di 1280px dan 375px (tanpa luber horizontal), keyboard (semua aksi bisa difokus, Enter/Spasi), pembaca layar
  (label meter, radar, bar segmen, titik hari sama dengan mockup), `prefers-reduced-motion`.
- Tidak ada emoji; ikon SVG garis (mockup `I`, termasuk ikon baru v2: bulan, matahari, ulang, generasi, koleksi, pintu, api,
  sasaran, lampu, mata); aksi sekunder berupa teks/tautan, tombol berbingkai hanya aksi utama dan
  tombol di baris syarat (keputusan pemilik putaran latihan).
- Gaya mengikuti token Logivo yang ada di `apps/web/src/gaya`; nilai warna mockup (meter, lencana, kalender) dijadikan
  token bernama, bukan literal di komponen.
