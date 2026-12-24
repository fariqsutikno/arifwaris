// Potongan tirkah berurutan [R01-1][R01-6]: tiap pos dipotong dari sisa sebelumnya, tak pernah melebihi sisa itu.
// Tiga contoh dari QA v2 (LAB-009, LAB-052, LAB-053) + kasus wajar.
import { describe, expect, test } from 'vitest';
import { hitungTirkah, potongTirkah } from '../tirkah.js';

const JUTA = 1_000_000n;

describe('potongTirkah', () => {
  test('kasus wajar: semua terbayar, wasiat dipangkas ke 1/3 sisa [R01-4]', () => {
    const potongan = potongTirkah({ kotor: 150n * JUTA, tajhiz: 5n * JUTA, hutang: 25n * JUTA, wasiat: 50n * JUTA });
    expect(potongan).toMatchObject({
      tajhizTerbayar: 5n * JUTA, tajhizTakTertutup: 0n, hutangTerbayar: 25n * JUTA, hutangTakTertutup: 0n,
      sisaSetelahHutang: 120n * JUTA, wasiatTerbayar: 40n * JUTA, ijazahKelebihan: 10n * JUTA, wasiatTakTerpenuhi: 0n, bersih: 80n * JUTA,
    });
  });

  test('LAB-052: harta 100, jenazah 60, hutang 50 → hutang terbayar 40, tak tertutup 10, wasiat 0', () => {
    const potongan = potongTirkah({ kotor: 100n * JUTA, tajhiz: 60n * JUTA, hutang: 50n * JUTA, wasiat: 0n });
    expect(potongan).toMatchObject({
      tajhizTerbayar: 60n * JUTA, tajhizTakTertutup: 0n, hutangTerbayar: 40n * JUTA, hutangTakTertutup: 10n * JUTA,
      sisaSetelahHutang: 0n, wasiatTerbayar: 0n, bersih: 0n,
    });
  });

  test('LAB-009: hutang 150 > harta 100 → hutang terbayar 100, tak tertutup 50, wasiat tak terbayar, tanpa ijazah', () => {
    const potongan = potongTirkah({ kotor: 100n * JUTA, tajhiz: 0n, hutang: 150n * JUTA, wasiat: 50n * JUTA });
    expect(potongan).toMatchObject({
      hutangTerbayar: 100n * JUTA, hutangTakTertutup: 50n * JUTA, sisaSetelahHutang: 0n,
      wasiatTerbayar: 0n, ijazahKelebihan: 0n, wasiatTakTerpenuhi: 50n * JUTA, bersih: 0n,
    });
  });

  test('LAB-053: wasiat 200 dari sisa 100 → ijazah hanya sampai sisa (100 − 1/3), sisanya tak terpenuhi', () => {
    const potongan = potongTirkah({ kotor: 100n * JUTA, tajhiz: 0n, hutang: 0n, wasiat: 200n * JUTA });
    expect(potongan.wasiatTerbayar).toBe(33_333_333n);
    expect(potongan.ijazahKelebihan).toBe(100n * JUTA - 33_333_333n);
    expect(potongan.wasiatTakTerpenuhi).toBe(100n * JUTA);
    expect(potongan.bersih).toBe(100n * JUTA - 33_333_333n);
  });

  test('jenazah melebihi harta: tajhiz terbayar = harta, selisih dilaporkan', () => {
    const potongan = potongTirkah({ kotor: 10n, tajhiz: 25n, hutang: 5n, wasiat: 0n });
    expect(potongan).toMatchObject({ tajhizTerbayar: 10n, tajhizTakTertutup: 15n, hutangTerbayar: 0n, hutangTakTertutup: 5n, bersih: 0n });
  });

  test('hitungTirkah memakai potongan yang sama (satu sumber)', () => {
    const { bersih, jejak } = hitungTirkah({ kotor: 100n * JUTA, tajhiz: 0n, hutang: 0n, wasiat: 200n * JUTA });
    expect(bersih).toBe(100n * JUTA - 33_333_333n);
    expect(jejak).toMatchObject({ wasiatDipakai: 33_333_333n, wasiatButuhIjazah: 100n * JUTA - 33_333_333n });
  });
});
