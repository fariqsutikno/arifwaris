// Penghitung jumlah: anak dibatasi MAKS_ANAK (30) per peran; peran lain tetap memakai maksimal jenisnya (LAB-098).
import { expect, it } from 'vitest';
import { MAKS_ANAK, batasJumlah } from '../checklist';

it('anak 30, istri 4, ayah 1, peran lain tanpa batas', () => {
  expect(MAKS_ANAK).toBe(30);
  expect(batasJumlah('ANAK_LK')).toBe(30);
  expect(batasJumlah('ANAK_PR')).toBe(30);
  expect(batasJumlah('ISTRI')).toBe(4);
  expect(batasJumlah('AYAH')).toBe(1);
  expect(batasJumlah('SAUDARA_KANDUNG')).toBeUndefined();
});
