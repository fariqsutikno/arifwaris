// Yang diturunkan dari jawaban kehamilan. Menerima Kasus; menyerahkan Kasus yang sama, dengan catatan sejak almarhum mana
// tiap janin belum dikandung dan sebutan ibunya. Dijalankan sesudah setiap perubahan, karena urutan wafat dan nama bisa berubah belakangan.

import type { IdOrang, Orang } from '@waris/engine';
import type { Kasus } from '../kasus';
import { daftarPemilikHarta } from '../keadaanDasar';
import { t } from '../terjemah';
import { idKehamilan, kartuPenyebut, sudahWafatSaat, tandaCalonAyahDicatat, tandaDisebut, tandaHamil, tandaJaninLain } from './kerabat';
import { sebutan } from './sebutan';

export function selaraskanKandungan(kasus: Kasus): Kasus {
  const janin = Object.values(kasus.graf.orang).filter(orang => orang.statusHidup === 'dalamKandungan');
  const { dikandungSetelahWafat, ...inti } = kasus;
  const catatan = Object.fromEntries(Object.entries(dikandungSetelahWafat ?? {}).filter(([id]) => kasus.graf.orang[id]));
  for (const satu of janin) {
    const mengakui = kartuPengaku(kasus, satu);
    // Dari berkas lama atau kejadian "lahir" di Periksa: bukan jawaban kehamilan yang mencatatnya, jadi tidak dihitung ulang.
    if (!mengakui.length || kasus.peristiwa?.some(e => e.jenis === 'lahir' && e.idOrang === satu.id)) continue;
    const almarhum = belumDikandungSaat(kasus, satu, mengakui);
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

const disebutLewatAyah = (kasus: Kasus, idJanin: IdOrang) => kasus.jawaban?.[tandaJaninLain(idJanin)] === 'ya';

/** Almarhum yang kartunya menjawab bahwa janin ini sudah dikandung. */
const kartuPengaku = (kasus: Kasus, { id, idIbu, idAyah }: Orang): IdOrang[] => (disebutLewatAyah(kasus, id) ? kartuPenyebut(kasus, idAyah!)
  : daftarPemilikHarta(kasus).filter(mayit => kasus.jawaban?.[tandaHamil(mayit, idIbu!)] === 'ya'));

/** [R13-1] syarat 1: almarhum terakhir yang kartunya menjawab "tidak hamil", sebelum kartu pertama yang menjawab "hamil". */
function belumDikandungSaat(kasus: Kasus, { id, idIbu, idAyah }: Orang, mengakui: IdOrang[]): IdOrang | undefined {
  const giliran = (mayit: IdOrang) => sudahWafatSaat(kasus, mayit).size;
  const pertama = Math.min(...mengakui.map(giliran));
  // Janin tidak mungkin baru dikandung sesudah ayahnya sendiri wafat.
  const menyangkal = (mayit: IdOrang) => (disebutLewatAyah(kasus, id) ? mayit !== idAyah && terjawabTentangTakTercatat(kasus, mayit)
    : kasus.jawaban?.[tandaHamil(mayit, idIbu!)] === 'tidak');
  return daftarPemilikHarta(kasus).filter(mayit => giliran(mayit) < pertama && menyangkal(mayit)).at(-1);
}

/** Kartu itu menjawab tentang perempuan yang tidak tercatat dari kerabatnya, bukan hanya tentang istri atau ibu yang ada di daftarnya, atau mantan istri almarhum itu sendiri. */
const terjawabTentangTakTercatat = ({ jawaban = {} }: Kasus, mayit: IdOrang): boolean => !!jawaban[idKehamilan(mayit)]
  && (!jawaban[tandaCalonAyahDicatat(mayit)] || Object.keys(jawaban).some(kunci => kunci.startsWith(tandaDisebut(mayit, '')) && kunci !== tandaDisebut(mayit, mayit)));
