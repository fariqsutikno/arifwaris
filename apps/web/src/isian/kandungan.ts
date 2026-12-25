// Yang diturunkan dari jawaban kehamilan. Menerima Kasus; menyerahkan Kasus yang sama, dengan catatan sejak almarhum mana
// tiap janin belum dikandung. Dijalankan sesudah setiap perubahan, karena urutan wafat bisa berubah belakangan.

import type { IdOrang, Orang } from '@waris/engine';
import type { Kasus } from '../kasus';
import { daftarPemilikHarta } from '../keadaanDasar';
import { kartuPenyebut, sudahWafatSaat, tandaJaninLain } from './kerabat';

export function selaraskanKandungan(kasus: Kasus): Kasus {
  const janin = Object.values(kasus.graf.orang).filter(orang => orang.statusHidup === 'dalamKandungan');
  if (!janin.length) return kasus;
  const { dikandungSetelahWafat, ...inti } = kasus;
  const catatan = { ...dikandungSetelahWafat };
  for (const satu of janin) {
    const almarhum = belumDikandungSaat(kasus, satu);
    if (almarhum) catatan[satu.id] = almarhum;
    else delete catatan[satu.id];
  }
  return Object.keys(catatan).length ? { ...inti, dikandungSetelahWafat: catatan } : inti;
}

/** [R13-1] syarat 1: almarhum terakhir yang kartunya menjawab "tidak hamil", sebelum kartu pertama yang menjawab "hamil". */
function belumDikandungSaat(kasus: Kasus, { id, idIbu, idAyah }: Orang): IdOrang | undefined {
  const pemilikHarta = daftarPemilikHarta(kasus);
  const giliran = (mayit: IdOrang) => sudahWafatSaat(kasus, mayit).size;
  const lewatAyah = kasus.jawaban?.[tandaJaninLain(id)] === 'ya';
  const mengakui = lewatAyah ? kartuPenyebut(kasus, idAyah!) : pemilikHarta.filter(mayit => kasus.jawaban?.[`hamil:${mayit}:${idIbu}`] === 'ya');
  if (!mengakui.length) return undefined;
  const pertama = Math.min(...mengakui.map(giliran));
  // Kartu ayahnya sendiri menanyakan "perempuan lain" dari kerabatnya, bukan dari dia, jadi tidak berkata apa-apa tentang janin ini.
  const menyangkal = (mayit: IdOrang) => (lewatAyah ? mayit !== idAyah && !!kasus.jawaban?.[`hamilLain:${mayit}`] : kasus.jawaban?.[`hamil:${mayit}:${idIbu}`] === 'tidak');
  return pemilikHarta.filter(mayit => giliran(mayit) < pertama && menyangkal(mayit)).at(-1);
}
