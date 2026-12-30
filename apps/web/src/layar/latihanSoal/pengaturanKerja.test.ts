import { beforeEach, expect, test } from 'vitest';
import { bacaPengaturanKerja, bacaTampilWaktu, simpanPengaturanKerja, simpanTampilWaktu } from './pengaturanKerja';

beforeEach(() => localStorage.clear());

test('tanpa titipan: stopwatch dan petunjuk tersedia', () => {
  expect(bacaPengaturanKerja('K-01')).toEqual({ mode: 'latihan', batasMenit: null, tanpaPetunjuk: false, kaliTambah: 0 });
});
test('titipan per kode soal', () => {
  simpanPengaturanKerja('K-01', { batasMenit: 10, tanpaPetunjuk: true });
  expect(bacaPengaturanKerja('K-01')).toMatchObject({ mode: 'latihan', batasMenit: 10, tanpaPetunjuk: true });
  expect(bacaPengaturanKerja('K-02').batasMenit).toBeNull();
});
test('tampil waktu diingat, bawaan tampil', () => {
  expect(bacaTampilWaktu()).toBe(true);
  simpanTampilWaktu(false);
  expect(bacaTampilWaktu()).toBe(false);
});
