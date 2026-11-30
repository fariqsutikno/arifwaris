# Paket delegasi ke agen lain (2026-11-30)

Tujuan: semua pekerjaan yang tersisa bisa dikerjakan agen lain (Claude akun lain, Codex, GPT) tanpa konteks percakapan ini.
Tiap tugas punya: berkas yang dibaca, cakupan, syarat selesai, dan larangan. **Koreksi atas ringkasan yang beredar**
(dari sesi akun lain, 2026-11-30): beberapa "penghalang" di ringkasan itu sudah usang, lihat bagian 1.

## 1. Status yang benar (per 2026-11-30)

| Hal | Status |
|---|---|
| Spec AMIN | **Disetujui pemilik 2026-11-26** (draf 8a, pemicu ahli, masih menunggu tinjauan). Ada di cabang `claude/lucid-hermann-ee43cf` (PR #61); belum di `main` sampai PR digabung |
| G4 bank soal hitung dan soal kuis (K1–K6) | Selesai di kode; isi soal konsep ~990 dan materi 55 pelajaran ditulis GPT dan Codex (bagian 4, 5) |
| 7b harta sebagian | **Selesai** (kartu sisa hak dan piutang terverifikasi di layar) |
| 8 KHI | **Selesai** kecuali teks pelajaran 15-4 (bagian 4) dan reviu kalimat narasi oleh tim pemilik |
| Jalur 7 verifikasi madzhab | A1–A10 dan B0–B5 selesai; A9 (K02-4 [MLK]) dan A10 (K13-1 [HNF]) ditutup sebagai di luar lingkup (commit `372fb3d`, sudah di `main`) |
| Produksi Supabase `lfjlmqazbnujwxbzfhlr` | Migrasi 20261127000001–6 sudah diterapkan 2026-11-30 (versi tercatat `20261130…`, bukan nama berkas repo; lihat bagian 6) |
| Yang menghalangi AMIN | Hanya urutan: F1–F5 boleh jalan **lokal** sekarang (spec bagian 14). Deploy menunggu F6 dan syarat bagian 12 (kebijakan privasi menyebut penyedia AI) |

**Prasyarat semua tugas AMIN:** gabungkan PR #61 ke `main` dulu, atau mulai dari cabang `claude/lucid-hermann-ee43cf`.

## 1b. Konteks yang sering membingungkan agen (per 2026-11-30)

Beberapa sesi berjalan paralel dan meninggalkan cabang serta dokumen yang saling bertentangan. Pegangan:

- **`main` adalah satu-satunya sumber kebenaran.** Cabang lama (`claude/*`) jangan dijadikan dasar; banyak yang tertinggal atau sudah digantikan.
- **Pelajaran 15-4 "Fikih dan KHI" DIPAKAI** (keputusan pemilik 2026-11-30). Catatan "modul materi KHI dibatalkan" di cabang lama `tanzil-r14-10` (sudah dihapus) usang; abaikan bila menemukannya.
- **R14-10 (dzawil arham, sabq): [SYF] sabq global** (Raudhah 6/55, Tuhfah 6/394, Nihayat al-Mathlab 9/231; lintas shinf 9/244, 9/259, 9/260); [HNB] per jihah (K14-4). Cabang `jalur-7-spec` memuat versi lama "per shinf"; itu bentrok dengan `main` dan jangan digabung tanpa persetujuan pemilik.
- **R01-12 (taswiyah hibah [SYF])** sudah di `main` (Raudhah 5/378–379). PR #62 ditutup sebagai duplikat.
- **7b dan KHI selesai.** Pekerjaan 7b di cabang lama (`hopeful-sanderson`, `mystifying-leakey`, `quirky-snyder`, dll.) sudah dihapus karena semuanya ada di `main`.
- **Produksi Supabase** sudah menerima migrasi `20261127000001`–`6` (tercatat `20261130…`); jangan terapkan ulang.
- **Pekerjaan nyata yang belum masuk `main` (ditahan, butuh keputusan pemilik, jangan dikerjakan tanpa diminta):**
  - `claude/focused-meitner-7a82ec`: 39 commit; input kalkulator untuk kelompok gharqa di tengah rantai munasakhat dan tabel tilad–tharif [HNB]. Belum ada PR; kemungkinan konflik dengan `Hasil.tsx`, `GharqaLatihan`, `TabelLatihan`.
  - `claude/qarabah-hanafi`: metode Ahl al-Qarabah [HNF] untuk dzawil arham (`stages/qarabah.ts` + tes); belum ada di `main`.
- **PR #63** (toast, pindah soal, keputusan gharqa pulih) menggantikan #58; cabang lama #58 sudah dihapus.
- Cabang remote lama yang belum diperiksa: `friendly-darwin`, `jolly-thompson`, `trusting-allen`, `feat/web-ui`.

## 2. Aturan untuk semua agen (salin ke awal setiap sesi)

- Baca `CLAUDE.md` (atau `AGENTS.md`) di akar repo dulu. Bahasa Indonesia untuk nama, komentar, dan diskusi.
- Sumber fikih satu-satunya `docs/kb/`. Aturan di luar KB atau berstatus `[perlu verifikasi lanjut]` jangan dikarang.
- Jangan membaca, mencetak, atau menyalin isi `.env*` / `scripts/.env`. Jangan memasukkan kunci ke chat.
- Tidak ada deploy produksi (migrasi, secret, edge function) tanpa pemilik; kerjakan dan uji lokal (`pnpm db:reset`, `pnpm db:tes`).
- Satu tugas = satu cabang dari `main` terbaru (`git fetch` dulu), satu PR; bila bertabrakan dengan cabang lain, tulis ulang di atas `main` daripada memaksa rebase; commit kecil dengan pesan berawalan `feat(amin):` / `docs(...)`.
- Sentuh hanya berkas milik tugasnya (daftar "Berkas" di bawah). Jangan ubah `docs/kb/` kecuali tugasnya memang KB.
- Teks yang tampil ke pengguna lewat diksi (`t(...)`, `pnpm diksi:tambah <file.json>`), tanpa kode teknis (R09-7, JSON, kunci).
- UI: ikon SVG bukan emoji; aksi sekunder berupa teks/tautan, bukan tombol berbingkai; hanya yang relevan dirender.
- Sebelum menyatakan selesai: jalankan pemeriksaan tugas (tertulis per tugas), laporkan hasilnya jujur termasuk yang gagal.

## 3. AMIN (spec: `docs/design/spec-amin.md`, riset: `riset-ux-amin-2026-11-25.md`, mockup: `mockup-amin.html`)

Bacalah spec penuh dulu. Urutan dan ketergantungan:

```
F1 migrasi ─┐
            ├─ F3 edge function ─┐
F2 logika ──┘                    ├─ F5 halaman Percakapan + panduan
F4 klien (butuh kontrak spec 4) ─┘
F6 hitung-hitungan penyedia (pemilik) → F7 pilot (pemilik)
```
F1 dan F2 berkas berbeda sehingga **paralel**. F4 hanya butuh kontrak bagian 4 (bisa pakai `tanyaAmin` palsu) sehingga
boleh mulai paralel dengan F1–F3. F5 setelah F4.

### Tugas A1: F1 migrasi
- Berkas: `supabase/migrations/2026…_amin_*.sql`, `supabase/tests/database/29_amin.test.sql`.
- Isi (spec 14, F1): `kb_potongan` + `cari_kb`, `saldo_koin`/`mutasi_koin` + fungsi, `percakapan_amin`/`pesan_amin`, `panduan_fitur`,
  ubah check `pemakaian_ai.fitur` (tambah `amin`, `amin_contoh`), `mirip_soal`. Ikuti pola migrasi 20261127000006 (RLS, `peran_saya()`).
- Selesai: `pnpm db:reset && pnpm db:tes` lulus dengan pgTAP baru (koin serentak, RLS, cascade ke `auth.users`, `unduh_data_saya` memuat tabel baru).
- Larangan: jangan terapkan ke produksi; jangan ubah migrasi lama.

### Tugas A2: F2 logika murni
- Berkas: `supabase/functions/amin/logika.ts` + `logika.test.ts` (vitest), `scripts/` untuk `pnpm amin:kb` (mengisi `kb_potongan` dari `docs/kb`).
- Isi: `bacaPermintaan`, `saringCepat`, `susunPrompt`, `periksaJawaban`, `hitungBiaya`, `tambahKotakAhli` (spec bagian 5, 8, 11, 8a untuk teks ahli).
- Selesai: uji unit untuk tiap aturan di bagian 8 dan 11 lulus; fungsi murni tanpa I/O, tanpa `Date`/random di dalamnya.
- Larangan: tanpa panggilan jaringan; Gemini tier gratis ditolak (spec bagian 5).

### Tugas A3: F3 edge function (setelah A1 dan A2)
- Berkas: `supabase/functions/amin/index.ts`, pembuatan bundel lewat `scripts/bundel-fungsi.ts` (pola `catat-percobaan/masuk.ts`), contoh berangka (engine menghitung, AI hanya menyusun keluarga).
- Selesai: fungsi lokal menjawab kumpulan uji serangan (spec 11) 100% sesuai harapan, dengan penyedia uji/palsu.
- Larangan: tidak memanggil penyedia nyata dengan data pengguna; tidak deploy.

### Tugas A4: F4 klien (paralel; pakai `tanyaAmin` palsu bila A3 belum ada)
- Berkas: `apps/web/src/amin/*` (spec 3.1), rute `#/amin` di `rute.ts`, fungsi di `packages/data` (`tanyaAmin`, `bacaPercakapanAmin`, `hapusPercakapanAmin`, `nilaiPesanAmin`, `bacaSaldoKoin`).
- Selesai: uji unit `aminTersedia` (semua rute soal = salah) dan `susunKartuKonteks` (tanpa nama orang); diverifikasi di browser laptop dan 375 px sesuai `mockup-amin.html` revisi 2.
- Larangan: komponen tidak memanggil `fetch`/Supabase langsung; AMIN nonaktif total di layar soal.

### Tugas A5: F5 halaman Percakapan (setelah A4)
- Berkas: `apps/web/src/layar/PercakapanAmin.tsx`, isi awal `panduan_fitur`.
- Selesai: daftar per tanggal, buka, hapus, jempol, saldo dan riwayat koin; verifikasi browser; panduan fitur ditinjau pemilik.

### Tugas pemilik (tidak didelegasi)
F6 pilih penyedia (uji 30 pertanyaan, biaya per jawaban), tetapkan `TOKEN_PER_KOIN` dan `JATAH_HARIAN`; isi bagian `[DIISI PEMILIK]`
di kebijakan privasi (kontak pengendali data, retensi, daftar prosesor, penyedia AI); tinjau draf 8a; deploy per langkah.

## 4. Konten tulisan (paket sudah ada)

### Tugas B1: materi 55 pelajaran (GPT)
- Mulai: `docs/materi-kit/SKILL.md`. Kerangka `kerangka-kurikulum.md` (modul 1 sampai 15 berurutan). Letak: `konten/materi/`.
- Pemeriksa: `pnpm materi:cek <berkas|folder>`; impor `pnpm materi:impor`.
- Pelajaran baru **15-4 Fikih dan KHI** mengikuti baris kerangka (sumber `docs/kb-khi/`, tanpa hitungan KHI, bertanda "hukum positif, bukan fikih").
- Koreksi isi oleh tim pemilik; tidak ada alur "perlu dicek tim keilmuan" tambahan.

### Tugas B2: ~990 soal konsep (Codex)
- Mulai: `docs/soal-kit/SKILL.md`, `kerangka-soal.md`. Letak: `konten/soal/modul-NN/<paket>.md`, paket maksimal 30 soal, bergelombang per modul setelah materinya selesai.
- Pemeriksa: `pnpm soal:cek konten/soal`; impor `pnpm soal:impor <berkas|folder>`; lalu review dua tahap di portal.
- Topik baru `konsep:fikih-dan-khi` (3 soal bacaan) di modul 15.

## 5. Yang bisa dikerjakan agen kode lain tanpa menunggu

- **C1 Soal angka keluarga lanjutan** (munasakhat dst.) di soal kuis mesin: `docs/design/spec-soal-kuis-ribuan.md` bagian 8; tunggu keluarga biasa stabil.
- **C2 Cek visual dan uji ulang**: tiga keadaan `PiutangKartu` di layar nyata (belum dicoba); halaman admin Aturan pengecoh di browser (butuh login pemilik).
- **C3 Sisa riset KB** yang sengaja "belum tersedia": batas 1/3 hibah semasa sehat dan dasar klasik Maliki kadd wa si'ayah (`docs/kb-khi/03_draf_kb_harta_pasangan_dan_hibah.md` Bagian D). Hanya bila nukilan ketemu dan lolos `shamela_verify_quote`.

## 6. Langkah operasional yang masih menunggu pemilik

0. **Audit tautan bagikan, T6** (satu-satunya sisa; T1, T2, T4, T5, T7 selesai dan terverifikasi di produksi 2026-11-30): di dasbor Supabase
   produksi, Authentication, Providers, Email: pastikan **Secure email change aktif** dan **pendaftaran email/password nonaktif** (aplikasi hanya Google).
   Catat hasilnya di akhir `audit-tautan-bagikan-2026-11-23.md`. Tidak bisa didelegasikan ke agen kode. Bila tidak bisa dipastikan, tugas kode opsional
   (C4): `baca_kasus_dibagikan` mencocokkan email ke `auth.identities` (`provider = 'google'`) alih-alih klaim JWT; butuh migrasi + pgTAP di `15_bagikan.test.sql`.

1. Gabungkan PR #61.
2. Sediakan `scripts/.env` di worktree/checkout yang dipakai (salin dari `scripts/.env.example`; jangan dikirim ke chat). Lalu: `pnpm bank:bangun --dari-berkas --ya`, `pnpm bank:bangun --kuis --ya`, `pnpm konten:pulihkan`.
3. Atur anggota peran `keilmuan` di Kelola Peran; setujui tujuh aturan pengecoh di halaman admin.
4. Produksi menerima migrasi lewat MCP (versi `20261130…`, komentar SQL dibuang). Bila nanti memakai `supabase db push`, jalankan `supabase migration repair` agar tidak diterapkan ulang.

## 7. Prompt pembuka (tempel ke agen baru, ganti `<TUGAS>`)

> Kamu mengerjakan proyek Platform Waris (faraidh). Baca `CLAUDE.md`, lalu `docs/design/paket-delegasi-2026-11-30.md` bagian 2 (aturan)
> dan tugas **<TUGAS>**. Kerjakan hanya tugas itu dari cabang baru, uji sesuai "Selesai bila", commit kecil, buka satu PR.
> Jangan membaca `.env`, jangan deploy produksi, jangan mengarang aturan fikih di luar `docs/kb/`. Laporkan apa yang lulus dan apa yang tidak.
