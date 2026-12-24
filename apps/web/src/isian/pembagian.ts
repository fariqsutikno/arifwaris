// Bagian tiap orang per harta. Menerima Kasus + orang; menyerahkan, untuk tiap almarhum, dapat atau tidak beserta alasannya.
// Angka dan alasan dibaca dari engine (saham, statusOrang), tidak ditebak di sini.

import { hitungDzawilArham, orangDalamKejadian, type IdOrang, type StatusOrang } from '@waris/engine';
import { adaBelumPasti, keInputEngine } from '@waris/latihan';
import type { Kasus } from '../kasus';
import { daftarAlmarhum, keadaanOrang, sekali } from '../keadaanDasar';
import { t } from '../terjemah';
import { daftarKartu } from './pertanyaan';
import { sebutan, tandaiAkhir, type Teks } from './sebutan';
import { saatWafat } from './siapaDitanya';
import { kelompokBersama } from './waktuWafat';

export interface HasilHarta { harta: string; status: 'ya' | 'tidak' | 'belum'; teks: string; sebab: Teks }

interface Pembagian { penerima: Set<IdOrang>; statusOrang: Record<IdOrang, StatusOrang> }

/** Selama kartunya belum lengkap, yang belum mendapat bagian bisa saja nanti mendapat. */
export const kartuLengkap = (kasus: Kasus, mayit: IdOrang): boolean =>
  !!daftarKartu(kasus).find(kartu => kartu.milik === mayit)?.daftar.every(p => p.kurang === null);

/** Yang menerima harta `mayit`; null = belum bisa dihitung. */
export const penerimaHarta = (kasus: Kasus, mayit: IdOrang): Set<IdOrang> | null => bagiHarta(kasus, mayit)?.penerima ?? null;

/** Pembagian harta `mayit` saja, termasuk untuk yang wafat belakangan. Disimpan per kasus: dipakai semua orang. */
const bagiHarta = sekali((kasus: Kasus, mayit): Pembagian | null => {
  if (kasus.belumDiisi?.length) return null;
  try {
    // [R12-6] yang wafat bersamaan dengan `mayit` sudah tidak ada saat hartanya dibagi.
    const saatItu = tanpaYangBelumDikandung(saatWafat(kasus, mayit), kasus, mayit);
    // Engine satu harta menganggap yang belum pasti bukan ahli waris, jadi jawabannya tidak boleh dipakai [R13-6].
    if (adaBelumPasti(saatItu) || Object.values(saatItu.graf.orang).some(o => !o.penghubung && o.statusHidup === 'tidakDiketahui')) return null;
    const hasil = hitungDzawilArham(keInputEngine(saatItu));
    if (hasil.status !== 'OK') return null;
    const penerima = hasil.tabel.baris.flatMap(baris => Object.entries(baris.perOrang)).filter(([, o]) => o.saham > 0n).map(([id]) => id);
    return { penerima: new Set(penerima), statusOrang: hasil.statusOrang };
  } catch {
    return null;
  }
});

/** Sama dengan engine munasakhat: yang dikandung sesudah seorang almarhum wafat tidak ada saat hartanya dan harta sebelumnya dibagi. */
function tanpaYangBelumDikandung(saatItu: Kasus, kasus: Kasus, mayit: IdOrang): Kasus {
  const urutan = daftarAlmarhum(kasus);
  const belum = new Set(Object.entries(kasus.dikandungSetelahWafat ?? {})
    .filter(([, acuan]) => urutan.indexOf(mayit) <= Math.max(urutan.indexOf(acuan), 0)).map(([id]) => id));
  if (!belum.size) return saatItu;
  const orang = Object.fromEntries(Object.entries(saatItu.graf.orang).filter(([id]) => !belum.has(id)));
  return { ...saatItu, graf: { ...saatItu.graf, orang } };
}

/** Bagi tiap harta: orang ini mendapat bagian atau tidak, dan kenapa. Kosong = tidak ada yang perlu dikatakan. */
export function hasilTiapHarta(kasus: Kasus, id: IdOrang): HasilHarta[] {
  const orang = kasus.graf.orang[id];
  if (!orang || id === kasus.graf.idPewaris || orang.penghubung || kasus.belumDiisi?.includes(id)) return [];
  const keadaan = keadaanOrang(kasus, id);
  if (keadaan === 'wafatSebelum' || keadaan === 'bersamaan') return [tidakDariSemua(kasus, keadaan === 'bersamaan')];
  return hartaYangMungkin(kasus, id).map(mayit => hasilSatuHarta(kasus, mayit, id));
}

