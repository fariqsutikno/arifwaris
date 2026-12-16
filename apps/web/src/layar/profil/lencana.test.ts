import { describe, expect, it } from 'vitest';
import { KATALOG_LENCANA } from '@waris/latihan';
import { AMBANG_LANGKA_PERSEN, LENCANA_DI_RAK, MINIMAL_PELAJAR_PORSI, susunLencana, urutRak } from './lencana';

const kosong = { didapat: [], kemajuan: [] };
const dapat = (kunci: string, tingkat: 1 | 2 | 3, didapatPada = '2026-12-01T03:00:00Z') => ({ kunci, tingkat, didapatPada });

describe('susunLencana', () => {
  it('satu entri per lencana katalog, urut katalog, tingkat 0 bila belum', () => {
    const daftar = susunLencana(kosong, null);
    expect(daftar.map(isi => isi.def.kunci)).toEqual(KATALOG_LENCANA.map(isi => isi.kunci));
    expect(daftar.every(isi => isi.tingkat === 0 && isi.nilai === 0 && isi.persen === null && !isi.langka)).toBe(true);
  });
  it('tingkat tertinggi dan tanggal per tingkat; nilai minimal sebesar ambang yang dicapai', () => {
    const [tak] = susunLencana({ didapat: [dapat('tak-putus', 1, '2026-12-01T03:00:00Z'), dapat('tak-putus', 2, '2026-12-05T03:00:00Z')], kemajuan: [{ kunci: 'tak-putus', nilai: 12 }] }, null)
      .filter(isi => isi.def.kunci === 'tak-putus');
    expect(tak).toMatchObject({ tingkat: 2, nilai: 30, tanggal: ['2026-12-01T03:00:00Z', '2026-12-05T03:00:00Z'] });
  });
  it('kemajuan lencana yang belum didapat ikut', () => {
    expect(susunLencana({ didapat: [], kemajuan: [{ kunci: 'berdikari', nilai: 4 }] }, null).find(isi => isi.def.kunci === 'berdikari')?.nilai).toBe(4);
  });
});

describe('porsi dan Langka', () => {
  const porsi = (pelajar: number, persen: number) => ({ pelajar, porsi: [{ kunci: 'pembuka', tingkat: 1, persen }, { kunci: 'tak-putus', tingkat: 1, persen: 3 }] });
  const ambil = (daftar: ReturnType<typeof susunLencana>, kunci: string) => daftar.find(isi => isi.def.kunci === kunci)!;
  it('pelajar kurang dari 50: porsi dan Langka disembunyikan', () => {
    expect(MINIMAL_PELAJAR_PORSI).toBe(50);
    const daftar = susunLencana(kosong, porsi(49, 2));
    expect(ambil(daftar, 'pembuka')).toMatchObject({ persen: null, langka: false });
  });
  it('porsi tingkat 1; Langka bila < 5%, tepat 5% tidak', () => {
    expect(AMBANG_LANGKA_PERSEN).toBe(5);
    expect(ambil(susunLencana(kosong, porsi(50, 4)), 'pembuka')).toMatchObject({ persen: 4, langka: true });
    expect(ambil(susunLencana(kosong, porsi(50, 5)), 'pembuka')).toMatchObject({ persen: 5, langka: false });
    expect(ambil(susunLencana(kosong, porsi(50, 92)), 'tak-putus')).toMatchObject({ persen: 3, langka: true });
  });
  it('lencana tanpa baris porsi = 0%', () => {
    expect(ambil(susunLencana(kosong, porsi(80, 10)), 'kilat')).toMatchObject({ persen: 0, langka: true });
  });
});

describe('urutRak', () => {
  it('tingkat tertinggi dulu, lalu tanggal terbaru; maksimal 8; yang belum didapat tidak masuk', () => {
    const daftar = susunLencana({ didapat: [dapat('pembuka', 1, '2026-12-03T00:00:00Z'), dapat('berdikari', 1, '2026-12-05T00:00:00Z'),
      dapat('tak-putus', 1), dapat('tak-putus', 2, '2026-12-02T00:00:00Z'), dapat('kilat', 1, '2026-12-09T00:00:00Z')], kemajuan: [] }, null);
    expect(urutRak(daftar).map(isi => isi.def.kunci)).toEqual(['tak-putus', 'kilat', 'berdikari', 'pembuka']);
    const banyak = susunLencana({ didapat: KATALOG_LENCANA.slice(0, 10).map(isi => dapat(isi.kunci, 1)), kemajuan: [] }, null);
    expect(urutRak(banyak)).toHaveLength(LENCANA_DI_RAK);
  });
});
