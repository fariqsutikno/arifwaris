// Siapa yang perlu ditanya diputuskan engine, sama untuk almarhum pertama maupun berikutnya. Menerima Kasus, almarhum yang
// hartanya diuji, dan posisi kerabat; menyerahkan ya/tidak. Aturan hajb tetap di engine.

import type { IdOrang, KunciAhliWaris, Orang } from '@waris/engine';
import type { Kasus } from '../kasus';
import { tambahAhliWaris } from '../checklist';
import { sekali } from '../keadaanDasar';
import { bagianPerOrang, menerima, posisiPerluDitanya } from '../ujiHipotetis';
import { sudahWafatSaat, tanpaJanin } from './kerabat';

/** Orang belum pasti dicoba dalam semua kombinasinya sampai batas ini (tiga yang hilang atau dua janin); lebih dari itu semuanya disamakan. */
const MAKS_DUNIA_DIUJI = 9;
const MAKS_INGATAN = 5000;
const ID_JANIN_UJI = 'UJI_JANIN';

/** Kasus sebagaimana saat `mayit` wafat: hanya hartanya yang diuji, dan yang wafat sebelum atau bersamaan dengannya sudah tiada [R13-10]. */
export const saatWafat = (kasus: Kasus, mayit: IdOrang): Kasus => keadaanSaatWafat(kasus, mayit);

/** Satu objek per kasus dan almarhum, supaya semua uji di bawah berbagi sidik, dunia, dan peran yang sudah dihitung. */
const keadaanSaatWafat = sekali((kasus: Kasus, mayit): Kasus => {
  const { gharqa: _g, penyebabWafat, ...inti } = kasus;
  const sudahWafat = sudahWafatSaat(kasus, mayit);
  const orang = Object.fromEntries(Object.entries(kasus.graf.orang).map(([id, satu]) =>
    [id, sudahWafat.has(id) ? { ...satu, statusHidup: 'wafat' as const } : satu]));
  // [R02-8] penghalang qatl hanya terhadap yang dibunuhnya.
  const penyebab = penyebabWafat?.[mayit];
  return { ...inti, ...(penyebab ? { penyebabWafat: { [mayit]: penyebab } } : {}), urutanWafat: [], graf: { ...kasus.graf, idPewaris: mayit, orang } };
});

/** Apakah orang di posisi `kunci` dari `milik` akan menerima harta `mayit`. */
export const perluDitanya = (kasus: Kasus, mayit: IdOrang, milik: IdOrang, kunci: KunciAhliWaris): boolean =>
  ingat(saatWafat(kasus, mayit), `${milik}|${kunci}`,
    keadaan => dunia(keadaan).some(satu => posisiPerluDitanya(satu, milik, kunci, { tebakOrangTua: false })));

/**
 * [R06-1] Yang bagiannya berkurang bila ada dua orang di posisi `kunci`, walau keduanya sendiri tidak mewarisi: yang terhijab
 * tetap menghijab nuqshan (dua saudara menurunkan ibu 1/3 → 1/6). Dua, karena satu saudara belum mengubah apa pun.
 */
export const dikurangiOleh = (kasus: Kasus, mayit: IdOrang, milik: IdOrang, kunci: KunciAhliWaris): readonly IdOrang[] =>
  ingat(saatWafat(kasus, mayit), `dikurangi|${milik}|${kunci}`, keadaan => [...new Set(dunia(keadaan).flatMap(satu => dikurangiDi(satu, milik, kunci)))]);

const bagianSekarang = sekali((kasus: Kasus) => bagianPerOrang(kasus));

function dikurangiDi(kasus: Kasus, milik: IdOrang, kunci: KunciAhliWaris): IdOrang[] {
  const tambah = (graf: Kasus['graf']) => tambahAhliWaris(graf, milik, kunci, { tebakOrangTua: false });
  const sebelum = bagianSekarang(kasus);
  const sesudah = sebelum && bagianPerOrang({ ...kasus, graf: tambah(tambah(kasus.graf)) });
  if (!sebelum || !sesudah) return [];
  return [...sebelum].filter(([id, [atas, bawah]]) => {
    const [atasBaru, bawahBaru] = sesudah.get(id) ?? [0n, 1n];
    return atasBaru * bawah < atas * bawahBaru;
  }).map(([id]) => id);
}

