// Kerabat jauh yang harus sampai menerima angka, bukan sekadar punya pertanyaan.
import { expect, it } from 'vitest';
import { kasusBaru } from '../../kasus';
import { bagian, cari, isi, lengkapi, susun } from './keluargaUji';

const YATIM = () => susun(kasusBaru('L'), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum']).kasus;

it('saudara kakek menerima sisa sesudah istri [R03-2]', () => {
  const { kasus, id: [istri, kakek] } = susun(YATIM(), ['PEWARIS', 'ISTRI'], ['PEWARIS', 'KAKEK', 'sebelum']);
  const paman = isi(kasus, kakek!, 'SAUDARA_KANDUNG');
  expect(bagian(lengkapi(paman.kasus))).toEqual({ [istri!]: '1/4', [paman.id]: '3/4' });
});

it('sepupu laki-laki mengambil semuanya; anak perempuan paman tidak membuat dzawil arham ditanya', () => {
  const { kasus, id: [, paman] } = susun(YATIM(), ['PEWARIS', 'KAKEK', 'sebelum'], ['PEWARIS', 'PAMAN_KANDUNG', 'sebelum']);
  const sepupu = isi(kasus, 'PEWARIS', 'SEPUPU_KANDUNG');
  const lengkap = lengkapi(isi(sepupu.kasus, paman!, 'ANAK_PR').kasus);
  expect(bagian(lengkap)).toEqual({ [sepupu.id]: '1/1' });
  expect(cari(lengkap, 'dzawilArham:PEWARIS')).toBeUndefined();
});

it('cucu lewat anak perempuan yang sudah wafat menerima semuanya sebagai dzawil arham', () => {
  const { kasus, id: [putri] } = susun(YATIM(), ['PEWARIS', 'ANAK_PR', 'sebelum']);
  const cucu = isi(kasus, putri!, 'ANAK_LK');
  expect(bagian(lengkapi(cucu.kasus))).toEqual({ [cucu.id]: '1/1' });
});
