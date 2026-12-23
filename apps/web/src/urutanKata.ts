// Sebutan urutan orang sejenis: "pertama" … "kesepuluh", dipakai di format.ts, checklist.ts, dan latihan.ts (satu sumber, HSL-193).
import { angka, t } from './terjemah';

/** "pertama" … "kesepuluh", lalu "ke-11"; kelompok lebih dari sepuluh orang memakai "ke-N" sejak awal (sama dengan narasi explain). */
const JUMLAH_URUTAN_BERNAMA = 10;
export function urutanKata(indeks: number, jumlah: number): string {
  if (indeks >= JUMLAH_URUTAN_BERNAMA || jumlah > JUMLAH_URUTAN_BERNAMA) return t('narasi.umum.urutan_ke.lain', { nomor: angka(String(indeks + 1)) });
  // Kunci ditulis literal supaya uji cakupan diksi memeriksanya.
  return [t('narasi.umum.urutan_ke.1'), t('narasi.umum.urutan_ke.2'), t('narasi.umum.urutan_ke.3'), t('narasi.umum.urutan_ke.4'), t('narasi.umum.urutan_ke.5'),
    t('narasi.umum.urutan_ke.6'), t('narasi.umum.urutan_ke.7'), t('narasi.umum.urutan_ke.8'), t('narasi.umum.urutan_ke.9'), t('narasi.umum.urutan_ke.10')][indeks]!;
}
