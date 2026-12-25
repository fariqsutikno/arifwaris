import { expect, it } from 'vitest';
import { hapusOrangDariKasus } from '../hapus';
import { keluargaBudi, tambah } from '../../__tests__/fixtures/kanvas';

it('paman dihapus: kakek-nenek penghubung dari ayah ikut hilang dari pohon (LAB-026)', () => {
  const { kasus, ayah } = keluargaBudi();
  const dengan = tambah(kasus, 'PEWARIS', 'PAMAN_KANDUNG');
  expect(Object.values(dengan.kasus.graf.orang).filter(orang => orang.penghubung)).toHaveLength(2);
  const sesudah = hapusOrangDariKasus(dengan.kasus, dengan.id);
  expect(Object.values(sesudah.graf.orang).filter(orang => orang.penghubung)).toHaveLength(0);
  expect(sesudah.graf.orang[ayah]?.idAyah).toBeUndefined();
});
