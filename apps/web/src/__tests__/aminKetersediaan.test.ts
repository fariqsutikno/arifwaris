import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { aminTersedia } from '../amin/ketersediaan';
import { bacaRute } from '../rute';

const tersedia = (hash: string, keadaan = {}) => aminTersedia(bacaRute(hash), keadaan);

describe('aminTersedia: layar soal = salah', () => {
  it.each(['#/latihan', '#/latihan/kuis', '#/latihan/kuis/bab-4', '#/latihan/soal/H-03'])('%s', hash => expect(tersedia(hash)).toBe(false));
  it('soal hitung yang sedang dikerjakan di kalkulator, walau alamat belum berganti', () => {
    expect(tersedia('#/hitung', { soalHitungAktif: true })).toBe(false);
    expect(tersedia('#/hitung/abc/langkah/2', { soalHitungAktif: true })).toBe(false);
  });
  it('kartu soal di dalam materi', () => {
    expect(tersedia('#/belajar/1-1-apa-itu-faraidh', { soalMateriTampil: true })).toBe(false);
  });
});

describe('aminTersedia: halaman lain = benar', () => {
  it.each([
    '#/', '#/hitung', '#/hitung/abc', '#/belajar', '#/belajar/1-1-apa-itu-faraidh', '#/lab/contoh/1-1-apa-itu-faraidh/0', '#/riwayat',
    '#/glosarium', '#/rujukan', '#/faq', '#/tanya-jawab', '#/k/abcdefghijklmnop', '#/privasi', '#/syarat', '#/peringkat', '#/amin',
  ])('%s', hash => expect(tersedia(hash)).toBe(true));
});

describe('saklar AMIN mati (bawaan produksi)', () => {
  beforeEach(() => { vi.stubEnv('VITE_AMIN_AKTIF', ''); vi.stubEnv('VITE_AMIN_PALSU', ''); });
  afterEach(() => vi.unstubAllEnvs());

  it.each(['#/', '#/hitung', '#/belajar', '#/belajar/1-1-apa-itu-faraidh', '#/faq', '#/privasi', '#/amin'])('%s: tidak tersedia', hash => expect(tersedia(hash)).toBe(false));
  it('rute #/amin jatuh ke beranda, bukan halaman Percakapan', () => expect(bacaRute('#/amin')).toEqual({ halaman: 'beranda' }));
  it('VITE_AMIN_PALSU=1 ikut menyalakan', () => {
    vi.stubEnv('VITE_AMIN_PALSU', '1');
    expect(tersedia('#/faq')).toBe(true);
    expect(bacaRute('#/amin')).toEqual({ halaman: 'amin' });
  });
  it('VITE_AMIN_AKTIF=1 menyalakan', () => {
    vi.stubEnv('VITE_AMIN_AKTIF', '1');
    expect(tersedia('#/faq')).toBe(true);
    expect(bacaRute('#/amin')).toEqual({ halaman: 'amin' });
  });
});
