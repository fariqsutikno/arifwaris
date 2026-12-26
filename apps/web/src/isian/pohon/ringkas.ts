// Pohon kecil: kelompok orang dilipat jadi satu kotak, bertahap dari yang paling jauh dari almarhum, hanya sampai pohonnya muat.
// Yang punya harta sendiri dan yang mendapat bagian tidak pernah dilipat, begitu juga penyambung garisnya [Pemilik].
import type { GrafKeluarga, IdOrang, Orang } from '@waris/engine';
import { hitungGenerasi } from '../../hasil/tataLetak';
import { t } from '../../terjemah';

export interface Lipatan { sebutan: string; isi: IdOrang[] }
export interface GrafRingkas { graf: GrafKeluarga; lipatan: Map<IdOrang, Lipatan> }
const AWALAN_RINGKAS = 'RINGKAS:';
const ISTRI_TANPA_LIPAT = 2;
const ANAK_TANPA_LIPAT = 4;

interface Kelompok { id: string; sebutan: (n: number) => string; isi: IdOrang[];
  /** Yang disebut jumlahnya di kotak, kalau tidak semua isinya. */
  dihitung?: IdOrang[]; induk?: Pick<Orang, 'idAyah' | 'idIbu'>; menikahDengan?: IdOrang;
  /** Kotaknya menggantikan orang tua yang dilipat, jadi anak mereka tetap tersambung. */
  jadiOrangTua?: boolean }

function lipat({ graf, lipatan }: GrafRingkas, { id, sebutan, isi, dihitung, induk = {}, menikahDengan, jadiOrangTua = !!menikahDengan }: Kelompok): GrafRingkas {
  const kotak = `${AWALAN_RINGKAS}${id}`;
  const hilang = new Set(isi);
  // Lipatan yang ikut terlipat dilebur, supaya jumlahnya tetap jumlah orang.
  const semuaIsi = isi.flatMap(satu => lipatan.get(satu)?.isi ?? [satu]);
  const alihkan = (orangTua?: IdOrang) => (orangTua && hilang.has(orangTua) ? (jadiOrangTua ? kotak : undefined) : orangTua);
  const orang: Record<IdOrang, Orang> = {};
  for (const { idAyah, idIbu, ...inti } of Object.values(graf.orang)) {
    if (hilang.has(inti.id)) continue;
    const [ayah, ibu] = [alihkan(idAyah), alihkan(idIbu)];
    orang[inti.id] = { ...inti, ...(ayah ? { idAyah: ayah } : {}), ...(ibu && ibu !== ayah ? { idIbu: ibu } : {}) };
  }
  const ada = (satu?: IdOrang) => !!satu && !!orang[satu];
  orang[kotak] = { id: kotak, jenisKelamin: 'P', statusHidup: 'hidup', agama: 'islam', ...(ada(induk.idAyah) ? { idAyah: induk.idAyah! } : {}), ...(ada(induk.idIbu) ? { idIbu: induk.idIbu! } : {}) };
  const pernikahan = graf.pernikahan.filter(n => orang[n.idSuami] && orang[n.idIstri]);
  return {
    graf: { ...graf, orang, pernikahan: menikahDengan ? [...pernikahan, { idSuami: menikahDengan, idIstri: kotak, status: 'utuh' }] : pernikahan },
    lipatan: new Map([...[...lipatan].filter(([satu]) => !hilang.has(satu)), [kotak, { sebutan: sebutan(dihitung?.filter(satu => semuaIsi.includes(satu)).length || semuaIsi.length), isi: semuaIsi }]]),
  };
}

