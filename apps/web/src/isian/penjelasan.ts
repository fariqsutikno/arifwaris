// Keterangan satu orang di pohon: siapa dia, keadaannya, dan apa yang tinggal dijawab. Menerima Kasus + orang;
// menyerahkan judul dan barisnya. Bagiannya per harta ada di pembagian.ts.

import type { IdOrang } from '@waris/engine';
import type { Kasus } from '../kasus';
import { keadaanOrang, type KeadaanTampil } from '../keadaanDasar';
import { t } from '../terjemah';
import { kurangOrang } from './bentukPertanyaan';
import { anakDari, ibuJaninTakTercatat, pasanganDari } from './kerabat';
import { daftarKartu } from './pertanyaan';
import { kapital, pecahSebutan, sebutan, sebutPeran, tandaiAkhir, type Teks } from './sebutan';
import { kelompokBersama } from './waktuWafat';

/** `kosong` = tempat jawaban yang belum terisi; isinya pertanyaannya. */
export interface BarisPenjelasan { label: string; isi: Teks; kosong?: true }
export interface Penjelasan { judul: string; baris: BarisPenjelasan[]; bisaDiubah: boolean; adaKosong: boolean }

export function jelaskanOrang(kasus: Kasus, id: IdOrang): Penjelasan | null {
  const { orang, idPewaris } = kasus.graf;
  const satu = orang[id];
  if (!satu) return null;
  if (id === idPewaris) {
    return { judul: kapital(sebutan(kasus, id)), baris: [{ label: t('hitung.isian.jelas.label_keadaan'), isi: [t('hitung.almarhum')] }], bisaDiubah: false, adaKosong: false };
  }
  const kartu = daftarKartu(kasus).find(satuKartu => satuKartu.daftar.some(p => p.orang.includes(id)));
  const tanya = kartu?.daftar.find(p => p.orang.includes(id));
  const baris: BarisPenjelasan[] = [
    { label: t('hitung.isian.jelas.label_hubungan'), isi: hubungan(kasus, id, tanya?.milik) },
    ...barisKeadaan(kasus, id, kartu?.milik),
    ...barisOrangTuaKosong(kasus, id),
  ];
  const judul = satu.nama?.trim() ? satu.nama : pecahSebutan(sebutPeran(kasus, id))[0];
  return { judul, baris, bisaDiubah: !!tanya, adaKosong: baris.some(({ kosong }) => kosong) };
}

/** `pemilik` = orang yang kerabatnya sedang ditanyakan saat `id` dicatat. */
function hubungan(kasus: Kasus, id: IdOrang, pemilik: IdOrang | undefined): Teks {
  const { orang, idPewaris } = kasus.graf;
  const { idAyah, idIbu } = orang[id]!;
  const [peran, asal] = pecahSebutan(sebutPeran(kasus, id));
  const terdekat = [idAyah, idIbu, ...pasanganDari(kasus, id), ...anakDari(kasus, id), pemilik]
    .filter((lain): lain is IdOrang => !!lain && !orang[lain]!.penghubung);
  // Kerabat langsung pewaris disebut "Ibu Ahmad"; yang lain sebutannya sudah menyebut lewat siapa.
  return pemilik === idPewaris
    ? [`${peran.replace(/ ke-\d+$/, '')} `, { orang: idPewaris }, ...(asal ? tandaiAkhir(kasus, ` ${asal}`, terdekat) : [])]
    : tandaiAkhir(kasus, [peran, asal].filter(Boolean).join(' '), terdekat);
}

const JELAS_KEADAAN: Record<KeadaanTampil, (almarhum: string) => string> = {
  hidup: () => t('hitung.keadaan.masih_hidup'), khuntsa: () => t('hitung.keadaan.masih_hidup'),
  wafatSebelum: almarhum => t('hitung.isian.jelas.wafat_sebelum', { almarhum }),
  wafatSesudah: almarhum => t('hitung.isian.jelas.wafat_sesudah', { almarhum }),
  wafatSesudahDibagi: () => kapital(t('hitung.penutup.status_wafat_sesudah_dibagi')),
  bersamaan: almarhum => t('hitung.isian.jelas.bersamaan', { almarhum }),
  hilang: () => t('hitung.kanvas.kd_hilang'),
  belumTahu: () => t('hitung.isian.jelas.belum_tahu'),
  dalamKandungan: () => t('hitung.isian.jelas.dalam_kandungan'),
};

