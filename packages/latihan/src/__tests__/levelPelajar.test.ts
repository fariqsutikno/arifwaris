import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { LEVEL_PELAJAR } from '@waris/content';
import { levelPelajar, PORSI_MAHIR_UNTUK_LEVEL } from '../penguasaan/levelPelajar.js';
import type { TingkatBab } from '../penguasaan/tingkatBab.js';

const SEMUA_MODUL = Array.from({ length: 15 }, (_, i) => i + 1);
const tingkat = (isi: Record<number, TingkatBab>) => new Map<number, TingkatBab>(Object.entries(isi).map(([modul, nilai]) => [Number(modul), nilai]));
const semuaBerlatih = new Set(SEMUA_MODUL);
const hitung = (isi: Record<number, TingkatBab>, berlatih: ReadonlySet<number> = semuaBerlatih) => levelPelajar(tingkat(isi), LEVEL_PELAJAR, berlatih);

describe('levelPelajar (spec 9.6)', () => {
  it('ambang Mahir 60%', () => expect(PORSI_MAHIR_UNTUK_LEVEL).toBe(0.6));

  it('belum ada level bila belum ada yang Paham', () => expect(hitung({})).toBe(-1));

  it('contoh mockup: 2 dari 3 modul A1 Mahir + semua Paham → A1', () => {
    expect(hitung({ 1: 3, 2: 3, 3: 2 })).toBe(0);
  });
  it('contoh mockup: 1 dari 3 Mahir → belum ada level', () => {
    expect(hitung({ 1: 3, 2: 2, 3: 2 })).toBe(-1);
  });
  it('semua Mahir tetapi satu modul baru Dicoba → belum ada level', () => {
    expect(hitung({ 1: 3, 2: 3, 3: 1 })).toBe(-1);
  });

  it('level dengan 2 modul butuh keduanya Mahir (1 dari 2 = 50% < 60%)', () => {
    const a1 = { 1: 3, 2: 3, 3: 3 } as const;
    expect(hitung({ ...a1, 4: 3, 5: 2 })).toBe(0);
    expect(hitung({ ...a1, 4: 3, 5: 3 })).toBe(1);
  });

  it('naik berurutan: syarat A2 terpenuhi tetapi A1 belum → belum ada level', () => {
    expect(hitung({ 1: 2, 2: 2, 3: 2, 4: 3, 5: 3 })).toBe(-1);
  });

  it('modul tanpa latihan tidak ikut syarat maupun pembagi', () => {
    const sampaiA2 = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3 } as const;
    const tanpa8 = new Set(SEMUA_MODUL.filter(modul => modul !== 8));
    expect(hitung({ ...sampaiA2, 6: 3, 7: 3 }, tanpa8)).toBe(2);
    expect(hitung({ ...sampaiA2, 6: 3, 7: 3 }, semuaBerlatih)).toBe(1); // modul 8 berlatih tetapi tingkat 0
  });

  it('level yang semua modulnya tanpa latihan dilewati bila level di bawahnya terpenuhi', () => {
    const peta = [{ modul: [1] }, { modul: [2] }, { modul: [3] }];
    const berlatih = new Set([1, 3]);
    expect(levelPelajar(tingkat({ 1: 3, 3: 3 }), peta, berlatih)).toBe(2);
    expect(levelPelajar(tingkat({ 1: 2, 3: 3 }), peta, berlatih)).toBe(-1);
  });

  it('C2 tercapai bila semua modul berlatih Mahir (tidak ada level 7)', () => {
    expect(hitung(Object.fromEntries(SEMUA_MODUL.map(modul => [modul, 3])) as Record<number, TingkatBab>)).toBe(5);
  });

  it('property: menaikkan tingkat satu modul tidak pernah menurunkan level', () => {
    const tingkatArb = fc.constantFrom<TingkatBab>(0, 1, 2, 3, 4);
    fc.assert(fc.property(
      fc.array(tingkatArb, { minLength: 15, maxLength: 15 }), fc.subarray(SEMUA_MODUL, { minLength: 1 }), fc.integer({ min: 0, max: 14 }), tingkatArb,
      (nilai, berlatih, indeks, baru) => {
        const sebelum = new Map<number, TingkatBab>(nilai.map((t, i) => [i + 1, t]));
        const sesudah = new Map(sebelum).set(indeks + 1, Math.max(baru, sebelum.get(indeks + 1)!) as TingkatBab);
        const kumpulan = new Set(berlatih);
        return levelPelajar(sesudah, LEVEL_PELAJAR, kumpulan) >= levelPelajar(sebelum, LEVEL_PELAJAR, kumpulan);
      }));
  });
});
