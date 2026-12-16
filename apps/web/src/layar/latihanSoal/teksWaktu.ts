// Waktu relatif untuk kartu Lanjutkan ("2 jam lalu") dan baris bab ("Terakhir latihan kemarin"); teks dari diksi.

import { t } from '../../terjemah';

const MENIT_PER_JAM = 60;
const MENIT_PER_HARI = 1440;
const MS_PER_MENIT = 60_000;
const MS_PER_HARI = 86_400_000;

export function teksSejak(waktu: number, sekarang: number): string {
  const menit = Math.max(0, Math.floor((sekarang - waktu) / MS_PER_MENIT));
  if (menit < 1) return t('latihan.sejak_baru');
  if (menit < MENIT_PER_JAM) return t('latihan.sejak_menit', { jumlah: menit });
  if (menit < MENIT_PER_HARI) return t('latihan.sejak_jam', { jumlah: Math.floor(menit / MENIT_PER_JAM) });
  return t('latihan.sejak_hari', { jumlah: Math.floor(menit / MENIT_PER_HARI) });
}

/** Selisih hari kalender menurut tanggal setempat perangkat, bukan 24 jam penuh. */
export function teksKapan(waktu: number, sekarang: number): string {
  const awalHari = (ms: number) => new Date(new Date(ms).setHours(0, 0, 0, 0)).getTime();
  const hari = Math.round((awalHari(sekarang) - awalHari(waktu)) / MS_PER_HARI);
  return hari <= 0 ? t('latihan.kapan_hari_ini') : hari === 1 ? t('latihan.kapan_kemarin') : t('latihan.kapan_hari_lalu', { jumlah: hari });
}
