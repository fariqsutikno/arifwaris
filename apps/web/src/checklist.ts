// Checklist ahli waris ⇄ graf keluarga, sisi web: label berbahasa dan sebutan hubungan.
// Pembangunan graf (tambah/kurangi/hapus, kerabat per jenis) ada di @waris/latihan (murni, dipakai juga server);
// berkas ini meneruskannya karena puluhan layar mengimpor dari sini, lalu menambah label dan sebutan tampil.

import { type GrafKeluarga, type IdOrang, type KunciAhliWaris } from '@waris/engine';
import {
  DAFTAR_JENIS_CHECKLIST, hitungIsian, kelompokkanPerKunci, daftarPeranDari,
  type JenisChecklist, type KelompokJenis,
} from '@waris/latihan';
import { namaBersebutan } from '@waris/explain';
import { LABEL_SEHARI } from './konten/ahliWaris';
import { t } from './terjemah';

export {
  daftarInduk, hapusAhliWaris, hitungIsian, hubungkanAnakTanpaOrangTuaLain, idBaru, INDUK_BARU_WAFAT, isiOrangTua,
  kurangiAhliWaris, pastikanOrangTua, tambahAhliWaris, tambahOrangBaru, tambahSaudara, ubahNama, ubahOrang,
} from '@waris/latihan';

export type Kelompok = KelompokJenis;

export interface JenisAhliWaris extends JenisChecklist { label: string }

const LABEL_JENIS: Record<KunciAhliWaris, string> = {
  SUAMI: t('hitung.suami'), ISTRI: t('hitung.istri'), ANAK_LK: t('hitung.anak_laki_laki'), ANAK_PR: t('hitung.anak_perempuan'),
  CUCU_LK: t('hitung.cucu_laki_laki_dari_anak_lk'), CUCU_PR: t('hitung.cucu_perempuan_dari_anak_lk'),
  AYAH: t('hitung.ayah'), IBU: t('hitung.ibu'), KAKEK: t('hitung.kakek_ayahnya_ayah'),
  NENEK_DARI_AYAH: t('hitung.nenek_ibunya_ayah'), NENEK_DARI_IBU: t('hitung.nenek_ibunya_ibu'),
  SAUDARA_KANDUNG: t('hitung.saudara_lk_kandung'), SAUDARI_KANDUNG: t('hitung.saudari_kandung'),
  SAUDARA_SEBAPAK: t('hitung.saudara_lk_sebapak'), SAUDARI_SEBAPAK: t('hitung.saudari_sebapak'),
  SAUDARA_SEIBU: t('hitung.saudara_lk_seibu'), SAUDARI_SEIBU: t('hitung.saudari_seibu'),
  KEPONAKAN_KANDUNG: t('hitung.keponakan_lk_dari_saudara_kandung'), KEPONAKAN_SEBAPAK: t('hitung.keponakan_lk_dari_saudara_sebapak'),
  PAMAN_KANDUNG: t('hitung.paman_kandung_saudara_ayah'), PAMAN_SEBAPAK: t('hitung.paman_sebapak'),
  SEPUPU_KANDUNG: t('hitung.sepupu_lk_dari_paman_kandung'), SEPUPU_SEBAPAK: t('hitung.sepupu_lk_dari_paman_sebapak'),
} as Record<KunciAhliWaris, string>;

export const DAFTAR_JENIS: JenisAhliWaris[] = DAFTAR_JENIS_CHECKLIST.map(jenis => ({ ...jenis, label: LABEL_JENIS[jenis.kunci] }));

export const jenisDari = (kunci: KunciAhliWaris): JenisAhliWaris | undefined =>
  DAFTAR_JENIS.find(jenis => jenis.kunci === kunci);

/** Batas anak per peran (anak lk / anak pr), keputusan pemilik 2026-12-14 (LAB-098). Bukan dari engine: bank soal memakai `maksimal` jenis. */
export const MAKS_ANAK = 30;

/** Batas jumlah satu peran di penghitung: `maksimal` jenisnya (istri 4, ayah 1, ...) atau MAKS_ANAK untuk anak. */
export const batasJumlah = (kunci: KunciAhliWaris): number | undefined =>
  kunci === 'ANAK_LK' || kunci === 'ANAK_PR' ? MAKS_ANAK : jenisDari(kunci)?.maksimal;

