// Bagian tiap orang per harta beserta alasannya, dan keterangan satu orang di pohon.
import { describe, expect, test } from 'vitest';
import type { IdOrang } from '@waris/engine';
import { kasusBaru, type Kasus } from '../../kasus';
import { jelaskanOrang } from '../penjelasan';
import { hasilTiapHarta, kartuLengkap, penerimaHarta } from '../pembagian';
import { aturKeadaan, aturWaktu, centang, jawabPilihan, tambahOrang } from '../perubahan';
import { sebutan, teksPolos } from '../sebutan';
import { gabungKejadian } from '../waktuWafat';
import { beriNama } from './alat';
import { cari, isi, jawab, lengkapi, semua, susun } from './keluargaUji';

const hubungan = (kasus: Kasus, id: IdOrang) => jelaskanOrang(kasus, id)!.baris.find(b => b.label === 'Hubungan')!.isi;
const sebabPolos = (kasus: Kasus, id: IdOrang) =>
  hasilTiapHarta(kasus, id).map(h => [h.harta, h.status, h.teks, teksPolos(kasus, h.sebab)]);
const ahmad = () => beriNama(kasusBaru('L'), 'PEWARIS', 'Ahmad');

test('istri kedua menikah lagi: nomor istri tidak tertukar', () => {
  const { kasus, id: [pertama, kedua] } = susun(ahmad(), ['PEWARIS', 'ISTRI'], ['PEWARIS', 'ISTRI', 'sesudah']);
  const tanya = cari(kasus, `pasangan:${kedua}`)!;
  const menikah = tambahOrang(kasus, tanya, 'SUAMI');
  const suami = cari(menikah, tanya.id)!.orang[0]!;
  const dijawab = aturKeadaan(menikah, cari(menikah, tanya.id)!, suami, 'hidup');
  expect([pertama!, kedua!].map(id => sebutan(dijawab, id))).toEqual(['Istri ke-1', 'Istri ke-2']);
  expect(penerimaHarta(dijawab, kedua!)!.has(suami)).toBe(true);
  expect(penerimaHarta(dijawab, kedua!)!.has('PEWARIS')).toBe(false);
});

test('tidak mendapat bagian: penghalangnya disebut sesuai engine', () => {
  const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak'], ['anak:PEWARIS', 'tidak']),
    ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum'], ['PEWARIS', 'SAUDARA_KANDUNG'], ['PEWARIS', 'SAUDARA_SEBAPAK']);
  const [, , kandung, sebapak] = dasar.id as [IdOrang, IdOrang, IdOrang, IdOrang];
  expect(hasilTiapHarta(dasar.kasus, kandung)[0]!.status).toBe('ya');
  expect(hasilTiapHarta(dasar.kasus, sebapak)[0]).toMatchObject({ status: 'tidak', sebab: ['Terhalang ', { orang: kandung }] });
});

test('hubungan di keterangan menandai orang yang disebut, termasuk "Suami Istri ke-2"', () => {
  let kasus = ahmad();
  kasus = tambahOrang(kasus, cari(kasus, 'pasangan:PEWARIS')!, 'ISTRI');
  const istri = cari(kasus, 'pasangan:PEWARIS')!.orang[0]!;
  expect(hubungan(kasus, istri)).toEqual(['Istri ', { orang: 'PEWARIS' }]);
  kasus = aturKeadaan(kasus, cari(kasus, 'pasangan:PEWARIS')!, istri, 'wafat');
  const kosong = jelaskanOrang(kasus, istri)!;
  expect(kosong.adaKosong).toBe(true);
  expect(kosong.baris.filter(b => b.kosong).map(b => teksPolos(kasus, b.isi))).toEqual(['Sebelum atau sesudah Ahmad?']);
  kasus = aturWaktu(kasus, cari(kasus, 'pasangan:PEWARIS')!, istri, 'sesudah');
  const nikah = semua(kasus).find(p => p.milik === istri && p.kunci.includes('SUAMI'))!;
  kasus = tambahOrang(kasus, nikah, 'SUAMI');
  const suami = semua(kasus).find(p => p.id === nikah.id)!.orang[0]!;
  expect(hubungan(kasus, suami)).toEqual(['Suami ', { orang: istri }]);
});

test('cucu dari anak perempuan yang ikut wafat tetap punya sebutan, bukan "Kerabat"', () => {
  const { kasus, id: [putri] } = susun(ahmad(), ['PEWARIS', 'ANAK_PR', 'sebelum']);
  const cucu = isi(kasus, putri!, 'ANAK_PR', 'sesudah');
  expect(sebutan(cucu.kasus, cucu.id)).toBe('Anak perempuan dari Anak perempuan');
});

describe('keterangan satu orang', () => {
  test('almarhum pertama tidak bisa diubah; orang yang tidak ada tidak punya keterangan', () => {
    expect(jelaskanOrang(ahmad(), 'PEWARIS')).toEqual(
      { judul: 'Ahmad', baris: [{ label: 'Keadaan', isi: ['Almarhum'] }], bisaDiubah: false, adaKosong: false });
    expect(jelaskanOrang(ahmad(), 'tidak-ada')).toBeNull();
  });
  test('belum dipilih, belum tahu kabarnya, lalu lengkap', () => {
    let kasus = ahmad();
    kasus = tambahOrang(kasus, cari(kasus, 'anak:PEWARIS')!, 'ANAK_LK');
    const anak = cari(kasus, 'anak:PEWARIS')!.orang[0]!;
    const baris = () => jelaskanOrang(kasus, anak)!.baris.map(b => [b.label, teksPolos(kasus, b.isi)]);
    expect(baris()).toContainEqual(['Keadaan', 'Masih hidup atau wafat?']);
    expect(baris()).toContainEqual(['Ibu', 'Belum dicatat, tidak memengaruhi harta Ahmad']);
    kasus = aturKeadaan(kasus, cari(kasus, 'anak:PEWARIS')!, anak, 'belumTahu');
    expect(baris()).toContainEqual(['Kabar', 'Hilang tanpa kabar atau tidak?']);
    kasus = aturKeadaan(kasus, cari(kasus, 'anak:PEWARIS')!, anak, 'hidup');
    expect(baris()).toContainEqual(['Keadaan', 'Masih hidup']);
    expect(jelaskanOrang(kasus, anak)).toMatchObject({ judul: 'Anak laki-laki', bisaDiubah: true, adaKosong: false });
  });
});

