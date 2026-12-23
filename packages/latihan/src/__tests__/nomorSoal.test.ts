import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  acakUrutan, bukaAcakan, KAPASITAS_NOMOR, maskerNomor, nomorDariUrutan, periksaNomor, urutanDariNomor,
} from '../nomor/nomorSoal.js';

// Vektor emas: dihitung dari algoritme mockup v2 (kodeSoal) dengan BigInt; SQL `soal_dari_nomor` memakai vektor yang sama.
export const VEKTOR_EMAS: ReadonlyArray<[number, string]> = [
  [1, '3EY-DHD'], [2, '6XW-V2T'], [11, '64E-MVC'], [930, 'RG5-82T'], [4821, 'BDC-J5T'], [33554431, 'WH1-JF7'],
];
const SIMBOL = '0123456789ABCDEFGHJKMNPQRSTVWXYZ*~$=U';

describe('nomor soal pendek (spec 2.6)', () => {
  it.each(VEKTOR_EMAS)('urutan %i ↔ %s', (urutan, nomor) => {
    expect(nomorDariUrutan(urutan)).toBe(nomor);
    expect(urutanDariNomor(nomor)).toBe(urutan);
  });

  it('pengacakan bijektif untuk seluruh 0..2^25-1', () => {
    const terlihat = new Uint8Array(KAPASITAS_NOMOR);
    let bentrok = 0, tidakBalik = 0;
    for (let urutan = 0; urutan < KAPASITAS_NOMOR; urutan++) {
      const acak = acakUrutan(urutan);
      if (terlihat[acak]) bentrok++;
      terlihat[acak] = 1;
      if (bukaAcakan(acak) !== urutan) tidakBalik++;
    }
    expect({ bentrok, tidakBalik }).toEqual({ bentrok: 0, tidakBalik: 0 });
  });

  it('pulang-pergi untuk urutan sembarang', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: KAPASITAS_NOMOR - 1 }), urutan =>
      urutanDariNomor(nomorDariUrutan(urutan)) === urutan));
  });

  it('menolak urutan di luar kapasitas', () => {
    expect(() => nomorDariUrutan(-1)).toThrow(RangeError);
    expect(() => nomorDariUrutan(KAPASITAS_NOMOR)).toThrow(RangeError);
    expect(() => nomorDariUrutan(1.5)).toThrow(RangeError);
  });

  it('simbol cek menangkap salah ketik satu simbol dan dua simbol bertukar', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: KAPASITAS_NOMOR - 1 }), urutan => {
      const nomor = nomorDariUrutan(urutan).replace('-', '');
      for (let i = 0; i < 6; i++) {
        for (const simbol of SIMBOL) {
          if (simbol === nomor[i]) continue;
          const salah = nomor.slice(0, i) + simbol + nomor.slice(i + 1);
          if (periksaNomor(salah) === null) return false;
        }
        for (let j = i + 1; j < 6; j++) {
          if (nomor[i] === nomor[j]) continue;
          const tukar = [...nomor]; [tukar[i], tukar[j]] = [tukar[j]!, tukar[i]!];
          if (periksaNomor(tukar.join('')) === null) return false;
        }
      }
      return true;
    }), { numRuns: 300 });
  });

  it('periksaNomor memberi alasan, bukan kalimat (kalimat lewat diksi)', () => {
    expect(periksaNomor('')).toBe('kosong');
    expect(periksaNomor('3EY-DH')).toBe('panjang');
    expect(periksaNomor('3EY-DHDD')).toBe('panjang');
    expect(periksaNomor('3EU-DHD')).toBe('simbol');
    expect(periksaNomor('3EY-DHT')).toBe('cek');
    expect(periksaNomor('3ey dhd')).toBeNull();
    expect(periksaNomor('3EYDHD')).toBeNull();
  });

  it('huruf O, I, L diketik sebagai 0, 1, 1', () => {
    expect(urutanDariNomor('o00-000')).toBe(0);
    expect(periksaNomor('3EY-DHD'.replace('E', 'e'))).toBeNull();
  });

  it('urutanDariNomor null untuk nomor yang tidak sah', () => {
    expect(urutanDariNomor('3EY-DHT')).toBeNull();
    expect(urutanDariNomor('')).toBeNull();
  });

  it('masker: huruf besar, tanda hubung muncul setelah 3 simbol, simbol asing dibuang', () => {
    expect(maskerNomor('3ey')).toBe('3EY');
    expect(maskerNomor('3eyd')).toBe('3EY-D');
    expect(maskerNomor('3ey-dhd')).toBe('3EY-DHD');
    expect(maskerNomor('3ey dhdxx')).toBe('3EY-DHD');
    expect(maskerNomor('o1l')).toBe('011');
    expect(maskerNomor('3eU')).toBe('3E');
  });
});
