// Siapa kerabat siapa menurut isian, dan apa yang ikut terhapus bersama seseorang. Menerima Kasus; menyerahkan daftar id,
// atau Kasus baru. Aturan fikih tidak ada di sini.

import { orangDalamKejadian, type IdOrang, type KunciAhliWaris } from '@waris/engine';
import { hapusBaris } from '../isianBagian';
import { rapikanKeadaan, saringUrutanWafat, type Kasus } from '../kasus';
import { keadaanOrang, pasanganDari, sekali } from '../keadaanDasar';
import { orangDenganKunci as semuaDenganKunci } from '../kelompok';

export { anakDari, pasanganDari, sekali } from '../keadaanDasar';

/** Janin bukan orang di daftar: ia dikelola pertanyaan hamil ibunya. */
const orangPerKunci = sekali((kasus: Kasus, milikDanKunci) => {
  const [milik, kunci] = milikDanKunci.split('|') as [IdOrang, KunciAhliWaris];
  return semuaDenganKunci(kasus, milik, kunci).filter(id => kasus.graf.orang[id]!.statusHidup !== 'dalamKandungan');
});
export const orangDenganKunci = (kasus: Kasus, milik: IdOrang, kunci: KunciAhliWaris): readonly IdOrang[] => orangPerKunci(kasus, `${milik}|${kunci}`);

/** Pasangan yang pernikahannya masih ada sampai `mayit` wafat; yang wafat lebih dulu tidak. */
export function pasanganBerlaku(kasus: Kasus, mayit: IdOrang): IdOrang[] {
  const { kejadian, giliran } = kejadianWafat(kasus, mayit);
  const sebelumnya = new Set(kejadian.slice(0, Math.max(giliran, 0)).flat());
  return pasanganDari(kasus, mayit).filter(id => !sebelumnya.has(id) && (keadaanOrang(kasus, id) !== 'wafatSebelum' || kasus.belumDiisi?.includes(id)));
}

/** Para almarhum sampai `mayit`, termasuk dirinya dan yang wafat bersamaan dengannya [R13-10]. */
export function sudahWafatSaat(kasus: Kasus, mayit: IdOrang): Set<IdOrang> {
  const { kejadian, giliran } = kejadianWafat(kasus, mayit);
  return new Set(kejadian.slice(0, giliran + 1).flat());
}

/** Tiap kejadian = yang wafat pada saat yang sama; kejadian pertama memuat almarhum pertama. */
function kejadianWafat(kasus: Kasus, mayit: IdOrang): { kejadian: IdOrang[][]; giliran: number } {
  const kejadian = [kasus.gharqa?.anggota ?? [kasus.graf.idPewaris], ...kasus.urutanWafat.map(satu => orangDalamKejadian([satu]))];
  return { kejadian, giliran: kejadian.findIndex(anggota => anggota.includes(mayit)) };
}

export const orangNyata = ({ graf }: Kasus): IdOrang[] =>
  Object.values(graf.orang).filter(o => !o.penghubung && o.statusHidup !== 'dalamKandungan' && o.id !== graf.idPewaris).map(o => o.id);

export const tanpaJanin = (kasus: Kasus): Kasus => ({ ...kasus, graf: { ...kasus.graf,
  orang: Object.fromEntries(Object.entries(kasus.graf.orang).filter(([, o]) => o.statusHidup !== 'dalamKandungan')) } });

/** Ikut terhapus: keturunannya (bukan anak dari pasangan yang dihapus) dan orang yang dicatat di kartunya sendiri. Janin ikut, tapi tidak disebut. */
export function cabangLengkap(kasus: Kasus, idTanya: string, awal: IdOrang): IdOrang[] {
  const ikut = new Set([awal]);
  for (const id of ikut) {
    for (const o of Object.values(kasus.graf.orang)) {
      if (o.id === kasus.graf.idPewaris) continue;
      const keturunan = !(id === awal && idTanya.startsWith('pasangan:')) && (o.idAyah === id || o.idIbu === id);
      const dicatatDiKartunya = kasus.jawaban?.[`tempat:${o.id}`]?.split(':')[1] === id;
      if (keturunan || dicatatDiKartunya) ikut.add(o.id);
    }
  }
  return [...ikut].slice(1);
}

export const tanpaOrang = (kasus: Kasus, idTanya: string, id: IdOrang): Kasus =>
  hapusBaris(buang(kasus, cabangLengkap(kasus, idTanya, id), id), id);

/** Buang `ids` dan putuskan tautan orang tua ke mereka serta ke `dilepas`, yang penghapusannya diurus pemanggil. */
function buang(kasus: Kasus, ids: IdOrang[], dilepas: IdOrang): Kasus {
  const hilang = new Set(ids);
  const lepas = new Set([...ids, dilepas]);
  const orang = Object.fromEntries(Object.entries(kasus.graf.orang).filter(([id]) => !hilang.has(id)).map(([id, o]) => {
    const { idAyah, idIbu, ...sisa } = o;
    return [id, { ...sisa, ...(idAyah && !lepas.has(idAyah) ? { idAyah } : {}), ...(idIbu && !lepas.has(idIbu) ? { idIbu } : {}) }];
  }));
  return rapikanKeadaan({ ...kasus, urutanWafat: saringUrutanWafat(kasus.urutanWafat, id => !hilang.has(id)),
    graf: { ...kasus.graf, orang, pernikahan: kasus.graf.pernikahan.filter(n => !hilang.has(n.idSuami) && !hilang.has(n.idIstri)) } });
}
