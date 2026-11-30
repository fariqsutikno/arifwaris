# Panduan Codex: orkestrator penulisan materi dan soal (2026-11-30)

Untuk: Codex, bekerja di salinan repo terpisah (`~/arifwaris-materi`), dari `main` terbaru.
Pemilik ingin Codex **memimpin** B1 (materi 55 pelajaran) dan B2 (±990 soal konsep) sendiri: menyusun spec, membagi
kerja ke sub-agen, menjaga mutu lewat dua pemeriksa, dan melapor. Pemilik hanya muncul di gerbang (bagian 8).

## 0. Ringkas satu layar

```
Langkah 0: tulis konten/ORKESTRASI.md (spec + papan status)
untuk tiap modul, berurutan:
  untuk tiap pelajaran:
    Penulis menulis  →  materi:cek 0 galat
    QA-1 (bahasa) ∥ QA-2 (KB)  →  temuan
    ada WAJIB?  →  Penulis merevisi  →  cek lagi  →  QA ulang      (maks 3 putaran)
    lolos QA  →  commit satu pelajaran, perbarui papan status
  akhir modul: cek seluruh folder, LAPORAN.md, PR, ringkasan ke pemilik
  modul 1 = pilot  →  BERHENTI di G-Pilot
```

Codex mengatur; ia **tidak menulis dan tidak memeriksa sendiri**. Lolos = pemeriksa mesin 0 galat, 0 temuan WAJIB
terbuka dari QA-1 dan QA-2, **dan** putusan rasa QA-1 "setara contoh".

**Pedoman utama:** fikih dari `docs/kb/`; bahasa dan rasa dari `docs/materi-kit/` (soal: `docs/soal-kit/`). Dua
contoh jadi di `docs/materi-kit/contoh/` adalah patokan rasa: tulisan yang benar dan rapi tetapi terasa lebih kaku
daripada contoh **belum lolos**. Pemilik paling tidak ingin materi yang terdengar seperti robot.

## 1. Tujuan dan batas

Hasil akhir: `konten/materi/modul-01 … modul-15` (55 pelajaran) dan `konten/soal/modul-NN/*.md` (±990 soal), lolos
pemeriksa mesin, lolos QA, dan siap diimpor oleh pemilik.

**Codex boleh:** menulis di `konten/` saja; menjalankan `pnpm materi:cek` dan `pnpm soal:cek`; commit; push cabang
`materi/*` dan `soal/*`; membuka PR.

**Codex tidak boleh (tanpa pengecualian):**
- membuka, mencetak, atau meminta `scripts/.env` / berkas `.env*` apa pun;
- menjalankan `pnpm materi:impor`, `pnpm soal:impor`, `pnpm konten:pulihkan`, `pnpm konten:ekspor`, `pnpm bank:*`
  (semuanya menyentuh produksi);
- push ke `main`, merge ke `main`, `git reset --hard`, `git clean`, `git stash`, `git push --force`, hapus cabang;
- mengubah berkas di luar `konten/`, termasuk kit, glosarium, KB, dan pemeriksa (kebutuhannya ditulis di
  `LAPORAN.md`, gerbang G-Luar);
- mengarang hukum, alasan, hikmah, riwayat, atau nama kitab yang tidak ada di `docs/kb/` (KB = satu-satunya sumber
  fikih; KHI hanya dari `docs/kb-khi/`).

## 2. Baca dulu (urut), sebelum menyusun spec

1. `AGENTS.md` (aturan proyek) dan `docs/design/paket-delegasi-2026-11-30.md` bagian 1b, 2, dan 4.
2. Materi: `docs/materi-kit/SKILL.md` dan semua yang diminta SKILL itu, **termasuk `fakta-wajib-benar.md`**.
3. Soal: `docs/soal-kit/SKILL.md`, `kerangka-soal.md`, `pengecoh.md`, `format-soal.md`.
4. Kerangka: `docs/materi-kit/kerangka-kurikulum.md` (55 pelajaran, sumber KB, pertanyaan pemandu, poin wajib).

## 3. Langkah 0: `konten/ORKESTRASI.md`

Satu-satunya papan status dan ingatan kerja. Bila sesi terputus, pekerjaan dilanjutkan dari berkas ini (bagian 9).
Buat dan commit di cabang `materi/modul-01` sebelum menulis satu pelajaran pun. Isinya:

1. **Papan status** per pelajaran: `belum / draf / QA putaran N / lolos-QA / disetujui-pemilik / ditahan (gerbang)`,
   plus per modul: cabang, PR, target dan jumlah soal.
