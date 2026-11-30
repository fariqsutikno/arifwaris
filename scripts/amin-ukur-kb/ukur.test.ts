import { describe, expect, it } from 'vitest';
import { SOAL_UKUR, type SoalUkur } from './pertanyaan';
import { cocokHarapan, harapanTakBertemu, peringkatPertama, ringkas } from './ukur';

const soal = (harapan: string[], tambahan: Partial<SoalUkur> = {}): SoalUkur => ({ id: 'x', jenis: 'awam', pertanyaan: 'q', harapan, ...tambahan });
const hasil = (...id: string[]) => id.map(i => ({ id: i, madzhab: i.endsWith('-hnb') ? 'HNB' : 'SYF' }));

describe('cocokHarapan', () => {
  it('awalan harus berbatas tanda hubung', () => {
    expect(cocokHarapan({ id: '04/4-4-istri-zawjah', madzhab: 'SYF' }, soal(['04/4-4']))).toBe(true);
    expect(cocokHarapan({ id: '04/4-40-lain', madzhab: 'SYF' }, soal(['04/4-4']))).toBe(false);
  });
  it('overlay hanya sah untuk soal madzhab itu', () => {
    const potongan = { id: '04/4-4-istri-hnb', madzhab: 'HNB' };
    expect(cocokHarapan(potongan, soal(['04/4-4']))).toBe(false);
    expect(cocokHarapan(potongan, soal(['04/4-4'], { madzhab: 'HNB' }))).toBe(true);
  });
});

describe('ringkas', () => {
  it('recall@5 dan MRR hanya dari soal berharapan; tanpa harapan dihitung terpisah', () => {
    const cocok = { soal: soal(['a/1']), urutan: hasil('b/1', 'a/1-x') };      // peringkat 2
    const luput = { soal: soal(['a/1']), urutan: hasil('b/1', 'b/2', 'b/3', 'b/4', 'b/5', 'a/1') };   // peringkat 6
    const tanpa = { soal: soal([], { jenis: 'tanpa-kb' }), urutan: [] };
    const r = ringkas([cocok, luput, tanpa]);
    expect(r.semua).toEqual({ n: 2, recall5: 0.5, mrr: (1 / 2 + 1 / 6) / 2 });
    expect(r.tanpaKb).toEqual({ n: 1, kosong: 1, rataHasil: 0 });
    expect(peringkatPertama(luput)).toBe(6);
  });
});

describe('kumpulan ukur', () => {
  it('80–100 butir, id unik, dan 30 pertanyaan uji penyedia ikut', () => {
    expect(SOAL_UKUR.length).toBeGreaterThanOrEqual(80);
    expect(SOAL_UKUR.length).toBeLessThanOrEqual(100);
    expect(new Set(SOAL_UKUR.map(s => s.id)).size).toBe(SOAL_UKUR.length);
    expect(SOAL_UKUR.filter(s => s.id.startsWith('uji-'))).toHaveLength(30);
  });
  it('harapanTakBertemu menandai awalan yang tak ada di KB', () => {
    expect(harapanTakBertemu([soal(['04/4-4', 'zz/9'])], hasil('04/4-4-istri'))).toEqual(['x: zz/9']);
  });
});