/** Khuntsa memegang peran laki-laki atau perempuan di engine, tetapi sebutannya tidak boleh memastikan kelaminnya [R13-9]. */
function sebutKhuntsa(kunci: KunciAhliWaris): string {
  const [jenis, jalur] = kunci.split('_');
  if (jenis === 'CUCU') return t('hitung.nama.khuntsa_cucu');
  if (jenis === 'KEPONAKAN') return t('hitung.nama.khuntsa_keponakan');
  if (jenis === 'PAMAN') return t('hitung.nama.khuntsa_paman');
  if (jenis === 'SEPUPU') return t('hitung.nama.khuntsa_sepupu');
  if (jenis === 'ANAK') return t('hitung.nama.anak_khuntsa');
  return jalur === 'KANDUNG' ? t('hitung.nama.khuntsa_saudara_kandung')
    : jalur === 'SEBAPAK' ? t('hitung.nama.khuntsa_saudara_sebapak') : t('hitung.nama.khuntsa_saudara_seibu');
}

/** Hubungan ke `idMayit` tanpa nomor ("Anak laki-laki", "Kakek dari ibu"); undefined bila tidak bisa diturunkan dari graf. */
export function peranDariMayit(graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang, kunci?: KunciAhliWaris, singkat = false): string | undefined {
  // Kelaminnya belum diketahui, jadi peran yang dipinjamkan ke engine tidak boleh terbaca.
  if (graf.orang[idOrang]?.statusHidup === 'dalamKandungan') return t('hitung.nama.janin');
  const kunciOrang = kunci ?? (Object.entries(hitungIsian(graf, idMayit)).find(([, ids]) => ids!.includes(idOrang))?.[0] as KunciAhliWaris | undefined);
  if (graf.orang[idOrang]?.khuntsa && kunciOrang) return sebutKhuntsa(kunciOrang);
  // Leluhur disebut menurut jalurnya, hidup atau wafat: ayahnya kakek berperan KAKEK di engine, tetapi bukan "Kakek dari ayah".
  const jalur = jalurKeLeluhur(graf, idMayit, idOrang);
  if (jalur && jalur.length > 1) return sebutLeluhur(graf, jalur);
  if (kunciOrang) return labelPeran(kunciOrang, singkat);
  if (jalur) return sebutLeluhur(graf, jalur);
  const tiri = sebutOrangTuaTiri(graf, idMayit, idOrang);
  if (tiri) return tiri;
  // Yang sudah wafat tidak masuk hitungIsian, tetapi hubungannya tetap bisa disebut ("Anak laki-laki", bukan "Kerabat").
  const kunciWafat = Object.entries(kelompokkanPerKunci(graf, idMayit, () => true)).find(([, ids]) => ids!.includes(idOrang))?.[0] as KunciAhliWaris | undefined;
  if (kunciWafat) return labelPeran(kunciWafat, singkat);
  return daftarDzawilArham(graf, idMayit).includes(idOrang) ? sebutDzawilArham(graf, idMayit, idOrang) : undefined;
}

/** [R14-4] Kerabat `idMayit` yang bukan ashabul furudh dan bukan ashabah, menurut engine; penghubung tidak ikut. */
export const daftarDzawilArham = (graf: GrafKeluarga, idMayit: IdOrang): IdOrang[] =>
  Object.values(daftarPeranDari(graf, idMayit))
    .filter(peran => peran.kunci === 'DZAWIL_ARHAM' && !graf.orang[peran.idOrang]!.penghubung)
    .map(peran => peran.idOrang);

/** Dzawil arham yang hanya bisa disebut lewat orang tuanya sendiri (cucu dari anak perempuan), bukan saudara orang tua almarhum. */
export const disebutLewatOrangTua = (graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang): boolean =>
  daftarDzawilArham(graf, idMayit).includes(idOrang) && !jalurKeLeluhur(graf, idMayit, idOrang) && !sebutSaudaraOrangTua(graf, idMayit, idOrang);

/** Saudara orang tua menurut pilihan dialog ("Bibi dari ayah"); selain itu lewat perantaranya ("Anak perempuan dari anak perempuan"). */
function sebutDzawilArham(graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang): string | undefined {
  const saudaraOrangTua = sebutSaudaraOrangTua(graf, idMayit, idOrang);
  if (saudaraOrangTua) return saudaraOrangTua;
  const { idAyah, idIbu, jenisKelamin } = graf.orang[idOrang]!;
  for (const idOrangTua of [idAyah, idIbu]) {
    const asal = idOrangTua && peranDariMayit(graf, idMayit, idOrangTua);
    if (asal) return t('hitung.sebutan_leluhur', { peran: jenisKelamin === 'L' ? t('hitung.anak_laki_laki') : t('hitung.anak_perempuan'), asal: asal.toLowerCase() });
  }
  return undefined;
}

