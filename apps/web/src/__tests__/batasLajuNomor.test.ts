import { expect, it } from 'vitest';
import { buatBatasLaju } from '../../../../supabase/functions/nomor-soal/batasLaju';

it('60 permintaan per menit per pengirim; jendela bergeser; pengirim lain tidak terpengaruh', () => {
  const izinkan = buatBatasLaju(60, 60_000);
  for (let i = 0; i < 60; i++) expect(izinkan('a', 1000 + i)).toBe(true);
  expect(izinkan('a', 1100)).toBe(false);
  expect(izinkan('b', 1100)).toBe(true);
  expect(izinkan('a', 1000 + 60_000)).toBe(true); // yang tertua sudah keluar jendela
  expect(izinkan('a', 1000 + 60_000)).toBe(false);
});
