// Format jumlah soal bank untuk tampilan: angka penuh dengan pemisah ribuan, atau ringkas ("318 ribu", "1,18 juta").

import { t } from '../../terjemah';

const AMBANG_JUTA = 1_000_000;
const AMBANG_RIBU = 1000;

export const formatAngka = (angka: number, desimalMaks = 0) => angka.toLocaleString('id-ID', { maximumFractionDigits: desimalMaks });

export function jumlahRingkas(jumlah: number): string {
  if (jumlah >= AMBANG_JUTA) return t('latihan.bank_juta', { angka: formatAngka(jumlah / AMBANG_JUTA, 2) });
  if (jumlah >= AMBANG_RIBU) return t('latihan.bank_ribu', { angka: formatAngka(jumlah / AMBANG_RIBU) });
  return formatAngka(jumlah);
}