2. **Urutan gelombang:** materi modul 1 (pilot) → G-Pilot → materi modul 2–15 berurutan → soal per modul setelah
   materinya disetujui. Pelajaran 15-4 "Fikih dan KHI" terakhir: sumber `docs/kb-khi/`, tanpa hitungan KHI, bertanda
   "hukum positif, bukan fikih".
3. **Spec per modul** (≤ 15 baris tiap modul): slug pelajaran, bab KB sumber, butir `fakta-wajib-benar.md` yang
   relevan, prasyarat yang harus ditautkan, topik wajib soal (dari `kerangka-soal.md`). Rujukan saja, jangan menyalin
   isi KB.
4. **Aturan cabang:** satu cabang per modul, `materi/modul-NN` (soal: `soal/modul-NN`). Cabang modul N dibuat dari
   cabang modul N-1 bila N-1 belum digabung; dari `main` bila sudah. Satu PR per cabang; **pemilik yang menggabungkan**.
5. **Kesalahan berulang** (diisi Codex): temuan WAJIB yang muncul di dua pelajaran atau lebih, satu baris per pola,
   dengan dasarnya. Bagian ini ikut diberikan ke setiap Penulis berikutnya, supaya kesalahan yang sama tidak diulang
   dan putaran revisi makin sedikit.
6. **Catatan pemilik** (hanya pemilik yang menulis): keputusan gerbang dan selera gaya. Penulis, QA-1, dan QA-2
   wajib membacanya. Catatan ini melengkapi kit, bukan menggantinya; bila tampak bertentangan dengan kit, tanya
   pemilik (G-Luar) dan ikuti kit selama menunggu.

## 4. Tiga peran

Tiap peran dijalankan sebagai sub-agen (atau sesi `codex exec`) **dengan konteks bersih**. Pemeriksa tidak melihat
catatan atau alasan Penulis; ia hanya membaca berkas jadi dan acuannya sendiri, supaya pemeriksaannya mandiri.

| Peran | Membaca | Memeriksa | Menulis |
|---|---|---|---|
| **Penulis** | kerangka, bab KB sumber, kit, dua contoh, pelajaran prasyarat, "Kesalahan berulang", "Catatan pemilik" | (menulis, lalu `materi:cek` / `soal:cek` sampai 0 galat) | berkas pelajaran/paket soal |
| **QA-1 Rasa bahasa & gaya** | berkas jadi, **dua contoh jadi utuh**, `panduan-gaya.md` (terutama bagian 2, 6, 7, 8, 9), `alur-belajar.md`, `format-materi.md`, `daftar-periksa.md` bagian Menyiapkan, Alur, Bahasa, "Catatan pemilik". Soal: + `panduan-gaya-soal.md`, `pengecoh.md`, contoh di `docs/soal-kit/contoh/`, `daftar-periksa.md` bagian Soal yang baik, Bahasa | **rasa dulu, ejaan belakangan** (cara di bawah tabel): setara contoh atau tidak, gejala tulisan kaku, nada, alur dan jembatan, lalu EYD V/KBBI, satu istilah satu konsep, unsur wajib dan format blok. Soal: + mutu pengecoh, pilihan sejajar, alasan tiap pilihan meluruskan | tidak ada; mengembalikan temuan dan putusan rasa |
| **QA-2 Kesesuaian KB** | berkas jadi, bab KB di kolom Sumber, `16_kasus_uji.md`, `18_matriks_khilaf.md`, `fakta-wajib-benar.md`, `daftar-periksa.md` bagian Isi (soal: + Angka) | tiap klaim fikih punya dasar di KB; posisi utama [SYF], bukan tarjih Lahim/Ithraa; khilaf menyebut madzhab dan cocok dengan matriks 18; tanpa hikmah/alasan/riwayat/kitab karangan; tanpa titik `[perlu verifikasi lanjut]`; poin wajib kerangka tercakup. Soal: satu jawaban benar yang pasti, alasan tiap pilihan benar menurut KB | tidak ada; mengembalikan temuan dan peta klaim |

QA-1 tidak menilai fikih; QA-2 tidak menilai gaya. Keduanya berjalan **paralel** pada versi yang sama.

**Cara QA-1 memeriksa rasa** (urut; ejaan baru diperiksa di langkah terakhir):
1. Baca dua contoh jadi sampai habis lebih dulu, supaya patokan rasanya segar.
2. Baca berkas dari atas ke bawah seperti pelajar, tanpa berhenti untuk ejaan. Tandai paragraf yang membuat ingin
   berhenti, terasa seperti laporan, atau terdengar seperti terjemahan mesin.
