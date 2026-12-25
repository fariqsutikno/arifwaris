// Menyusun Kasus lewat jawaban isian (bukan graf buatan tangan), seperti pengguna menjawab kartu, lalu membaca angka engine.
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { cari, isi, jawab, jawabSatu, semua } from '../../isian/__tests__/keluargaUji';
import { selesaikanJalur, type Jawaban, type KunciHubungan } from '../../hubunganPohon';
import { tambahKerabat } from '../../isian/perubahan';
import { kasusBaru, type Kasus } from '../../kasus';
import { pilihKeadaan } from '../../keadaanBaris';

export { bagian as angka } from '../../isian/__tests__/keluargaUji';

export type Jenis = 'pasangan' | 'anak' | 'orangTua' | 'kakekNenek' | 'saudara' | 'jauh' | 'dzawilArham';
export const bagian = (jenis: Jenis): string => `${jenis}:PEWARIS`;

/** Jawab semua pertanyaan keluarga pewaris selain `kecuali`: orang tetap yang kosong = wafat lebih dulu, lainnya "Tidak". */
export function jawabSisanya(awal: Kasus, kecuali = bagian('dzawilArham')): Kasus {
  let kasus = awal;
  for (;;) {
    const p = semua(kasus).find(satu => satu.kurang !== null && satu.id !== kecuali && !/^(hamil|agama|sebab):/.test(satu.id));
    if (!p) return kasus;
    kasus = jawabSatu(kasus, p);
  }
}

/** Pertanyaan itu ditanyakan setelah yang di atasnya dijawab. */
export const tampil = (kasus: Kasus, jenis: Jenis): boolean => !!cari(jawabSisanya(kasus, bagian(jenis)), bagian(jenis));
export const tidakAda = (kasus: Kasus, jenis: Jenis): Kasus => jawab(kasus, [bagian(jenis), 'tidak']);
export const orangBaru = (sebelum: Kasus, sesudah: Kasus): IdOrang =>
  Object.keys(sesudah.graf.orang).find(id => !sebelum.graf.orang[id] && !sesudah.graf.orang[id]!.penghubung)!;

export const tambahOrang = (kasus: Kasus, _jenis: Jenis, kunci: KunciAhliWaris, keadaan: 'hidup' | 'wafat' = 'hidup') =>
  isi(kasus, 'PEWARIS', kunci, keadaan === 'wafat' ? 'sebelum' : 'hidup');

export interface Awal {
  kelamin?: 'L' | 'P'; pasangan?: boolean; anak?: Array<'ANAK_LK' | 'ANAK_PR'>;
  ayah?: 'hidup' | 'wafat'; ibu?: 'hidup' | 'wafat'; kakek?: boolean;
}

/** Jawaban pasangan, anak, orang tua dan, bila diminta, kakek. */
export function isian({ kelamin = 'L', pasangan = false, anak = [], ayah = 'hidup', ibu = 'hidup', kakek = false }: Awal): Kasus {
  let kasus = kasusBaru(kelamin);
  kasus = pasangan ? tambahOrang(kasus, 'pasangan', kelamin === 'L' ? 'ISTRI' : 'SUAMI').kasus : tidakAda(kasus, 'pasangan');
  for (const kunci of anak) kasus = tambahOrang(kasus, 'anak', kunci).kasus;
  if (anak.length === 0) kasus = tidakAda(kasus, 'anak');
  kasus = tambahOrang(kasus, 'orangTua', 'AYAH', ayah).kasus;
  kasus = tambahOrang(kasus, 'orangTua', 'IBU', ibu).kasus;
  return kakek ? tambahOrang(kasus, 'kakekNenek', 'KAKEK').kasus : kasus;
}

/** Anak `induk` (bukan harus almarhum), lewat jalur isian yang sama. */
export const tambahAnak = (kasus: Kasus, induk: IdOrang, kunci: 'ANAK_LK' | 'ANAK_PR', keadaan: 'hidup' | 'wafat' = 'hidup') =>
  isi(kasus, induk, kunci, keadaan === 'wafat' ? 'sebelum' : 'hidup');

/** "Ya" pada dzawil arham, pilih hubungannya, masih hidup. */
export function tambahDzawil(awal: Kasus, hubungan: KunciHubungan, jawaban: Jawaban = {}): { kasus: Kasus; id: IdOrang } {
  const hasil = selesaikanJalur(awal.graf, 'PEWARIS', hubungan, jawaban);
  if (!('graf' in hasil)) throw new Error(`${hubungan}: ${JSON.stringify(hasil)}`);
  return { kasus: pilihKeadaan(tambahGrafDzawil(awal, hasil.graf), hasil.idBaru, 'hidup', 'PEWARIS'), id: hasil.idBaru };
}

/** "Ya" pada dzawil arham dengan graf yang sudah berisi kerabatnya; keadaannya belum dipilih. */
export function tambahGrafDzawil(awal: Kasus, graf: Kasus['graf']): Kasus {
  const ya = jawab(awal, [bagian('dzawilArham'), 'ya']);
  return tambahKerabat(ya, cari(ya, bagian('dzawilArham'))!, graf);
}
