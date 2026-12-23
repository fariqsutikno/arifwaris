import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { aminTersedia } from '../amin/ketersediaan';
import { muatSaklarAmin } from '../amin/saklar';
import { bacaRute } from '../rute';

const tersedia = (hash: string, keadaan = {}) => aminTersedia(bacaRute(hash), keadaan);

describe('aminTersedia: layar soal = salah', () => {
  beforeEach(() => muatSaklarAmin(async () => true));
  it.each(['#/latihan', '#/latihan/kuis', '#/latihan/kuis/bab-4', '#/latihan/soal/H-03'])('%s', hash => expect(tersedia(hash)).toBe(false));
  it('soal hitung yang sedang dikerjakan di kalkulator, walau alamat belum berganti', () => {
    expect(tersedia('#/hitung', { soalHitungAktif: true })).toBe(false);
    expect(tersedia('#/hitung/abc/langkah/2', { soalHitungAktif: true })).toBe(false);
  });
  it('kartu soal terlihat di dalam materi: mati; tidak terlihat: tersedia', () => {
    expect(tersedia('#/belajar/1-1-apa-itu-faraidh', { soalMateriTampil: true })).toBe(false);
    expect(tersedia('#/belajar/1-1-apa-itu-faraidh', { soalMateriTampil: false })).toBe(true);
  });
});

describe('aminTersedia: halaman lain = benar', () => {
  beforeEach(() => muatSaklarAmin(async () => true));
  it.each([
    '#/', '#/hitung', '#/hitung/abc', '#/belajar', '#/belajar/1-1-apa-itu-faraidh', '#/lab/contoh/1-1-apa-itu-faraidh/0', '#/riwayat',
    '#/glosarium', '#/rujukan', '#/faq', '#/tanya-jawab', '#/k/abcdefghijklmnop', '#/privasi', '#/syarat', '#/peringkat', '#/amin',
  ])('%s', hash => expect(tersedia(hash)).toBe(true));
});

describe('saklar AMIN dari database', () => {
  afterEach(() => vi.unstubAllEnvs());
  const mati = ['#/', '#/hitung', '#/belajar', '#/belajar/1-1-apa-itu-faraidh', '#/faq', '#/privasi', '#/amin'];

  it.each([
    ['dibaca mati', async () => false],
    ['gagal dibaca', async () => { throw new Error('offline'); }],
    ['tanpa klien database', null],
  ])('%s: tidak tersedia di mana pun, #/amin tetap membuka percakapan lama', async (_nama, baca) => {
    await muatSaklarAmin(baca);
    mati.forEach(hash => expect(tersedia(hash)).toBe(false));
    expect(bacaRute('#/amin')).toEqual({ halaman: 'amin' });
  });
  it('memuat: belum tampil sampai pembacaan selesai', async () => {
    let selesai!: (aktif: boolean) => void;
    const memuat = muatSaklarAmin(() => new Promise<boolean>(terima => { selesai = terima; }));
    expect(tersedia('#/faq')).toBe(false);
    selesai(true);
    await memuat;
    expect(tersedia('#/faq')).toBe(true);
  });
  it('hidup: tersedia dan #/amin jadi halaman Percakapan', async () => {
    await muatSaklarAmin(async () => true);
    expect(tersedia('#/faq')).toBe(true);
    expect(bacaRute('#/amin')).toEqual({ halaman: 'amin' });
  });
  it('dimatikan lagi lalu dimuat ulang: hilang', async () => {
    await muatSaklarAmin(async () => true);
    await muatSaklarAmin(async () => false);
    expect(tersedia('#/faq')).toBe(false);
  });
  it('VITE_AMIN_PALSU=1 (pengembangan lokal) menyalakan walau database mati', async () => {
    await muatSaklarAmin(async () => false);
    vi.stubEnv('VITE_AMIN_PALSU', '1');
    expect(tersedia('#/faq')).toBe(true);
    expect(bacaRute('#/amin')).toEqual({ halaman: 'amin' });
  });
});
