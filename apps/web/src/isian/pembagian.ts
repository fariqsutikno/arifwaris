// Bagian tiap orang per harta. Menerima Kasus + orang; menyerahkan, untuk tiap almarhum, dapat atau tidak beserta alasannya.
// Angka dan alasan dibaca dari engine (saham, statusOrang), tidak ditebak di sini.

import {
  ATURAN, hitungDzawilArham, metodeGharqa, orangDalamKejadian, terapkanMawani, turunkanPeran,
  type IdOrang, type InputEngine, type KejadianWafat, type StatusOrang,
} from '@waris/engine';
import { adaBelumPasti, keInputEngine } from '@waris/latihan';
import type { Kasus } from '../kasus';
import { berhartaBersamaan, daftarAlmarhum, daftarPemilikHarta, keadaanOrang, sekali } from '../keadaanDasar';
import { t } from '../terjemah';
import { sudahWafatSaat } from './kerabat';
import { daftarKartu } from './pertanyaan';
import { sebutan, tandaiAkhir, type Teks } from './sebutan';
import { saatWafat } from './siapaDitanya';
import { kelompokBersama } from './waktuWafat';

export interface HasilHarta { harta: string; status: 'ya' | 'tidak' | 'belum'; teks: string; sebab: Teks }

type Penghalang = 'lahirBertentangan' | 'belumPasti' | 'belumDidukung' | 'urutanTerlupa' | 'salingMewarisi';
/** `tanpaAhliWaris` = harta ke baitul mal; `statusOrang` tetap memuat penghalang tiap orang. */
type Pembagian = { penerima: Set<IdOrang>; statusOrang: Record<IdOrang, StatusOrang>; tanpaAhliWaris?: true } | { penghalang: Penghalang };

/** Selama kartunya belum lengkap, yang belum mendapat bagian bisa saja nanti mendapat. */
export const kartuLengkap = (kasus: Kasus, mayit: IdOrang): boolean =>
  !!daftarKartu(kasus).find(kartu => kartu.milik === mayit)?.daftar.every(p => p.kurang === null);

/** Yang menerima harta `mayit`; null = belum bisa dihitung. */
export function penerimaHarta(kasus: Kasus, mayit: IdOrang): Set<IdOrang> | null {
  const pembagian = bagiHarta(kasus, mayit);
  return 'penghalang' in pembagian ? null : pembagian.penerima;
}

/** Pembagian harta `mayit` saja, termasuk untuk yang wafat belakangan. Disimpan per kasus: dipakai semua orang. */
const bagiHarta = sekali((kasus: Kasus, mayit): Pembagian => {
  if (lahirBertentangan(kasus)) return { penghalang: 'lahirBertentangan' };
  const gharqa = penghalangGharqa(kasus, mayit);
  if (gharqa) return { penghalang: gharqa };
  if (kasus.belumDiisi?.length) return { penghalang: 'belumPasti' };
  // [R12-6] yang wafat bersamaan dengan `mayit` sudah tidak ada saat hartanya dibagi.
  const saatItu = tanpaYangBelumDikandung(saatWafat(kasus, mayit), kasus, mayit);
  // Engine satu harta menganggap yang belum pasti bukan ahli waris, jadi jawabannya tidak boleh dipakai [R13-6].
  if (adaBelumPasti(saatItu) || Object.values(saatItu.graf.orang).some(o => !o.penghubung && o.statusHidup === 'tidakDiketahui')) return { penghalang: 'belumPasti' };
  const input = keInputEngine(saatItu);
  const hasil = hitungDzawilArham(input);
  if (hasil.status === 'PERLU_INPUT') return { penghalang: 'belumPasti' };
  if (hasil.status === 'TIDAK_DIDUKUNG') {
    // Kode, bukan refs: [R02-1] juga muncul sebagai "belum dikaji untuk madzhab ini".
    if (hasil.kode !== 'TANPA_AHLI_WARIS') return { penghalang: 'belumDidukung' };
    // Selama kartunya belum lengkap, "tidak ada yang menerima" bukan hasil: ahli warisnya belum ditanyakan.
    return kartuLengkap(kasus, mayit) ? keBaitulMal(input) : { penghalang: 'belumPasti' };
  }
  const penerima = hasil.tabel.baris.flatMap(baris => Object.entries(baris.perOrang)).filter(([, o]) => o.saham > 0n).map(([id]) => id);
  return penerima.length || kartuLengkap(kasus, mayit) ? { penerima: new Set(penerima), statusOrang: hasil.statusOrang } : { penghalang: 'belumPasti' };
});

