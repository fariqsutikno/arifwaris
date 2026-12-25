// Menyapu isian acak ber-seed: sesudah semua bagian dijawab, menambah kerabat yang tidak pernah ditanyakan tidak boleh
// mengubah hasil siapa pun. Yang TIDAK dicakup sapuan ini, jadi lulusnya tidak membuktikan apa pun tentangnya:
// saudara kakek; orang hilang, beda agama, atau pembunuh (juga janin dan khuntsa); almarhum kedua dan seterusnya.
import { describe, expect, it } from 'vitest';
import { jalankan } from '@waris/latihan';
import type { GrafKeluarga, IdOrang, KunciAhliWaris } from '@waris/engine';
import { tambahAhliWaris, ubahOrang } from '../checklist';
import { selesaikanJalur, type KunciHubungan } from '../hubunganPohon';
import { isiBarisTetap, jawabAdaTidak, orangDenganKunci, slotTetap, tambahBaris, tambahDzawilArham } from '../isianBagian';
import { jawabLanjutan, pilihKeadaan } from '../keadaanBaris';
import type { Kasus } from '../kasus';
import { anggotaBagian, bagianLengkap, buatBagian, daftarBagian, KUNCI_PER_KELOMPOK, kunciBagian, type Bagian } from '../kelompok';
import { isian, orangBaru, tampil } from './fixtures/isian';

const JUMLAH_KASUS = 300;
/** Sering "Tidak" supaya cukup banyak isian yang sampai tidak punya ashabul furudh maupun ashabah. */
const PELUANG_TIDAK = 0.75;
/** Ayah, ibu, kakek, nenek lebih sering sudah wafat, dengan alasan yang sama. */
const PELUANG_HIDUP = 0.3;
const PELUANG_ANAK_WAFAT = 0.3;
/** Satu aliran untuk semua kasus: benih per kasus yang berdekatan menghasilkan pilihan pertama yang berkorelasi. */
const BENIH = 20261224;
const acakDari = (benih: number) => () => (benih = (benih * 48271) % 2147483647) / 2147483647;
type Acak = () => number;
const pilih = <T,>(acak: Acak, daftar: readonly T[]): T => daftar[Math.floor(acak() * daftar.length)]!;

const HUBUNGAN_LANGSUNG: KunciHubungan[] = ['bibiDariAyah', 'bibiDariIbu', 'pamanDariIbu', 'kakekDariIbu'];

function isiKeadaan(kasus: Kasus, id: IdOrang, milik: IdOrang, keadaan: 'hidup' | 'wafat'): Kasus {
  const hasil = pilihKeadaan(kasus, id, keadaan, milik);
  return keadaan === 'wafat' ? jawabLanjutan(hasil, id, milik, { jenis: 'wafat', waktu: 'sebelum' }) : hasil;
}

function jawab(kasus: Kasus, bagian: Bagian, acak: Acak): Kasus {
  if (bagian.jenis === 'orangTua' || bagian.jenis === 'kakekNenek') {
    return slotTetap(kasus, bagian).filter(kunci => orangDenganKunci(kasus, bagian.milik, kunci).length === 0)
      .reduce((k, kunci) => {
        const terisi = isiBarisTetap(k, bagian, kunci, 'hidup');
        return acak() < PELUANG_HIDUP ? terisi : isiKeadaan(terisi, orangDenganKunci(terisi, bagian.milik, kunci)[0]!, bagian.milik, 'wafat');
      }, kasus);
  }
  // Sudah berisi (dicatat lewat bagian lain): "Ya" sudah tercentang, pengguna tinggal menekan Lanjut.
  if (bagian.jenis === 'dzawilArham' && anggotaBagian(kasus, bagian).length > 0) return jawabAdaTidak(kasus, bagian, true);
  if (acak() < PELUANG_TIDAK) return jawabAdaTidak(kasus, bagian, false);
  if (bagian.jenis === 'dzawilArham') {
    const hasil = selesaikanJalur(kasus.graf, bagian.milik, pilih(acak, HUBUNGAN_LANGSUNG), { nama: 'Zaid' });
    if (!('graf' in hasil)) return jawabAdaTidak(kasus, bagian, false);
    const sesudah = tambahDzawilArham(kasus, hasil.graf);
    return isiKeadaan(sesudah, orangBaru(kasus, sesudah), bagian.milik, 'hidup');
  }
  const sesudah = tambahBaris(kasus, bagian, pilih(acak, kunciBagian(kasus, bagian)));
  return isiKeadaan(sesudah, orangBaru(kasus, sesudah), bagian.milik, 'hidup');
}

function kasusAcak(acak: Acak): Kasus {
  const separuh = () => acak() < 0.5;
  let kasus = isian({
    kelamin: separuh() ? 'L' : 'P', pasangan: separuh(), ayah: acak() < PELUANG_HIDUP ? 'hidup' : 'wafat', ibu: acak() < PELUANG_HIDUP ? 'hidup' : 'wafat',
    anak: acak() < 0.6 ? [] : [pilih(acak, ['ANAK_LK', 'ANAK_PR'] as const)],
  });
  for (const id of anggotaBagian(kasus, buatBagian('anak', 'PEWARIS'))) {
    if (acak() < PELUANG_ANAK_WAFAT) kasus = isiKeadaan(kasus, id, 'PEWARIS', 'wafat');
  }
  const BATAS_PUTARAN = 30;
  for (let putaran = 0; putaran < BATAS_PUTARAN; putaran++) {
    const belum = daftarBagian(kasus).find(satu => satu.jenis !== 'halLain' && satu.jenis !== 'kamu' && !bagianLengkap(kasus, satu));
    if (!belum) return kasus;
    kasus = jawab(kasus, belum, acak);
  }
  throw new Error('isian tidak selesai');
}

