import { describe, expect, it, vi } from 'vitest';
import { TAUTAN_BERANDA, TAUTAN_KALKULATOR, bacaRute, tautanKasus, tautanPeringkat, tautanInduk, tautanBelajar, tautanFaq, tautanTanyaJawab, tautanLatihan, tautanBabLatihan, tautanGlosarium, tautanRujukan, tautanSoal, alihkanAlamatProfil } from '../rute';

it('hash dibaca jadi rute; yang tak dikenal jatuh ke beranda', () => {
  expect(bacaRute('')).toEqual({ halaman: 'beranda' });
  expect(bacaRute('#/')).toEqual({ halaman: 'beranda' });
  expect(bacaRute('#/entah')).toEqual({ halaman: 'beranda' });
  expect(bacaRute('#/hitung')).toEqual({ halaman: 'kalkulator' });
  expect(bacaRute('#/glosarium')).toEqual({ halaman: 'glosarium' });
  expect(bacaRute('#/riwayat')).toEqual({ halaman: 'riwayat' });
  expect(bacaRute(tautanPeringkat())).toEqual({ halaman: 'peringkat' });
  expect(bacaRute(tautanFaq('apa-itu'))).toEqual({ halaman: 'faq', id: 'apa-itu' });
  expect(bacaRute(tautanTanyaJawab('sengketa'))).toEqual({ halaman: 'tanya-jawab', slug: 'sengketa' });
  expect(bacaRute(tautanLatihan())).toEqual({ halaman: 'latihan', layar: 'utama' });
  expect(bacaRute('#/latihan/kuis')).toEqual({ halaman: 'latihan', layar: 'utama' });
  expect(bacaRute(tautanBabLatihan(3))).toEqual({ halaman: 'latihan', layar: 'bab', bab: 3 });
  expect(bacaRute('#/latihan/bab/16')).toEqual({ halaman: 'latihan', layar: 'utama' });
  expect(bacaRute('#/latihan/bab/0')).toEqual({ halaman: 'latihan', layar: 'utama' });
  expect(bacaRute('#/latihan/bab/x')).toEqual({ halaman: 'latihan', layar: 'utama' });
  expect(bacaRute('#/latihan/riwayat')).toEqual({ halaman: 'latihan', layar: 'riwayat' });
  expect(bacaRute('#/latihan/riwayat?bab=4')).toEqual({ halaman: 'latihan', layar: 'riwayat', bab: 4 });
  expect(bacaRute('#/latihan/riwayat?bab=99')).toEqual({ halaman: 'latihan', layar: 'riwayat' });
  expect(bacaRute('#/latihan/kuis/hasil/abc-123')).toEqual({ halaman: 'latihan', layar: 'hasil-kuis', sesiId: 'abc-123' });
  expect(bacaRute('#/latihan/kuis/bab-4/lanjut')).toEqual({ halaman: 'latihan', layar: 'kuis', paket: 'bab-4', lanjut: true });
  expect(bacaRute(tautanLatihan('kuis', 'bab-4'))).toEqual({ halaman: 'latihan', layar: 'kuis', paket: 'bab-4' });
  expect(bacaRute(tautanBelajar())).toEqual({ halaman: 'belajar' });
  expect(bacaRute(tautanBelajar('1-1-apa-itu-faraidh'))).toEqual({ halaman: 'materi', slug: '1-1-apa-itu-faraidh' });
  expect(bacaRute(tautanGlosarium('hajb-hirman'))).toEqual({ halaman: 'glosarium', id: 'hajb-hirman' });
  expect(bacaRute(tautanRujukan('R09-4'))).toEqual({ halaman: 'rujukan', kode: 'R09-4' });
  expect(bacaRute('#/rujukan/sunnah')).toEqual({ halaman: 'rujukan', kategori: 'sunnah' });
  expect(bacaRute('#/rujukan/kitab/0')).toEqual({ halaman: 'rujukan', kategori: 'kitab', kitab: '0' });
});

it('induk untuk tombol Kembali saat halaman dibuka langsung', () => {
  expect(tautanInduk(bacaRute(tautanFaq('apa-itu')))).toBe(tautanBelajar());
  expect(tautanInduk(bacaRute(tautanRujukan('R09-4')))).toBe(tautanRujukan());
  expect(tautanInduk(bacaRute(tautanLatihan('kuis', 'bab-4')))).toBe(tautanLatihan());
  expect(tautanInduk(bacaRute('#/riwayat'))).toBe(TAUTAN_KALKULATOR);
  expect(tautanInduk(bacaRute(tautanPeringkat()))).toBe(TAUTAN_BERANDA);
});

