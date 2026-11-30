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
| F3 Edge Function `amin` | Selesai, digabung (review Opus diselesaikan, kontrak server↔klien dibuktikan uji tipe) | #72 |
| F6 | Bahan siap (PR #74): skrip uji penyedia, lembar biaya, draf privasi, panduan deploy dan pilot. **Keputusan dan eksekusi milik pemilik** | #74 |
| F7 | Rencana pilot dan kueri pemantauan siap (PR #74). **Pilot dan deploy milik pemilik** | #74 |

## Yang harus dilakukan berikutnya (urut)
1. Pemilik: ikuti `amin-panduan-deploy-dan-pilot.md` (isi secret, jalankan `pnpm amin:uji-penyedia`, putuskan angka di `amin-hitung-biaya.md`, setujui `amin-draf-privasi.md`, deploy per langkah, pilot).

## Antrian berikutnya (disetujui pemilik 2026-12-01), A-C terkode di PR pencarian KB (2026-12-02); hasil dan sisa di `amin-pencarian-ukur.md`
Peningkatan pencarian KB (RAG) supaya akurat tapi hemat token, tanpa training. Urutan, dari termurah:
- A. Pencarian cerdas tanpa AI: buang kata umum, potong imbuhan Indonesia, perluasan sinonim glosarium (`perluasPertanyaan`), kueri OR + `ts_rank`.
- B. Pertanyaan contoh per potongan KB: AI menulis 5-10 pertanyaan per potongan sekali di awal, disimpan dan ikut dicari (0 token per pertanyaan; dibuat ulang bila potongan berubah; ditinjau).
- C. Cadangan: LLM mengubah pertanyaan jadi 5-8 kata kunci, HANYA bila A dan B menghasilkan sedikit/nol hasil (~150 token).
- D. Nanti, bila data pilot menunjukkan perlu: embedding hibrid dengan pencarian kata (model embedding harus diuji memahami bahasa Indonesia).
- Ukuran akurat: kumpulan 80-100 pertanyaan beserta potongan KB yang diharapkan (draf dari KB + 30 pertanyaan `amin:uji-penyedia`, ditinjau pemilik); laporkan recall@5 sebelum/sesudah tiap tingkat. Cek juga cache prefiks prompt penyedia (DeepSeek) di dokumentasi sebelum diandalkan.

## Keputusan pemilik (belum diputuskan)
- Penyedia: DeepSeek dan Qwen (format OpenAI chat completions) sudah diputuskan; **nilai secret `AMIN_PENYEDIA` diisi pemilik** (placeholder di `.env.example`). Harga koin (`TOKEN_PER_KOIN`, `JATAH_HARIAN`, paket) ditunda sampai bahas model bisnis.
- Filter "terjemahkan" **DIPUTUSKAN pemilik 2026-12-01**: terjemah/alih ke bahasa selain Indonesia ditolak; "sederhanakan/jelaskan lebih mudah" dalam Indonesia boleh; arti istilah dijawab dari glosarium KB bab 15; "terjemahkan dalil ini" dijawab dengan menunjuk terjemah Indonesia di entri rujukan (AI tidak menulis terjemah/dalil sendiri). Perubahan kode: tertunda, dikerjakan bersama perbaikan review ulang F3.
- AMIN mati di seluruh halaman materi yang punya kuis (lebih ketat dari spec 3.1 "saat sedang dikerjakan"). Terima, atau izinkan hanya saat kartu soal terlihat/dijawab.
- `langkahTerbuka` dan `bagianMateri` pada kartu konteks belum diisi.
- Contoh berangka yang gagal di panggilan ke-2: sekarang tetap ditagih. Alternatif: hanya panggilan pertama.
- `kutipan` (teks sorotan) tetap terkirim ke penyedia walau `ai_konteks` tidak aktif.
- Draf pemicu dan teks arahan ke ahli (spec 8a) dan 19 panduan fitur draf menunggu tinjauan pemilik.
- Batas harian memakai galat `KOIN_HABIS` (HTTP 429); hitungan batas bisa terlewati beberapa permintaan pada lonjakan serentak (koin tetap atomik).

## Syarat sebelum deploy (hanya pemilik, per langkah)
Migrasi F1 + `saldo_saya` + `kembalikan_koin` diterapkan; `pnpm fungsi:bundel`; `deno check`; secret `AMIN_PENYEDIA` (https, bukan Gemini) dan `AMIN_ORIGIN`; konten `teks_edukasi ahli_waris.*` sudah terbit (kalau tidak semua kartu kasus ditolak); `pnpm amin:kb --upsert --ya`; impor 19 panduan fitur; kebijakan privasi menyebut penyedia AI dan transfer data lintas negara (UU PDP, G5 spec 12); uji curl pada checklist deploy. Jangan `verify_jwt=false`.
