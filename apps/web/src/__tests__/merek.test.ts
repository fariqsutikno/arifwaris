import { expect, test } from 'vitest';
import { samakanMerek } from '../terjemah';

test('nama produk satu: LabWaris, tanpa mengubah nama orang', () => {
  expect(samakanMerek('Tentang ARIF · Coba di ArifLab · Arif Waris · Ustaz Arif Husnul Khuluq'))
    .toBe('Tentang LabWaris · Coba di Lab Hitung · LabWaris · Ustaz Arif Husnul Khuluq');
});

test('nama produk tampil sebagai LabWaris, nama orang tetap', async () => {
  vi.resetModules();
  const { samarkanMerek } = await import('../terjemah');
  expect(samarkanMerek('Tentang ARIF · Coba di ArifLab · Arif Waris · Ustaz Arif Husnul Khuluq'))
    .toBe('Tentang LabWaris · Coba di Lab Hitung · LabWaris · Ustaz Arif Husnul Khuluq');
});
