// Menjawab satu pertanyaan: boleh tidak AMIN tampil di layar ini? Layar soal (Latihan, kuis, Ujian, soal di dalam
// materi saat terlihat) = tidak, bukan abu-abu (spec AMIN 3.1). Server menolak permintaan dari layar soal juga; ini lapisan klien.
// Saklar fitur ada di ./saklar (aminDinyalakan).

import type { Rute } from '../rute';
import { aminDinyalakan } from './saklar';

export interface KeadaanLayarSoal {
  /** Soal hitung sedang dikerjakan di kalkulator, walau alamat belum berubah. */
  soalHitungAktif?: boolean;
  /** Ada kartu soal yang sedang terlihat di layar (blok soal/kuis di dalam materi). */
  soalMateriTampil?: boolean;
}

export function aminTersedia(rute: Rute, keadaan: KeadaanLayarSoal = {}): boolean {
  if (!aminDinyalakan()) return false;
  if (rute.halaman === 'latihan') return false;
  if (rute.halaman === 'kalkulator' && (rute.soal !== undefined || keadaan.soalHitungAktif)) return false;
  if (keadaan.soalMateriTampil) return false;
  return true;
}