3. **Uji berdampingan:** untuk tiap bagian utama, ambil satu paragraf dan paragraf sejenis di contoh (pembuka kasus,
   penjelasan kaidah, pembahasan contoh, kesalahan umum). Baca berurutan. Lebih berat, lebih datar, atau lebih kaku
   daripada contoh = temuan.
4. Periksa gejala di `panduan-gaya.md` bagian 9 dan pertanyaan bagian 8 per paragraf.
5. Baru periksa EYD V/KBBI, istilah, format, dan unsur wajib.

Keluaran QA-1 selalu memuat:
- **Putusan rasa:** `setara contoh` atau `di bawah contoh`. `di bawah contoh` = temuan WAJIB (dasar: `panduan-gaya.md`
  bagian 9 dan paragraf contoh pembandingnya).
- **Tiga paragraf paling kaku**, juga ketika putusannya `setara contoh`, masing-masing dengan **rumusan usulan**. Ini
  bukti QA-1 benar-benar membaca, dan memberi pemilik gambaran rasa tanpa membaca semuanya.
- Tiap temuan rasa disertai rumusan usulan. Rumusan usulan sendiri harus alami; QA-1 tidak boleh membetulkan ejaan
  dengan cara yang membuat kalimat lebih kaku. Penulis boleh memakai rumusannya sendiri asalkan temuannya tertutup.

**Berkas bersama hanya ditulis Codex.** Sub-agen mengembalikan temuan sebagai teks; Codex yang menambahkannya ke
`QA.md` dan memperbarui `ORKESTRASI.md`. Dengan begitu sub-agen paralel tidak saling menimpa.

**Laporan QA yang tidak sah** (Codex menolak dan menjalankan ulang QA itu): QA-2 tanpa peta klaim atau dengan 0 klaim
pada pelajaran yang jelas berisi hukum; temuan WAJIB tanpa dasar; QA yang ternyata mengubah berkas.

## 5. Siklus per pelajaran (atau per paket soal)

1. **Tulis.** Penulis menulis, lalu `materi:cek <berkas>` (soal: `soal:cek <berkas>`) sampai 0 galat. Angka yang beda
   dengan engine: engine benar, perbaiki ceritanya.
2. **Periksa.** QA-1 dan QA-2 jalan paralel.
3. **Revisi.** Penulis menutup tiap temuan WAJIB: `diperbaiki`, atau `ditolak: <alasan satu kalimat>`. SARAN boleh
   diabaikan. Cek mesin lagi.
4. **Periksa ulang.** QA yang punya temuan memastikan temuannya tertutup **dan** membaca bagian yang berubah
   (perbaikan bisa memunculkan salah baru). QA yang sebelumnya bersih ikut memeriksa ulang bila isi berubah.
5. **Lolos QA** (0 WAJIB terbuka dan putusan rasa `setara contoh`) → commit `materi(modul-NN): <slug> lolos QA`, perbarui papan status. Satu commit per pelajaran, supaya
   pekerjaan bisa dilanjutkan kapan pun.

Sambil QA memeriksa pelajaran k, Penulis boleh mulai pelajaran k+1 (berkas berbeda). Bila revisi pelajaran k mengubah
istilah atau slug yang dipakai k+1, sesuaikan k+1 sebelum ia masuk QA.

**Tingkat temuan.** `WAJIB` = salah fikih, klaim tanpa dasar KB, bertentangan dengan `fakta-wajib-benar.md`, atau
melanggar aturan tertulis di kit atau "Catatan pemilik". `SARAN` = selera atau perbaikan kecil yang tidak melanggar
aturan tertulis. Tiap WAJIB menyebut dasarnya: butir daftar periksa / bagian panduan (QA-1) atau bab dan subbab KB
(QA-2). Temuan tanpa dasar tertulis otomatis turun menjadi SARAN.

**Batas dan sengketa:**
- Paling banyak **3 putaran**. Masih ada WAJIB terbuka setelah putaran 3 → G-Revisi: pelajaran ditahan, lanjut ke
  pelajaran berikutnya.
- Temuan QA-2 tidak boleh ditolak dengan alasan gaya. Bila Penulis yakin QA-2 salah membaca KB, tandai `sengketa-KB`
  dengan kutipan bab KB dari kedua pihak → G-KB. Jangan diputuskan sendiri.