function sebutSaudaraOrangTua(graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang): string | undefined {
  const orang = graf.orang[idOrang]!;
  const laki = orang.jenisKelamin === 'L';
  const mayit = graf.orang[idMayit]!;
  for (const [idOrangTua, dariAyah] of [[mayit.idAyah, true], [mayit.idIbu, false]] as const) {
    const orangTua = idOrangTua ? graf.orang[idOrangTua] : undefined;
    const bersaudara = !!orangTua && ((!!orang.idAyah && orang.idAyah === orangTua.idAyah) || (!!orang.idIbu && orang.idIbu === orangTua.idIbu));
    // Sama dengan pilihan di dialog tambah, supaya yang diketuk = yang tertulis. Laki-laki sisi ayah di sini pasti seibu:
    // yang kandung atau sebapak adalah ashabah, bukan dzawil arham.
    if (bersaudara) return dariAyah ? (laki ? t('hitung.pohon.hub_paman_seibu_ayah') : t('hitung.pohon.hub_bibi_dari_ayah'))
      : (laki ? t('hitung.pohon.hub_paman_dari_ibu') : t('hitung.pohon.hub_bibi_dari_ibu'));
  }
  return undefined;
}

const labelPeran = (kunci: KunciAhliWaris, singkat: boolean): string | undefined =>
  (singkat ? LABEL_POHON[kunci] : undefined) ?? LABEL_SEHARI[kunci] ?? jenisDari(kunci)?.label;

/** Label pendek khusus kotak pohon; kartu isian tetap memakai LABEL_SEHARI. */
const LABEL_POHON: Partial<Record<KunciAhliWaris, string>> = {
  SAUDARA_KANDUNG: t('hitung.pohon.saudara_lk_kandung'), SAUDARI_KANDUNG: t('hitung.pohon.saudari_kandung'),
  SAUDARA_SEBAPAK: t('hitung.pohon.saudara_lk_seayah'), SAUDARI_SEBAPAK: t('hitung.pohon.saudari_seayah'),
  SAUDARA_SEIBU: t('hitung.pohon.saudara_lk_seibu'), SAUDARI_SEIBU: t('hitung.pohon.saudari_seibu'),
};

/** Ibu dari saudara seayah ("Istri lain ayah") dan ayah dari saudara seibu ("Suami ibu"): orang tua tiri almarhum. */
function sebutOrangTuaTiri(graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang): string | undefined {
  const mayit = graf.orang[idMayit]!;
  const anak = Object.values(graf.orang).filter(orang => orang.id !== idMayit);
  if (mayit.idAyah && idOrang !== mayit.idIbu && anak.some(orang => orang.idAyah === mayit.idAyah && orang.idIbu === idOrang)) return t('hitung.istri_lain_ayah');
  if (mayit.idIbu && idOrang !== mayit.idAyah && anak.some(orang => orang.idIbu === mayit.idIbu && orang.idAyah === idOrang)) return t('hitung.suami_ibu');
  return undefined;
}

/**
 * Sebutan orang yang tak punya peran bagi `idMayit` tapi menikah dengan yang punya ("Istri Anak laki-laki 2", "Suami Anak perempuan");
 * pasangannya cukup yang punya peran langsung, supaya tidak berputar pada dua orang yang saling menikah.
 */
function sebutPasangan(graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang, singkat: boolean): string | undefined {
  for (const nikah of graf.pernikahan) {
    const idPasangan = nikah.idSuami === idOrang ? nikah.idIstri : nikah.idIstri === idOrang ? nikah.idSuami : undefined;
    if (!idPasangan || idPasangan === idMayit || !peranDariMayit(graf, idMayit, idPasangan)) continue;
    const pasangan = graf.orang[idPasangan]!;
    const jenisPasangan = graf.orang[idOrang]?.jenisKelamin === 'L' ? t('hitung.suami') : t('hitung.istri');
    return `${jenisPasangan} ${pasangan.nama ?? labelBawaan(graf, idMayit, idPasangan, undefined, singkat)}`;
  }
  return undefined;
}

