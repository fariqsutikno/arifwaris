# Latihan T2 (Mengerjakan) Implementation Plan

> **For agentic workers:** gunakan superpowers:executing-plans. Langkah memakai kotak centang.

**Goal:** Layar soal hitung memakai bar kerja (waktu aktif, batas waktu, sembunyikan, Simpan dan keluar), `detikAktif` terkirim ke server, dan "Tanpa petunjuk" dari dialog berlaku.

**Architecture:** Logika waktu murni di `waktuAktif.ts` (jam dan keterlihatan tab disuntik). `BarKerja.tsx` menampilkan; `Hasil.tsx` mengganti bilah hero soal dengan bar itu. Pilihan dialog (batas menit, tanpa petunjuk) dititipkan per kode soal di `pengaturanKerja.ts`. `detikAktif` disimpan bersama isian (`IsianSoal`) dan dikirim di kejadian `periksa`.

**Tech Stack:** TypeScript, React, vitest + Testing Library, diksi (`pnpm diksi:tambah`).

**Spec:** `docs/superpowers/specs/2026-12-13-latihan-per-bab-dan-profil-design.md` §2.5, §6, §13 (T2). Mockup: `docs/design/mockup-latihan-per-bab-v2.html` `halamanKerjakan`.

## Global Constraints
- Teks UI lewat diksi, kunci literal; ikon SVG; aksi sekunder = tautan/teks; tombol tidak dinonaktifkan.
- Waktu aktif hanya jalan saat `document.hidden === false`; batas habis tidak menggagalkan soal; `aria-live="off"` pada angka waktu.
- Server tidak mempercayai `detikAktif` untuk XP (sudah dikerjakan T0); `detikAktif` 0–86400.
- Di luar T2: "Lanjut di kolom X" (spec §4/T1) tidak dikerjakan.

## Review Focus
- Tab disembunyikan lalu ditampilkan: detik tidak melompat (uji jam palsu).
- Muat ulang / Lanjutkan: detik diteruskan dari isian tersimpan; isian diubah tidak menghapus detik.
- Soal tanpa dialog (dibuka dari kartu/alamat): tanpa pengaturan → stopwatch, petunjuk tersedia.
- Soal bank (tanpa nomor/tamu luring): nomor tampil "–".

### Task 1: Logika waktu aktif
**Files:** Create `apps/web/src/layar/latihanSoal/waktuAktif.ts`, `waktuAktif.test.ts`
**Produces:** `majuWaktu(k: {ms:number; terakhir:number}, sekarang:number, terlihat:boolean): {ms,terakhir}`; `detikDari(ms)`; `teksMenitDetik(detik)` ("4:05"); `sisaBatas(detik, batasMenit): number` (negatif = lewat).
- [ ] Uji: terlihat menambah selisih; tersembunyi tidak menambah dan memajukan `terakhir` (tab kembali tidak melompat); `teksMenitDetik(245)==='4:05'`; `sisaBatas(610,10)===-10`.
- [ ] Implementasi, uji hijau, commit.

### Task 2: Simpanan detik, pengaturan kerja, pengiriman
**Files:** Modify `apps/web/src/isianSoal.ts` (+`detikAktif?`, dipertahankan oleh `simpanIsianSoal`, `simpanDetikAktif`), `packages/latihan/src/kejadian.ts` (+`detikAktif?`), `packages/data/src/antarmuka.ts` (+`detikAktif?` di `KirimanPercobaan`), `apps/web/src/akun/kiriman.ts`; Create `layar/latihanSoal/pengaturanKerja.ts`; tests di `__tests__/isianSoal.test.ts`, kiriman test, `pengaturanKerja.test.ts`.
**Produces:** `simpanDetikAktif(kode, detik)`; `bacaPengaturanKerja(kode): {batasMenit: number|null; tanpaPetunjuk: boolean}`, `simpanPengaturanKerja(kode, p)`, `bacaTampilWaktu(): boolean`, `simpanTampilWaktu(b)`.
- [ ] Uji merah → implementasi → hijau → commit.

### Task 3: BarKerja + integrasi Hasil + dialog
**Files:** Create `layar/latihanSoal/BarKerja.tsx` (+uji), `hook useWaktuAktif` di `waktuAktif.ts`; Modify `layar/Hasil.tsx` (bilah soal → BarKerja, `detikAktif` pada kejadian `periksa`, `bantuan` undefined bila tanpa petunjuk), `HalamanLatihan.tsx` (`bukaSoal` menitipkan pengaturan dari dialog), CSS, diksi.
- [ ] Uji layar: waktu tidak naik saat tab tersembunyi; lanjut dari isian tersimpan meneruskan detik; batas habis tampil "lewat batas" dan tidak menutup soal; Sembunyikan diingat; Simpan dan keluar menyimpan dan kembali ke Latihan; tanpa petunjuk menyembunyikan tangga.
- [ ] Implementasi, hijau, typecheck, cek browser 1280/375, commit.
