import { beforeEach, expect, test } from 'vitest';
import { BATAS_SOAL_BERISIAN, bacaIsianSoal, bacaPercobaanSoal, hapusIsianSoal, naikkanPercobaanSoal, simpanIsianSoal, simpanKeputusanGharqa } from '../isianSoal';

beforeEach(() => localStorage.clear());
const isian = { kepala: {}, sel: { a: { b: '1/2' } } };

test('simpan, baca, hapus per kode soal', () => {
  simpanIsianSoal('K-01', isian, 5, undefined, 1000);
  simpanIsianSoal('K-02', isian, 3, undefined, 2000);
  expect(bacaIsianSoal('K-01')).toEqual({ isian, diubahPada: 1000, jumlahKotak: 5 });
  hapusIsianSoal('K-01');
  expect(bacaIsianSoal('K-01')).toBeNull();
  expect(bacaIsianSoal('K-02')).not.toBeNull();
});

test('JSON rusak terbaca sebagai tidak ada', () => {
  localStorage.setItem('arif-waris:isian-soal', '{rusak');
  expect(bacaIsianSoal('K-01')).toBeNull();
});

test('nomor percobaan naik, bertahan walau isian dihapus, dan ikut tersimpan bersama isian', () => {
  expect(bacaPercobaanSoal('K-01')).toBe(0);
  simpanIsianSoal('K-01', isian, 5, undefined, 1000);
  naikkanPercobaanSoal('K-01');
  expect(bacaPercobaanSoal('K-01')).toBe(1);
  expect(bacaIsianSoal('K-01')?.isian).toEqual({ kepala: {}, sel: {} });
  simpanIsianSoal('K-01', isian, 5, undefined, 2000);
  expect(bacaPercobaanSoal('K-01')).toBe(1);
  hapusIsianSoal('K-01');
  expect(bacaPercobaanSoal('K-01')).toBe(1);
});

test('isian dari revisi lain dibuang saat dibaca; isian lama tanpa revisi tetap dipakai', () => {
  simpanIsianSoal('K-09', isian, 1, 'rev-1');
  expect(bacaIsianSoal('K-09', 'rev-1')?.isian).toEqual(isian);
  expect(bacaIsianSoal('K-09', 'rev-2')).toBeNull();
  simpanIsianSoal('K-10', isian, 1);
  expect(bacaIsianSoal('K-10', 'rev-2')?.isian).toEqual(isian);
});

test('keputusan gharqa tersimpan per revisi dan dibuang bila revisi soal berbeda', () => {
  simpanKeputusanGharqa('G-01', 'tidakSalingMewarisi', 'rev-1', 1000);
  expect(bacaIsianSoal('G-01', 'rev-1')?.keputusan).toBe('tidakSalingMewarisi');
  expect(bacaIsianSoal('G-01', 'rev-2')).toBeNull();
  hapusIsianSoal('G-01');
  expect(bacaIsianSoal('G-01')).toBeNull();
});

test('detik aktif tersimpan dan tidak hilang saat isian diubah', async () => {
  const { simpanDetikAktif } = await import('../isianSoal');
  simpanIsianSoal('K-01', isian, 5, undefined, 1000);
  simpanDetikAktif('K-01', 95);
  simpanIsianSoal('K-01', { kepala: {}, sel: {} }, 5, undefined, 2000);
  expect(bacaIsianSoal('K-01')?.detikAktif).toBe(95);
});

test('lebih dari 200 soal: yang terlama dibuang bersama tabel hartanya, nomor percobaan bertahan', () => {
  simpanKeputusanGharqa('G-01', 'tidakSalingMewarisi', undefined, 1);
  simpanIsianSoal('G-01:zaid', isian, 5, undefined, 2);
  naikkanPercobaanSoal('K-lama');
  simpanIsianSoal('K-lama', isian, 5, undefined, 3);
  for (let nomor = 1; nomor <= BATAS_SOAL_BERISIAN - 2; nomor++) simpanIsianSoal(`K-${nomor}`, isian, 5, undefined, 1000 + nomor);
  expect(bacaIsianSoal('G-01:zaid')?.isian).toEqual(isian);   // tepat 200 soal: belum ada yang dibuang

  simpanIsianSoal('K-baru', isian, 5, undefined, 5000);
  expect(bacaIsianSoal('G-01')).toBeNull();
  expect(bacaIsianSoal('G-01:zaid')).toBeNull();
  expect(bacaIsianSoal('K-lama')?.isian).toEqual(isian);

  simpanIsianSoal('K-baru-2', isian, 5, undefined, 5001);
  expect(bacaIsianSoal('K-lama')?.isian).toEqual({ kepala: {}, sel: {} });
  expect(bacaPercobaanSoal('K-lama')).toBe(1);
  expect(bacaIsianSoal('K-1')?.isian).toEqual(isian);
});
