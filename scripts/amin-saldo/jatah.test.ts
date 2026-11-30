// Jatah harian punya satu sumber di basis data (`jatah_harian()` pada migrasi saldo_saya); konstanta Edge Function harus sama.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { JATAH_HARIAN } from '../../supabase/functions/amin/logika';

test('JATAH_HARIAN di logika.ts sama dengan jatah_harian() di migrasi', () => {
  const sql = readFileSync(new URL('../../supabase/migrations/20261201000001_saldo_saya.sql', import.meta.url), 'utf8');
  const angka = /function jatah_harian\(\)[^$]*\$\$ select (\d+) \$\$/.exec(sql)?.[1];
  expect(Number(angka)).toBe(JATAH_HARIAN);
});
