// Fungsi bantu murni layar Profil (spec 2026-12-13 §9.1): kelompok penguasaan, level, selisih Minggu ini, 7 kotak hari, kalender 12 minggu,
// rekor waktu per tingkat. Menerima data server/perangkat yang sudah dibaca; tidak membaca jam, penyimpanan, atau jaringan.

import { LEVEL_PELAJAR, type Tingkat } from '@waris/content';
import type { RekapLatihanServer } from '@waris/data';
import { levelPelajar, type TingkatBab } from '@waris/latihan';
import type { BabRingkas } from '../latihanSoal/penguasaanPerangkat';

export type KunciKelompok = 'mengenal' | 'menyaring' | 'membagi' | 'menghitung' | 'lanjutan';
// USULAN spec 2026-12-13 §9.1 butir 4 (P6 diputuskan): sumbu radar mengikuti urutan kerja menghitung.
export const KELOMPOK_PENGUASAAN: ReadonlyArray<{ kunci: KunciKelompok; modul: readonly number[] }> = [
  { kunci: 'mengenal', modul: [1, 2] }, { kunci: 'menyaring', modul: [5] }, { kunci: 'membagi', modul: [3, 4] },
  { kunci: 'menghitung', modul: [6, 7, 8] }, { kunci: 'lanjutan', modul: [9, 10, 11, 12, 13, 14, 15] },
];

/** Rata-rata tingkat bab anggota yang punya latihan; kelompok tanpa latihan sama sekali = 0. */
export function nilaiKelompok(kelompok: { modul: readonly number[] }, ringkasan: readonly BabRingkas[]): number {
  const anggota = ringkasan.filter(bab => kelompok.modul.includes(bab.modul) && (bab.rekap.adaSoalHitung || bab.rekap.adaKuis));
  return anggota.length === 0 ? 0 : anggota.reduce((jumlah, bab) => jumlah + bab.tingkat, 0) / anggota.length;
}
export const tingkatKelompok = (kelompok: { modul: readonly number[] }, ringkasan: readonly BabRingkas[]): TingkatBab =>
  Math.floor(nilaiKelompok(kelompok, ringkasan)) as TingkatBab;

export const babBerlatihan = (ringkasan: readonly BabRingkas[]): Set<number> =>
  new Set(ringkasan.filter(bab => bab.rekap.adaSoalHitung || bab.rekap.adaKuis).map(bab => bab.modul));

/** Indeks level 0 (A1)…5 (C2), atau -1. Masukannya tingkat tersimpan (ringkasan sudah memuat `capaian_bab`), jadi tidak turun karena jeda. */
export const levelDariBab = (ringkasan: readonly BabRingkas[]): number =>
  levelPelajar(new Map(ringkasan.map(bab => [bab.modul, bab.tingkat])), LEVEL_PELAJAR, babBerlatihan(ringkasan));

export interface SelisihMinggu { arah: 'naik' | 'turun' | 'sama' | 'belum'; selisih: number }
export function selisihMinggu(ini: number, lalu: number | null): SelisihMinggu {
  if (lalu === null) return { arah: 'belum', selisih: 0 };
  return { arah: ini > lalu ? 'naik' : ini < lalu ? 'turun' : 'sama', selisih: Math.abs(ini - lalu) };
}

const MS_PER_HARI = 86_400_000;
const HARI_DALAM_MINGGU = 7;
const MINGGU_KALENDER = 12;
const tanggalUtc = (teks: string): number => Date.parse(`${teks}T00:00:00Z`);
const teksTanggal = (ms: number): string => new Date(ms).toISOString().slice(0, 10);
/** 0 = Senin … 6 = Minggu. */
const hariKeDari = (ms: number): number => (new Date(ms).getUTCDay() + 6) % HARI_DALAM_MINGGU;

export interface KotakHari { tanggal: string; hariKe: number; berlatih: boolean; hariIni: boolean }
/** Tujuh hari terakhir berakhir hari ini; huruf hari mengikuti hari sebenarnya (spec §9.1 butir 2). */
export function urutanHariMinggu(hariIni: string, hariBerlatih: readonly string[]): KotakHari[] {
  const akhir = tanggalUtc(hariIni);
  return Array.from({ length: HARI_DALAM_MINGGU }, (_, urut) => {
    const ms = akhir - (HARI_DALAM_MINGGU - 1 - urut) * MS_PER_HARI;
    const tanggal = teksTanggal(ms);
    return { tanggal, hariKe: hariKeDari(ms), berlatih: hariBerlatih.includes(tanggal), hariIni: tanggal === hariIni };
  });
}

// USULAN spec §9.1 butir 5: empat tingkat warna kalender; ambang jumlah soal per hari dikalibrasi sesudah ada data.
const AMBANG_WARNA_SEDANG = 2;
const AMBANG_WARNA_BANYAK = 4;
export interface SelKalender { tanggal: string; jumlah: number; warna: 0 | 1 | 2 | 3; depan: boolean }
export interface GridKalender { sel: SelKalender[]; bulan: Array<{ kolom: number; nomor: number }>; totalSoal: number; totalHari: number }
/** 12 minggu berakhir minggu ini, urutan per minggu (kolom) lalu Senin–Minggu (baris). */
export function gridKalender(hariIni: string, perHari: ReadonlyArray<{ tanggal: string; jumlah: number }>): GridKalender {
  const iniMs = tanggalUtc(hariIni);
  const awal = iniMs - hariKeDari(iniMs) * MS_PER_HARI - (MINGGU_KALENDER - 1) * HARI_DALAM_MINGGU * MS_PER_HARI;
  const jumlahDi = new Map(perHari.map(isi => [isi.tanggal, isi.jumlah]));
  const sel = Array.from({ length: MINGGU_KALENDER * HARI_DALAM_MINGGU }, (_, urut): SelKalender => {
    const tanggal = teksTanggal(awal + urut * MS_PER_HARI);
    const jumlah = jumlahDi.get(tanggal) ?? 0;
    return { tanggal, jumlah, warna: jumlah === 0 ? 0 : jumlah < AMBANG_WARNA_SEDANG ? 1 : jumlah < AMBANG_WARNA_BANYAK ? 2 : 3, depan: tanggal > hariIni };
  });
  const bulan: GridKalender['bulan'] = [];
  for (let kolom = 0; kolom < MINGGU_KALENDER; kolom++) {
    const nomor = new Date(awal + kolom * HARI_DALAM_MINGGU * MS_PER_HARI).getUTCMonth() + 1;
    if (bulan.at(-1)?.nomor !== nomor) bulan.push({ kolom, nomor });
  }
  return { sel, bulan, totalSoal: sel.reduce((jumlah, isi) => jumlah + isi.jumlah, 0), totalHari: sel.filter(isi => isi.jumlah > 0).length };
}

export const REKOR_PER_MUAT = 3;
/** Rekor satu tingkat urut nomor bab; `tampil` baris pertama, sisanya dihitung untuk "Tampilkan n bab lagi". */
export function pilihRekorWaktu(rekor: RekapLatihanServer['rekor'], tingkat: Tingkat, tampil: number) {
  const baris = rekor.filter(isi => isi.tingkat === tingkat).sort((a, b) => a.modul - b.modul);
  return { baris: baris.slice(0, tampil), sisa: Math.max(0, baris.length - tampil) };
}