/** `mayit` = almarhum pemilik kartu tempat orang ini ditanyakan; undefined = ia belum punya pertanyaan. */
function barisKeadaan(kasus: Kasus, id: IdOrang, mayit: IdOrang | undefined): BarisPenjelasan[] {
  const keadaan = t('hitung.isian.jelas.label_keadaan');
  const isiKeadaan = (terhadap: IdOrang, tampil: KeadaanTampil): BarisPenjelasan =>
    ({ label: keadaan, isi: tandaiAkhir(kasus, JELAS_KEADAAN[tampil](sebutan(kasus, terhadap)), [terhadap]) });
  const { idPewaris, orang } = kasus.graf;
  // Janin tidak punya baris di daftar; keadaannya sudah pasti.
  if (orang[id]!.statusHidup === 'dalamKandungan') return [isiKeadaan(idPewaris, 'dalamKandungan')];
  if (ibuJaninTakTercatat(kasus, id)) return [isiKeadaan(idPewaris, 'hidup')];
  if (!mayit) return [{ label: keadaan, isi: [t('hitung.isian.jelas.belum_ditanyakan')] }];
  switch (kurangOrang(kasus, id)) {
    case 'keadaan': return [{ label: keadaan, isi: [t('hitung.isian.jelas.hidup_atau_wafat')], kosong: true }];
    case 'waktu': return [{ label: keadaan, isi: [t('hitung.keadaan.sudah_wafat')] },
      { label: t('hitung.isian.jelas.label_kapan'), isi: [t('hitung.isian.jelas.sebelum_atau_sesudah', { almarhum: sebutan(kasus, mayit) })], kosong: true }];
    case 'kabar': return [{ label: keadaan, isi: [t('hitung.kanvas.kd_belum_tahu')] },
      { label: t('hitung.isian.jelas.label_kabar'), isi: [t('hitung.isian.jelas.hilang_atau_tidak')], kosong: true }];
    case 'baligh': return [{ label: keadaan, isi: [t('hitung.penutup.status_khuntsa')] },
      { label: t('hitung.isian.jelas.label_baligh'), isi: [t('hitung.isian.jelas.sudah_baligh_atau_belum')], kosong: true }];
  }
  // Sekelompok di tengah rantai: yang wafat bersamaan dengan `mayit`, bukan "sesudah" almarhum pertama.
  const tampil = keadaanOrang(kasus, id);
  if (tampil === 'wafatSesudah' && kelompokBersama(kasus, mayit, id)) return [isiKeadaan(mayit, 'bersamaan')];
  // Pertanyaannya "sebelum atau sesudah {pemilik kartu}", jadi jawabannya disebut terhadap orang yang sama.
  return [isiKeadaan(tampil === 'wafatSebelum' ? mayit : idPewaris, tampil)];
}

/** Kunci ANAK_LK/ANAK_PR tidak melihat orang tua satunya, jadi bagian mereka dari harta pewaris sama. */
function barisOrangTuaKosong(kasus: Kasus, id: IdOrang): BarisPenjelasan[] {
  const { orang, idPewaris } = kasus.graf;
  const { idAyah, idIbu } = orang[id]!;
  const tercatat = (lain: IdOrang | undefined) => !!lain && !orang[lain]!.penghubung;
  const label = idAyah === idPewaris && !tercatat(idIbu) ? t('hitung.ibu') : idIbu === idPewaris && !tercatat(idAyah) ? t('hitung.ayah') : null;
  return label ? [{ label, isi: [t('hitung.isian.jelas.belum_dicatat', { almarhum: sebutan(kasus, idPewaris) })] }] : [];
}
