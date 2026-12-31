// Tebakan soal hitung yang belum selesai, per kode soal, di perangkat ini (tidak disinkron ke akun).
// Soal tinggal di Latihan: isian disimpan di sini, bukan di riwayat kasus (spec siklus kasus dan soal, P3).

import type { IsianTabel, KeputusanGharqa } from '@waris/latihan';
import { bacaMentah, simpanMentah } from './penyimpanan';

const KUNCI_ISIAN_SOAL = 'arif-waris:isian-soal';
/** Isian soal yang lama tak disentuh dibuang supaya penyimpanan perangkat tidak membengkak (keputusan pemilik 2026-12-23). */
export const BATAS_SOAL_BERISIAN = 200;

export interface IsianSoal {
  isian: IsianTabel;
  diubahPada: number;
  /** Jumlah kotak yang harus diisi, untuk tampilan "n dari m isian". */
  jumlahKotak: number;
  /** Nomor percobaan (0 = pertama); benih jangkar acak. Bertahan walau isian dihapus. */
  percobaan?: number;
  /** revisi.id soal saat isian dibuat; isian dari revisi lain dibuang saat dibaca (baris tabel bisa sudah berbeda). */
  revisi?: string;
  /** Soal gharqa: keputusan yang sudah benar, supaya muat ulang tidak mengulang langkah pertama. Isian tabel tiap harta ada di entri `kode:mayit`. */
  keputusan?: KeputusanGharqa;
  /** Waktu aktif mengerjakan (detik), supaya Lanjutkan meneruskan (spec latihan per bab 2.5). */
  detikAktif?: number;
}

export function bacaSemuaIsianSoal(): Record<string, IsianSoal> {
  try {
    const nilai: unknown = JSON.parse(bacaMentah(KUNCI_ISIAN_SOAL) ?? '{}');
    return nilai && typeof nilai === 'object' && !Array.isArray(nilai) ? nilai as Record<string, IsianSoal> : {};
  } catch {
    return {};
  }
}

/** Isian tanpa `revisi` (sebelum kolom ini ada) dianggap cocok dengan revisi mana pun. */
export function bacaIsianSoal(kode: string, revisi?: string): IsianSoal | null {
  const simpanan = bacaSemuaIsianSoal()[kode] ?? null;
  return simpanan && revisi && simpanan.revisi && simpanan.revisi !== revisi ? null : simpanan;
}

export function simpanIsianSoal(kode: string, isian: IsianTabel, jumlahKotak = 0, revisi?: string, sekarang = Date.now()): void {
  const percobaan = bacaPercobaanSoal(kode);
  const detikAktif = bacaIsianSoal(kode)?.detikAktif ?? 0;
  tulis(kode, { isian, diubahPada: sekarang, jumlahKotak, ...(percobaan > 0 ? { percobaan } : {}), ...(revisi ? { revisi } : {}), ...(detikAktif > 0 ? { detikAktif } : {}) });
}

/** Hanya bila isian sudah ada: soal tanpa isian tidak muncul di Lanjutkan, jadi tak ada yang diteruskan. */
export function simpanDetikAktif(kode: string, detikAktif: number): void {
  const ada = bacaIsianSoal(kode);
  if (ada && hitungTerisi(ada.isian) > 0) tulis(kode, { ...ada, detikAktif });
}

export function simpanKeputusanGharqa(kode: string, keputusan: KeputusanGharqa, revisi?: string, sekarang = Date.now()): void {
  const percobaan = bacaPercobaanSoal(kode);
  tulis(kode, { isian: { kepala: {}, sel: {} }, diubahPada: sekarang, jumlahKotak: 0, keputusan, ...(percobaan > 0 ? { percobaan } : {}), ...(revisi ? { revisi } : {}) });
}

export const bacaPercobaanSoal = (kode: string): number => bacaIsianSoal(kode)?.percobaan ?? 0;

/** Isian dibuang; nomor percobaan disimpan supaya jangkar tidak kembali ke yang lama. */
export function hapusIsianSoal(kode: string): void {
  const percobaan = bacaPercobaanSoal(kode);
  tulis(kode, percobaan > 0 ? { isian: { kepala: {}, sel: {} }, diubahPada: 0, jumlahKotak: 0, percobaan } : null);
}

/** Mulai percobaan baru (Kerjakan ulang / Kosongkan): isian kosong, jangkar baru. */
export const naikkanPercobaanSoal = (kode: string): void =>
  tulis(kode, { isian: { kepala: {}, sel: {} }, diubahPada: 0, jumlahKotak: 0, percobaan: bacaPercobaanSoal(kode) + 1 });

/** Isian ujian terpisah dari draf latihan soal yang sama: tidak muncul di Lanjutkan dan tidak terbuka di layar Periksa. */
const AWALAN_UJIAN = 'ujian~';
export const kunciIsianUjian = (kode: string, mayit?: string): string => `${AWALAN_UJIAN}${kode}${mayit ? `:${mayit}` : ''}`;
export function hapusIsianUjian(): void {
  const tersisa = Object.entries(bacaSemuaIsianSoal()).filter(([kunci]) => !kunci.startsWith(AWALAN_UJIAN));
  simpanMentah(KUNCI_ISIAN_SOAL, JSON.stringify(Object.fromEntries(tersisa)));
}

/** Reset progres belajar: draf dan nomor percobaan semua soal ikut kembali ke nol. */
export function hapusSemuaIsianSoal(): void { simpanMentah(KUNCI_ISIAN_SOAL, '{}'); }

function tulis(kode: string, isi: IsianSoal | null): void {
  const { [kode]: _lama, ...sisa } = bacaSemuaIsianSoal();
  simpanMentah(KUNCI_ISIAN_SOAL, JSON.stringify(isi ? sisakanTerbaru({ ...sisa, [kode]: isi }) : sisa));
}

/** Tabel tiap harta gharqa (`kode:mayit`) dihitung dan dibuang bersama soalnya. */
const kodeInduk = (kode: string): string => kode.split(':')[0]!;

/** Entri tanpa isian (diubahPada 0, hanya nomor percobaan) tidak dihitung dan tidak dibuang: jangkarnya harus bertahan. */
function sisakanTerbaru(semua: Record<string, IsianSoal>): Record<string, IsianSoal> {
  const terakhirDiubah = new Map<string, number>();
  for (const [kode, { diubahPada }] of Object.entries(semua)) {
    if (diubahPada > 0) terakhirDiubah.set(kodeInduk(kode), Math.max(diubahPada, terakhirDiubah.get(kodeInduk(kode)) ?? 0));
  }
  if (terakhirDiubah.size <= BATAS_SOAL_BERISIAN) return semua;
  const dibuang = new Set([...terakhirDiubah].sort((a, b) => b[1] - a[1]).slice(BATAS_SOAL_BERISIAN).map(([kode]) => kode));
  return Object.fromEntries(Object.entries(semua).flatMap(([kode, isi]): [string, IsianSoal][] => {
    if (!dibuang.has(kodeInduk(kode))) return [[kode, isi]];
    return isi.percobaan ? [[kode, { isian: { kepala: {}, sel: {} }, diubahPada: 0, jumlahKotak: 0, percobaan: isi.percobaan }]] : [];
  }));
}

/** Kotak yang sudah terisi (teks tak kosong), di kepala kolom, sel, maupun baris pengali. */
export const hitungTerisi = (isian: IsianTabel): number =>
  [isian.kepala, isian.pengali ?? {}, ...Object.values(isian.sel).map(baris => baris ?? {})]
    .flatMap(kotak => Object.values(kotak)).filter(nilai => typeof nilai === 'string' && nilai !== '').length;
