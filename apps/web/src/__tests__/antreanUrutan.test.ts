import { describe, expect, it } from 'vitest';
import { geserUrutan, urutanDariTahun } from '../antreanUrutan';
import { nilaiPilihan } from '../isian/pertanyaan';
import type { Kasus } from '../kasus';
import { keluargaKarto } from './fixtures/kanvas';

const tahun = (t: number) => ({ wafat: { tahun: t, kiraKira: false } });

describe('menggeser urutan wafat (spec kanvas 9.1)', () => {
  it('urutan bertahun tidak bisa digeser: urutanDariTahun true, geserUrutan tidak mengubah', () => {
    const { kasus, sumi, budi } = keluargaKarto();
    const bertahun: Kasus = { ...kasus, waktu: { [sumi]: tahun(1990), [budi]: tahun(1998) } };
    expect(urutanDariTahun(bertahun, sumi, budi)).toBe(true);
    expect(geserUrutan(bertahun, budi, -1)).toBe(bertahun);
    expect(geserUrutan(kasus, budi, -1).urutanWafat).toEqual([budi, sumi]);
  });

  it('pasangan yang digeser tercatat terjawab, jadi isian tidak menanyakannya lagi', () => {
    const { kasus, sumi, budi } = keluargaKarto();
    const digeser = geserUrutan(kasus, budi, -1);
    expect(nilaiPilihan(digeser, { id: `urutan:${[sumi, budi].sort().join(':')}` })).toBe(budi);
  });
});