const namaHarta = (kasus: Kasus, mayit: IdOrang) => t('hitung.isian.hasil.harta', { almarhum: sebutan(kasus, mayit) });
const tidakBersamaan = () => [t('hitung.isian.hasil.bersamaan')];

/** Sebab "wafat lebih dulu" sudah tertulis di baris Keadaan, dan berlaku untuk semua harta. */
const tidakDariSemua = (kasus: Kasus, bersamaan: boolean): HasilHarta => ({
  harta: kasus.urutanWafat.length ? t('hitung.isian.hasil.semua_harta') : namaHarta(kasus, kasus.graf.idPewaris),
  status: 'tidak', teks: t('hitung.tidak_mendapat_bagian'), sebab: bersamaan ? tidakBersamaan() : [],
});

/** Yang wafat belakangan hanya bisa mewarisi harta almarhum sampai kejadian wafatnya sendiri. */
function hartaYangMungkin(kasus: Kasus, id: IdOrang): IdOrang[] {
  const kejadianKe = kasus.urutanWafat.findIndex(satu => orangDalamKejadian([satu]).includes(id));
  if (kejadianKe < 0) return daftarAlmarhum(kasus);
  return [kasus.graf.idPewaris, ...orangDalamKejadian(kasus.urutanWafat.slice(0, kejadianKe + 1))].filter(mayit => mayit !== id);
}

function hasilSatuHarta(kasus: Kasus, mayit: IdOrang, id: IdOrang): HasilHarta {
  const harta = namaHarta(kasus, mayit);
  // [R12-6]
  if (kelompokBersama(kasus, mayit, id)) return { harta, status: 'tidak', teks: t('hitung.tidak_mendapat_bagian'), sebab: tidakBersamaan() };
  const pembagian = bagiHarta(kasus, mayit);
  if (!pembagian) return belumTerhitung(kasus, mayit, harta);
  const dapat = pembagian.penerima.has(id);
  const lengkap = kartuLengkap(kasus, mayit);
  const teks = dapat ? (lengkap ? t('hitung.isian.hasil.mendapat') : t('hitung.isian.hasil.sementara_mendapat'))
    : (lengkap ? t('hitung.tidak_mendapat_bagian') : t('hitung.isian.hasil.sementara_tidak'));
  if (!dapat) return { harta, status: 'tidak', teks, sebab: sebabTidakDapat(kasus, mayit, pembagian.statusOrang[id]) };
  return { harta, status: 'ya', teks, sebab: daftarAlmarhum(kasus).includes(id) ? [t('hitung.isian.hasil.diteruskan')] : [] };
}

/** Yang belum terjawab di keluarga `mayit`; kalau di sana sudah lengkap, di seluruh kasus. */
function belumTerhitung(kasus: Kasus, mayit: IdOrang, harta: string): HasilHarta {
  const belum = daftarKartu(kasus).flatMap(kartu => kartu.daftar.filter(p => p.kurang !== null).map(() => kartu.milik));
  const jumlah = belum.filter(milik => milik === mayit).length || belum.length;
  return jumlah
    ? { harta, status: 'belum', teks: t('hitung.isian.hasil.dihitung_nanti'), sebab: [t('hitung.isian.hasil.tinggal', { jumlah })] }
    : { harta, status: 'belum', teks: t('hitung.isian.hasil.belum_bisa'), sebab: [t('hitung.isian.hasil.belum_pasti')] };
}

const SEBAB_MANI: Partial<Record<string, (almarhum: string) => string>> = {
  ikhtilafDin: almarhum => t('hitung.isian.hasil.beda_agama', { almarhum }),
  qatl: almarhum => t('hitung.isian.hasil.penyebab', { almarhum }),
};

function sebabTidakDapat(kasus: Kasus, mayit: IdOrang, status: StatusOrang | undefined): Teks {
  switch (status?.jenis) {
    case 'mahjub': return [t('hitung.isian.hasil.terhalang'), ...status.oleh.flatMap((orang, nomor) => (nomor ? [', ', { orang }] : [{ orang }]))];
    case 'mamnu': {
      const kalimat = SEBAB_MANI[status.mani]?.(sebutan(kasus, mayit));
      return kalimat ? tandaiAkhir(kasus, kalimat, [mayit]) : [];
    }
    case 'ahliWaris': return [t('hitung.isian.hasil.habis')];
    default: return [t('hitung.isian.hasil.bukan'), { orang: mayit }];
  }
}
