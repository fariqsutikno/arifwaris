// Menghapus satu orang dari isian beserta yang hanya ada demi dia. Menerima Kasus + id; menyerahkan Kasus baru: yang masih
// punya keturunan menjadi penghubung, yang tak lagi berkerabat ikut dibersihkan. Aturan fikih tidak ada di sini.

import type { IdOrang, Orang } from '@waris/engine';
import { hapusAhliWaris } from '../checklist';
import { rapikanKeadaan, type Kasus } from '../kasus';
import { daftarPemilikHarta } from '../keadaanDasar';
import { orangTerputus } from '../keadaanOrang';

export const hapusOrangDariKasus = (kasus: Kasus, id: IdOrang): Kasus => hapusBiasa(kasus, [id]);

/** Penghubung yang tak lagi menghubungkan siapa pun selain almarhum (mis. ayah yang dibuat demi seorang paman) ikut dibuang. */
function buangPenghubungYatim(kasus: Kasus, lewatLeluhur = false): Kasus {
  const almarhum = new Set(daftarPemilikHarta(kasus));
  let graf = kasus.graf;
  for (;;) {
    const daftar = Object.values(graf.orang);
    // Dengan `lewatLeluhur`: kakek-nenek dari ayah hanya berguna bila masih ada kerabat lain di bawahnya (LAB-026). Orang tua langsung almarhum
    // yang baru dihapus tetap ada supaya bisa dipilih lagi.
    const garis = lewatLeluhur ? new Set([...almarhum, ...leluhurDan(graf.orang, new Set([graf.idPewaris]))]) : almarhum;
    const orangTuaLangsung = new Set([...almarhum].flatMap(id => [graf.orang[id]?.idAyah, graf.orang[id]?.idIbu]));
    const yatim = daftar.find(orang => orang.penghubung && !(lewatLeluhur && orangTuaLangsung.has(orang.id))
      && daftar.every(anak => (anak.idAyah !== orang.id && anak.idIbu !== orang.id) || garis.has(anak.id)));
    if (!yatim) return rapikanKeadaan({ ...kasus, graf });
    const lepas = (anak: Orang): Orang => {
      const { idAyah, idIbu, ...sisa } = anak;
      return { ...sisa, ...(idAyah && idAyah !== yatim.id ? { idAyah } : {}), ...(idIbu && idIbu !== yatim.id ? { idIbu } : {}) };
    };
    graf = {
      ...graf,
      orang: Object.fromEntries(daftar.filter(orang => orang.id !== yatim.id).map(orang => [orang.id, lepas(orang)])),
      pernikahan: graf.pernikahan.filter(nikah => nikah.idSuami !== yatim.id && nikah.idIstri !== yatim.id),
    };
  }
}

const leluhurDan = (orang: Record<IdOrang, Orang>, awal: Set<IdOrang>): Set<IdOrang> => {
  const hasil = new Set(awal);
  for (const id of hasil) for (const induk of [orang[id]?.idAyah, orang[id]?.idIbu]) if (induk) hasil.add(induk);
  return hasil;
};

/** Hapus satu per satu: yang masih punya keturunan menjadi penghubung, yang tak lagi berkerabat ikut dibersihkan. */
function hapusBiasa(kasus: Kasus, ids: IdOrang[]): Kasus {
  const rapi = rapikanKeadaan({ ...kasus, graf: ids.reduce((graf, id) => hapusAhliWaris(graf, id), kasus.graf) });
  return buangPenghubungYatim(orangTerputus(kasus, rapi).reduce((k, id) => ({ ...k, graf: hapusAhliWaris(k.graf, id) }), rapi), true);
}
