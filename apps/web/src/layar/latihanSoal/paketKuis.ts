// Dari bab (modul) yang dipilih di dialog ke kode paket kuis yang dipahami `SesiKuis` (spec 2026-12-13 §5, "kuis lama").
// Kuis kurasi hanya punya bab KB, jadi modul dipetakan balik lewat MODUL_DARI_BAB_KB. Satu bab KB utuh = paket `bab-<kb>`
// (nilai terbaiknya dihitung ke tingkat bab); selain itu `campur-<jumlah>-<kb.kb>`. Paket per modul sungguhan menyusul di T3.

import { MODUL_DARI_BAB_KB, type SoalKuis } from '@waris/content';
import { daftarSoalKuis } from '../../konten/sumber';

const POLA_CAMPUR = /^campur-(\d+)-(\d+(?:\.\d+)*)$/;
const kodeCampur = (jumlah: number, babKb: readonly number[]) => `campur-${jumlah}-${babKb.join('.')}`;

/** Bab KB yang punya soal kuis dan jatuh di salah satu modul itu, urut. */
export function babKbDariModul(modul: readonly number[]): number[] {
  const babKb = new Set(daftarSoalKuis().filter(soal => modul.includes(MODUL_DARI_BAB_KB[soal.bab] ?? -1)).map(soal => soal.bab));
  return [...babKb].sort((a, b) => a - b);
}

export const jumlahKuisModul = (modul: number): number => babKbDariModul([modul]).reduce((total, babKb) => total + daftarSoalKuis().filter(soal => soal.bab === babKb).length, 0);

/** Null bila tak satu pun modul punya kuis. */
export function paketKuis(modul: readonly number[], jumlah: number): string | null {
  const babKb = babKbDariModul(modul);
  if (babKb.length === 0) return null;
  return babKb.length === 1 && modul.length === 1 ? `bab-${babKb[0]}` : kodeCampur(jumlah, babKb);
}

export function bacaPaketCampur(paket: string): { jumlah: number; babKb: number[] } | null {
  const cocok = POLA_CAMPUR.exec(paket);
  return cocok ? { jumlah: Number(cocok[1]), babKb: cocok[2]!.split('.').map(Number) } : null;
}

export const soalKuisCampur = (babKb: readonly number[]): SoalKuis[] => daftarSoalKuis().filter(soal => babKb.includes(soal.bab));
