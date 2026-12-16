# Latihan per bab — T1 Latihan + dialog: rencana

> Uji dulu, baru logika; commit tiap tugas. Hanya T1 (spec §13 baris T1).

**Tujuan:** halaman Latihan baru (hero + kotak nomor soal, Lanjutkan soal hitung, Pilih bab 15 baris), dialog **Beri aku soal**
(hitung + kuis lama), rute baru, alamat lama tetap terbuka.
**Spec:** `docs/superpowers/specs/2026-12-13-latihan-per-bab-dan-profil-design.md` §3, 4 (butir 1–3), 5; §2.6, §10.1 butir 3.
**Acuan tampilan:** `docs/design/mockup-latihan-per-bab-v2.html` (`halamanLatihan`, `kartuLanjut`, `barisBab`, `gambarDialog`, `kotakNomor`).

## Batas T1
- Tidak ada: Soal hari ini (T7), Lanjutkan kuis (T3, butuh `sesiKuisTertunda`), halaman bab dan Riwayat (T3), bar kerja (T2),
  kuis paket dinamis `bab-<n>` per modul (T3).
- Tingkat bab di layar dihitung dari data perangkat (tamu dan akun sama; progres lokal ikut tersinkron). Pembacaan `rekap_latihan`
  server menyusul bersama `capaian_bab` (T3). Dilaporkan sebagai penyimpangan.
- `RiwayatSoal` tetap tampil di bawah daftar bab sampai halaman Riwayat (T3) ada, supaya akses Pembahasan tidak hilang.

## Tugas
1. **Konstanta** — `MODUL_BERSOAL_HITUNG` di `@waris/content/kurikulum.ts` (menggantikan `MODUL_BANK` tertulis di `SoalBank.tsx`).
2. **Rute** — `Rute.latihan = { layar: 'utama' | 'riwayat' | 'bab' | 'kuis'; bab?; paket? }`; `#/latihan/kuis` → utama; `#/latihan/bab/<1-15>`;
   `#/latihan/riwayat`; di luar rentang → utama. Uji `rute.test.ts`.
3. **Penguasaan perangkat** — `layar/latihanSoal/penguasaanPerangkat.ts`: `HasilSoal[]` dari progres + bantuan lokal, kuis dari rekor paket,
   `tingkatBab` per modul dengan `max(dihitung, tersimpan)` (P9, `capaianBabLokal`). Uji tabel kasus.
4. **Memilih soal** — `ambilSoal.ts`: `babTerpilih`, `babLemah`, `tingkatDipakai`, `pilihKode` (Campur / Belum pernah / Pernah salah),
   `ambilSoal` (bank disuntik). Uji tabel kasus.
5. **Nomor soal di server** — `RepositoriBankSoal.soalDariNomor` + `nomorUntukSoal`; edge function `nomor-soal` (batas 60/menit per pengirim);
   uji memori.
6. **Layar** — `KotakNomorSoal`, `KartuLanjut`, `BarisBab`, `DialogBeriSoal`, `HalamanLatihan`; diksi via `pnpm diksi:tambah`; CSS token yang ada.
7. **Sambung dan bersihkan** — `Aplikasi.tsx`, hapus `SoalAcak`, `SoalBank` dkk., `PapanKuis`, `rekomendasiKuis`, `SoalKuisBank` + uji lamanya.
8. **Verifikasi** — uji paket, typecheck, 1280 px dan 375 px di peramban.
