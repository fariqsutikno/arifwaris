// Berapa soal hitung yang sudah dikerjakan pelajar (ada catatan progres): soal bawaan yang masih ada ditambah
// soal bank (dikenali dari bentuk kodenya, tanpa membangun ulang soalnya).

import type { ProgresLatihan } from '@waris/data';
import { adalahKodeGenerator } from '@waris/latihan';
import { daftarSoalHitung } from '../konten/sumber';

export function hitungSoalDikerjakan(progres: Record<string, ProgresLatihan>): number {
  const bawaan = new Set(daftarSoalHitung().map(soal => soal.kode));
  return Object.keys(progres).filter(kode => bawaan.has(kode) || adalahKodeGenerator(kode)).length;
}
