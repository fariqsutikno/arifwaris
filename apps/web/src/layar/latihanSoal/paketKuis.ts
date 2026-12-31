// Dari bab (modul) yang dipilih di dialog ke kode paket kuis yang dipahami `SesiKuis` (spec 2026-12-13 §5).
// Satu modul utuh = paket `modul-<n>` (nilai terbaiknya dihitung ke tingkat bab); beberapa modul = `campur-<jumlah>-<n.n>`.
// Paket lama `bab-<kb>` (rekor, riwayat, dan tautan tersimpan) tetap dibaca sebagai modul pemilik bab KB itu.

import { MODUL_DARI_BAB_KB } from '@waris/content';
import { daftarSoalKuis } from '../../konten/sumber';
import type { SoalKuisBermodul } from '../../konten/materiSementara';

/** Ujian kuis (soal dipilih server): waktu per soal dan jumlah soal satu bab. */
export const DETIK_PER_SOAL_UJIAN = 60;
export const SOAL_UJIAN_PER_MODUL = 5;

const POLA_CAMPUR = /^campur-(\d+)-(\d+(?:\.\d+)*)$/;
const POLA_SATU_MODUL = /^(modul|bab)-(\d+)$/;

export const soalKuisModul = (modul: readonly number[]): SoalKuisBermodul[] => daftarSoalKuis().filter(soal => modul.includes(soal.modul));
export const jumlahKuisModul = (modul: number): number => soalKuisModul([modul]).length;

/** Null bila tak satu pun modul punya kuis. */
export function paketKuis(modul: readonly number[], jumlah: number): string | null {
  const berkuis = modul.filter(nomor => jumlahKuisModul(nomor) > 0);
  if (berkuis.length === 0) return null;
  return modul.length === 1 ? `modul-${modul[0]}` : `campur-${jumlah}-${berkuis.join('.')}`;
}

/** Modul paket satu bab; null untuk paket campuran atau acak. */
export function modulPaket(paket: string): number | null {
  const [, jenis, nomor] = POLA_SATU_MODUL.exec(paket) ?? [];
  if (!jenis) return null;
  return jenis === 'modul' ? Number(nomor) : MODUL_DARI_BAB_KB[Number(nomor)] ?? null;
}

export function bacaPaketCampur(paket: string): { jumlah: number; modul: number[] } | null {
  const cocok = POLA_CAMPUR.exec(paket);
  return cocok ? { jumlah: Number(cocok[1]), modul: cocok[2]!.split('.').map(Number) } : null;
}
