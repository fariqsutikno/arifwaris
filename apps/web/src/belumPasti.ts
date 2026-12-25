// Daftar "Belum dipastikan" di Periksa (spec kanvas 7.1). Menerima Kasus; menyerahkan orang yang keadaannya masih "belum tahu"
// dan apakah hasil bisa dihitung sebagai beberapa kemungkinan.

import type { IdOrang } from '@waris/engine';
import { tempatOrang } from './isian/pertanyaan';
import type { Kasus } from './kasus';

export interface HalBelumPastiTampil { orang: IdOrang; milik: IdOrang }

/** `milik` = almarhum pemilik kartu yang memuat orang itu. */
export const daftarBelumPasti = (kasus: Kasus): HalBelumPastiTampil[] => Object.values(kasus.graf.orang)
  .filter(orang => !orang.penghubung && orang.statusHidup === 'tidakDiketahui')
  .map(orang => ({ orang: orang.id, milik: tempatOrang(kasus, orang.id)?.milik ?? kasus.graf.idPewaris }));

// Orang "belum tahu" belum bisa dihitung sebagai kemungkinan: engine mengembalikan PERLU_INPUT untuk `tidakDiketahui` (keputusan P1).
export const bisaDihitungDenganKemungkinan = (kasus: Kasus): boolean =>
  daftarBelumPasti(kasus).length === 0;
