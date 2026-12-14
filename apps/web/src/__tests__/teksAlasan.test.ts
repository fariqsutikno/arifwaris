import { describe, expect, it } from 'vitest';
import { bersihkanKodeTeknis, teksTidakDidukung } from '../hasil/teksAlasan';

describe('teksAlasan (HSL-011)', () => {
  it('membuang kode bab dan KB dari kalimat engine', () => {
    expect(bersihkanKodeTeknis('Pewaris harus sudah wafat (syarat 1, bab 2.2).')).toBe('Pewaris harus sudah wafat.');
    expect(bersihkanKodeTeknis('Lebih dari satu khuntsa belum diatur KB.')).toBe('Lebih dari satu khuntsa belum diatur.');
    expect(bersihkanKodeTeknis('Janin harus punya ibu (13a.1).')).toBe('Janin harus punya ibu.');
  });

  it('gerbang madzhab: sebut topiknya, bukan kode R', () => {
    const alasan = 'Kasus ini menyentuh aturan yang belum dikaji untuk madzhab Maliki: R09-7.';
    expect(teksTidakDidukung({ alasan, refs: ['R09-7'] }, 'maliki')).toBe('Pembagian sisa (radd) belum tersedia untuk madzhab Maliki.');
    expect(teksTidakDidukung({ alasan, refs: ['R14-4'] }, 'hanbali')).toBe('Pembagian untuk dzawil arham belum tersedia untuk madzhab Hanbali.');
  });
});
