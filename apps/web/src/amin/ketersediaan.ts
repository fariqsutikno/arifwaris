// Menjawab satu pertanyaan: boleh tidak AMIN tampil di layar ini? Layar soal (Latihan, kuis, Ujian, soal di dalam
// materi) = tidak, bukan abu-abu (spec AMIN 3.1). Server menolak permintaan dari layar soal juga; ini lapisan klien.

import type { Rute } from '../rute';

export interface KeadaanLayarSoal {
  /** Soal hitung sedang dikerjakan di kalkulator, walau alamat belum berubah. */
  soalHitungAktif?: boolean;
  /** Ada kartu soal di halaman (blok soal/kuis di dalam materi). */
  soalMateriTampil?: boolean;
}

/**
 * Saklar fitur AMIN, satu-satunya sumber kebenaran: mati kecuali build diberi VITE_AMIN_AKTIF=1.
 * VITE_AMIN_PALSU=1 (pengembangan lokal) ikut menyalakan, karena AMIN palsu tak berguna bila tampilannya tersembunyi.
 * Dibaca saat dipanggil (bukan konstanta modul) supaya uji bisa mengganti env.
 */
export const aminDinyalakan = (): boolean => import.meta.env.VITE_AMIN_AKTIF === '1' || import.meta.env.VITE_AMIN_PALSU === '1';

export function aminTersedia(rute: Rute, keadaan: KeadaanLayarSoal = {}): boolean {
  if (!aminDinyalakan()) return false;
  if (rute.halaman === 'latihan') return false;
  if (rute.halaman === 'kalkulator' && (rute.soal !== undefined || keadaan.soalHitungAktif)) return false;
  if (keadaan.soalMateriTampil) return false;
  return true;
}