- QA-1 dan QA-2 bertentangan (kalimat dipersingkat tetapi maknanya bergeser) → **makna dari QA-2 menang** (benar
  secara fikih > keterbacaan, sesuai `AGENTS.md`), tetapi itu bukan izin untuk kaku: Penulis mencari rumusan yang
  tepat **dan** setara contoh. Perbaikan dari QA-2 sering menambah syarat dan pengecualian sehingga kalimat menjadi
  berat; karena itu paragraf yang diubah setelah temuan QA-2 selalu diperiksa ulang oleh QA-1.
- Tidak ada yang boleh melonggarkan aturan kit supaya lolos; kit yang tampak keliru dicatat di LAPORAN (G-Luar).

**Format `QA.md`** (`konten/<materi|soal>/modul-NN/QA.md`, satu per modul, ditambah ke bawah, tidak ditimpa):

```
## <slug> · putaran N
| id | QA | tingkat | lokasi (judul bagian + kutipan ≤ 15 kata) | masalah | dasar | status |
|----|----|---------|------------------------------------------|---------|-------|--------|
| <slug>-<n> | QA-1/QA-2 | WAJIB/SARAN | "<judul bagian>" · "<kutipan>" | <apa yang salah> | <butir daftar periksa / KB bab.subbab [Rxx-y]> | terbuka/diperbaiki/ditolak: <alasan>/sengketa-KB |
Hasil: QA-1 bersih / N temuan; QA-2 bersih / N temuan; klaim fikih diperiksa: N.
Putusan rasa: setara contoh / di bawah contoh (pembanding: <contoh>, bagian "<judul>").
<details><summary>Tiga paragraf paling kaku (QA-1)</summary>
1. "<kutipan awal paragraf>" → <rumusan usulan>
</details>
<details><summary>Peta klaim QA-2</summary>
- "<klaim ringkas>" → KB bab.subbab [Rxx-y]
</details>
```

## 6. Alur per modul (materi)

1. Buat cabang (aturan bagian 3). Penulis membaca seluruh bab KB di kolom Sumber dan kasus terkait di
   `docs/kb/16_kasus_uji.md`.
2. Siklus bagian 5 untuk tiap pelajaran, urut kerangka. Slug bertanda "(ada)": tulis ulang isinya, slug tetap.
3. Akhir modul: `pnpm materi:cek konten/materi` (seluruh folder, supaya tautan lintas pelajaran ikut dicek).
4. Tulis `konten/materi/modul-NN/LAPORAN.md` (format `format-materi.md` bagian 6): pelajaran, istilah usulan, hal
   yang tidak ditemukan di KB, butir `fakta-wajib-benar.md` yang tersentuh dan statusnya.
5. Perbarui "Kesalahan berulang" dan papan status, commit, push cabang, buka PR (bila `gh` ada).
6. Kirim ringkasan (bagian 10). Lanjut ke modul berikutnya bila tidak kena gerbang.

**Selesai satu modul** = semua pelajaran `lolos-QA` atau `ditahan` dengan alasan, cek seluruh folder 0 galat,
LAPORAN ada, PR terbuka, papan status mutakhir.

## 7. Alur soal (setelah materi modul itu disetujui pemilik)

1. Cabang `soal/modul-NN`. Penulis membaca baris modul di `kerangka-soal.md` dan materi modul itu yang sudah disetujui.
   Jangan menulis soal yang hanya menanyakan satu angka sederhana (itu dibuat mesin). Fokus: alasan hukum, mengenali
   keadaan, langkah berikutnya, cari kesalahan, pengertian dan syarat, khilaf dan kasus lanjutan.
2. Paket ≤ 30 soal per berkas di `konten/soal/modul-NN/<paket>.md`; kode `P-NN-NNN` berlanjut dalam modul.
3. Siklus bagian 5 per paket (`soal:cek`: angka `harapan` harus sama dengan engine).
4. **Gelombang pertama modul pertama = ±30 soal, lalu G-Soal.** Setelah disetujui, modul lain jalan tanpa bertanya
   per paket. Pelajaran 15-4 mendapat topik `konsep:fikih-dan-khi` (3 soal bacaan).

## 8. Gerbang pemilik

Codex **berhenti dan melapor** pada gerbang berikut. G-KB, G-Revisi, dan G-Luar hanya menahan pelajaran/paket yang
bersangkutan; sisanya tetap jalan. G-Pilot, G-Soal, G-Gagal, dan G-Produksi menghentikan semua pekerjaan.

