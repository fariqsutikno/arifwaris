// Bentuk data bersama untuk penguasaan per bab. `HasilSoal` adalah kembaran TypeScript dari satu baris `hasil_soal` (SQL),
// juga dipakai penyimpanan tamu di perangkat (K1), supaya server dan tamu berbagi fungsi murni yang sama.

import type { Tingkat } from '@waris/content';

/** Hasil satu soal hitung yang selesai (spec 2.3); soal yang belum selesai tidak punya predikat (null). */
export type PredikatSoal = 'mandiri' | 'petunjuk' | 'dibuka';

export interface HasilSoal {
  soalId: string;
  /** Soal berlabel beberapa modul dihitung di tiap modulnya. */
  modul: readonly number[];
  tingkat: Tingkat;
  label: readonly string[];
  predikat: PredikatSoal | null;
  /** Waktu aktif dari percobaan yang benar; hanya dipercaya untuk rekor pribadi. */
  detikAktif: number | null;
  selesaiPada: string | null;
  terakhirDisentuh: string;
  periksaPertamaBenar: boolean;
  adaPeriksaSalah: boolean;
}
