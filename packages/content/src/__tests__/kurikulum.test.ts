import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { JUMLAH_MODUL, LEVEL_PELAJAR, MODUL_DARI_BAB_KB, PENDEK_MODUL } from '../kurikulum.js';

describe('peta kurikulum latihan', () => {
  it('punya 15 modul, tiap modul bernama pendek', () => {
    expect(JUMLAH_MODUL).toBe(15);
    expect(Object.keys(PENDEK_MODUL).map(Number)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(Object.values(PENDEK_MODUL).every(nama => nama.length > 0)).toBe(true);
  });

  it('bab KB 1–14 dipetakan ke modul yang sah (spec 2.1)', () => {
    expect(Object.keys(MODUL_DARI_BAB_KB).map(Number)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
    expect(MODUL_DARI_BAB_KB).toMatchObject({ 1: 1, 2: 2, 3: 2, 4: 3, 5: 4, 6: 5, 7: 9, 8: 10, 9: 6, 10: 7, 11: 8, 12: 11, 13: 13, 14: 12 });
    expect(Object.values(MODUL_DARI_BAB_KB).every(modul => modul >= 1 && modul <= JUMLAH_MODUL)).toBe(true);
  });

  it('enam level A1–C2 menutup 15 modul tepat sekali (spec 9.6)', () => {
    expect(LEVEL_PELAJAR.map(level => level.kode)).toEqual(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
    expect(LEVEL_PELAJAR.flatMap(level => level.modul)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  });

  it('tabel modul_bab_kb di SQL sama dengan MODUL_DARI_BAB_KB (satu sumber)', () => {
    const sql = readFileSync(new URL('../../../../supabase/migrations/20261213000004_hasil_soal.sql', import.meta.url), 'utf8');
    const isi = sql.match(/insert into modul_bab_kb[^;]*;/s)?.[0] ?? '';
    const pasangan = [...isi.matchAll(/\((\d+),\s*(\d+)\)/g)].map(cocok => [Number(cocok[1]), Number(cocok[2])] as const);
    expect(Object.fromEntries(pasangan)).toEqual(MODUL_DARI_BAB_KB);
  });
});
