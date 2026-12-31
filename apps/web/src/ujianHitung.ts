// Tryout/ujian soal hitung di perangkat ini (salinan sesi server, untuk tampilan dan draf saat luring): paket soal, tenggatnya, dan kapan dikirim. Satu ujian pada satu waktu; yang sudah selesai
// tetap tersimpan (untuk halaman hasilnya) sampai ujian berikutnya dimulai.
// Tenggat disimpan sebagai jam, bukan sisa detik: muat ulang, menutup halaman, atau pindah tab tidak menghentikan waktunya.

import type { NilaiSoalSesi, SifatUjian } from '@waris/data';
import { bacaMentah, simpanMentah } from './penyimpanan';

const KUNCI_UJIAN = 'arif-waris:ujian-hitung';
const KUNCI_RENCANA = 'arif-waris:ujian-rencana';
export const TAMBAHAN_WAKTU_MS = 60_000;

export interface SoalUjian {
  kode: string;
  idSesiSoal: string;
  /** Hash tabel kunci saat ujian dimulai, untuk `versi.kunci` kejadian percobaan. */
  kunciTabel: string;
}

export interface UjianHitung {
  id: string;
  soal: SoalUjian[];
  mulaiPada: number;
  /** Tenggat (epoch ms), sudah termasuk tambahan waktu. */
  batasPada: number;
  kaliTambah: number;
  selesaiPada?: number;
  /** Terkirim karena waktunya habis. */
  olehWaktu?: boolean;
  sifat: SifatUjian;
  /** Ujian: dari server. Tryout: dihitung di perangkat. */
  pelanggaran?: number;
  /** Kode soal yang drafnya belum sampai ke server. */
  belumTerkirim?: string[];
  /** Nilai resmi dari server. */
  hasil?: Record<string, NilaiSoalSesi> | null;
  dihentikan?: boolean;
  ditangguhkanSampai?: string | null;
}

/** Soal sudah dipilih, tombol Mulai belum ditekan: waktu belum berjalan. */
export interface RencanaUjian { soal: string[]; menitPerSoal: number; sifat: SifatUjian }

export function bacaRencanaUjian(): RencanaUjian | null {
  try {
    const rencana = JSON.parse(bacaMentah(KUNCI_RENCANA) ?? 'null') as RencanaUjian | null;
    return rencana && Array.isArray(rencana.soal) ? rencana : null;
  } catch {
    return null;
  }
}
export function simpanRencanaUjian(rencana: RencanaUjian | null): void { simpanMentah(KUNCI_RENCANA, JSON.stringify(rencana)); }

export function bacaUjianHitung(): UjianHitung | null {
  try {
    const ujian = JSON.parse(bacaMentah(KUNCI_UJIAN) ?? 'null') as UjianHitung | null;
    // Tanpa sifat = rekaman ujian lokal lama yang tak punya pasangan di server: diabaikan.
    return ujian?.sifat && Array.isArray(ujian.soal) && Number.isFinite(ujian.batasPada) ? ujian : null;
  } catch {
    return null;
  }
}

export function simpanUjianHitung(ujian: UjianHitung): void { simpanMentah(KUNCI_UJIAN, JSON.stringify(ujian)); }
export function hapusUjianHitung(): void { simpanMentah(KUNCI_UJIAN, 'null'); }

/** Belum dikirim, termasuk yang waktunya sudah habis tapi halamannya belum dibuka lagi. */
export function bacaUjianBerjalan(): UjianHitung | null {
  const ujian = bacaUjianHitung();
  return ujian && ujian.selesaiPada === undefined ? ujian : null;
}

export const sedangDiujikan = (kode: string): boolean => bacaUjianBerjalan()?.soal.some(soal => soal.kode === kode) ?? false;
