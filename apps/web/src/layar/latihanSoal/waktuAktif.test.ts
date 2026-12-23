import { expect, it } from 'vitest';
import { detikDari, majuWaktu, sisaBatas, teksMenitDetik } from './waktuAktif';

it('waktu hanya bertambah saat tab terlihat dan tidak melompat saat kembali', () => {
  let k = { ms: 0, terakhir: 0 };
  k = majuWaktu(k, 1000, true);
  k = majuWaktu(k, 61_000, false); // tab tersembunyi satu menit
  k = majuWaktu(k, 62_000, true);
  expect(detikDari(k.ms)).toBe(2);
});
it('format m:ss dan sisa batas (negatif = lewat)', () => {
  expect(teksMenitDetik(245)).toBe('4:05');
  expect(sisaBatas(610, 10)).toBe(-10);
  expect(sisaBatas(100, 10)).toBe(500);
});
