// Keadaan ujian di server disalin ke perangkat (juga ujian yang dimulai di perangkat lain). Server yang benar.

import type { BalasanUjian } from '@waris/data';
import { kirimPelanggaran, panggilUjian } from './server';
import { terapkanSesiKuis } from './sesiKuisServer';
import { terapkanSesiHitung } from '../layar/latihanSoal/soalUjian';

export async function selaraskanUjian(): Promise<BalasanUjian> {
  await kirimPelanggaran().catch(() => null);
  const balasan = await panggilUjian({ aksi: 'keadaan' });
  terapkanSesiHitung(balasan);
  terapkanSesiKuis(balasan);
  return balasan;
}
