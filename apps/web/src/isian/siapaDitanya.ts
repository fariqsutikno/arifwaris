// Siapa yang perlu ditanya diputuskan engine, sama untuk almarhum pertama maupun berikutnya. Menerima Kasus, almarhum yang
// hartanya diuji, dan posisi kerabat; menyerahkan ya/tidak. Aturan hajb tetap di engine.

import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import type { Kasus } from '../kasus';
import { tambahAhliWaris } from '../checklist';
import { sekali } from '../keadaanDasar';
import { bagianPerOrang, menerima, posisiPerluDitanya } from '../ujiHipotetis';
import { sudahWafatSaat, tanpaJanin } from './kerabat';

/** Orang belum pasti dicoba satu per satu sampai batas ini; lebih dari itu cukup semua hidup atau semua wafat. */
const MAKS_BELUM_PASTI_DIUJI = 3;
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

/** [R13-1] Janin `idIbu` (laki-laki atau perempuan) akan mewarisi `milik`. */
export const perluJanin = (kasus: Kasus, milik: IdOrang, idIbu: IdOrang, idAyah?: IdOrang): boolean =>
  ingat(saatWafat(kasus, milik), `janin|${idIbu}|${idAyah ?? ''}`, keadaan => dunia(keadaan).some(satu =>
    (['L', 'P'] as const).some(jenisKelamin => menerima(denganJanin(satu, jenisKelamin, idIbu, idAyah), ID_JANIN_UJI, milik))));

const denganJanin = (kasus: Kasus, jenisKelamin: 'L' | 'P', idIbu: IdOrang, idAyah?: IdOrang): Kasus => ({ ...kasus, graf: { ...kasus.graf,
  orang: { ...kasus.graf.orang, [ID_JANIN_UJI]: { id: ID_JANIN_UJI, jenisKelamin, statusHidup: 'hidup', agama: 'islam', idIbu, ...(idAyah ? { idAyah } : {}) } } } });

/** "Belum tahu" tidak berarti "tanya semuanya": yang belum tahu atau hilang dicoba sebagai hidup dan sebagai wafat [R13-6]. */
const dunia = sekali((kasus: Kasus): Kasus[] => {
  const dasar = tanpaJanin(kasus);
  const belumPasti = Object.values(dasar.graf.orang)
    .filter(orang => orang.statusHidup === 'tidakDiketahui' || orang.statusHidup === 'mafqud').map(orang => orang.id);
  const coba = ['hidup', 'wafat'] as const;
  if (belumPasti.length > MAKS_BELUM_PASTI_DIUJI) return coba.map(status => dengan(dasar, belumPasti, status));
  return belumPasti.reduce<Kasus[]>((daftar, id) => daftar.flatMap(satu => coba.map(status => dengan(satu, [id], status))), [dasar]);
});
const dengan = (kasus: Kasus, ids: IdOrang[], statusHidup: 'hidup' | 'wafat'): Kasus => ({ ...kasus, graf: { ...kasus.graf,
  orang: { ...kasus.graf.orang, ...Object.fromEntries(ids.map(id => [id, { ...kasus.graf.orang[id]!, statusHidup }])) } } });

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
