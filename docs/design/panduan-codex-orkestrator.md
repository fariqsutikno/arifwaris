# Panduan Codex: orkestrator penulisan materi dan soal (2026-11-30)

Untuk: Codex, bekerja di salinan repo terpisah (`~/arifwaris-materi`), dari `main` terbaru.
Pemilik proyek ingin Codex **memimpin** tugas B1 (materi 55 pelajaran) dan B2 (±990 soal konsep) sendiri: menyusun
spec, membagi pekerjaan per modul, menulis, memeriksa, dan melapor, dengan jeda hanya di gerbang yang tertulis di bawah.

## 1. Tujuan dan batas

Hasil akhir: `konten/materi/modul-01 … modul-15` (55 pelajaran) dan `konten/soal/modul-NN/*.md` (±990 soal), semuanya
lolos pemeriksa mesin, cocok dengan KB, dan siap diimpor oleh pemilik.

**Codex mengerjakan:** menulis berkas di `konten/materi/`, `konten/soal/`, dan berkas status `konten/ORKESTRASI.md`;
menjalankan `pnpm materi:cek` dan `pnpm soal:cek`; commit; push cabang `materi/*` dan `soal/*`.

**Codex tidak boleh (tanpa pengecualian):**
- membuka, mencetak, atau meminta `scripts/.env` / berkas `.env*` apa pun;
- menjalankan `pnpm materi:impor`, `pnpm soal:impor`, `pnpm konten:pulihkan`, `pnpm bank:*` (semuanya menyentuh produksi);
- push ke `main`, `git pull` ke `main` dengan merge, `git reset --hard`, `git clean`, `git stash`, hapus cabang orang lain;
- mengubah berkas di luar `konten/` dan `konten/ORKESTRASI.md` (kebutuhan istilah glosarium, blok baru, atau koreksi KB
  ditulis di `LAPORAN.md`, bukan diubah sendiri);
- mengarang hukum, alasan, hikmah, riwayat, atau nama kitab yang tidak ada di `docs/kb/` (KB = satu-satunya sumber fikih).

## 2. Baca dulu (urut), sebelum menyusun spec

1. `CLAUDE.md` (aturan proyek) dan `docs/design/paket-delegasi-2026-11-30.md` bagian 2 (aturan agen) dan bagian 4.
2. Materi: `docs/materi-kit/SKILL.md` dan semua yang diminta SKILL itu, **termasuk `docs/materi-kit/fakta-wajib-benar.md`**.
3. Soal: `docs/soal-kit/SKILL.md`, `kerangka-soal.md`, `pengecoh.md`, `format-soal.md`.
4. Kerangka: `docs/materi-kit/kerangka-kurikulum.md` (55 pelajaran, sumber KB, pertanyaan pemandu, poin wajib).

## 3. Langkah 0: tulis spec orkestrasi (`konten/ORKESTRASI.md`)

Sebelum menulis satu pelajaran pun, buat berkas ini dan commit di cabang `materi/modul-01`. Isinya:

1. **Tabel status** 15 modul × (jumlah pelajaran, materi: belum/draf/lolos-cek/disetujui-pemilik, soal: target dan
   jumlah, cabang, PR). Diperbarui setiap akhir modul.
2. **Urutan gelombang:** materi modul 1 (pilot) → *gerbang pilot* → materi modul 2–15 berurutan → soal per modul
   setelah materinya disetujui. Modul 15 (pelajaran 15-4 "Fikih dan KHI") terakhir; sumbernya `docs/kb-khi/`, tanpa
   hitungan KHI, bertanda "hukum positif, bukan fikih".
3. **Spec ringkas per modul** (satu bagian per modul, ≤ 15 baris): daftar slug pelajaran, bab KB sumber, butir
   `fakta-wajib-benar.md` yang relevan, pelajaran prasyarat yang tautannya harus ada, topik wajib soal (dari
   `kerangka-soal.md`). Jangan menyalin isi KB; tulis rujukannya saja.
4. **Aturan cabang:** satu cabang per modul, `materi/modul-NN` (soal: `soal/modul-NN`). Cabang modul N dibuat dari
   cabang modul N-1 bila N-1 belum digabung (tautan antar pelajaran bergantung ke sebelumnya); dari `main` bila sudah.
   Satu PR per cabang ke `main`; **pemilik yang menggabungkan**, berurutan.
5. **Kondisi berhenti** (lihat bagian 6).

## 4. Alur per modul (materi)

1. Buat cabang. Ambil baris tiap pelajaran dari kerangka; baca seluruh bab KB di kolom Sumber dan
   `docs/kb/16_kasus_uji.md` yang terkait.
2. Tulis pelajaran satu per satu di `konten/materi/modul-NN/<slug>.md` mengikuti `format-materi.md`; tiru kedalaman
   dua contoh jadi (`docs/materi-kit/contoh/`). Slug bertanda "(ada)" di kerangka: tulis ulang isi, jangan ganti slug.
3. Jalankan `pnpm materi:cek konten/materi/modul-NN` sampai 0 galat. Angka contoh yang beda dengan engine: engine
   benar, perbaiki ceritanya.