function keBaitulMal({ graf, konfigurasi, ruleset, penyebabWafat }: InputEngine): Pembagian {
  const { daftarPeran } = turunkanPeran(graf, konfigurasi, ATURAN[ruleset]);
  return { penerima: new Set(), statusOrang: terapkanMawani(graf, daftarPeran, ruleset, penyebabWafat).statusOrang, tanpaAhliWaris: true };
}

/**
 * Kelompok yang tidak dibagi terpisah (tilad [R13-19], atau ditahan per urutan [R13-10]) mengubah harta anggotanya,
 * jadi tidak boleh dihitung satu per satu. Yang ditolak engine seluruhnya menahan semua harta.
 */
function penghalangGharqa(kasus: Kasus, mayit: IdOrang): Penghalang | null {
  if (!kasus.gharqa && !kasus.urutanWafat.some(satu => typeof satu === 'object')) return null;
  const { ruleset } = keInputEngine(kasus);
  const metode = (kelompok: Exclude<KejadianWafat, IdOrang>) => metodeGharqa(ruleset, kelompok.keadaan).metode;
  const { gharqa } = kasus;
  const pertama = gharqa && metode(gharqa);
  const rantai = kasus.urutanWafat.filter(satu => typeof satu === 'object');
  // Sama dengan penolakan hitungGharqa dan hitungMunasakhat.
  if (rantai.some(satu => metode(satu) === 'skenario') || (pertama === 'tilad' && kasus.urutanWafat.length)
    || (gharqa && Object.keys(kasus.dikandungSetelahWafat ?? {}).length)) return 'belumDidukung';
  const kelompok = [...(gharqa ? [gharqa] : []), ...rantai].find(satu => satu.anggota.includes(mayit) && metode(satu) !== 'terpisah');
  if (!kelompok) return null;
  return metode(kelompok) === 'skenario' ? 'urutanTerlupa' : 'salingMewarisi';
}

/** [R13-1] Yang baru dikandung sesudah seorang almarhum wafat tidak ada saat hartanya dan harta sebelumnya dibagi. */
const belumDikandung = (kasus: Kasus, mayit: IdOrang): IdOrang[] =>
  Object.entries(kasus.dikandungSetelahWafat ?? {}).filter(([, acuan]) => sudahWafatSaat(kasus, acuan).has(mayit)).map(([id]) => id);

/** [R13-1] Yang sudah pasti tidak mendapat harta `mayit` meski belum terhitung, sama dengan urutan periksa hasilSatuHarta. */
export const belumAdaSaatWafat = (kasus: Kasus, mayit: IdOrang): IdOrang[] =>
  lahirBertentangan(kasus) || penghalangGharqa(kasus, mayit) ? [] : belumDikandung(kasus, mayit);

/** [R13-1] Tercatat dikandung sesudah seorang almarhum wafat, padahal wafatnya sendiri tidak sesudah itu. */
const lahirBertentangan = (kasus: Kasus): [anak: IdOrang, almarhum: IdOrang] | undefined =>
  Object.entries(kasus.dikandungSetelahWafat ?? {}).find(([anak, almarhum]) => sudahWafatSaat(kasus, almarhum).has(anak));

