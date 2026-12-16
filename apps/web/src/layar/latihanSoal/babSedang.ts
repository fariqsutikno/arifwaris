// "Bab yang sedang dipelajari" (spec 2026-12-13 §4.1): modul dari pelajaran Belajar terakhir yang dibuka; tanpa itu,
// modul pertama yang punya soal hitung. Modul yang tidak punya latihan diganti modul berlatihan berikutnya.

import { MODUL_BERSOAL_HITUNG } from '@waris/content';
import type { Aktivitas } from '../../preferensi';
import type { BabRingkas } from './penguasaanPerangkat';

export function babSedangDipelajari(aktivitas: readonly Aktivitas[], modulDariSlug: (slug: string) => number | undefined, ringkasan: readonly BabRingkas[]): number {
  const punyaLatihan = (modul: number) => { const rekap = ringkasan.find(bab => bab.modul === modul)?.rekap; return !!rekap && (rekap.adaSoalHitung || rekap.adaKuis); };
  const awal = aktivitas.filter(isi => isi.jenis === 'pelajaran').map(isi => modulDariSlug(isi.kode)).find(modul => modul !== undefined) ?? MODUL_BERSOAL_HITUNG[0]!;
  return ringkasan.map(bab => bab.modul).filter(modul => modul >= awal).find(punyaLatihan) ?? MODUL_BERSOAL_HITUNG[0]!;
}
