// Jejak bantuan per soal di perangkat ini (tidak disinkron): XP hangus (sudah ada kolom dibuka) dan predikat percobaan
// terakhir yang selesai. Hanya untuk tampilan (penanda XP, keterangan daftar Latihan); XP sebenarnya milik server.

import { bacaMentah, simpanMentah } from './penyimpanan';
import type { PredikatSoal } from './tanggaBantuan';

const KUNCI_BANTUAN_SOAL = 'arif-waris:bantuan-soal';

/** Keadaan tangga bantuan percobaan yang sedang berjalan, supaya muat ulang tidak menghapusnya (LAT-006). */
export interface TanggaTersimpan { revisi?: string | undefined; usaha: number; salah: number; dibuka: string[]; tingkatPetunjuk: Record<string, 1 | 2>; terakhirDiperiksa?: string | undefined }

export interface BantuanSoal { xpHangus: boolean; tangga?: TanggaTersimpan; predikat?: PredikatSoal; /** Waktu aktif penyelesaian terakhir (detik), untuk kolom Waktu di Riwayat tamu. */ detikAktif?: number | undefined }

function bacaSemua(): Record<string, BantuanSoal> {
  try {
    const nilai: unknown = JSON.parse(bacaMentah(KUNCI_BANTUAN_SOAL) ?? '{}');
    return nilai && typeof nilai === 'object' && !Array.isArray(nilai) ? nilai as Record<string, BantuanSoal> : {};
  } catch {
    return {};
  }
}

export const bacaBantuanSoal = (kode: string): BantuanSoal => bacaSemua()[kode] ?? { xpHangus: false };
export const bacaSemuaBantuanSoal = bacaSemua;

const ubah = (kode: string, bagian: Partial<BantuanSoal>): void => {
  simpanMentah(KUNCI_BANTUAN_SOAL, JSON.stringify({ ...bacaSemua(), [kode]: { ...bacaBantuanSoal(kode), ...bagian } }));
};

export const tandaiXpHangus = (kode: string): void => ubah(kode, { xpHangus: true });
/** Penyelesaian baru menggantikan waktu penyelesaian lama (undefined = soal tak dihitung waktunya). */
export const catatPredikatSoal = (kode: string, predikat: PredikatSoal, detikAktif?: number): void => ubah(kode, { predikat, detikAktif });
export const simpanTanggaSoal = (kode: string, tangga: TanggaTersimpan): void => ubah(kode, { tangga });
/** Tangga dari revisi soal lain tidak dipakai (kolomnya bisa berbeda). */
export function bacaTanggaSoal(kode: string, revisi?: string): TanggaTersimpan | undefined {
  const tangga = bacaBantuanSoal(kode).tangga;
  return tangga && (tangga.revisi ?? undefined) === (revisi ?? undefined) ? tangga : undefined;
}
export const hapusSemuaBantuanSoal = (): void => { simpanMentah(KUNCI_BANTUAN_SOAL, '{}'); };
