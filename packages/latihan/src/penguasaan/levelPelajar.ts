// Level pelajar A1–C2 (spec 2026-12-13 §9.6): ringkasan cakupan bab, dihitung dari tingkat bab (bukan dari kejadian langsung).
// Level L tercapai bila semua modul berlatihan di level ≤ L minimal Paham dan ≥ 60% modul level L Mahir; naik berurutan.
// Tingkat yang dipakai = tingkat tersimpan (`capaian_bab`), jadi level tidak turun karena jeda; itu urusan pemanggil.

import type { TingkatBab } from './tingkatBab.js';

const TINGKAT_PAHAM: TingkatBab = 2;
const TINGKAT_MAHIR: TingkatBab = 3;
/** Diputuskan pemilik 2026-12-13: 60% meloloskan 2 dari 3 modul, 70% tidak. */
export const PORSI_MAHIR_UNTUK_LEVEL = 0.6;

/** Indeks level tertinggi yang tercapai (0 = A1 … 5 = C2), atau -1 bila belum ada. */
export function levelPelajar(
  tingkatPerModul: ReadonlyMap<number, TingkatBab>, petaLevel: ReadonlyArray<{ modul: readonly number[] }>, babBerlatihan: ReadonlySet<number>,
): number {
  const tingkatDi = (modul: number): TingkatBab => tingkatPerModul.get(modul) ?? 0;
  // Modul tanpa latihan tidak ikut syarat maupun pembagi; begitu punya latihan, otomatis ikut.
  const modulBerlatihan = petaLevel.map(level => level.modul.filter(modul => babBerlatihan.has(modul)));
  let tercapai = -1;
  for (let indeks = 0; indeks < petaLevel.length; indeks++) {
    const ikut = modulBerlatihan[indeks]!;
    if (ikut.length === 0) {
      // Level tanpa modul berlatihan dianggap terpenuhi bila level di bawahnya terpenuhi.
      if (indeks > 0) tercapai = indeks;
      continue;
    }
    const semuaPaham = modulBerlatihan.slice(0, indeks + 1).every(modulLevel => modulLevel.every(modul => tingkatDi(modul) >= TINGKAT_PAHAM));
    const porsiMahir = ikut.filter(modul => tingkatDi(modul) >= TINGKAT_MAHIR).length / ikut.length;
    if (!semuaPaham || porsiMahir < PORSI_MAHIR_UNTUK_LEVEL) break;
    tercapai = indeks;
  }
  return tercapai;
}