/** Urutan pelipatan: saudara dan kerabat jauh, cucu, kakek-nenek ke atas, istri, lalu anak. Ayah dan ibu almarhum tidak pernah dilipat. */
const TAHAP: Array<(graf: GrafKeluarga, lipatan: Map<IdOrang, Lipatan>) => Kelompok[]> = [
  graf => {
    const { langsung, saudara, garisSaudara } = kerabatDekat(graf);
    const pewaris = graf.orang[graf.idPewaris]!;
    const jauh = Object.keys(graf.orang).filter(id => !langsung.has(id) && !garisSaudara.includes(id));
    const anakLangsung = jauh.map(id => graf.orang[id]!).filter(o => [o.idAyah, o.idIbu].some(satu => satu && langsung.has(satu)));
    return [
      { id: 'SAUDARA', sebutan: n => t('hitung.isian.pohon.saudara', { n }), isi: garisSaudara, dihitung: saudara, induk: pewaris },
      ...(anakLangsung.length ? [{ id: 'KERABAT', sebutan: (n: number) => t('hitung.isian.pohon.kerabat_lain', { n }), isi: jauh, induk: anakLangsung[0]! }] : []),
    ];
  },
  graf => anakPewaris(graf).map(anak => {
    const isi = kerabatDekat(graf).keturunan(anak.id);
    const cucu = isi.map(id => graf.orang[id]!).filter(o => o.idAyah === anak.id || o.idIbu === anak.id);
    const istri = graf.pernikahan.filter(n => n.idSuami === anak.id).map(n => n.idIstri);
    // Anak beristri dua atau lebih: istri-istrinya ikut dilipat, supaya anaknya tetap satu kotak di daftar.
    if (istri.length > 1) return { id: `CUCU:${anak.id}`, sebutan: n => t('hitung.isian.pohon.istri_dan_cucu', { n }), isi: [...istri, ...isi], dihitung: [...istri, ...cucu.map(o => o.id)], induk: { idAyah: anak.id } };
    return { id: `CUCU:${anak.id}`, sebutan: n => t('hitung.isian.pohon.cucu', { n }), isi, dihitung: cucu.map(o => o.id), induk: indukBersama(cucu) };
  }),
  graf => {
    const { keturunan, langsung, garisSaudara, orangTua } = kerabatDekat(graf);
    return orangTua(graf.idPewaris).map(id => {
      const atas = new Set(orangTua(id));
      for (const satu of atas) for (const lain of orangTua(satu)) atas.add(lain);
      const samping = [...atas].flatMap(keturunan).filter(satu => !langsung.has(satu) && !garisSaudara.includes(satu));
      return { id: `ATAS:${id}`, sebutan: graf.orang[id]!.jenisKelamin === 'L' ? n => t('hitung.isian.pohon.kerabat_ayah', { n }) : n => t('hitung.isian.pohon.kerabat_ibu', { n }), isi: [...new Set([...atas, ...samping])], jadiOrangTua: true };
    });
  },
  graf => {
    const istri = graf.pernikahan.filter(n => n.idSuami === graf.idPewaris && !graf.orang[n.idIstri]!.idAyah && !graf.orang[n.idIstri]!.idIbu).map(n => n.idIstri);
    return istri.length > ISTRI_TANPA_LIPAT ? [{ id: 'ISTRI', sebutan: n => t('hitung.isian.pohon.istri', { n }), isi: istri, menikahDengan: graf.idPewaris }] : [];
  },
  graf => {
    const berkeluarga = (id: IdOrang) => graf.pernikahan.some(n => n.idSuami === id || n.idIstri === id) || Object.values(graf.orang).some(o => o.idAyah === id || o.idIbu === id);
    const anak = anakPewaris(graf).filter(o => !berkeluarga(o.id));
    return anak.length > ANAK_TANPA_LIPAT ? [{ id: 'ANAK', sebutan: n => t('hitung.isian.pohon.anak', { n }), isi: anak.map(o => o.id), induk: indukBersama(anak) }] : [];
  },
  (graf, lipatan) => {
    const anak = anakPewaris(graf);
    return [{ id: 'KETURUNAN', sebutan: n => t('hitung.isian.pohon.anak_dan_keluarganya', { n }), dihitung: anak.flatMap(o => lipatan.get(o.id)?.isi ?? [o.id]), isi: kerabatDekat(graf).keturunan(graf.idPewaris), induk: indukBersama(anak) }];
  },
];

/** Penghubung tidak dihitung: ia hanya ada untuk menyambung anaknya, jadi boleh hilang bersama anaknya. */
const banyakTerputus = (graf: GrafKeluarga) => {
  const tersambung = hitungGenerasi(graf);
  return Object.values(graf.orang).filter(o => !o.penghubung && !tersambung.has(o.id)).length;
};

/** `ids` beserta orang yang menyambungnya ke almarhum: leluhur mereka sampai bertemu garis atas almarhum, lalu garis itu turun. */
function besertaPenyambung(graf: GrafKeluarga, ids: IdOrang[]): Set<IdOrang> {
  const orangTua = (id: IdOrang) => [graf.orang[id]?.idAyah, graf.orang[id]?.idIbu].filter((satu): satu is IdOrang => !!satu && !!graf.orang[satu]);
  /** Jarak ke atas dari almarhum: 0 dia sendiri, 1 ayah ibunya, dan seterusnya. */
  const jarak = new Map<IdOrang, number>([[graf.idPewaris, 0]]);
  for (const [id, n] of jarak) for (const atas of orangTua(id)) jarak.set(atas, n + 1);
  const hasil = new Set(ids);
  let teratas = 0;
  for (const id of hasil) {
    const n = jarak.get(id);
    if (n !== undefined) { teratas = Math.max(teratas, n); continue; }
    const atas = orangTua(id);
    // Tanpa orang tua di pohon, ia tersambung lewat pernikahannya.
    for (const satu of atas.length ? atas : graf.pernikahan.flatMap(nk => (nk.idSuami === id ? [nk.idIstri] : nk.idIstri === id ? [nk.idSuami] : []))) if (graf.orang[satu]) hasil.add(satu);
  }
  for (const [id, n] of jarak) if (n <= teratas) hasil.add(id);
  return hasil;
}

