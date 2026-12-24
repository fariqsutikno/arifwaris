// Jawaban kuis tersimpan = kode pilihan (bukan nomor urut, karena urutan pilihan bisa diacak). Di sini nomor dari data lama
// dikonversi: soal pelajaran lewat tabel urutan sebelum pengacakan, soal lain (urutannya tak berubah) lewat soal yang terpasang.

import { kodePilihan } from '@waris/content';
import indeksLama from './indeksLamaKuis.json';
import { daftarSoalKuis } from './konten/sumber';

const TABEL_LAMA: Record<string, string[] | undefined> = indeksLama;

/** Null = belum dijawab atau nomor lama yang soalnya sudah tak dikenal. */
export function kodeJawaban(kodeSoal: string, nilai: unknown): string | null {
  if (typeof nilai === 'string') return nilai;
  if (typeof nilai !== 'number') return null;
  const lama = TABEL_LAMA[kodeSoal]?.[nilai];
  if (lama) return lama;
  const pilihan = daftarSoalKuis().find(soal => soal.kode === kodeSoal)?.pilihan[nilai];
  return pilihan ? kodePilihan(pilihan) : null;
}