it('posisi kasus di URL: hasil, wizard (langkah), cerita', () => {
  const awal = { layar: 'awal', langkah: 1, ada: true };
  expect(tautanKasus('abc', awal)).toBe('#/hitung');
  expect(tautanKasus('abc', { ...awal, layar: 'hasil' })).toBe('#/hitung/abc');
  expect(tautanKasus('abc', { ...awal, layar: 'wizard', langkah: 3 })).toBe('#/hitung/abc/langkah/3');
  expect(tautanKasus('abc', { ...awal, layar: 'cerita' })).toBe('#/hitung/abc/cerita');
  expect(tautanKasus('abc', { ...awal, layar: 'hasil', ada: false })).toBe('#/hitung');
  for (const posisi of [{ layar: 'hasil' }, { layar: 'cerita' }, { layar: 'wizard', langkah: 3 }, { layar: 'wizard', langkah: 2 }] as const) {
    const tautan = tautanKasus('abc', { langkah: 1, ada: true, ...posisi });
    expect(bacaRute(tautan)).toEqual({ halaman: 'kalkulator', kasus: { id: 'abc', ...posisi } });
  }
});

it('tautan lama dengan segmen babak tetap terbaca sebagai langkah itu', () => {
  expect(bacaRute('#/hitung/abc/langkah/3/2')).toEqual({ halaman: 'kalkulator', kasus: { id: 'abc', layar: 'wizard', langkah: 3 } });
});

it('hash dengan % rusak tidak melempar (P17): segmen tak terdekode dipakai apa adanya', () => {
  expect(bacaRute('#/hitung/%E0')).toEqual({ halaman: 'kalkulator', kasus: { id: '%E0', layar: 'hasil' } });
  expect(bacaRute('#/belajar/%')).toEqual({ halaman: 'materi', slug: '%' });
  expect(bacaRute('#/rujukan/%ZZ')).toEqual({ halaman: 'rujukan', kategori: '%ZZ' });
  expect(bacaRute('#/%E0/x')).toEqual({ halaman: 'beranda' });
  expect(bacaRute('#/hitung/abc/langkah/%E0')).toEqual({ halaman: 'kalkulator', kasus: { id: 'abc', layar: 'hasil' } });
});

it('URL langkah yang tak sah (P6) tidak membuat rute macet', () => {
  expect(bacaRute('#/hitung/a/langkah/abc')).toEqual({ halaman: 'kalkulator', kasus: { id: 'a', layar: 'hasil' } });
  expect(bacaRute('#/hitung/a/langkah/99')).toEqual({ halaman: 'kalkulator', kasus: { id: 'a', layar: 'wizard', langkah: 99 } });
  expect(bacaRute('#/hitung/a/langkah/-1')).toEqual({ halaman: 'kalkulator', kasus: { id: 'a', layar: 'wizard', langkah: -1 } });
});

it('soal hitung punya alamat sendiri: #/latihan/soal/<kode> (rute kalkulator, tanpa id kasus)', () => {
  expect(bacaRute('#/latihan/soal/H-01')).toEqual({ halaman: 'kalkulator', soal: 'H-01' });
  expect(bacaRute(tautanSoal('H-01'))).toEqual({ halaman: 'kalkulator', soal: 'H-01' });
  expect(tautanSoal('a b/c')).toBe('#/latihan/soal/a%20b%2Fc');
  expect(bacaRute(tautanSoal('a b/c'))).toEqual({ halaman: 'kalkulator', soal: 'a b/c' });
});

it('alamat soal tanpa kode jatuh ke daftar Latihan; % rusak tidak melempar', () => {
  expect(bacaRute('#/latihan/soal')).toEqual({ halaman: 'latihan', layar: 'utama' });
  expect(bacaRute('#/latihan/soal/')).toEqual({ halaman: 'latihan', layar: 'utama' });
  expect(bacaRute('#/latihan/soal/%E0')).toEqual({ halaman: 'kalkulator', soal: '%E0' });
});

describe('profil publik /@nama (spec §3, §9.5)', () => {
  it('hash #/@nama → profil-publik; nama dipakai apa adanya (server yang menolak)', () => {
    expect(bacaRute('#/@siti.aminah')).toEqual({ halaman: 'profil-publik', nama: 'siti.aminah' });
    expect(bacaRute('#/@')).toEqual({ halaman: 'beranda' });
  });
  it('alamat /@nama dipindah ke hash; alamat lain dibiarkan', () => {
    const pindah = (path: string) => { const r = { replaceState: vi.fn() }; alihkanAlamatProfil({ pathname: path }, r); return r.replaceState.mock.calls[0]?.[2]; };
    expect(pindah('/@siti.aminah')).toBe('/#/@siti.aminah');
    expect(pindah('/@siti.aminah/')).toBe('/#/@siti.aminah');
    expect(pindah('/')).toBeUndefined();
    expect(pindah('/@a/b')).toBeUndefined();
  });
  it('DOMAIN_PUBLIK hanya dibaca di satu modul', () => {
    const berkas = import.meta.glob('../**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    const pemakai = Object.entries(berkas).filter(([, isi]) => isi.includes('VITE_DOMAIN_PUBLIK')).map(([jalur]) => jalur).filter(j => !j.includes('rute.test'));
    expect(pemakai).toEqual(['../domainPublik.ts']);
  });
});
