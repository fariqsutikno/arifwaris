// Menyusun Kasus lewat fungsi isian (bukan graf buatan tangan), seperti pengguna menjawab kanvas, lalu membaca angka engine.
import { jalankan } from '@waris/latihan';
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { isiBarisTetap, jawabAdaTidak, tambahBaris } from '../../isianBagian';
import { jawabLanjutan, pilihKeadaan } from '../../keadaanBaris';
import { kasusBaru, type Kasus } from '../../kasus';
import { buatBagian, daftarBagian, type JenisBagian } from '../../kelompok';

export const bagian = (jenis: JenisBagian) => buatBagian(jenis, 'PEWARIS');
export const tampil = (kasus: Kasus, jenis: JenisBagian) => daftarBagian(kasus).some(satu => satu.id === bagian(jenis).id);
export const tidakAda = (kasus: Kasus, jenis: JenisBagian) => jawabAdaTidak(kasus, bagian(jenis), false);
export const orangBaru = (sebelum: Kasus, sesudah: Kasus): IdOrang =>
  Object.keys(sesudah.graf.orang).find(id => !sebelum.graf.orang[id] && !sesudah.graf.orang[id]!.penghubung)!;

/** "+" lalu pilih keadaan di barisnya. */
export function tambahOrang(kasus: Kasus, jenis: JenisBagian, kunci: KunciAhliWaris, keadaan: 'hidup' | 'wafat' = 'hidup') {
  const ditambah = tambahBaris(kasus, bagian(jenis), kunci);
  const id = orangBaru(kasus, ditambah);
  let hasil = pilihKeadaan(ditambah, id, keadaan, 'PEWARIS');
  if (keadaan === 'wafat') hasil = jawabLanjutan(hasil, id, 'PEWARIS', { jenis: 'wafat', waktu: 'sebelum' });
  return { kasus: hasil, id };
}

export interface Awal {
  kelamin?: 'L' | 'P'; pasangan?: boolean; anak?: Array<'ANAK_LK' | 'ANAK_PR'>;
  ayah?: 'hidup' | 'wafat'; ibu?: 'hidup' | 'wafat'; kakek?: boolean;
}

/** Jawaban tiga bagian pertama (pasangan, anak, orang tua) dan, bila diminta, kakek. */
export function isian({ kelamin = 'L', pasangan = false, anak = [], ayah = 'hidup', ibu = 'hidup', kakek = false }: Awal): Kasus {
  let kasus = kasusBaru(kelamin);
  kasus = pasangan ? tambahOrang(kasus, 'pasangan', kelamin === 'L' ? 'ISTRI' : 'SUAMI').kasus : tidakAda(kasus, 'pasangan');
  for (const kunci of anak) kasus = tambahOrang(kasus, 'anak', kunci).kasus;
  if (anak.length === 0) kasus = tidakAda(kasus, 'anak');
  for (const [kunci, keadaan] of [['AYAH', ayah], ['IBU', ibu]] as const) {
    kasus = isiBarisTetap(kasus, bagian('orangTua'), kunci, keadaan);
    const id = kunci === 'AYAH' ? kasus.graf.orang.PEWARIS!.idAyah! : kasus.graf.orang.PEWARIS!.idIbu!;
    if (keadaan === 'wafat') kasus = jawabLanjutan(kasus, id, 'PEWARIS', { jenis: 'wafat', waktu: 'sebelum' });
  }
  if (kakek) kasus = isiBarisTetap(kasus, bagian('kakekNenek'), 'KAKEK', 'hidup');
  return kasus;
}

const fpb = (a: bigint, b: bigint): bigint => (b === 0n ? a : fpb(b, a % b));

/** Bagian tiap orang sebagai pecahan tersederhana, hanya yang menerima. */
export function angka(kasus: Kasus): Record<IdOrang, string> {
  const tampilan = jalankan(kasus);
  if (tampilan.jenis !== 'biasa' || tampilan.hasil.status !== 'OK') throw new Error(`engine tidak OK: ${JSON.stringify(tampilan, (_k, v) => (typeof v === 'bigint' ? `${v}` : v))}`);
  const { tabel } = tampilan.hasil;
  const { tashih, aul, radd, ashl } = tabel.totalKolom;
  const total = (tashih ?? radd ?? aul ?? ashl)!;
  return Object.fromEntries(tabel.baris.flatMap(baris => Object.entries(baris.perOrang))
    .filter(([, sel]) => sel.saham > 0n)
    .map(([id, sel]) => { const pembagi = fpb(sel.saham, total); return [id, `${sel.saham / pembagi}/${total / pembagi}`]; }));
}
