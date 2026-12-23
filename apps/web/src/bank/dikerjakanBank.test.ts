import { describe, expect, it } from 'vitest';
import { daftarSoalHitung } from '../konten/sumber';
import { hitungSoalDikerjakan } from './dikerjakanBank';

describe('hitungSoalDikerjakan', () => {
  it('menghitung soal bawaan dan soal bank, mengabaikan kode usang', () => {
    const catatan = { benar: true } as never;
    expect(hitungSoalDikerjakan({ [daftarSoalHitung()[0]!.kode]: catatan, 'kode-yang-sudah-dihapus': catatan })).toBe(1);
  });
});
