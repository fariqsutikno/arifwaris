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
0. Saklar fitur ada di database (`pengaturan_fitur.amin`, mati bawaan), bukan variabel build: dibaca web dan fungsi `amin`, diubah admin di portal (menu Pengaturan) atau lewat satu `update` SQL, tanpa deploy. Perlu `supabase db push` (migrasi `20261204000001`) dan deploy ulang fungsi `amin` sekali agar ikut memeriksa saklar. Hidupkan setelah uji tangan lulus (panduan deploy butir 0.8 dan bagian 5).
1. Pemilik: ikuti `amin-panduan-deploy-dan-pilot.md` (isi secret, jalankan `pnpm amin:uji-penyedia`, putuskan angka di `amin-hitung-biaya.md`, setujui `amin-draf-privasi.md`, deploy per langkah, pilot).

## Pencarian KB (RAG): selesai A, B, C terkode (PR #77, digabung)
recall@5 70,7% -> 79,3% setelah A (stemming, BM25, sinonim) -> 90,2% setelah B (pertanyaan contoh per potongan) pada 82 soal. **Angka B batas atas**: soal ukur dan pertanyaan contoh ditulis Claude (kontaminasi), bukan tinjauan pemilik. C (cadangan kata kunci AI) belum terukur: butuh `AMIN_PENYEDIA`. Rincian dan butir tinjauan: `amin-pencarian-ukur.md`.
Sisa pemilik/berikutnya: tinjau 124 entri draf pertanyaan contoh dan butir ukur ambigu; ukur ulang dengan pertanyaan nyata dari pilot dan dengan C memakai kunci penyedia (`pnpm amin:ukur-kb --cadangan`); tingkat D (embedding hibrid) hanya bila data pilot menunjukkan perlu. Saat deploy: setelah migrasi `20261203000001`-`0004` wajib `pnpm amin:kb --upsert --ya` ulang.

## Keputusan pemilik: ikut rekomendasi Claude (menggantikan butir "belum diputuskan" yang sama di bawah)
- Contoh berangka yang gagal di panggilan ke-2: **tidak ditagih** (kode diubah di sesi lanjutan).
- AMIN tetap mati di halaman materi yang punya kuis selama pilot (bisa dilonggarkan nanti).
- Teks sorotan (`kutipan`) tetap terkirim tanpa izin `ai_konteks`; sebut jelas di kebijakan privasi.
- `BATAS_GRATIS_BER_AI_HARIAN` 10 dan `BATAS_PERMINTAAN_HARIAN` 100 tetap sementara, ditinjau setelah pilot.
- Angka koin: lihat `amin-hitung-biaya.md` bagian 8 (skenario hitung, asumsi, bukan keputusan).

## Tingkat C dimatikan, tingkat D ditunda
A+B cukup untuk pilot (recall@5 90,2% pada kumpulan ukur draf buatan Claude: batas atas, bukan angka nyata). C (cadangan kata kunci AI) diukur dengan penyedia nyata: versi awal MEMBURUKKAN (90,2% -> 86,6-87,8%); setelah diperbaiki (empat potongan awal dipertahankan) varian terbaik hanya +1 soal dari 82 (91,5%), tidak sepadan dengan biayanya, jadi **C mati bawaan** (`CADANGAN_KATA_KUNCI_AKTIF = false`; kode dan uji dipertahankan). Respons penyedia kosong (HTTP 200 tanpa isi) muncul ~1 dari 30-60 panggilan: penyedia kini diulang satu kali untuk kegagalan sementara (PR #81). Sebelum pilot: kumpulkan 20-30 pertanyaan asli dari orang yang belum melihat KB dan cek recall-nya. D (embedding) dikerjakan bila setelah pilot: banyak "belum ada di materi kami" untuk pertanyaan yang ada di KB (kueri K4), jempol ke bawah menumpuk pada jenis pertanyaan tertentu, atau recall pertanyaan nyata < ~80%. Prasyarat D: model embedding yang paham bahasa Indonesia dan endpoint embedding dari router (cek dulu).

## Deploy produksi (2026-12-01, dijalankan atas perintah pemilik)
Selesai: riwayat migrasi produksi diselaraskan (`supabase migration repair`: 6 versi `20261130060900..061354` ditandai reverted, 6 berkas `20261127000001..6` ditandai applied; skema dibandingkan lebih dulu, semua objeknya ada); `supabase db push` menerapkan 7 migrasi AMIN (`20261130000001` s.d. `20261203000004`); fungsi `amin` dideploy (ACTIVE, `verify_jwt` aktif); `kb_potongan` terisi 249 baris (`pnpm amin:kb --upsert --ya`); konten `ahli_waris.*` sudah terbit semua (44).
Belum: secret `AMIN_PENYEDIA` dan `AMIN_ORIGIN` (pemilik, nilai dari `scripts/.env`); impor 20 panduan fitur (`pnpm panduan:impor` gagal karena login email dimatikan di produksi; skrip hanya memperbarui sandi acak akun impor lama `impor@arif-waris.local`, tidak membuat akun baru); menghidupkan saklar AMIN (portal admin → Pengaturan); uji curl dan uji tangan; opt-out pelatihan data di penyedia; teks kebijakan privasi versi 7 (terpasang di PR #83; tinggal opt-out penyedia + tinjau hukum).
Mode gratis: jatah harian 20 koin untuk semua pengguna, tanpa top up (angka koin dan harga tetap ditunda).

## Uji nyata pertama di produksi (2026-12-01 malam): hasil meleset dari dugaan
AMIN berjalan di produksi (secret terpasang, fungsi versi 3, saklar hidup) tetapi pemilik menilai mutu jawaban jauh dari dugaan. Rencana poles (mulai 2026-12-02), berurutan:
1. Kumpulkan 15-20 contoh buruk nyata (pertanyaan + jawaban + yang diharapkan); beri label jenis kegagalan: (a) pencarian meleset / "belum ada" padahal ada di KB, (b) model salah walau bahan benar, (c) madzhab tercampur, (d) pemeriksa terlalu ketat (GAGAL_AI), (e) format/gaya/terlalu panjang.
2. Tambah jejak diagnosis tanpa isi percakapan: simpan id potongan KB yang terkirim per jawaban (bukan teksnya) supaya kegagalan pencarian bisa ditelusuri.
3. Perbaiki sesuai jenis: model lebih kuat (ulang `pnpm amin:uji-penyedia` pada contoh buruk), prompt, kualitas potongan KB, pencarian (hibrid/embedding, tingkat D), reranking. Fine-tuning hanya bila masalahnya gaya/format; tidak untuk fakta (fakta harus bisa ditelusuri ke KB).
4. Jadikan contoh buruk set uji regresi tetap. Sampai itu, sarankan AMIN dimatikan (portal admin, Pengaturan) sebelum teman mencoba.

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
