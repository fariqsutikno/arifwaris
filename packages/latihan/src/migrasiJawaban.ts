// Jawaban isian lama (versi 1–4: per kelompok, hamil, urutan yang ditunda) → `jawaban` per pertanyaan. Menerima Kasus
// yang baru dibaca beserta jawaban lamanya; menyerahkan Kasus dengan orang yang sama. Satu-satunya perubahan yang dibaca engine: urutan
// "bersamaan atau tidak tahu" menjadi kelompok [R13-10].

import { orangDalamKejadian, type IdOrang, type KejadianWafat } from '@waris/engine';
import { daftarPeranDari } from './grafAhliWaris.js';
import type { Kasus, TanggalKira } from './kasus.js';

export const KELOMPOK = ['pasangan', 'anak', 'orangTua', 'kakekNenek', 'saudara', 'jauh', 'saudaraKakek', 'anakBersama', 'halLain', 'dzawilArham'] as const;
export type Kelompok = typeof KELOMPOK[number];
/** Kelompok yang ikut tercakup checklist ahli waris; dzawil arham tidak pernah ada di sana, jadi tidak boleh dianggap sudah dijawab. */
export const KELOMPOK_CHECKLIST: readonly Kelompok[] = KELOMPOK.filter(kelompok => kelompok !== 'dzawilArham');

/** Jawaban isian lama (versi 1–4). Tidak disimpan lagi: dibaca sekali lalu diubah menjadi `jawaban`. */
export interface IsianLama {
  kelompokDijawab?: Record<IdOrang, Kelompok[]>;
  hamilDijawab?: IdOrang[];
  urutanDijawab?: IdOrang[];
  urutanDitunda?: Array<{ a: IdOrang; b: IdOrang; bersamaan: boolean }>;
}

/**
 * Di `jawaban`: kasusnya tidak diisi lewat pertanyaan (berkas versi 1–4, contoh, soal), jadi Hasil tidak menagih kelengkapan.
 * Dilepas begitu jawabannya diubah di layar Keluarga. `susunan` = susunan cepat: Ayah dan Ibu yang belum disebut tetap ditanya.
 */
export const TANDA_DARI_LUAR = 'dariLuar';
/** Di `jawaban`, bersama `dariLuar`: isian lamanya berhenti di tengah, jadi kasusnya tetap dianggap belum lengkap. */
export const TANDA_BELUM_LENGKAP = 'belumLengkap';
/** Di `jawaban`: isian lama sudah menanyakan kakek-nenek si mayit; jawaban itu tidak punya pertanyaan padanan di `jawaban`. */
export const TANDA_KAKEK_NENEK_DIJAWAB = 'kakekNenekDijawab';

const PERAN_KELOMPOK: Partial<Record<Kelompok, RegExp>> = {
  saudara: /^SAUDAR/, jauh: /^(KEPONAKAN|PAMAN|SEPUPU)/, dzawilArham: /^DZAWIL_ARHAM/,
};
const yaTidak = (ada: boolean): string => (ada ? 'ya' : 'tidak');

export function migrasiJawaban(kasus: Kasus, lama: IsianLama, urutanSudahPasti: boolean): Kasus {
  const urutanWafat = gabungYangBersamaan(kasus, lama);
  const jawaban = {
    ...jawabanKelompok(kasus, lama),
    ...jawabanHamil(kasus, lama),
    ...jawabanUrutan(kasus, lama, urutanWafat, urutanSudahPasti),
    [TANDA_DARI_LUAR]: 'ya',
    ...(adaKelompokWajibTerlewat(kasus, lama) && { [TANDA_BELUM_LENGKAP]: 'ya' }),
    ...(lama.kelompokDijawab?.[kasus.graf.idPewaris]?.includes('kakekNenek') && { [TANDA_KAKEK_NENEK_DIJAWAB]: 'ya' }),
  };
  return { ...kasus, urutanWafat, jawaban };
}

/**
 * Kelompok yang menurut isian versi 4 selalu ditanya untuk tiap almarhum. Yang bersyarat (kakek-nenek, saudara, kerabat jauh)
 * perlu uji hipotetis, jadi diperiksa di aplikasi.
 */
