// Titipan pilihan dialog "Beri aku soal" (batas waktu, tanpa petunjuk) ke layar soal, per kode soal, di perangkat ini;
// plus pilihan tampil/sembunyi waktu. Soal yang dibuka tanpa dialog tidak punya titipan: stopwatch dan petunjuk tersedia.

import type { ModeSoal } from '@waris/latihan';
import { bacaMentah, simpanMentah } from '../../penyimpanan';

const KUNCI_PENGATURAN = 'arif-waris:pengaturan-kerja';
const KUNCI_TAMPIL_WAKTU = 'arif-waris:tampil-waktu';

export interface PengaturanKerja {
  mode: ModeSoal; batasMenit: number | null; tanpaPetunjuk: boolean;
  /** Berapa kali pelajar menambah 1 menit di mode ujian; sudah termasuk di `batasMenit`. */
  kaliTambah: number;
}
const BAWAAN: PengaturanKerja = { mode: 'latihan', batasMenit: null, tanpaPetunjuk: false, kaliTambah: 0 };

function bacaSemua(): Record<string, Partial<PengaturanKerja>> {
  try {
    const nilai: unknown = JSON.parse(bacaMentah(KUNCI_PENGATURAN) ?? '{}');
    return nilai && typeof nilai === 'object' && !Array.isArray(nilai) ? nilai as Record<string, Partial<PengaturanKerja>> : {};
  } catch { return {}; }
}

export const bacaPengaturanKerja = (kode: string): PengaturanKerja => ({ ...BAWAAN, ...bacaSemua()[kode] });
export const simpanPengaturanKerja = (kode: string, pengaturan: Partial<PengaturanKerja>): void => {
  simpanMentah(KUNCI_PENGATURAN, JSON.stringify({ ...bacaSemua(), [kode]: pengaturan }));
};

export const bacaTampilWaktu = (): boolean => bacaMentah(KUNCI_TAMPIL_WAKTU) !== 'sembunyi';
export const simpanTampilWaktu = (tampil: boolean): void => {
  simpanMentah(KUNCI_TAMPIL_WAKTU, tampil ? 'tampil' : 'sembunyi');
};

// Pesan sekali pakai dari layar soal ke halaman Latihan (toast "Tersimpan di Lanjutkan"), tanpa konteks global.
let pesanTitipan: string | null = null;
export const titipPesan = (teks: string): void => { pesanTitipan = teks; };
export function ambilPesanTitipan(): string | null { const teks = pesanTitipan; pesanTitipan = null; return teks; }