describe('harta tiap almarhum', () => {
  test('penyebab wafat Ali terhalang dari harta Ali saja [R02-8]', () => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']),
      ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }], ['PEWARIS', 'ANAK_LK', 'hidup', { nama: 'Budi' }], ['PEWARIS', 'ANAK_PR']);
    const [ali, budi] = dasar.id as [IdOrang, IdOrang];
    let kasus = lengkapi(dasar.kasus);
    expect(kartuLengkap(kasus, ali)).toBe(true);
    kasus = jawabPilihan(kasus, cari(kasus, `sebab:${ali}`)!, 'ada');
    kasus = centang(kasus, cari(kasus, `sebab:${ali}`)!, budi, true);
    kasus = lengkapi(kasus);
    expect(sebabPolos(kasus, budi)).toEqual([
      ['Harta Ahmad', 'ya', 'Mendapat bagian', ''],
      ['Harta Ali', 'tidak', 'Tidak mendapat bagian', 'Menjadi penyebab wafatnya Ali'],
    ]);
  });

  test('yang wafat bersamaan tidak saling mewarisi [R12-6]', () => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']),
      ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }], ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Badu' }], ['PEWARIS', 'ANAK_PR']);
    const [ali, badu] = dasar.id as [IdOrang, IdOrang];
    const rantai = lengkapi(gabungKejadian(dasar.kasus, ali, badu, 'serentak'));
    expect(penerimaHarta(rantai, ali)!.has(badu)).toBe(false);
    expect(penerimaHarta(rantai, badu)!.has(ali)).toBe(false);
    expect(sebabPolos(rantai, ali)).toContainEqual(['Harta Badu', 'tidak', 'Tidak mendapat bagian', 'Yang wafat bersamaan tidak saling mewarisi']);

    const pertama = lengkapi(gabungKejadian(dasar.kasus, 'PEWARIS', ali, 'serentak'));
    expect(penerimaHarta(pertama, 'PEWARIS')!.has(ali)).toBe(false);
    expect(penerimaHarta(pertama, ali)!.has('PEWARIS')).toBe(false);
    expect(sebabPolos(pertama, ali)).toEqual([['Semua harta', 'tidak', 'Tidak mendapat bagian', 'Yang wafat bersamaan tidak saling mewarisi']]);
  });

  test('belum terjawab: tidak menebak bagian, menyebut sisa pertanyaan', () => {
    let kasus = ahmad();
    kasus = tambahOrang(kasus, cari(kasus, 'anak:PEWARIS')!, 'ANAK_LK');
    const anak = cari(kasus, 'anak:PEWARIS')!.orang[0]!;
    expect(hasilTiapHarta(kasus, anak)).toEqual([]);
    kasus = aturKeadaan(kasus, cari(kasus, 'anak:PEWARIS')!, anak, 'hidup');
    expect(kartuLengkap(kasus, 'PEWARIS')).toBe(false);
    expect(hasilTiapHarta(kasus, anak)[0]!.teks).toBe('Sementara: mendapat bagian');
    kasus = tambahOrang(kasus, cari(kasus, 'anak:PEWARIS')!, 'ANAK_PR');
    const sisa = semua(kasus).filter(p => p.kurang !== null).length;
    expect(sebabPolos(kasus, anak)).toEqual([['Harta Ahmad', 'belum', 'Dihitung sesudah semua terjawab', `Tinggal ${sisa} pertanyaan lagi`]]);
  });

  // Engine satu harta menganggap orang `tidakDiketahui` bukan ahli waris; itu tidak boleh tampil sebagai jawaban [R13-6].
  test('ada yang belum pasti: belum bisa dihitung', () => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']), ['PEWARIS', 'ANAK_LK', 'belumTahu'], ['PEWARIS', 'ANAK_PR']);
    const [hilang, anak] = dasar.id as [IdOrang, IdOrang];
    const kasus = lengkapi(dasar.kasus);
    expect(penerimaHarta(kasus, 'PEWARIS')).toBeNull();
    expect(sebabPolos(kasus, hilang)).toEqual([['Harta Ahmad', 'belum', 'Belum bisa dihitung', 'Masih ada yang belum pasti']]);
    expect(sebabPolos(kasus, anak)[0]![1]).toBe('belum');
  });

  test('yang dikandung sesudah seseorang wafat tidak mewarisi hartanya', () => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']), ['PEWARIS', 'ANAK_LK'], ['PEWARIS', 'ANAK_PR']);
    const [putra, putri] = dasar.id as [IdOrang, IdOrang];
    const kasus: Kasus = { ...lengkapi(dasar.kasus), dikandungSetelahWafat: { [putra]: 'PEWARIS' } };
    expect([...penerimaHarta(kasus, 'PEWARIS')!]).toEqual([putri]);
  });
});