function adaKelompokWajibTerlewat(kasus: Kasus, lama: IsianLama): boolean {
  const { idPewaris, orang, pernikahan } = kasus.graf;
  const pasanganDari = (id: IdOrang) => pernikahan.flatMap(n => (n.idSuami === id ? [n.idIstri] : n.idIstri === id ? [n.idSuami] : []));
  const almarhum = [idPewaris, ...orangDalamKejadian(kasus.urutanWafat)];
  const wajib = (milik: IdOrang): Kelompok[] => {
    if (milik === idPewaris) return ['pasangan', 'anak', 'orangTua', 'halLain'];
    if (pasanganDari(idPewaris).includes(milik)) return ['anakBersama', 'orangTua', 'halLain'];
    // Ibu yang ayah si mayit (masih hidup) satu-satunya suaminya tidak ditanya pasangan lagi.
    const ayah = orang[idPewaris]?.idAyah;
    const suamiDiketahui = orang[idPewaris]?.idIbu === milik && !!ayah && orang[ayah]?.statusHidup === 'hidup' && !almarhum.includes(ayah) && pasanganDari(milik).join() === ayah;
    return suamiDiketahui ? ['anak', 'halLain'] : ['pasangan', 'anak', 'halLain'];
  };
  return almarhum.some(milik => wajib(milik).some(k => !lama.kelompokDijawab?.[milik]?.includes(k)));
}

/** Kelompok yang sudah dijawab ("Tidak" juga jawaban). Orang tua, kakek, dan nenek terbaca dari graf. */
function jawabanKelompok(kasus: Kasus, lama: IsianLama): Record<string, string> {
  return Object.fromEntries(Object.entries(lama.kelompokDijawab ?? {}).flatMap(([milik, daftar]) =>
    daftar.flatMap(kelompok => jawabanSatuKelompok(kasus, milik, kelompok))));
}

function jawabanSatuKelompok(kasus: Kasus, milik: IdOrang, kelompok: Kelompok): Array<[string, string]> {
  const { orang, pernikahan } = kasus.graf;
  const nyata = Object.values(orang).filter(satu => !satu.penghubung);
  const peran = daftarPeranDari(kasus.graf, milik);
  const id = `${kelompok}:${milik}`;
  const pasangan = pernikahan.flatMap(n => (n.idSuami === milik ? [n.idIstri] : n.idIstri === milik ? [n.idSuami] : []));
  const anakKandung = (ortu: IdOrang) => nyata.filter(satu => satu.statusHidup !== 'dalamKandungan' && (satu.idAyah === ortu || satu.idIbu === ortu));
  switch (kelompok) {
    case 'pasangan': return [[id, yaTidak(pasangan.length > 0)]];
    case 'anak': return [[id, yaTidak(anakKandung(milik).length > 0)]];
    case 'anakBersama': return pasangan.flatMap(anakKandung)
      .map((anak): [string, string] => [`anakSiapa:${milik}:${anak.id}`, yaTidak(anak.idAyah === milik || anak.idIbu === milik)]);
    case 'halLain': {
      const bedaAgama = nyata.some(satu => satu.statusHidup !== 'wafat' && !!peran[satu.id] && satu.agama !== 'islam');
      const agama: [string, string] = [`agama:${milik}`, yaTidak(!bedaAgama)];
      // [R02-8] Tanda lama dibuat untuk almarhum pertama. Bila yang ditandai juga kerabat almarhum ini, penyebab wafatnya belum pernah dijawab.
      const { idPewaris } = kasus.graf;
      const belumPernahDitanya = milik !== idPewaris && !!kasus.penyebabDipindah && !!kasus.penyebabWafat?.[idPewaris]?.some(id => peran[id]);
      return belumPernahDitanya ? [agama] : [agama, [`sebab:${milik}`, kasus.penyebabWafat?.[milik]?.length ? 'ada' : 'tidak']];
    }
    default: {
      const pola = PERAN_KELOMPOK[kelompok];
      return pola ? [[id, yaTidak(nyata.some(satu => pola.test(peran[satu.id]?.kunci ?? '')))]] : [];
    }
  }
}

