// Peta kurikulum untuk latihan per bab: satu sumber untuk nomor modul, nama pendek, bab KB → modul, dan level A1–C2.
// Dipakai @waris/latihan (penguasaan, level) dan layar; SQL menyalin MODUL_DARI_BAB_KB ke tabel `modul_bab_kb`
// (diuji sama). Nomor modul mengikuti docs/materi-kit/kerangka-kurikulum.md.
import type { Tingkat } from './soal.js';

export const JUMLAH_MODUL = 15;

// USULAN spec 2026-12-13 §2.1: nama pendek tiap modul, sampai portal menyimpannya di konten modul (`Modul.pendek`).
export const PENDEK_MODUL: Readonly<Record<number, string>> = {
  1: 'Pengantar', 2: 'Ahli waris', 3: 'Furudh', 4: 'Ashabah', 5: 'Hajb', 6: 'Menghitung', 7: 'Tashih', 8: 'Nominal',
  9: 'Kasus bernama', 10: 'Kakek', 11: 'Munasakhat', 12: 'Dzawil arham', 13: 'Haml', 14: 'Mafqud dkk.', 15: 'Kasus lain',
};

/** Bab KB (docs/kb) → modul kurikulum, dari kolom Sumber kerangka-kurikulum.md; dipakai soal kurasi yang hanya punya `bab` KB. */
export const MODUL_DARI_BAB_KB: Readonly<Record<number, number>> = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 4, 6: 5, 7: 9, 8: 10, 9: 6, 10: 7, 11: 8, 12: 11, 13: 13, 14: 12,
};

export interface LevelPelajar { kode: string; bisa: string; modul: readonly number[] }

/** Peta modul → level (keputusan pemilik 2026-11-25, spec 9.6); "bisa" dilanjutkan dengan titik di layar. */
export const LEVEL_PELAJAR: readonly LevelPelajar[] = [
  { kode: 'A1', bisa: 'mengenali ahli waris dan bagian pastinya pada kasus sederhana', modul: [1, 2, 3] },
  { kode: 'A2', bisa: 'menentukan ashabah dan hajb dengan benar', modul: [4, 5] },
  { kode: 'B1', bisa: "menghitung asal masalah, 'aul, radd, dan tashih", modul: [6, 7, 8] },
  { kode: 'B2', bisa: 'menyelesaikan kasus bernama dan kakek bersama saudara', modul: [9, 10] },
  { kode: 'C1', bisa: 'menyelesaikan munasakhat dan dzawil arham', modul: [11, 12] },
  { kode: 'C2', bisa: 'menyelesaikan kasus haml, mafqud, khuntsa, dan gharqa', modul: [13, 14, 15] },
];

/** Tingkat soal hitung yang tersedia di bank per modul (isi `bank_soal_ringkasan`, 2026-12-30); perbarui bila bank dibangun ulang.
 *  Modul tak tercantum hanya punya kuis. Modul 12 (dzawil arham) ada di bank tetapi tabelnya belum bisa diisi, jadi tidak ditawarkan. */
export const TINGKAT_SOAL_HITUNG: Readonly<Record<number, readonly Tingkat[]>> = {
  3: ['dasar'],
  4: ['dasar', 'menengah', 'sulit'],
  5: ['dasar', 'menengah', 'sulit'],
  6: ['menengah', 'sulit'],
  7: ['dasar', 'menengah', 'sulit'],
  9: ['sulit'],
  10: ['menengah', 'sulit'],
  11: ['menengah', 'sulit'],
  13: ['sulit'],
  14: ['sulit'],
};
export const MODUL_BERSOAL_HITUNG: readonly number[] = Object.keys(TINGKAT_SOAL_HITUNG).map(Number);