/** [R13-1] Janin `idIbu` (laki-laki atau perempuan) akan mewarisi `milik`. Janin yang sudah tercatat tidak ikut menilai kehamilannya sendiri. */
export const perluJanin = (kasus: Kasus, milik: IdOrang, idIbu: IdOrang, idAyah?: IdOrang): boolean =>
  ingat(saatWafat(tanpaJanin(kasus, idIbu), milik), `janin|${idIbu}|${idAyah ?? ''}`, keadaan => dunia(keadaan).some(satu =>
    (['L', 'P'] as const).some(jenisKelamin => menerima(denganJanin(satu, jenisKelamin, idIbu, idAyah), ID_JANIN_UJI, milik))));

const denganJanin = (kasus: Kasus, jenisKelamin: 'L' | 'P', idIbu: IdOrang, idAyah?: IdOrang): Kasus => ({ ...kasus, graf: { ...kasus.graf,
  orang: { ...kasus.graf.orang, [ID_JANIN_UJI]: { id: ID_JANIN_UJI, jenisKelamin, statusHidup: 'hidup', agama: 'islam', idIbu, ...(idAyah ? { idAyah } : {}) } } } });

/** "Belum tahu" tidak berarti "tanya semuanya": yang belum tahu atau hilang dicoba sebagai hidup dan wafat [R13-6], janin menurut taqdirnya [R13-3]. */
const dunia = sekali((kasus: Kasus): Kasus[] => {
  const belumPasti = Object.values(kasus.graf.orang).filter(orang => taqdirDari(orang).length > 0);
  const semuaDunia = belumPasti.reduce((jumlah, orang) => jumlah * taqdirDari(orang).length, 1);
  if (semuaDunia > MAKS_DUNIA_DIUJI) {
    return TAQDIR_JANIN.map(taqdir => belumPasti.reduce((satu, { id, statusHidup }) =>
      dengan(satu, id, statusHidup === 'dalamKandungan' ? taqdir
        : kasus.graf.orang[id]!.khuntsa ? { statusHidup: 'hidup', ...(taqdir.jenisKelamin ? { jenisKelamin: taqdir.jenisKelamin } : {}) }
        : { statusHidup: taqdir.statusHidup }), kasus));
  }
  return belumPasti.reduce<Kasus[]>((daftar, orang) => daftar.flatMap(satu => taqdirDari(orang).map(taqdir => dengan(satu, orang.id, taqdir))), [kasus]);
});
type Taqdir = { statusHidup: 'hidup' | 'wafat'; jenisKelamin?: 'L' | 'P' };
const TAQDIR_ORANG: Taqdir[] = [{ statusHidup: 'hidup' }, { statusHidup: 'wafat' }];
const TAQDIR_JANIN: Taqdir[] = [{ statusHidup: 'wafat' }, { statusHidup: 'hidup', jenisKelamin: 'L' }, { statusHidup: 'hidup', jenisKelamin: 'P' }];
// [R13-9] khuntsa dicoba sebagai laki-laki dan perempuan, supaya kerabat yang berpengaruh di salah satunya tetap ditanya.
const TAQDIR_KHUNTSA: Taqdir[] = [{ statusHidup: 'hidup', jenisKelamin: 'L' }, { statusHidup: 'hidup', jenisKelamin: 'P' }];
const taqdirDari = ({ statusHidup, khuntsa }: Orang): Taqdir[] =>
  (khuntsa ? TAQDIR_KHUNTSA : statusHidup === 'dalamKandungan' ? TAQDIR_JANIN : statusHidup === 'tidakDiketahui' || statusHidup === 'mafqud' ? TAQDIR_ORANG : []);
const dengan = (kasus: Kasus, id: IdOrang, taqdir: Taqdir): Kasus => {
  const { khuntsa: _khuntsa, ...orang } = kasus.graf.orang[id]!;
  return { ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, [id]: { ...orang, ...taqdir } } } };
};

/** Uji engine diulang tiap ketukan padahal jawabannya jarang berubah; nama tidak memengaruhi hasil, jadi tidak ikut kunci. */
const ingatan = new Map<string, unknown>();
/** Semua yang menentukan hasil uji engine. Disusun sekali per keadaan, bukan sekali per pertanyaan. */
const sidik = sekali(({ graf, penyebabWafat, madzhab }: Kasus) =>
  `${graf.idPewaris}|${JSON.stringify([graf.orang, graf.pernikahan, penyebabWafat, madzhab], (k, v) => (k === 'nama' ? undefined : v))}`);
function ingat<T>(kasus: Kasus, uji: string, hitung: (kasus: Kasus) => T): T {
  const kunci = `${uji}|${sidik(kasus)}`;
  const lama = ingatan.get(kunci);
  if (lama !== undefined) return lama as T;
  if (ingatan.size > MAKS_INGATAN) ingatan.clear();
  const jawaban = hitung(kasus);
  ingatan.set(kunci, jawaban);
  return jawaban;
}