/** [R13-1] Calon ibu yang sudah ditanya, untuk tiap almarhum selain dirinya. */
function jawabanHamil(kasus: Kasus, lama: IsianLama): Record<string, string> {
  const almarhum = [kasus.graf.idPewaris, ...orangDalamKejadian(kasus.urutanWafat)];
  const janinDari = (idIbu: IdOrang) => Object.values(kasus.graf.orang).find(o => o.statusHidup === 'dalamKandungan' && o.idIbu === idIbu);
  const sudahDikandung = (janin: IdOrang, milik: IdOrang) =>
    almarhum.indexOf(milik) > almarhum.indexOf(kasus.dikandungSetelahWafat?.[janin] ?? '');
  return Object.fromEntries((lama.hamilDijawab ?? []).flatMap(idIbu => {
    const janin = janinDari(idIbu);
    return almarhum.filter(milik => milik !== idIbu).map(milik => [`hamil:${milik}:${idIbu}`, yaTidak(!!janin && sudahDikandung(janin.id, milik))]);
  }));
}

/** Urutan yang ditunda dengan "bersamaan atau tidak tahu" menjadi satu kejadian; yang sekadar ditunda tidak dicatat, supaya ditanya lagi. */
function gabungYangBersamaan(kasus: Kasus, lama: IsianLama): KejadianWafat[] {
  const urutanWafat: KejadianWafat[] = [...kasus.urutanWafat];
  for (const hal of lama.urutanDitunda ?? []) {
    if (!hal.bersamaan) continue;
    // Salah satunya bisa sudah tergabung lewat pasangan sebelumnya.
    const posisi = (id: IdOrang) => urutanWafat.findIndex(kejadian => orangDalamKejadian([kejadian]).includes(id));
    const [awal, akhir] = [posisi(hal.a), posisi(hal.b)].sort((x, y) => x - y) as [number, number];
    if (awal < 0 || akhir - awal !== 1) continue;
    urutanWafat.splice(awal, 2, { anggota: orangDalamKejadian(urutanWafat.slice(awal, akhir + 1)), keadaan: 'tidakDiketahui' });
  }
  return urutanWafat;
}

/** Pasangan berurutan yang urutannya sudah dipastikan: dipilih pengguna, tahunnya berbeda, atau (versi 1–3) diisi berurutan. */
function jawabanUrutan(kasus: Kasus, lama: IsianLama, urutanWafat: KejadianWafat[], urutanSudahPasti: boolean): Record<string, string> {
  const ditunda = (a: IdOrang, b: IdOrang) => !!lama.urutanDitunda?.some(hal => [hal.a, hal.b].includes(a) && [hal.a, hal.b].includes(b));
  const dipastikan = (a: IdOrang, b: IdOrang) => urutanSudahPasti || !!lama.urutanDijawab?.some(id => id === a || id === b)
    || berbedaWaktu(kasus.waktu?.[a]?.wafat, kasus.waktu?.[b]?.wafat);
  return Object.fromEntries(urutanWafat.flatMap((kejadian, i) => {
    const sebelumnya = urutanWafat[i - 1];
    if (typeof kejadian !== 'string' || typeof sebelumnya !== 'string' || ditunda(sebelumnya, kejadian) || !dipastikan(sebelumnya, kejadian)) return [];
    return [[`urutan:${[sebelumnya, kejadian].sort().join(':')}`, sebelumnya]];
  }));
}

/** Tahun, lalu bulan, lalu hari; bagian yang tidak diisi tidak bisa membedakan. */
function berbedaWaktu(a: TanggalKira | undefined, b: TanggalKira | undefined): boolean {
  if (!a || !b) return false;
  for (const bagian of ['tahun', 'bulan', 'hari'] as const) {
    if (a[bagian] === undefined || b[bagian] === undefined) return false;
    if (a[bagian] !== b[bagian]) return true;
  }
  return false;
}
