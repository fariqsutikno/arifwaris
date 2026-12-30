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

/** "1 menit 30 detik". */
export function formatDurasi(detik: number): string {
  const menit = Math.floor(detik / 60);
  const sisa = detik % 60;
  return [menit > 0 ? t('latihan.jumlah_menit', { jumlah: menit }) : '', sisa > 0 ? t('latihan.jumlah_detik', { jumlah: sisa }) : ''].filter(Boolean).join(' ');
}

/** Pembaca layar hanya diberi tahu saat waktu melewati ambang ini, bukan tiap detik (WCAG 4.1.3). */
export const AMBANG_PENGUMUMAN_DETIK = [60, 30, 10];
/** WCAG 2.2.1 (Timing Adjustable): sebelum waktu habis pengguna bisa memperpanjang dengan satu aksi, paling sedikit 10 kali.
 * Tautan muncul sejak ambang pengumuman pertama (60 detik), lebih dari 20 detik yang diminta WCAG. */
export const BATAS_TAMBAH_WAKTU = 10;
export function teksPengumumanWaktu(sisaDetik: number, kaliTambah: number): string {
  const ambang = AMBANG_PENGUMUMAN_DETIK.filter(batas => sisaDetik <= batas).pop();
  if (ambang) return t('latihan.waktu_hampir_habis', { durasi: formatDurasi(ambang) });
  return kaliTambah > 0 ? t('latihan.waktu_ditambah') : '';
}

/** Selisih hari kalender menurut tanggal setempat perangkat, bukan 24 jam penuh. */
export function teksKapan(waktu: number, sekarang: number): string {
  const awalHari = (ms: number) => new Date(new Date(ms).setHours(0, 0, 0, 0)).getTime();
  const hari = Math.round((awalHari(sekarang) - awalHari(waktu)) / MS_PER_HARI);
  return hari <= 0 ? t('latihan.kapan_hari_ini') : hari === 1 ? t('latihan.kapan_kemarin') : t('latihan.kapan_hari_lalu', { jumlah: hari });
}