4. Cocokkan dengan `daftar-periksa.md` **dan** `fakta-wajib-benar.md` (tulis hasil cocok/tidak per butir di LAPORAN).
5. Di akhir modul jalankan `pnpm materi:cek konten/materi` (seluruh folder) supaya tautan lintas pelajaran ikut dicek.
6. Tulis `konten/materi/modul-NN/LAPORAN.md` (format `format-materi.md` bagian 6): pelajaran, istilah usulan,
   "hal yang tidak ditemukan di KB".
7. Perbarui `konten/ORKESTRASI.md`, commit `materi(modul-NN): <ringkas>`, push cabangnya, buka PR (bila `gh` ada).
8. Lanjut ke modul berikutnya hanya bila tidak kena gerbang.

## 5. Alur soal (setelah materi modul itu disetujui pemilik)

1. Cabang `soal/modul-NN`. Baca baris modul di `kerangka-soal.md`. Jangan menulis soal yang hanya menanyakan satu
   angka sederhana; itu dibuat mesin. Fokus: alasan hukum, mengenali keadaan, langkah berikutnya, cari kesalahan,
   pengertian dan syarat, khilaf dan kasus lanjutan.
2. Paket ≤ 30 soal per berkas di `konten/soal/modul-NN/<paket>.md`; kode soal `P-NN-NNN` berlanjut dalam modul.
3. `pnpm soal:cek konten/soal/modul-NN` sampai 0 galat (angka `harapan` harus sama dengan engine).
4. **Gelombang pertama satu modul = ±30 soal, lalu berhenti dan lapor** (gerbang soal). Sisanya hanya setelah pemilik
   memberi catatan. Pelajaran 15-4 mendapat topik `konsep:fikih-dan-khi` (3 soal bacaan).

## 6. Gerbang pemilik dan kondisi berhenti

Codex **berhenti dan melapor** (jangan lanjut sendiri) bila:

| Gerbang | Kapan | Yang pemilik putuskan |
|---|---|---|
| G-Pilot | Modul 1 selesai dan lolos `materi:cek` | Gaya dan kedalaman cocok? Bila ya, pemilik menulis "lanjut modul 2–15 otomatis" |
| G-Soal | Gelombang soal pertama modul pertama selesai | Kualitas pengecoh dan alasan pilihan cocok? |
| G-KB | Poin wajib kerangka tidak ada dasarnya di KB, atau KB dan `fakta-wajib-benar.md` tampak berbeda | Catat di LAPORAN, jangan menulis sebagai hukum |
| G-Gagal | `materi:cek` / `soal:cek` gagal 3 kali berturut-turut pada hal yang sama | Minta petunjuk, jangan mengubah pemeriksa |
| G-Luar | Butuh mengubah berkas di luar `konten/`, glosarium, atau blok baru | Tulis permintaannya di LAPORAN |
| G-Produksi | Apa pun yang menyentuh `.env`, database, impor, atau `main` | Selalu tanya pemilik |

Setelah G-Pilot disetujui, Codex boleh menjalankan modul 2–15 berturut-turut tanpa bertanya per modul, **selama tidak
menyentuh gerbang lain**. Tiap akhir modul ia memperbarui `konten/ORKESTRASI.md` dan menulis ringkasan satu paragraf
(modul, jumlah pelajaran, hasil cek, hal yang perlu dibaca pemilik).

## 7. Laporan

Format ringkasan ke pemilik (setiap akhir modul atau saat berhenti), ≤ 12 baris:
- apa yang selesai (modul, jumlah pelajaran/soal, nama cabang dan PR);
- hasil pemeriksa (`materi:cek` / `soal:cek`: galat, peringatan);
- butir `fakta-wajib-benar.md` yang tersentuh dan statusnya;
- hal yang tidak ditemukan di KB dan istilah usulan;
- apa yang ia tunggu dari pemilik.
Bohong atau menyembunyikan hasil yang gagal dilarang: laporkan jujur, termasuk yang tidak lolos.

## 8. Yang dilakukan pemilik (bukan Codex)

1. Membaca hasil pilot, memutuskan G-Pilot.
2. Menggabungkan PR berurutan.
3. Setelah `konten:pulihkan` dijalankan: `pnpm materi:impor` dan `pnpm soal:impor` (butuh `scripts/.env`).
4. Review dua tahap soal di portal admin (peran `keilmuan`).

## 9. Prompt pembuka (tempel ke Codex di `~/arifwaris-materi`)

> Kamu orkestrator penulisan konten proyek Platform Waris. Baca `docs/design/panduan-codex-orkestrator.md` sampai habis
> dan patuhi seluruh batasnya, lalu baca semua berkas yang diminta bagian 2 panduan itu (termasuk
> `docs/materi-kit/fakta-wajib-benar.md`). Kerjakan Langkah 0: buat `konten/ORKESTRASI.md` (tabel status, urutan
> gelombang, spec ringkas 15 modul, aturan cabang). Lalu kerjakan modul 1 (pilot) di cabang `materi/modul-01` dengan
> alur bagian 4. Berhenti di G-Pilot dan laporkan sesuai bagian 7. Jangan membuka `.env`, jangan menjalankan perintah
> impor/bank/pulihkan, jangan push ke `main`.