type Tambah = (graf: GrafKeluarga) => GrafKeluarga;
const orangBaruGraf = (sebelum: GrafKeluarga, sesudah: GrafKeluarga) =>
  Object.keys(sesudah.orang).find(id => !sebelum.orang[id] && !sesudah.orang[id]!.penghubung)!;
const lewatKunci = (kunci: KunciAhliWaris): Tambah => graf => tambahAhliWaris(graf, 'PEWARIS', kunci);
/** Orang tua yang sudah wafat (`induk`) beserta anaknya: cucu lewat anak pr, anak pr saudara. */
const lewatYangWafat = (induk: KunciAhliWaris, anak: KunciAhliWaris): Tambah => graf => {
  const denganInduk = tambahAhliWaris(graf, 'PEWARIS', induk);
  const id = orangBaruGraf(graf, denganInduk);
  return ubahOrang(tambahAhliWaris(denganInduk, id, anak), id, { statusHidup: 'wafat' });
};
const lewatHubungan = (hubungan: KunciHubungan): Tambah => graf => {
  const hasil = selesaikanJalur(graf, 'PEWARIS', hubungan, { nama: 'Zaid' });
  if (!('graf' in hasil)) throw new Error('posisi terisi');
  return hasil.graf;
};

/** Semua yang TIDAK ditanyakan kepada pengguna pada kasus ini. */
function yangTidakDitanya(kasus: Kasus): Array<[string, Tambah]> {
  const daftar: Array<[string, Tambah]> = [];
  const kakekNenek = daftarBagian(kasus).find(satu => satu.id === 'kakekNenek:PEWARIS');
  for (const kunci of KUNCI_PER_KELOMPOK.kakekNenek!) {
    if (!kakekNenek || !slotTetap(kasus, kakekNenek).includes(kunci)) daftar.push([kunci, lewatKunci(kunci)]);
  }
  for (const jenis of ['saudara', 'jauh'] as const) {
    if (!tampil(kasus, jenis)) for (const kunci of KUNCI_PER_KELOMPOK[jenis]!) daftar.push([kunci, lewatKunci(kunci)]);
  }
  // Bagian yang tampil tetapi tidak pernah dikunjungi belum menanyakan apa pun.
  if (!kasus.kelompokDijawab?.PEWARIS?.includes('dzawilArham')) {
    for (const hubungan of HUBUNGAN_LANGSUNG) daftar.push([hubungan, lewatHubungan(hubungan)]);
    daftar.push(['cucu dari anak pr', lewatYangWafat('ANAK_PR', 'ANAK_PR')], ['anak pr saudara', lewatYangWafat('SAUDARA_KANDUNG', 'ANAK_PR')]);
  }
  return daftar;
}

function sidik(kasus: Kasus): string {
  const tampilan = jalankan(kasus);
  if (tampilan.jenis !== 'biasa' || tampilan.hasil.status !== 'OK') return tampilan.jenis === 'biasa' ? tampilan.hasil.status : tampilan.jenis;
  const { tabel } = tampilan.hasil;
  const { tashih, aul, radd, ashl } = tabel.totalKolom;
  const total = (tashih ?? radd ?? aul ?? ashl)!;
  const fpb = (a: bigint, b: bigint): bigint => (b === 0n ? a : fpb(b, a % b));
  return tabel.baris.flatMap(baris => Object.entries(baris.perOrang)).filter(([, sel]) => sel.saham > 0n)
    .map(([id, sel]) => `${id}=${sel.saham / fpb(sel.saham, total)}/${total / fpb(sel.saham, total)}`).sort().join(' ');
}

/** Satu atau dua tambahan; yang posisinya sudah penuh dilewati. */
function ubahHasil(kasus: Kasus): string[] {
  const sebelum = sidik(kasus);
  const calon = yangTidakDitanya(kasus);
  return calon.flatMap(([nama, tambah], indeks) => [[[nama, tambah]] as const, ...calon.slice(indeks).map(lain => [[nama, tambah], lain] as const)])
    .flatMap(kombinasi => {
      let graf = kasus.graf;
      try { for (const [, tambah] of kombinasi) graf = tambah(graf); } catch { return []; }
      const sesudah = sidik({ ...kasus, graf });
      return sesudah === sebelum ? [] : [`${kombinasi.map(([satu]) => satu).join(' + ')}: ${sebelum} -> ${sesudah}`];
    });
}

describe('sapuan isian almarhum pertama', () => {
  it(`${JUMLAH_KASUS} isian acak: kerabat yang tidak ditanyakan tidak mengubah hasil`, () => {
    const temuan: unknown[] = [];
    const acak = acakDari(BENIH);
    let tanpaDzawilArham = 0;
    let denganDzawilArham = 0;
    for (let nomor = 1; nomor <= JUMLAH_KASUS; nomor++) {
      const kasus = kasusAcak(acak);
      if (tampil(kasus, 'dzawilArham')) denganDzawilArham++; else tanpaDzawilArham++;
      const ubah = ubahHasil(kasus);
      if (ubah.length) temuan.push({ nomor, keluarga: daftarBagian(kasus).map(satu => satu.id), graf: kasus.graf, ubah: ubah.slice(0, 3) });
    }
    expect(temuan.slice(0, 3)).toEqual([]);
    // Sapuan yang tidak pernah sampai ke dzawil arham tidak membuktikan apa pun tentang bagian itu.
    expect([denganDzawilArham > 10, tanpaDzawilArham > 10]).toEqual([true, true]);
  }, 120_000);
});
