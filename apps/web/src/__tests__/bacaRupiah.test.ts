import { describe, expect, it } from 'vitest';
import { bacaRupiah } from '../layar/wizard/bacaRupiah';

describe('bacaRupiah [LAB-003]', () => {
  it.each([
    ['1500000', 1_500_000n], ['1.500.000', 1_500_000n], ['Rp 1.500.000', 1_500_000n], ['Rp 1.500.000,00', 1_500_000n],
    ['1000.00', 1000n], ['', 0n], ['007', 7n],
  ])('%s diterima', (teks, nilai) => expect(bacaRupiah(teks)).toBe(nilai));

  it.each(['1,5', '1000,50', '1000.50', '1,', '-5000', '−5000', '1e9', '0x10', '+5', '1'.repeat(16)])('%s ditolak, bukan dibaca diam-diam', teks =>
    expect(bacaRupiah(teks)).toBeNull());
});