function tanpaYangBelumDikandung(saatItu: Kasus, kasus: Kasus, mayit: IdOrang): Kasus {
  const belum = new Set(belumDikandung(kasus, mayit));
  if (!belum.size) return saatItu;
  const orang = Object.fromEntries(Object.entries(saatItu.graf.orang).filter(([id]) => !belum.has(id)));
  return { ...saatItu, graf: { ...saatItu.graf, orang } };
}

/** Bagi tiap harta: orang ini mendapat bagian atau tidak, dan kenapa. Kosong = tidak ada yang perlu dikatakan. */
export function hasilTiapHarta(kasus: Kasus, id: IdOrang): HasilHarta[] {
  const orang = kasus.graf.orang[id];
  if (!orang || id === kasus.graf.idPewaris || orang.penghubung || kasus.belumDiisi?.includes(id)) return [];
  if (keadaanOrang(kasus, id) === 'wafatSebelum') return [tidakDariSemua(kasus)];
  return hartaYangMungkin(kasus, id).map(mayit => hasilSatuHarta(kasus, mayit, id));
}

const namaHarta = (kasus: Kasus, mayit: IdOrang) => t('hitung.isian.hasil.harta', { almarhum: sebutan(kasus, mayit) });

/** Sebab "wafat lebih dulu" sudah tertulis di baris Keadaan, dan berlaku untuk semua harta. */
const tidakDariSemua = (kasus: Kasus): HasilHarta => ({
  harta: kasus.urutanWafat.length ? t('hitung.isian.hasil.semua_harta') : namaHarta(kasus, kasus.graf.idPewaris),
  status: 'tidak', teks: t('hitung.tidak_mendapat_bagian'), sebab: [],
});

/** Yang wafat belakangan hanya bisa mewarisi harta almarhum sampai kejadian wafatnya sendiri. */
function hartaYangMungkin(kasus: Kasus, id: IdOrang): IdOrang[] {
  const kejadianKe = kasus.urutanWafat.findIndex(satu => orangDalamKejadian([satu]).includes(id));
  const mungkin = kejadianKe < 0 ? daftarPemilikHarta(kasus)
    : [kasus.graf.idPewaris, ...berhartaBersamaan(kasus), ...orangDalamKejadian(kasus.urutanWafat.slice(0, kejadianKe + 1))];
  return mungkin.filter(mayit => mayit !== id);
}

function hasilSatuHarta(kasus: Kasus, mayit: IdOrang, id: IdOrang): HasilHarta {
  const harta = namaHarta(kasus, mayit);
  const tidak = (sebab: Teks, teks = t('hitung.tidak_mendapat_bagian')): HasilHarta => ({ harta, status: 'tidak', teks, sebab });
  const pembagian = bagiHarta(kasus, mayit);
  const gharqa = 'penghalang' in pembagian && penghalangGharqa(kasus, mayit);
  if (gharqa) return belumBisa(kasus, harta, gharqa);
  if (lahirBertentangan(kasus)) return belumBisa(kasus, harta, 'lahirBertentangan');
  // [R12-6]
  if (kelompokBersama(kasus, mayit, id)) return tidak([t('hitung.isian.hasil.bersamaan')]);
  // Anggota kelompok almarhum pertama, terhadap harta yang wafat belakangan.
  if (keadaanOrang(kasus, id) === 'bersamaan') return tidak(kalimatTentang(kasus, t('hitung.isian.jelas.wafat_sebelum', { almarhum: sebutan(kasus, mayit) }), mayit));
  if (belumDikandung(kasus, mayit).includes(id)) return tidak(kalimatTentang(kasus, t('hitung.isian.hasil.belum_dikandung', { almarhum: sebutan(kasus, mayit) }), mayit));
  if ('penghalang' in pembagian) return belumTerhitung(kasus, mayit, harta, pembagian.penghalang);
  const dapat = pembagian.penerima.has(id);
  const lengkap = kartuLengkap(kasus, mayit);
  if (!dapat) return tidak(sebabTidakDapat(kasus, mayit, pembagian, id), lengkap ? t('hitung.tidak_mendapat_bagian') : t('hitung.isian.hasil.sementara_tidak'));
  return { harta, status: 'ya', teks: lengkap ? t('hitung.isian.hasil.mendapat') : t('hitung.isian.hasil.sementara_mendapat'),
    sebab: daftarAlmarhum(kasus).includes(id) ? [t('hitung.isian.hasil.diteruskan')] : [] };
}

