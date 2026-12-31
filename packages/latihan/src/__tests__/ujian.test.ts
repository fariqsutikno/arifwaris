import { describe, expect, it } from 'vitest';
import type { SoalDimuat } from '../penilai.js';
import { bacaDraf, nilaiSoalUjian } from '../ujian.js';

const ID = '11111111-1111-4111-8111-111111111111';
const identitas = { idSesiSoal: ID, soalId: 'H-99', revisiSoal: ID, dimulaiPada: null };
const soal: SoalDimuat = { revisiId: ID, kasus: { pewaris: 'L', ahliWaris: ['ISTRI', 'ANAK_LK', 'ANAK_PR'], harta: 24_000_000n, harapan: { saham: {}, ashlAkhir: 24n } } as SoalDimuat['kasus'] };

describe('nilaiSoalUjian', () => {
  it('tanpa draf: nol benar, total semua kolom, tetap tercatat sebagai jawaban kosong', () => {
    const nilai = nilaiSoalUjian(identitas, soal, null, 'uji')!;
    expect(nilai.hasil.benar).toBe(0);
    expect(nilai.hasil.total).toBeGreaterThan(0);
    expect(nilai.hasil.benarSemua).toBe(false);
    expect(nilai.kirim?.kiriman.aksi).toBe('kirim');
    expect(nilai.buka.penilaian.hasilKolom).toBeNull();
  });
  it('draf karangan bernilai nol dan tidak dicatat', () => {
    const draf = bacaDraf({ isian: { kepala: {}, sel: { ZZZ: { bagian: '1/8' } } }, jangkar: null });
    const nilai = nilaiSoalUjian(identitas, soal, draf, 'uji')!;
    expect(nilai.hasil.benar).toBe(0);
    expect(nilai.kirim).toBeNull();
  });
});
