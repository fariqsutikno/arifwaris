import { expect, test } from 'vitest';
import { bacaRute, tulisRute, type Rute } from '../rute';

const CONTOH: Rute[] = [
  { layar: 'beranda' }, { layar: 'menu', menu: 'pustaka', tab: 'syahid' }, { layar: 'entri', entriId: 'abc' },
  { layar: 'entriBaru', jenis: 'faq' }, { layar: 'review' }, { layar: 'peran' },
];
test.each(CONTOH)('bolak-balik %o', rute => expect(bacaRute(tulisRute(rute))).toEqual(rute));
test('hash kosong → beranda; alamat tak dikenal / jenis tak sah → tidakAda (bukan Beranda diam-diam)', () => {
  expect(bacaRute('')).toEqual({ layar: 'beranda' });
  expect(bacaRute('#/')).toEqual({ layar: 'beranda' });
  expect(bacaRute('#/konten/faq')).toEqual({ layar: 'tidakAda' });
  expect(bacaRute('#/baru/bukan_jenis')).toEqual({ layar: 'tidakAda' });
  expect(bacaRute('#/menu/bukan')).toEqual({ layar: 'tidakAda' });
  expect(bacaRute('#/entri')).toEqual({ layar: 'tidakAda' });
});
test('menu tanpa tab / tab bukan miliknya → tab bawaan', () => {
  expect(bacaRute('#/menu/aplikasi')).toEqual({ layar: 'menu', menu: 'aplikasi', tab: 'layar' });
  expect(bacaRute('#/menu/pustaka/faq')).toEqual({ layar: 'menu', menu: 'pustaka', tab: 'kitab' });
});
test('kueri saring pada menu & isian awal entri baru ikut bolak-balik', () => {
  const menu: Rute = { layar: 'menu', menu: 'soal_kuis', tab: 'soal_kuis', kueri: { status: 'draf', cari: 'ibu 1/3' } };
  expect(bacaRute(tulisRute(menu))).toEqual(menu);
  expect(bacaRute('#/baru/materi?modul=3')).toEqual({ layar: 'entriBaru', jenis: 'materi', kueri: { modul: '3' } });
  expect(tulisRute({ layar: 'menu', menu: 'faq', tab: 'faq', kueri: {} })).toBe('#/menu/faq/faq');
});

test('tautan entri membawa slug sebagai pemanis; dibaca tetap entriId (ADM-048)', () => {
  expect(tulisRute({ layar: 'entri', entriId: 'm-81', slug: 'apa-itu-faraidh' })).toBe('#/entri/m-81/apa-itu-faraidh');
  expect(bacaRute('#/entri/m-81/apa-itu-faraidh')).toEqual({ layar: 'entri', entriId: 'm-81' });
});
