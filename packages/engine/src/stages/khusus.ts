import type { KunciAhliWaris } from '../types.js';
import type { AhliWaris } from './model.js';

const banyaknya = (daftarAhliWaris: AhliWaris[], kunci: KunciAhliWaris[]) => daftarAhliWaris.filter(ahliWaris => kunci.includes(ahliWaris.kunci)).length;

/**
 * [R07-1] 'Umariyyatain: salah satu pasangan + ayah + ibu, tanpa ahli waris lain.
 * Dengan 2+ saudara (walau mahjub) ibu sudah 1/6 lewat nuqshan, bukan 'Umariyyatain.
 */
export function adalahUmariyyatain(efektif: AhliWaris[], banyakIkhwah: number): boolean {
  const hanyaPasanganDanOrangTua = efektif.every(ahliWaris => ['SUAMI', 'ISTRI', 'AYAH', 'IBU'].includes(ahliWaris.kunci));
  return hanyaPasanganDanOrangTua && banyaknya(efektif, ['SUAMI', 'ISTRI']) > 0 && banyaknya(efektif, ['AYAH']) === 1
    && banyaknya(efektif, ['IBU']) === 1 && banyakIkhwah < 2;
}

/**
 * [R07-2] Musyarrakah, empat rukun: suami; ibu atau nenek; 2+ anak ibu; saudara lk kandung.
 * Saudara sebapak/kakek/far'u warits otomatis menggugurkan pola ini lewat hajb [R07-3].
 */
export function adalahMusyarrakah(efektif: AhliWaris[]): boolean {
  return banyaknya(efektif, ['SUAMI']) === 1
    && banyaknya(efektif, ['IBU', 'NENEK_DARI_IBU', 'NENEK_DARI_AYAH']) > 0
    && banyaknya(efektif, ['SAUDARA_SEIBU', 'SAUDARI_SEIBU']) >= 2
    && banyaknya(efektif, ['SAUDARA_KANDUNG']) > 0;
}

/**
 * [R08-5] Akdariyyah: tepat suami, ibu, kakek, dan satu saudari (kandung/sebapak).
 * Ibu diganti nenek, saudari 2+, atau ada saudara lk → kembali ke kaidah 8.3.
 * [R08-3] Begitu pula bila ibu sudah 1/6 karena 2+ saudara (walau mahjub): 8.5 langkah 1 mensyaratkan ibu 1/3.
 */
export function adalahAkdariyyah(efektif: AhliWaris[], banyakIkhwah: number): boolean {
  return banyakIkhwah < 2 && efektif.length === 4 && banyaknya(efektif, ['SUAMI']) === 1 && banyaknya(efektif, ['IBU']) === 1
    && banyaknya(efektif, ['KAKEK']) === 1 && banyaknya(efektif, ['SAUDARI_KANDUNG', 'SAUDARI_SEBAPAK']) === 1;
}