| Gerbang | Kapan | Yang pemilik putuskan |
|---|---|---|
| G-Pilot | Modul 1 lolos QA dan cek seluruh folder | Gaya, kedalaman, dan ketegasan QA cocok? Bila ya, pemilik menulis "lanjut modul 2–15 otomatis" di Catatan pemilik |
| G-Soal | Gelombang soal pertama selesai | Mutu pengecoh dan alasan pilihan cocok? |
| G-KB | Poin wajib kerangka tidak ada dasarnya di KB, KB dan `fakta-wajib-benar.md` tampak berbeda, atau `sengketa-KB` | Bunyi yang benar; catat di LAPORAN, jangan menulis sebagai hukum |
| G-Revisi | Masih ada WAJIB terbuka setelah 3 putaran | Siapa yang benar, atau ubah arah pelajaran |
| G-Gagal | `materi:cek` / `soal:cek` gagal 3 kali berturut-turut pada hal yang sama | Petunjuk; jangan mengubah pemeriksa |
| G-Luar | Butuh mengubah berkas di luar `konten/` (glosarium, blok baru, kit, KB) | Tulis permintaannya di LAPORAN |
| G-Produksi | Apa pun yang menyentuh `.env`, database, impor, atau `main` | Selalu tanya pemilik |

## 9. Melanjutkan setelah terputus

Sesi baru tidak mengingat apa pun. Urutannya: baca panduan ini → baca `konten/ORKESTRASI.md` (papan status, Catatan
pemilik, Kesalahan berulang) → `git log --oneline -20` di cabang modul aktif → lanjutkan pelajaran pertama yang belum
`lolos-QA`. Draf tanpa catatan QA dianggap belum diperiksa. Jangan menulis ulang pelajaran yang sudah `lolos-QA`
kecuali pemilik memintanya.

## 10. Laporan ke pemilik

Setiap akhir modul atau saat berhenti, ≤ 12 baris, jujur termasuk yang gagal:
- selesai apa: modul, jumlah pelajaran/soal, cabang, PR;
- hasil cek mesin: galat, peringatan;
- hasil QA: putaran rata-rata, jumlah WAJIB per QA, yang `ditolak` beserta alasannya, yang `ditahan`;
- rasa: berapa pelajaran pernah `di bawah contoh`, gejala kaku yang paling sering (masukkan ke "Kesalahan berulang");
- butir `fakta-wajib-benar.md` yang tersentuh dan statusnya;
- hal yang tidak ditemukan di KB dan istilah usulan;
- yang ditunggu dari pemilik (sebut nama gerbangnya).

## 11. Yang dilakukan pemilik (bukan Codex)

1. Di G-Pilot: baca satu pelajaran penuh (saran: 1-4) dan `QA.md` modul 1, terutama "Tiga paragraf paling kaku".
   Nilai juga QA-nya: rumusan usulannya enak? Putusan rasanya sama dengan rasa Anda? Terlalu longgar atau terlalu
   rewel? Tulis keputusannya di "Catatan pemilik".
2. Setelah itu cukup baca ringkasan per modul dan temuan yang `ditolak` atau `ditahan`.
3. Menggabungkan PR berurutan.
4. Setelah `konten:pulihkan`: `pnpm materi:impor` dan `pnpm soal:impor` (butuh `scripts/.env`).
5. Review dua tahap soal di portal admin (peran `keilmuan`).

## 12. Prompt

**Pembuka** (tempel ke Codex di `~/arifwaris-materi`):

> Kamu orkestrator penulisan konten Platform Waris. Baca `docs/design/panduan-codex-orkestrator.md` sampai habis dan
> patuhi seluruh batasnya, lalu baca semua berkas di bagian 2 panduan itu. Kerjakan Langkah 0 (`konten/ORKESTRASI.md`),
> lalu modul 1 (pilot) di cabang `materi/modul-01` dengan siklus bagian 5: Penulis, QA-1, dan QA-2 sebagai sub-agen
> terpisah dengan prompt bagian 12. Kamu mengatur, tidak menulis atau memeriksa sendiri. Berhenti di G-Pilot dan lapor
> sesuai bagian 10. Jangan membuka `.env`, jangan menjalankan impor/bank/pulihkan/ekspor, jangan push ke `main`.

**Lanjutan** (sesi baru setelah terputus atau setelah pemilik memutuskan gerbang):

> Lanjutkan orkestrasi konten. Ikuti bagian 9 panduan `docs/design/panduan-codex-orkestrator.md`, baca Catatan pemilik
> terbaru di `konten/ORKESTRASI.md`, lalu jalan sampai gerbang berikutnya.

