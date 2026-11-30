# Panduan pemilik: langkah demi langkah (2026-11-30)

Lima pekerjaan yang hanya bisa (atau sebaiknya) Anda lakukan. Urutannya boleh paralel kecuali dicatat.
Semua perintah dijalankan dari akar repo: `~/Kuliah/0. Tugas Akhir/projects`.

## A. Menyiapkan `scripts/.env` (kunci Supabase)

Skrip `pulihkan` dan `bank:bangun --ya` menulis ke database Supabase memakai tiga nilai. Berkasnya `scripts/.env`
sudah di-`.gitignore`, jadi tidak ikut commit. Jangan menempelkannya ke chat atau ke agen mana pun.

1. Salin contohnya:
   ```bash
   cp scripts/.env.example scripts/.env
   ```
2. Buka dasbor Supabase, pilih **proyek produksi** (pastikan benar; roadmap masih mencatat pertanyaan apakah
   `ap-south-1` = produksi). Menu **Project Settings → API** (nama menu bisa sedikit berbeda).
3. Salin tiga nilai ke `scripts/.env` dengan editor teks:
   - `SUPABASE_URL` = Project URL (bentuk `https://xxxx.supabase.co`).
   - `SUPABASE_ANON_KEY` = kunci `anon` (atau `publishable` bila dasbor memakai istilah baru).
   - `SUPABASE_SERVICE_ROLE_KEY` = kunci `service_role` (atau `secret`). **Kunci ini melewati semua aturan akses**:
     perlakukan seperti kata sandi.
4. Pastikan tidak ikut terlacak:
   ```bash
   git status --short scripts/.env
   ```
   Hasilnya harus kosong (berarti diabaikan git).
5. Jangan beri berkas ini ke Codex lewat chat. Bila Codex bekerja di folder yang sama, ia membaca berkasnya sendiri
   saat skrip jalan (skrip memuatnya otomatis lewat `scripts/env.ts`), dan ia dilarang mencetak isinya.

Catatan keamanan: skrip masuk sebagai akun impor `impor@arif-waris.local` dengan kata sandi acak per jalan.
Penutupan pendaftaran publik tidak menghalanginya, karena akun dibuat lewat kunci service_role.

## B. Cek pengaturan Auth produksi (T6)

1. Dasbor Supabase → **Authentication → Providers → Email**.
2. Pendaftaran email/password: **nonaktif**. (Anda sudah memastikan ini.)
3. **Secure email change**: pastikan **aktif**. Bagian ini yang belum dipastikan.
4. Catat hasilnya (dua baris) di `docs/design/audit-tautan-bagikan-2026-11-23.md`, atau kabari saya agar saya yang
   mencatat dan mencentang butir T6 di `rencana-perbaikan-tautan-bagikan.md`.

## C. Pilot modul 1 (materi, oleh GPT/Codex)

Agen harus punya akses ke repo supaya bisa menjalankan `pnpm materi:cek`. ChatGPT biasa tanpa akses repo tidak cukup.

1. Buka agen berkemampuan repo (Codex CLI, atau Codex yang terhubung ke GitHub `fariqsutikno/arifwaris`). Pastikan
   dari `main` terbaru (sudah di-push 2026-11-30).
2. Minta ia membuat cabang `materi/modul-01`.
3. Tempel perintah dari `docs/materi-kit/prompt-pilot-modul-1.md` (blok kutipan).
4. Tunggu sampai ia selesai. Hasilnya ada di `konten/materi/modul-01/` dan `LAPORAN.md`.
5. Periksa sendiri:
   ```bash
   pnpm materi:cek konten/materi/modul-01
   ```
   Harus 0 galat (peringatan durasi boleh).
6. Baca satu pelajaran penuh (saran 1-4). Cocokkan dengan `docs/materi-kit/fakta-wajib-benar.md` butir 1–5.
7. Putuskan: puas → lanjut modul 2–15 bergelombang; tidak → tulis keluhan, ulang pilot.
8. **Jangan** jalankan `pnpm materi:impor` sebelum puas dan sebelum langkah D selesai.

## D. Mengisi database lewat Codex (urutan penting)

Maksud urutan ini: dua tahap pertama hanya membangun berkas lokal (tanpa kunci, tanpa menyentuh database), baru
sesudah itu menulis ke produksi.

| # | Perintah | Apa yang terjadi | Menyentuh produksi? |
|---|---|---|---|
| 1 | `pnpm bank:bangun --kering` | Menyapu kasus lewat engine, menyaring, menulis `.bank/indeks-*.jsonl` | Tidak |
| 2 | `pnpm bank:kuis` | Membangun `.bank/indeks-kuis.jsonl` (soal kuis) dari hasil no. 1 | Tidak |
| 3 | `pnpm konten:pulihkan` | Mengisi database dari `snapshot.json` (materi, FAQ, diksi, dan lain-lain); yang sudah terbit dan **soal kuis** dilewati | **Ya** |
| 4 | `pnpm bank:bangun --dari-berkas --ya` | Menulis indeks soal biasa ke tabel `bank_soal` (upsert, aman diulang) | **Ya** |
| 5 | `pnpm bank:bangun --kuis --ya` | Menulis indeks kuis ke `bank_soal`; baru tampil ke pelajar setelah aturan pengecoh disetujui | **Ya** |

Aturan keras: Codex berhenti dan melapor setelah no. 2 (kirim statistik), menunggu persetujuan Anda sebelum no. 3,
4, dan 5. `--ya` adalah tanda bahwa tujuan jarak jauh memang disengaja.

Prompt untuk Codex (tempel apa adanya):

> Baca `CLAUDE.md` dan `docs/design/paket-delegasi-2026-11-30.md` bagian 2 dan bagian 6. Tugasmu hanya menjalankan
> lima perintah di `docs/design/panduan-pemilik-langkah-demi-langkah.md` bagian D, berurutan. Jangan membuka,
> mencetak, atau menyalin `scripts/.env`. Jalankan no. 1 dan 2, laporkan statistik yang dicetak (jumlah soal per
> keluarga dan tingkat), lalu BERHENTI menunggu persetujuanku. Jangan menjalankan no. 3 sampai 5 sebelum aku bilang
> "lanjut". Bila ada galat, laporkan teks galatnya (tanpa kunci), jangan mencoba jalan memutar atau mengubah kode.
> Jangan melakukan `git pull`, `reset`, `clean`, atau `stash`.

## E. Portal admin

1. **Kelola Peran**: tambahkan anggota tim ke peran `keilmuan` (peran ini hanya boleh menyetujui soal kuis).
2. Halaman admin soal kuis: setujui tujuh aturan pengecoh (setelah langkah D no. 5, supaya aturannya sudah terisi).
   Soal kuis baru tampil ke pelajar setelah ini.

## F. Keputusan untuk AMIN (menghalangi rilis, bukan coding)

Penyedia AI, harga koin, isi kebijakan privasi (lima tempat `[DIISI PEMILIK]`), dan draf 8a.
Coding AMIN F1 (migrasi) dan F2 (logika) boleh mulai tanpa ini.
