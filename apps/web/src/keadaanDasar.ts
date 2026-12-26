// Pembacaan Kasus yang dipakai lapisan sebutan dan isian: siapa almarhum, keadaan seseorang, pasangan dan anaknya.
// Menerima Kasus, tidak mengubahnya. Di bawah keadaanOrang supaya sebutan bisa dipakai di sana tanpa impor melingkar.

import { orangDalamKejadian, type IdOrang } from '@waris/engine';
import { daftarPeranDari } from '@waris/latihan';
import type { Kasus } from './kasus';

export type KeadaanTampil = 'hidup' | 'belumTahu' | 'wafatSebelum' | 'wafatSesudah' | 'wafatSesudahDibagi' | 'bersamaan' | 'hilang' | 'dalamKandungan' | 'khuntsa';

/** Kasus tidak pernah diubah di tempat, jadi hasil per objek cukup dihitung sekali. */
export function sekali<Dasar extends object, Hasil>(hitung: (dasar: Dasar, kunci: string) => Hasil): (dasar: Dasar, kunci?: string) => Hasil {
  const tersimpan = new WeakMap<Dasar, Map<string, Hasil>>();
  return (dasar, kunci = '') => {
    const milikDasar = tersimpan.get(dasar) ?? new Map<string, Hasil>();
    tersimpan.set(dasar, milikDasar);
    if (!milikDasar.has(kunci)) milikDasar.set(kunci, hitung(dasar, kunci));
    return milikDasar.get(kunci)!;
  };
}

/** Almarhum pertama lalu yang wafat sesudahnya, urut wafat; anggota satu kelompok berurutan. */
export const daftarAlmarhum = (kasus: Kasus): IdOrang[] => [kasus.graf.idPewaris, ...orangDalamKejadian(kasus.urutanWafat)];

/** Yang wafat bersamaan dengan almarhum pertama dan hartanya sudah diisi lebih dari Rp 0. */
export const berhartaBersamaan = (kasus: Kasus): IdOrang[] => (kasus.gharqa?.anggota ?? [])
  .filter(id => id !== kasus.graf.idPewaris && (kasus.gharqa!.tirkah[id]?.kotor ?? 0n) > 0n);

/** Yang hartanya dibagi sendiri, urut kartu: almarhum pertama, yang bersamaan dengannya dan berharta [R13-10], lalu rantai wafat. */
export const daftarPemilikHarta = (kasus: Kasus): IdOrang[] =>
  [kasus.graf.idPewaris, ...berhartaBersamaan(kasus), ...orangDalamKejadian(kasus.urutanWafat)];

/** Orang yang punya peran (ahli waris, mahjub, atau dzawil arham) bila `idMayit` pewarisnya. */
export function kerabatDari(kasus: Kasus, idMayit: IdOrang): IdOrang[] {
  const daftarPeran = daftarPeranDari(kasus.graf, idMayit);
  return Object.keys(kasus.graf.orang).filter(id => id !== idMayit && !kasus.graf.orang[id]!.penghubung
    && daftarPeran[id] && daftarPeran[id]!.kunci !== 'BUKAN_AHLI_WARIS');
}

export function babakAsal(kasus: Kasus, idOrang: IdOrang): IdOrang | undefined {
  return daftarAlmarhum(kasus).find(idMayit => kerabatDari(kasus, idMayit).includes(idOrang));
}

export function keadaanOrang(kasus: Kasus, idOrang: IdOrang): KeadaanTampil {
  const orang = kasus.graf.orang[idOrang]!;
  if (orangDalamKejadian(kasus.urutanWafat).includes(idOrang)) return 'wafatSesudah';
  if (kasus.wafatSesudahDibagi?.includes(idOrang)) return 'wafatSesudahDibagi';
  if (kasus.gharqa?.anggota.includes(idOrang)) return 'bersamaan';
  if (orang.statusHidup === 'wafat') return 'wafatSebelum';
  if (orang.statusHidup === 'mafqud') return 'hilang';
  if (orang.statusHidup === 'tidakDiketahui') return 'belumTahu';
  if (orang.statusHidup === 'dalamKandungan') return 'dalamKandungan';
  if (orang.khuntsa) return 'khuntsa';
  return 'hidup';
}

export const pasanganDari = (kasus: Kasus, id: IdOrang): IdOrang[] =>
  kasus.graf.pernikahan.flatMap(n => (n.idSuami === id ? [n.idIstri] : n.idIstri === id ? [n.idSuami] : [])).filter(lain => !kasus.graf.orang[lain]?.penghubung);

export const anakDari = (kasus: Kasus, id: IdOrang): IdOrang[] =>
  Object.values(kasus.graf.orang).filter(o => !o.penghubung && o.statusHidup !== 'dalamKandungan' && (o.idAyah === id || o.idIbu === id)).map(o => o.id);
