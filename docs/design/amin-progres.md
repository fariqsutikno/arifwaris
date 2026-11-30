# AMIN: catatan progres dan sisa pekerjaan (per 2026-12-01)

Dipakai untuk melanjutkan pekerjaan di sesi atau akun lain. Spec: `spec-amin.md`. Pembagian tugas: `paket-delegasi-2026-11-30.md`.
Pola kerja: sesi Sonnet mengerjakan satu fase di branch sendiri, review Opus di titik kritis (setelah F1+F2, setelah F3, akhir F4+F5), semua temuan wajib dikerjakan atau dilabeli "keputusan pemilik".

## Status fase

| Fase | Status | PR |
|---|---|---|
| F1 migrasi | Selesai, digabung (review Opus diselesaikan) | #67, #70 (uji koin serentak: `pnpm db:tes:serentak`) |
| F2 logika murni + `pnpm amin:kb` | Selesai, digabung (review Opus diselesaikan) | #68 |
| F4 klien | Selesai, digabung; review akhir Opus diselesaikan di #73 | #71 |
| F5 Percakapan, panduan fitur, `saldo_saya` | Selesai, digabung | #73 |
| F3 Edge Function `amin` | Review Opus selesai dan diperbaiki; **PR #72 belum digabung**: CONFLICTING dengan `main`, kontrak server↔klien belum dibuktikan lewat uji tipe | #72 |
| F6 | Belum (milik pemilik, lihat bawah) | |
| F7 | Belum (milik pemilik) | |

## Yang harus dilakukan berikutnya (urut)
1. Selesaikan PR #72 (branch `claude/amin-f3-fungsi-3fa23c`): gabungkan `origin/main`, selesaikan konflik (nomor migrasi `kembalikan_koin` vs `saldo_saya`, diksi), tambah uji kontrak yang meng-impor tipe klien dari `packages/data/src/amin.ts`, jalankan `pnpm --filter @waris/skrip test`, tsc, `pnpm fungsi:bundel`, `pnpm db:reset && pnpm db:tes`, lalu gabung.
2. Paket persiapan F6/F7 (tanpa keputusan pemilik): skrip uji 30 pertanyaan ke penyedia (jalan hanya bila secret diisi), lembar hitung biaya per jawaban dari `pemakaian_ai`, draf teks kebijakan privasi bagian AI dengan placeholder penyedia, daftar langkah deploy berurutan (`amin-checklist-deploy.md`), kueri pemantauan untuk ukuran sukses riset bagian 9.

## Keputusan pemilik (belum diputuskan)
- Penyedia: DeepSeek dan Qwen (format OpenAI chat completions) sudah diputuskan; **nilai secret `AMIN_PENYEDIA` diisi pemilik** (placeholder di `.env.example`). Harga koin (`TOKEN_PER_KOIN`, `JATAH_HARIAN`, paket) ditunda sampai bahas model bisnis.
- Filter penyaring: kata "terjemahkan" kini hanya menolak pola "terjemahkan … ke bahasa X" (spec 11 menulis kata itu umum). Setujui atau kembalikan.
- AMIN mati di seluruh halaman materi yang punya kuis (lebih ketat dari spec 3.1 "saat sedang dikerjakan"). Terima, atau izinkan hanya saat kartu soal terlihat/dijawab.
- `langkahTerbuka` dan `bagianMateri` pada kartu konteks belum diisi.
- Contoh berangka yang gagal di panggilan ke-2: sekarang tetap ditagih. Alternatif: hanya panggilan pertama.
- `kutipan` (teks sorotan) tetap terkirim ke penyedia walau `ai_konteks` tidak aktif.
- Draf pemicu dan teks arahan ke ahli (spec 8a) dan 19 panduan fitur draf menunggu tinjauan pemilik.
- Batas harian memakai galat `KOIN_HABIS` (HTTP 429); hitungan batas bisa terlewati beberapa permintaan pada lonjakan serentak (koin tetap atomik).

## Syarat sebelum deploy (hanya pemilik, per langkah)
Migrasi F1 + `saldo_saya` + `kembalikan_koin` diterapkan; `pnpm fungsi:bundel`; `deno check`; secret `AMIN_PENYEDIA` (https, bukan Gemini) dan `AMIN_ORIGIN`; konten `teks_edukasi ahli_waris.*` sudah terbit (kalau tidak semua kartu kasus ditolak); `pnpm amin:kb --upsert --ya`; impor 19 panduan fitur; kebijakan privasi menyebut penyedia AI dan transfer data lintas negara (UU PDP, G5 spec 12); uji curl pada checklist deploy. Jangan `verify_jwt=false`.
