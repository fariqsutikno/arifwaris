import { describe, expect, it } from 'vitest';
import { bacaRupiah, normalkanTempelan } from '../layar/wizard/bacaRupiah';

describe('bacaRupiah [LAB-003]', () => {
  it.each([
    ['1500000', 1_500_000n], ['1.500.000', 1_500_000n], ['Rp 1.500.000', 1_500_000n], ['Rp 1.500.000,00', 1_500_000n],
    ['15.00', 1500n], ['1,500,000', 1_500_000n], ['Rp 1.500.000.-', 1_500_000n], ['1.00', 100n], ['1.0', 10n], ['', 0n], ['007', 7n],
  ])('%s diterima', (teks, nilai) => expect(bacaRupiah(teks)).toBe(nilai));

  it.each(['1,5', '1000,50', '1,', '1,500', '1500,500', '1.500,000', '1.5,000.000', '12,5,000', '1,000.00', '-5000', '−5000', '1e9', '0x10', '+5', '1'.repeat(16)])('%s ditolak, bukan dibaca diam-diam', teks =>
    expect(bacaRupiah(teks)).toBeNull());

  it('tempelan gaya Inggris: titik+sen dibaca sen, ribuan tetap ribuan [T271]', () => {
    expect(bacaRupiah(normalkanTempelan('1000.00'))).toBe(1000n);
    expect(bacaRupiah(normalkanTempelan('1.500.000'))).toBe(1_500_000n);
    expect(bacaRupiah(normalkanTempelan('1000.50'))).toBeNull();
  });
});
