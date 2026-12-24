// Saklar fitur AMIN di runtime: nilainya baris `pengaturan_fitur.amin` di database (diubah admin tanpa deploy).
// Tiga keadaan: memuat (AMIN belum tampil, supaya tidak berkedip), hidup, mati. Gagal baca atau offline = mati.
// Satu-satunya pintu untuk menanyakannya: aminDinyalakan() (di luar React) dan useAminDinyalakan() (komponen).

import { useSyncExternalStore } from 'react';
import { modeUji } from '../modeUji';

type Keadaan = 'memuat' | 'hidup' | 'mati';
let keadaan: Keadaan = 'memuat';
const pendengar = new Set<() => void>();

/** Hanya pengembangan lokal: AMIN palsu tak berguna bila tampilannya tersembunyi. Di build produksi nilainya konstanta false. */
const penimpaLokal = () => import.meta.env.VITE_AMIN_PALSU === '1';

export const aminDinyalakan = (): boolean => !modeUji() && (penimpaLokal() || keadaan === 'hidup');

export function useAminDinyalakan(): boolean {
  return useSyncExternalStore(langgan, aminDinyalakan);
}

/** Dipanggil sekali saat aplikasi mulai. `baca` null/gagal = mati. Nilai baru berlaku untuk halaman ini sampai dimuat ulang. */
export async function muatSaklarAmin(baca: (() => Promise<boolean>) | null): Promise<void> {
  ubah('memuat');
  const baru: Keadaan = await (baca?.() ?? Promise.resolve(false)).then(aktif => (aktif ? 'hidup' : 'mati'), () => 'mati');
  ubah(baru);
}

function ubah(baru: Keadaan) {
  if (baru === keadaan) return;
  keadaan = baru;
  pendengar.forEach(beritahu => beritahu());
}

function langgan(beritahu: () => void) {
  pendengar.add(beritahu);
  return () => { pendengar.delete(beritahu); };
}