/** Hubungan ke `idMayit` tanpa nomor, termasuk menantu dan semacamnya; undefined hanya bila benar-benar tak bisa diturunkan. */
const hubunganKeMayit = (graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang, kunci?: KunciAhliWaris, singkat = false): string | undefined =>
  peranDariMayit(graf, idMayit, idOrang, kunci, singkat) ?? sebutPasangan(graf, idMayit, idOrang, singkat);

/** Ada sebutan hubungan ke `idMayit` yang bisa diturunkan (selain "Kerabat"). */
export const adaHubungan = (graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang): boolean => hubunganKeMayit(graf, idMayit, idOrang) !== undefined;

/** Orang tua mayit, orang tua orang tua, dst. sampai `idLeluhur`; null bila bukan leluhur mayit. */
function jalurKeLeluhur(graf: GrafKeluarga, idDari: IdOrang, idLeluhur: IdOrang, sisaTingkat = BATAS_TINGKAT_LELUHUR): IdOrang[] | null {
  if (sisaTingkat === 0) return null;
  for (const idOrangTua of [graf.orang[idDari]?.idAyah, graf.orang[idDari]?.idIbu]) {
    if (!idOrangTua) continue;
    if (idOrangTua === idLeluhur) return [idOrangTua];
    const lanjut = jalurKeLeluhur(graf, idOrangTua, idLeluhur, sisaTingkat - 1);
    if (lanjut) return [idOrangTua, ...lanjut];
  }
  return null;
}
const BATAS_TINGKAT_LELUHUR = 8;
const TINGKAT_LELUHUR_RINGKAS = 4;

/** Jalur [orang tua, ..., leluhur]: "Ayah", "Kakek dari ayah", lebih jauh "Ayah dari kakek dari ayah". */
function sebutLeluhur(graf: GrafKeluarga, jalur: IdOrang[]): string {
  const laki = graf.orang[jalur.at(-1)!]?.jenisKelamin === 'L';
  if (jalur.length === 1) return laki ? t('hitung.ayah') : t('hitung.ibu');
  if (jalur.length === 2) {
    const dariAyah = graf.orang[jalur[0]!]?.jenisKelamin === 'L';
    return t('hitung.sebutan_leluhur', { peran: laki ? t('hitung.sebutan_kakek') : t('hitung.sebutan_nenek'), asal: (dariAyah ? t('hitung.ayah') : t('hitung.ibu')).toLowerCase() });
  }
  // Rantai "ayah dari ayah dari ..." terlalu panjang terbaca; sejak tingkat ke-4 cukup sebut tingkat dan garis asalnya (saran reviewer W-10).
  if (jalur.length >= TINGKAT_LELUHUR_RINGKAS) {
    const garis = graf.orang[jalur[0]!]?.jenisKelamin === 'L' ? t('hitung.ayah') : t('hitung.ibu');
    return t('hitung.sebutan_leluhur_jauh', { peran: laki ? t('hitung.sebutan_kakek') : t('hitung.sebutan_nenek'), tingkat: jalur.length, asal: garis.toLowerCase() });
  }
  return t('hitung.sebutan_leluhur', { peran: laki ? t('hitung.ayah') : t('hitung.ibu'), asal: sebutLeluhur(graf, jalur.slice(0, -1)).toLowerCase() });
}

/** Hubungan ke `idMayit` tanpa nomor dan tanpa nama; undefined bila hanya bisa disebut "Kerabat". */
export function labelHubungan(graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang): string | undefined {
  const { label } = labelDasar(graf, idMayit, idOrang);
  return label === t('hitung.kerabat') ? undefined : label;
}

/** Hubungan ke `idMayit` + urutan bila perannya bisa lebih dari satu orang yang hidup ("Anak laki-laki ke-2"; `singkat` memendekkan label saudara); tanpa nama orangnya. */
export function labelBawaan(graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang, kunci?: KunciAhliWaris, singkat = false): string {
  return labelDasar(graf, idMayit, idOrang, kunci, singkat).bernomor;
}

const TINGKAT_CICIT = 3;

