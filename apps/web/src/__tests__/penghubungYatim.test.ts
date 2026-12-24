import { expect, it } from 'vitest';
import { hapusBaris } from '../isianBagian';
import { keluargaBudi, tambah } from './fixtures/kanvas';

it('paman dihapus: kakek-nenek penghubung dari ayah ikut hilang dari pohon (LAB-026)', () => {
  const { kasus, ayah } = keluargaBudi();
  const dengan = tambah(kasus, 'PEWARIS', 'PAMAN_KANDUNG');
  expect(Object.values(dengan.kasus.graf.orang).filter(orang => orang.penghubung)).toHaveLength(2);
  const sesudah = hapusBaris(dengan.kasus, dengan.id);
  expect(Object.values(sesudah.graf.orang).filter(orang => orang.penghubung)).toHaveLength(0);
  expect(sesudah.graf.orang[ayah]?.idAyah).toBeUndefined();
});
