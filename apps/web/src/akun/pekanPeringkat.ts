// Hitungan tampilan layar Peringkat K1 "Pekanmu" (docs/design/riset-ux-peringkat-2026-12-11.md bagian 8–9).
// Fungsi murni: papan dan waktu masuk lewat argumen supaya bisa diuji tanpa jam dan tanpa server.

import type { BarisPeringkat } from '@waris/data';

/** Ambang target, dari yang paling jauh ke puncak. Target hanya berupa ambang, tanpa nama orang (penjaga belajar B3). */
const AMBANG_TARGET = [50, 20, 10, 3, 1] as const;

export interface TargetPeringkat { ke: number; perlu: number; persen: number }

/**
 * Ambang terdekat di atas peringkat sekarang. Seri berbagi peringkat (rank di SQL), jadi masuk k besar cukup menyamai
 * XP orang ke-k di antara peserta lain. `papanPekan` urut XP turun seperti dikirim server.
 */
export function targetTerdekat(papanPekan: readonly BarisPeringkat[], peringkat: number, xp: number): TargetPeringkat | null {
  const ke = AMBANG_TARGET.find(ambang => ambang < peringkat);
  const pesertaLain = papanPekan.filter(baris => !baris.saya);
  const acuan = ke === undefined ? undefined : pesertaLain[ke - 1];
  if (ke === undefined || !acuan || acuan.xp <= xp) return null;
  const perlu = acuan.xp - xp;
  return { ke, perlu, persen: Math.round((xp / (xp + perlu)) * 100) };
}

export type ArahPeringkat = 'naik' | 'turun' | 'tetap';

/** Null bila salah satu pekan tidak tampil di papan: tidak ada pembanding. */
export function perubahanPeringkat(pekanLalu: number | null, pekanIni: number | null): { arah: ArahPeringkat; selisih: number } | null {
  if (pekanLalu === null || pekanIni === null) return null;
  const arah: ArahPeringkat = pekanIni < pekanLalu ? 'naik' : pekanIni > pekanLalu ? 'turun' : 'tetap';
  return { arah, selisih: Math.abs(pekanLalu - pekanIni) };
}

/** Papan mingguan satu untuk semua dihitung di WIB, sama dengan senin_wib di SQL. */
const ZONA_PAPAN = 'Asia/Jakarta';

/** Senin dan Minggu pekan papan (tanggal UTC tengah malam) serta hari ke berapa sekarang (Senin = 1). */
export function pekanPapan(sekarang: Date): { senin: Date; minggu: Date; hariKe: number } {
  const [tahun, bulan, tanggal] = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA_PAPAN }).format(sekarang).split('-').map(Number);
  const hariIni = new Date(Date.UTC(tahun!, bulan! - 1, tanggal!));
  const hariKe = hariIni.getUTCDay() || 7;
  const senin = new Date(Date.UTC(tahun!, bulan! - 1, tanggal! - hariKe + 1));
  const minggu = new Date(Date.UTC(tahun!, bulan! - 1, tanggal! - hariKe + 7));
  return { senin, minggu, hariKe };
}
