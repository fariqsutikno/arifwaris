// Draf sesi kuis konsep di perangkat: F5, tab terbuang, atau kembali dari tautan Rujukan tidak menghilangkan
// jawaban, timer, dan urutan soal acak (LAT-002, LAT-024). Satu draf, milik paket yang terakhir dikerjakan.

import type { Capaian } from '../../skorKuis';
import { bacaMentah, hapusMentah, simpanMentah } from '../../penyimpanan';

const KUNCI_DRAF = 'arif-waris:draf-sesi-kuis';
/** Sesi yang masih dikerjakan boleh dilanjutkan seharian; hasil hanya ditampilkan lagi sebentar (untuk Kembali dari Rujukan). */
const MASA_MENGERJAKAN_MS = 6 * 60 * 60 * 1000;
const MASA_HASIL_MS = 15 * 60 * 1000;

export interface DrafSesiKuis {
  paket: string;
  tahap: 'mengerjakan' | 'hasil';
  mode: 'langsung' | 'akhir';
  kodeSoal: string[];
  /** Indeks = nomor soal; null = belum dijawab. */
  pilihan: Array<number | null>;
  posisi: number;
  batasWaktu: number | null;
  ulangiSalah: boolean;
  capaian: Capaian | null;
  disimpanPada: number;
}

export const simpanDraf = (draf: Omit<DrafSesiKuis, 'disimpanPada'>, sekarang = Date.now()): void => {
  simpanMentah(KUNCI_DRAF, JSON.stringify({ ...draf, disimpanPada: sekarang }));
};

export const hapusDraf = (): void => hapusMentah(KUNCI_DRAF);

export function bacaDraf(paket: string, sekarang = Date.now()): DrafSesiKuis | null {
  try {
    const draf = JSON.parse(bacaMentah(KUNCI_DRAF) ?? 'null') as DrafSesiKuis | null;
    if (!draf || draf.paket !== paket || !Array.isArray(draf.kodeSoal) || !Array.isArray(draf.pilihan)) return null;
    const masa = draf.tahap === 'hasil' ? MASA_HASIL_MS : MASA_MENGERJAKAN_MS;
    return sekarang - draf.disimpanPada <= masa ? draf : null;
  } catch {
    return null;
  }
}
