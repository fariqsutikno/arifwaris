// Katalog lencana tetap (spec 2026-12-13 §9.2): satu sumber untuk server (evaluasi) dan layar (nama lewat diksi `lencana.<kunci>.*`).
// Tidak termasuk, sengaja:
//   juara-tantangan  fitur Tantang teman belum ada
//   ramadhan + musim  blocked P11 (kalender hijriah) dan P13 (isi misi) = T6b
//   ahli-tashih       blocked P12 (arti `inkisar:<n>` untuk teks misi belum diputuskan)

import { PENGUKUR, type Pengukur } from './pengukur.js';

export type KelompokLencana = 'perjalanan' | 'kecermatan' | 'misiKasus' | 'momenLangka';
export const URUTAN_KELOMPOK: readonly KelompokLencana[] = ['perjalanan', 'kecermatan', 'misiKasus', 'momenLangka'];
export type KunciLencana = keyof typeof PENGUKUR;

export interface DefinisiLencana {
  kunci: KunciLencana;
  kelompok: KelompokLencana;
  /** Nama ikon garis cadangan bila ilustrasi belum ada (set ikon mockup). */
  ikon: string;
  warnaDalam: string;
  /** 1 angka = sekali dapat; 3 angka = Perunggu, Perak, Emas. */
  batas: readonly number[];
  ukur: Pengukur;
}

const lencana = (kunci: KunciLencana, kelompok: KelompokLencana, ikon: string, warnaDalam: string, batas: readonly number[]): DefinisiLencana =>
  ({ kunci, kelompok, ikon, warnaDalam, batas, ukur: PENGUKUR[kunci] });

// P15: bank hanya menandai 4 kasus bernama (umariyyatain, musyarrakah, akdariyyah, muaddah; labelSoal.ts), jadi ambang tertinggi 4, bukan 5.
export const KATALOG_LENCANA: readonly DefinisiLencana[] = [
  lencana('pembuka', 'perjalanan', 'bendera', '#1f4d5c', [1]),
  lencana('tak-putus', 'perjalanan', 'kalender', '#0f5a4a', [7, 30, 100]),
  lencana('pengembara', 'perjalanan', 'kompas', '#0f3a38', [3, 7, 11]),
  lencana('penguasa-bab', 'perjalanan', 'buku', '#5a3d0f', [1, 5, 11]),
  lencana('pulang-kampung', 'perjalanan', 'pintu', '#35506b', [1]),
  lencana('berdikari', 'kecermatan', 'target', '#16466b', [10, 50, 200]),
  lencana('tangan-dingin', 'kecermatan', 'benar', '#4b2a66', [10, 25, 50]),
  lencana('penembak-jitu', 'kecermatan', 'target', '#6b3a12', [1, 10, 25]),
  lencana('pantang-menyerah', 'kecermatan', 'segarkan', '#2f4a1c', [1, 10, 30]),
  lencana('kilat', 'kecermatan', 'kilat', '#7a2e12', [1, 5, 20]),
  lencana('perfeksionis', 'kecermatan', 'kuis', '#5c2a4f', [1, 5, 15]),
  lencana('penjinak-aul', 'misiKasus', 'timbang', '#6b2440', [5, 20, 50]),
  lencana('ahli-radd', 'misiKasus', 'timbang', '#24504a', [5, 20, 50]),
  lencana('lintas-generasi', 'misiKasus', 'generasi', '#4a3320', [1, 10, 25]),
  lencana('kolektor-kasus', 'misiKasus', 'koleksi', '#5a1f1f', [1, 3, 4]),
  lencana('burung-hantu', 'momenLangka', 'bulan', '#1d2650', [1]),
  lencana('ayam-jago', 'momenLangka', 'matahari', '#7a4a12', [1]),
  lencana('pelari-maraton', 'momenLangka', 'api', '#7a1f2b', [1]),
  lencana('pejuang-akhir-pekan', 'momenLangka', 'kalender', '#264d3a', [1]),
];