Prompt peran di bawah diisi Codex (`<…>`). Untuk soal, ganti acuannya dengan berkas `docs/soal-kit/` di tabel bagian 4.

> **Penulis.** Baca `docs/materi-kit/SKILL.md` dan berkas yang ia minta, baris `<slug>` di `kerangka-kurikulum.md`,
> bab KB `<daftar bab>`, pelajaran prasyarat `<daftar>`, serta bagian "Kesalahan berulang" dan "Catatan pemilik" di
> `konten/ORKESTRASI.md`. Sebelum menulis, baca dua contoh jadi di `docs/materi-kit/contoh/` sampai habis: rasa
> bahasanya adalah patokan, dan tulisan yang benar tetapi lebih kaku daripada contoh akan dikembalikan. Hindari semua
> gejala di `panduan-gaya.md` bagian 9. Tulis `<berkas>`, jalankan `pnpm materi:cek <berkas>` sampai 0 galat, lalu
> baca ulang dengan pertanyaan `panduan-gaya.md` bagian 8. Ubah hanya berkas itu.
> Kembalikan: ringkasan isi tiga baris, hasil cek, dan hal yang tidak kamu temukan di KB.
>
> *Mode revisi:* tutup setiap temuan WAJIB berikut: `<temuan>`. Untuk tiap temuan jawab `diperbaiki` atau
> `ditolak: <alasan satu kalimat>`. Temuan QA-2 hanya boleh ditolak dengan kutipan bab KB (`sengketa-KB`). Saat
> memperbaiki ketepatan fikih, jaga rasa kalimatnya tetap setara contoh.

> **QA-1.** Kamu penjaga rasa bahasa, bukan penulis. Pemilik paling tidak ingin materi yang terdengar kaku seperti
> robot; tugasmu memastikan tiap pelajaran enak dibaca seperti dua contoh jadi. Ikuti "Cara QA-1 memeriksa rasa"
> di bagian 4 panduan Codex secara urut: baca dulu `docs/materi-kit/contoh/5-1-hajb.md` dan `6-2-aul.md` sampai habis,
> baca `<berkas>` seperti pelajar, uji berdampingan per bagian utama, periksa gejala `panduan-gaya.md` bagian 9 dan
> pertanyaan bagian 8, baru terakhir EYD V/KBBI, `format-materi.md`, `alur-belajar.md`, dan `daftar-periksa.md`
> bagian Menyiapkan, Alur, Bahasa. Baca juga "Catatan pemilik" di `konten/ORKESTRASI.md`. Jangan menilai benar-salah
> fikih. Jangan mengubah berkas apa pun. Kembalikan: putusan rasa (`setara contoh` / `di bawah contoh`, dengan
> paragraf contoh pembandingnya), tiga paragraf paling kaku beserta rumusan usulan, dan baris temuan format `QA.md`
> (tiap WAJIB menyebut bagian panduan yang dilanggar, tiap temuan rasa disertai rumusan usulan yang alami).
> *Putaran ulang:* pastikan temuan `<daftar id>` tertutup, periksa rasa bagian yang berubah (`<ringkasan
> perubahan>`), dan beri putusan rasa baru untuk seluruh berkas.

> **QA-2.** Kamu pemeriksa kesesuaian dengan KB, bukan penulis. Baca `<berkas>`, lalu bab KB `<daftar bab>`,
> `docs/kb/16_kasus_uji.md`, `docs/kb/18_matriks_khilaf.md`, `docs/materi-kit/fakta-wajib-benar.md`, dan
> `daftar-periksa.md` bagian Isi. Untuk setiap klaim fikih (hukum, bagian, syarat, khilaf, alasan, hikmah, riwayat,
> nama kitab), cari dasarnya di KB. Klaim tanpa dasar, posisi [SYF] yang ternyata tarjih Lahim/Ithraa, titik
> `[perlu verifikasi lanjut]`, atau yang bertentangan dengan fakta wajib benar = WAJIB. Cek juga semua poin wajib
> kerangka tercakup. Jangan menilai gaya. Jangan mengubah berkas apa pun. Kembalikan baris temuan format `QA.md`
> (tiap WAJIB menyebut bab dan subbab KB) **dan** peta klaim: setiap klaim → letaknya di KB.
> *Putaran ulang:* pastikan temuan `<daftar id>` tertutup, lalu periksa klaim di bagian yang berubah:
> `<ringkasan perubahan>`.