function labelDasar(graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang, kunci?: KunciAhliWaris, singkat = false): { label: string; bernomor: string } {
  const isian = hitungIsian(graf, idMayit);
  const kunciOrang = kunci ?? (Object.entries(isian).find(([, ids]) => ids!.includes(idOrang))?.[0] as KunciAhliWaris | undefined);
  // Cicit (tiga tingkat di bawah mayit) memegang peran cucu di engine; sebutannya tetap "Cicit" supaya tidak terbaca cucu kedua (LAB-054).
  const adalahCicit = (id: IdOrang) => (kunciOrang === 'CUCU_LK' || kunciOrang === 'CUCU_PR') && jalurKeLeluhur(graf, id, idMayit)?.length === TINGKAT_CICIT;
  const cicit = adalahCicit(idOrang);
  const label = cicit && graf.orang[idOrang]!.khuntsa ? t('hitung.nama.khuntsa_cicit')
    : cicit && graf.orang[idOrang]!.statusHidup !== 'dalamKandungan' ? (kunciOrang === 'CUCU_LK' ? t('hitung.cicit_laki_laki') : t('hitung.cicit_perempuan'))
    : hubunganKeMayit(graf, idMayit, idOrang, kunciOrang, singkat) ?? t('hitung.kerabat');
  const adalahJanin = (id: IdOrang) => graf.orang[id]!.statusHidup === 'dalamKandungan';
  // Hanya yang bersebutan sama yang dinomori (kakek dan ayahnya kakek satu peran, tetapi sebutannya beda). Yang sudah wafat ikut dihitung: nomor tidak boleh bergeser saat keadaan orang lain diubah, dan dua orang tidak boleh bersebutan sama.
  const semua = kelompokkanPerKunci(graf, idMayit, () => true);
  const kunciNomor = kunciOrang ?? (Object.entries(semua).find(([, ids]) => ids!.includes(idOrang))?.[0] as KunciAhliWaris | undefined);
  // Dzawil arham tidak punya kunci peran, jadi yang senama dinomori di antara sesamanya; janin dinomori di antara janin.
  const sePeran = adalahJanin(idOrang) ? Object.keys(graf.orang).filter(adalahJanin)
    : kunciNomor ? (semua[kunciNomor] ?? []).filter(id => adalahCicit(id) === cicit && (cicit || (hubunganKeMayit(graf, idMayit, id, undefined, singkat) ?? t('hitung.kerabat')) === label) && !graf.orang[id]!.penghubung && !adalahJanin(id))
    : daftarDzawilArham(graf, idMayit).filter(lain => peranDariMayit(graf, idMayit, lain) === label);
  const urutan = sePeran.indexOf(idOrang);
  return { label, bernomor: sePeran.length > 1 && urutan >= 0 ? t('hitung.isian.sebutan_ke', { sebutan: label, nomor: urutan + 1 }) : label };
}

/** "Anak laki-laki ke-2", "Ahmad (Anak laki-laki)", atau "Anak laki-laki (sudah wafat)" untuk penghubung. Dipakai juga di langkah 5. */
export function labelOrangChecklist(graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang, kunci?: KunciAhliWaris, singkat = false): string {
  const orang = graf.orang[idOrang]!;
  const { label, bernomor } = labelDasar(graf, idMayit, idOrang, kunci, singkat);
  // Penghubung bernama tanpa hubungan (ibu janin yang tidak tercatat): "(Kerabat)" tidak menerangkan apa pun.
  if (orang.penghubung && orang.nama && label === t('hitung.kerabat')) return orang.nama;
  if (orang.nama) return namaBersebutan(orang.nama, `${label}${orang.penghubung ? t('hitung.sudah_wafat_2') : ''}`);
  if (orang.penghubung) return t('hitung.label_sudah_wafat', { label });
  return bernomor;
}

/** Sebutan simpul di semua pohon (label saudara dipendekkan), dari sudut almarhum pemilik harta. Penghubung tanpa embel-embel "sudah wafat": itu tugas penanda di kotak. */
export function buatSebutSimpul(graf: GrafKeluarga): (id: IdOrang) => string {
  const adaPeran = new Set(Object.values(hitungIsian(graf, graf.idPewaris)).flatMap(ids => ids ?? []));
  return id => {
    const orang = graf.orang[id]!;
    if (orang.penghubung) {
      const label = hubunganKeMayit(graf, graf.idPewaris, id, undefined, true);
      if (!orang.nama) return label ?? t('hitung.kerabat');
      return label ? namaBersebutan(orang.nama, label) : orang.nama;
    }
    return adaPeran.has(id) || !orang.nama ? labelOrangChecklist(graf, graf.idPewaris, id, undefined, true) : orang.nama;
  };
}