const kalimatTentang = (kasus: Kasus, kalimat: string, mayit: IdOrang): Teks => tandaiAkhir(kasus, kalimat, [mayit]);

const SEBAB_BELUM: Record<Penghalang, (kasus: Kasus) => string> = {
  lahirBertentangan: kasus => {
    const [anak, almarhum] = lahirBertentangan(kasus)!.map(orang => sebutan(kasus, orang));
    return t('hitung.isian.hasil.lahir_bertentangan', { anak: anak!, almarhum: almarhum! });
  },
  belumPasti: () => t('hitung.isian.hasil.belum_pasti'), belumDidukung: () => t('hitung.isian.hasil.belum_didukung'),
  urutanTerlupa: () => t('hitung.isian.hasil.urutan_terlupa'), salingMewarisi: () => t('hitung.isian.hasil.saling_mewarisi'),
};
const belumBisa = (kasus: Kasus, harta: string, penghalang: Penghalang): HasilHarta =>
  ({ harta, status: 'belum', teks: t('hitung.isian.hasil.belum_bisa'), sebab: [SEBAB_BELUM[penghalang](kasus)] });

/** Yang belum terjawab di keluarga `mayit`; kalau di sana sudah lengkap, di seluruh kasus. */
function belumTerhitung(kasus: Kasus, mayit: IdOrang, harta: string, penghalang: Penghalang): HasilHarta {
  const belum = daftarKartu(kasus).flatMap(kartu => kartu.daftar.filter(p => p.kurang !== null).map(() => kartu.milik));
  const jumlah = belum.filter(milik => milik === mayit).length || belum.length;
  return jumlah
    ? { harta, status: 'belum', teks: t('hitung.isian.hasil.dihitung_nanti'), sebab: [t('hitung.isian.hasil.tinggal', { jumlah })] }
    : belumBisa(kasus, harta, penghalang);
}

const SEBAB_MANI: Partial<Record<string, (almarhum: string) => string>> = {
  ikhtilafDin: almarhum => t('hitung.isian.hasil.beda_agama', { almarhum }),
  qatl: almarhum => t('hitung.isian.hasil.penyebab', { almarhum }),
};

function sebabTidakDapat(kasus: Kasus, mayit: IdOrang, { statusOrang, tanpaAhliWaris }: Extract<Pembagian, { penerima: unknown }>, id: IdOrang): Teks {
  const status = statusOrang[id];
  switch (status?.jenis) {
    case 'mahjub': return [t('hitung.isian.hasil.terhalang'), ...status.oleh.flatMap((orang, nomor) => (nomor ? [', ', { orang }] : [{ orang }]))];
    case 'mamnu': {
      const kalimat = SEBAB_MANI[status.mani]?.(sebutan(kasus, mayit));
      return kalimat ? kalimatTentang(kasus, kalimat, mayit) : [];
    }
    case 'ahliWaris': return [t('hitung.isian.hasil.habis')];
    default:
      // Dzawil arham tidak sampai ke pemeriksaan mani' di statusOrang; penyebab wafat tetap sebabnya [R02-9].
      if (status?.jenis === 'bukanAhliWaris' && status.alasan === 'dzawil arham' && kasus.penyebabWafat?.[mayit]?.includes(id)) {
        return kalimatTentang(kasus, SEBAB_MANI.qatl!(sebutan(kasus, mayit)), mayit);
      }
      return tanpaAhliWaris ? [t('hitung.isian.hasil.baitul_mal')] : [t('hitung.isian.hasil.bukan'), { orang: mayit }];
  }
}