/** Yang bertahan dikeluarkan dari kelompok; sisanya digantung pada orang tuanya yang masih tampil. */
function tanpaYangBertahan(graf: GrafKeluarga, kelompok: Kelompok, bertahan: ReadonlySet<IdOrang>): Kelompok {
  const isi = kelompok.isi.filter(id => !bertahan.has(id));
  if (isi.length === kelompok.isi.length) return kelompok;
  const dilipat = new Set(isi);
  // Garis ke orang yang masih tampil: orang tua yang ikut dilipat tidak dihitung.
  const masihTampil = (atas?: IdOrang) => (atas && !dilipat.has(atas) ? atas : undefined);
  const teratas = isi.map(id => graf.orang[id]!).map(o => ({ ...o, idAyah: masihTampil(o.idAyah), idIbu: masihTampil(o.idIbu) }) as Orang)
    .filter(o => o.idAyah || o.idIbu);
  const induk = indukBersama(teratas);
  return { ...kelompok, isi, induk };
}

/** Cucu dari anak X sedang dibuka: X sendiri tidak boleh ikut terlipat. */
const anggotaKotak = (kotak: IdOrang, isi: IdOrang[]) => kotak.startsWith(`${AWALAN_RINGKAS}CUCU:`) && isi.includes(kotak.slice(`${AWALAN_RINGKAS}CUCU:`.length));

const anakPewaris = (graf: GrafKeluarga) => Object.values(graf.orang).filter(o => o.idAyah === graf.idPewaris || o.idIbu === graf.idPewaris);

/** Orang tua yang sama untuk semua anak dalam kotak. Slot yang berbeda-beda dibuang, supaya kotak tidak digantung di ayah salah satu anak saja. */
function indukBersama(anak: Orang[]): Pick<Orang, 'idAyah' | 'idIbu'> {
  if (!anak.length) return {};
  const bersama = (slot: 'idAyah' | 'idIbu') => (anak.every(o => o[slot] === anak[0]![slot]) ? anak[0]![slot] : undefined);
  const [idAyah, idIbu] = [bersama('idAyah'), bersama('idIbu')];
  return { ...(idAyah ? { idAyah } : {}), ...(idIbu ? { idIbu } : {}) };
}

function kerabatDekat(graf: GrafKeluarga) {
  const semua = Object.values(graf.orang);
  const pasangan = (id: IdOrang) => graf.pernikahan.flatMap(n => (n.idSuami === id ? [n.idIstri] : n.idIstri === id ? [n.idSuami] : []));
  /** Keturunan beserta pasangan mereka, tanpa orangnya sendiri dan tanpa pasangannya sendiri. */
  const keturunan = (id: IdOrang): IdOrang[] => [...new Set(semua.filter(o => o.idAyah === id || o.idIbu === id).flatMap(o => [o.id, ...pasangan(o.id), ...keturunan(o.id)]))];
  const langsung = new Set<IdOrang>([graf.idPewaris]);
  const orangTua = (id: IdOrang) => [graf.orang[id]!.idAyah, graf.orang[id]!.idIbu].filter((satu): satu is IdOrang => !!satu && !!graf.orang[satu]);
  for (const id of langsung) for (const satu of orangTua(id)) langsung.add(satu);
  for (const id of [...pasangan(graf.idPewaris), ...keturunan(graf.idPewaris)]) langsung.add(id);
  const pewaris = graf.orang[graf.idPewaris]!;
  const saudara = semua.filter(o => o.id !== graf.idPewaris && ((!!pewaris.idAyah && o.idAyah === pewaris.idAyah) || (!!pewaris.idIbu && o.idIbu === pewaris.idIbu))).map(o => o.id);
  return { keturunan, langsung, orangTua, saudara, garisSaudara: [...new Set(saudara.flatMap(id => [id, ...pasangan(id), ...keturunan(id)]))] };
}

/** `dibuka` = kotak yang sengaja ditampilkan pengguna; kelompok lain tetap dilipat supaya yang dibuka tidak tenggelam. */
export function ringkaskanSampaiMuat(graf: GrafKeluarga, muat: (graf: GrafKeluarga, lipatan: Map<IdOrang, Lipatan>) => boolean, jangan: (id: IdOrang) => boolean, dibuka: ReadonlySet<IdOrang> = new Set()): GrafRingkas {
  const bertahan = besertaPenyambung(graf, Object.keys(graf.orang).filter(jangan));
  let kini: GrafRingkas = { graf, lipatan: new Map() };
  for (const kelompok of TAHAP) {
    if (muat(kini.graf, kini.lipatan)) break;
    // Satu orang tidak dilipat: kotaknya sama besar, tetapi namanya hilang.
    for (const satu of kelompok(kini.graf, kini.lipatan)) {
      const memuatYangDibuka = [...dibuka].some(id => id === `${AWALAN_RINGKAS}${satu.id}` || anggotaKotak(id, satu.isi));
      const sisa = tanpaYangBertahan(kini.graf, satu, bertahan);
      if (sisa.isi.length < 2 || memuatYangDibuka) continue;
      const dilipat = lipat(kini, sisa);
      // Kalau ada yang jadi tidak tergambar (kotaknya atau orang lain terputus dari almarhum), kelompok ini dibiarkan terbuka.
      if (banyakTerputus(dilipat.graf) <= banyakTerputus(kini.graf)) kini = dilipat;
    }
  }
  return kini;
}
