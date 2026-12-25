// Yang diturunkan dari jawaban kehamilan. Menerima Kasus; menyerahkan Kasus yang sama, dengan catatan sejak almarhum mana
// tiap janin belum dikandung dan sebutan ibunya. Dijalankan sesudah setiap perubahan, karena urutan wafat dan nama bisa berubah belakangan.

import type { IdOrang, Orang } from '@waris/engine';
import type { Kasus } from '../kasus';
import { daftarPemilikHarta } from '../keadaanDasar';
import { t } from '../terjemah';
import { kartuPenyebut, sudahWafatSaat, tandaJaninLain } from './kerabat';
import { sebutan } from './sebutan';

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
  const hasil = ibuDisebutLewatAyah(inti, janin);
  return Object.keys(catatan).length ? { ...hasil, dikandungSetelahWafat: catatan } : hasil;
}

/** Ibu yang tidak tercatat hanya dikenal lewat ayah janinnya, jadi sebutannya disusun ulang bila nama atau nomor laki-laki itu berubah. */
function ibuDisebutLewatAyah(kasus: Kasus, janin: Orang[]): Kasus {
  const lewatAyah = janin.filter(({ id, idAyah, idIbu }) => kasus.jawaban?.[tandaJaninLain(id)] === 'ya' && !!idAyah && !!idIbu);
  if (!lewatAyah.length) return kasus;
  const ibu = lewatAyah.map(({ idAyah, idIbu }) =>
    [idIbu!, { ...kasus.graf.orang[idIbu!]!, nama: t('hitung.isian.sebut.perempuan_hamil', { orang: sebutan(kasus, idAyah!) }) }] as const);
  return { ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, ...Object.fromEntries(ibu) } } };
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
