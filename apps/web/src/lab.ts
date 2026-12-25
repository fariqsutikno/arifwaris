// Logika murni Awal Lab: pencarian kasus dan susunan keluarga
// untuk "Mulai cepat". Tanpa I/O dan tanpa aturan fikih: susunan cepat hanya mengisi ahli waris awal wizard;
// hukumnya tetap diputuskan engine setelah harta diisi.

import type { KunciAhliWaris } from '@waris/engine';
import { tambahAhliWaris } from './checklist';
import { kasusBaru, TANDA_DARI_LUAR, type Kasus } from './kasus';
import { t } from './terjemah';

export const BATAS_TAMPIL_CARI = 8;

export function cariEntri<T extends { judul: string; keterangan: string }>(daftar: T[], kata: string): T[] {
  const cari = kata.trim().toLocaleLowerCase();
  return cari ? daftar.filter(entri => `${entri.judul} ${entri.keterangan}`.toLocaleLowerCase().includes(cari)) : daftar;
}

export interface SusunanCepat { kunci: string; label: () => string; pewaris: 'L' | 'P'; ahliWaris: KunciAhliWaris[] }

export const SUSUNAN_CEPAT: SusunanCepat[] = [
  { kunci: 'istri-anak', label: () => t('hitung.lab_cepat_istri_anak'), pewaris: 'L', ahliWaris: ['ISTRI', 'ANAK_LK', 'ANAK_PR'] },
  { kunci: 'suami-anak', label: () => t('hitung.lab_cepat_suami_anak'), pewaris: 'P', ahliWaris: ['SUAMI', 'ANAK_LK', 'ANAK_PR'] },
  { kunci: 'orang-tua-anak', label: () => t('hitung.lab_cepat_orang_tua_anak'), pewaris: 'L', ahliWaris: ['AYAH', 'IBU', 'ANAK_LK'] },
  { kunci: 'ibu-saudara', label: () => t('hitung.lab_cepat_ibu_saudara'), pewaris: 'L', ahliWaris: ['IBU', 'SAUDARA_KANDUNG', 'SAUDARI_KANDUNG'] },
];

/** Susunan cepat = ahli waris yang sudah pasti: kerabat lain dianggap tidak ada, tetapi Ayah dan Ibu yang tidak disebut tetap ditanya. */
export const kasusDariSusunan = (susunan: Pick<SusunanCepat, 'pewaris' | 'ahliWaris'>): Kasus => {
  const kasus = susunan.ahliWaris.reduce((hasil, kunci) => ({ ...hasil, graf: tambahAhliWaris(hasil.graf, hasil.graf.idPewaris, kunci) }), kasusBaru(susunan.pewaris));
  // Susunan cepat tanpa urutan wafat: pintu pasti "baru", jadi langsung ke langkah Harta.
  const disebut = (pola: RegExp) => susunan.ahliWaris.some(kunci => pola.test(kunci));
  const jawaban = {
    [TANDA_DARI_LUAR]: 'susunan',
    ...(!disebut(/^(SUAMI|ISTRI)$/) && { [`pasangan:${kasus.graf.idPewaris}`]: 'tidak' }),
    ...(!disebut(/^ANAK_/) && { [`anak:${kasus.graf.idPewaris}`]: 'tidak' }),
  };
  return { ...kasus, pintu: 'baru', jawaban, saya: null };
};
