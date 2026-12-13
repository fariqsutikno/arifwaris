# Latihan per bab — T0 Fondasi: rencana

> Untuk agen pelaksana: kerjakan per tugas, uji dulu baru logika, commit tiap tugas.

**Tujuan:** fondasi T1–T8: peta kurikulum, fungsi murni penguasaan/level/nomor soal, dan migrasi dasar server.
**Arsitektur:** fungsi murni di `@waris/latihan` (tanpa I/O, dipakai layar tamu dan edge function), peta kurikulum
di `@waris/content` (satu sumber), SQL hanya mengumpulkan kejadian (`hasil_soal`, `rekap_latihan`).
**Spec:** `docs/superpowers/specs/2026-12-13-latihan-per-bab-dan-profil-design.md` (§2.1, 2.4–2.6, 9.6, 10.1 butir 2, 3, 5, 6, 8; §13 T0).

## Batas T0
Hanya yang ada di tabel §13 baris T0. Tidak ada layar, tidak ada edge function baru (kecuali meneruskan `detik_aktif`).
Tabel kuis (butir 4), `kecakapan_pengguna` (12), `soal_hari_ini` (11), profil (1) belum ada; bagian `rekap_latihan` yang
bergantung padanya dikembalikan kosong dan diisi tahap pemiliknya (T3/T4/T7).

## Tugas

1. **Peta kurikulum** — `packages/content/src/kurikulum.ts`: `MODUL_DARI_BAB_KB`, `PENDEK_MODUL`, `LEVEL_PELAJAR`;
   `Modul.pendek?` + skema zod. Uji: `__tests__/kurikulum.test.ts` (15 modul, tiap modul di tepat satu level, 14 bab KB → modul sah).
2. **Nomor soal** — `packages/latihan/src/nomor/nomorSoal.ts`: `nomorDariUrutan`, `urutanDariNomor`, `periksaNomor`, `maskerNomor`.
   Uji: bijektif (permutasi penuh 2^25), pulang-pergi, simbol cek menangkap salah satu simbol dan dua simbol bertukar, vektor emas.
3. **Tingkat bab** — `penguasaan/tingkatBab.ts`: `tingkatBab`, `syaratNaik`, `aksiDisarankan`, `tingkatOtomatis`, `rekapBabDari`,
   `ATURAN_TINGKAT_BAB`. Uji: tabel kasus (P1, naik bertingkat) + property (monoton, `dibuka` tidak menaikkan).
4. **Rekor waktu** — `penguasaan/rekorWaktu.ts`: `ringkasWaktu` (rekor, rata-rata 5 terakhir, hanya `mandiri`).
5. **Level pelajar** — `penguasaan/levelPelajar.ts`: `levelPelajar` (ambang 60%, modul tanpa latihan dilewati). Uji tabel + property.
6. **`detik_aktif`** — migrasi butir 2; `penilai.ts` (`KUNCI_SAH`, validasi 0–86400); edge function meneruskan.
7. **Nomor soal di server** — migrasi `nomor_soal`, `nomor_untuk_soal`, `soal_dari_nomor`; uji pgTAP dengan vektor emas yang sama dengan TS.
8. **`capaian_bab` + indeks** — migrasi butir 8 dan 6; `unduh_data_saya` ikut memuat `capaian_bab`.
9. **`hasil_soal`, `rekap_latihan`, `riwayat_latihan_saya`** — migrasi butir 5 + `modul_bab_kb`; uji pgTAP: predikat sama dengan
   `xp_soal_baru` di semua kasus `xp-kasus.json` (dibangkitkan dari JSON yang sama).
10. **Verifikasi** — `pnpm test` paket yang disentuh, typecheck, uji pgTAP di basis data sementara (bukan DB dev bersama).

Setiap USULAN spec yang dipakai ditandai `// USULAN spec 2026-12-13 §x`.
