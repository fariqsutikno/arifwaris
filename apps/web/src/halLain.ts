// Bagian "Hal lain" (spec kanvas 5.2, bab 02): ada yang beda agama dengan almarhum, atau terlibat dalam wafatnya.
// Menerima Kasus + almarhum pemilik bagian; menyerahkan Kasus dengan `agama` dan `penyebabWafat` terisi.
// Logikanya dipindahkan dari LangkahKondisi (yang dipakai alur Babak sampai rencana 4).

import type { IdOrang } from '@waris/engine';
import { tandaiDijawab } from './isianBagian';
import { aturPenyebabWafat, type Kasus } from './kasus';
import { babakAsal, kerabatDari } from './keadaanOrang';

/** Kerabat almarhum yang masih hidup; yang wafat tidak mewarisi sehingga tak perlu ditanya. */
export const anggotaHalLain = (kasus: Kasus, milik: IdOrang): IdOrang[] =>
  kerabatDari(kasus, milik).filter(id => kasus.graf.orang[id]!.statusHidup !== 'wafat');

export function jawabHalLain(kasus: Kasus, milik: IdOrang, ada: boolean): Kasus {
  // "Tidak" berarti benar-benar tidak ada: tanda yang sempat dicentang dibersihkan supaya hasil tidak berubah diam-diam.
  const bersih = ada ? kasus : aturPenyebabWafat(anggotaHalLain(kasus, milik).reduce(hapusBedaAgama, kasus), milik, []);
  // "Ada" tanpa centang belum jawaban, jadi bagian terbuka lagi.
  return tandaiDijawab(bersih, milik, 'halLain', ada ? adaTanda(bersih, milik) : true);
}

export function tandaiBedaAgama(kasus: Kasus, id: IdOrang, beda: boolean): Kasus {
  const milik = babakAsal(kasus, id);
  const ditandai = ubahAgama(kasus, id, beda ? 'nonIslam' : 'islam');
  return milik ? selaraskan(ditandai, milik) : ditandai;
}

/** [R02-8] Terlibat dalam wafatnya `milik` saja; almarhum lain tidak terpengaruh. */
export function tandaiTerlibat(kasus: Kasus, milik: IdOrang, id: IdOrang, terlibat: boolean): Kasus {
  const lainnya = (kasus.penyebabWafat?.[milik] ?? []).filter(lain => lain !== id);
  return selaraskan(aturPenyebabWafat(kasus, milik, terlibat ? [...lainnya, id] : lainnya), milik);
}

/** Ada kerabat `milik` yang beda agama atau terlibat dalam wafatnya. */
export const adaTanda = (kasus: Kasus, milik: IdOrang): boolean => anggotaHalLain(kasus, milik)
  .some(id => kasus.graf.orang[id]!.agama === 'nonIslam' || kasus.penyebabWafat?.[milik]?.includes(id));

const hapusBedaAgama = (kasus: Kasus, id: IdOrang): Kasus =>
  (kasus.graf.orang[id]!.agama === 'nonIslam' ? ubahAgama(kasus, id, 'islam') : kasus);

/** Bagian dianggap dijawab selama masih ada yang dicentang; centang terakhir dicabut = kembali belum jawaban. */
const selaraskan = (kasus: Kasus, milik: IdOrang): Kasus => tandaiDijawab(kasus, milik, 'halLain', adaTanda(kasus, milik));

const ubahAgama = (kasus: Kasus, id: IdOrang, agama: 'islam' | 'nonIslam'): Kasus =>
  ({ ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, [id]: { ...kasus.graf.orang[id]!, agama } } } });
