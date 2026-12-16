// Menilai semua lencana dari satu rekap (spec §9.2 "Kapan dihitung"): tingkat = berapa ambang yang sudah terlewati.
// Murni; penulisan `lencana_didapat` (tidak pernah dihapus atau diturunkan) urusan orkestrator server.

import { KATALOG_LENCANA, type DefinisiLencana, type KunciLencana } from './katalog.js';
import type { RekapLencana } from './pengukur.js';

export interface HasilLencana { kunci: KunciLencana; tingkat: number; nilai: number }

export const tingkatDariNilai = (batas: readonly number[], nilai: number): number => batas.filter(ambang => nilai >= ambang).length;

export function evaluasiLencana(rekap: RekapLencana, katalog: readonly DefinisiLencana[] = KATALOG_LENCANA): HasilLencana[] {
  return katalog.map(isi => { const nilai = isi.ukur(rekap); return { kunci: isi.kunci, tingkat: tingkatDariNilai(isi.batas, nilai), nilai }; });
}
