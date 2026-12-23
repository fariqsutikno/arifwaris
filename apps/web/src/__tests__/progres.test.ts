import { beforeEach, expect, test, vi } from 'vitest';
import { daftarModul, daftarPelajaran } from '../konten/sumber';
import {
  bacaPelajaranSelesai, bacaProgresBelajar, bacaProgresLatihan, bacaRekorPaket, bacaSkorPaket, catatLatihan, resetProgresBelajar, simpanSkorPaket,
  tandaiPelajaranSelesai,
} from '../progres';

const WAKTU_LAMA = new Date(0).toISOString();
beforeEach(() => { localStorage.clear(); vi.useFakeTimers(); vi.setSystemTime(new Date('2026-09-27T10:00:00Z')); });

test('pelajaran selesai tercatat dengan waktu', () => {
  tandaiPelajaranSelesai('ashabah-1');
  expect(bacaPelajaranSelesai()).toEqual(new Set(['ashabah-1']));
  expect(bacaProgresBelajar()['ashabah-1']).toEqual({ pelajaranSlug: 'ashabah-1', selesai: true, diubahPada: '2026-09-27T10:00:00.000Z' });
});

// F5: kurikulum jadi 15 modul, tetapi progres berbasis slug; slug pelajaran lama tidak boleh berubah.
test('progres tersimpan dengan slug lama tetap terbaca dan cocok ke pelajaran di 15 modul', () => {
  localStorage.setItem('arif-waris:progres-belajar', JSON.stringify({
    '1-1-apa-itu-faraidh': { pelajaranSlug: '1-1-apa-itu-faraidh', selesai: true, diubahPada: WAKTU_LAMA },
    '5-1-hajb': { pelajaranSlug: '5-1-hajb', selesai: true, diubahPada: WAKTU_LAMA },
  }));
  const selesai = bacaPelajaranSelesai();
  expect(selesai).toEqual(new Set(['1-1-apa-itu-faraidh', '5-1-hajb', '5-1b-hajb-hirman']));
  const slug = new Set(daftarPelajaran().map(pelajaran => pelajaran.slug));
  for (const lama of selesai) expect(slug.has(lama)).toBe(true);
  expect(daftarModul().map(modul => modul.nomor)).toEqual(Array.from({ length: 15 }, (_, indeks) => indeks + 1));
});

test('latihan: jumlah coba bertambah, jawaban & benar terakhir disimpan', () => {
  catatLatihan('kuis', 'K-01', false, 'p00000002');
  catatLatihan('kuis', 'K-01', true, 'p00000001');
  expect(bacaProgresLatihan('kuis')['K-01']).toMatchObject({ jenis: 'kuis', benar: true, jumlahCoba: 2, jawabanTerakhir: 'p00000001' });
  expect(bacaProgresLatihan('hitung')).toEqual({});
});

test('catatan format lama dimigrasi sekali: waktu 0, jumlah coba 1, skor paket dipisah', () => {
  localStorage.setItem('arif-waris:catatan:pelajaran', JSON.stringify({ 'ashabah-1': 'selesai' }));
  localStorage.setItem('arif-waris:catatan:soal', JSON.stringify({ 'H-01': 'selesai' }));
  localStorage.setItem('arif-waris:catatan:kuis', JSON.stringify({ 'K-01': 'salah', 'bab-9': '3/5' }));
  expect(bacaProgresBelajar()['ashabah-1']).toEqual({ pelajaranSlug: 'ashabah-1', selesai: true, diubahPada: WAKTU_LAMA });
  expect(bacaProgresLatihan('hitung')['H-01']).toMatchObject({ benar: true, jumlahCoba: 1, jawabanTerakhir: null, diubahPada: WAKTU_LAMA });
  expect(bacaProgresLatihan('kuis')['K-01']).toMatchObject({ benar: false, jumlahCoba: 1 });
  expect(bacaSkorPaket()).toEqual({ 'bab-9': '3/5' });
  expect(localStorage.getItem('arif-waris:catatan:kuis')).toBeNull();
});

test('isi rusak dibaca sebagai kosong', () => {
  localStorage.setItem('arif-waris:progres-belajar', '{rusak');
  localStorage.setItem('arif-waris:progres-latihan', '[1,2]');
  expect(bacaProgresBelajar()).toEqual({});
  expect(bacaProgresLatihan('kuis')).toEqual({});
});

test('reset menghapus progres & skor paket', () => {
  tandaiPelajaranSelesai('a');
  catatLatihan('kuis', 'K-01', true, 'p00000000');
  resetProgresBelajar();
  expect(bacaPelajaranSelesai().size).toBe(0);
  expect(bacaProgresLatihan('kuis')).toEqual({});
});

test('rekor paket: nilai terbaik tidak turun, percobaan bertambah, skor lama dihitung satu percobaan', () => {
  localStorage.setItem('arif-waris:skor-paket', JSON.stringify({ 'bab-9': '3/5' }));
  expect(bacaRekorPaket()['bab-9']).toEqual({ terbaik: '3/5', jumlahCoba: 1 });
  simpanSkorPaket('bab-9', '2/5');
  expect(bacaRekorPaket()['bab-9']).toEqual({ terbaik: '3/5', jumlahCoba: 2 });
  expect(bacaSkorPaket()['bab-9']).toBe('2/5');
  simpanSkorPaket('bab-9', '5/5');
  expect(bacaRekorPaket()['bab-9']).toEqual({ terbaik: '5/5', jumlahCoba: 3 });
  resetProgresBelajar();
  expect(bacaRekorPaket()).toEqual({});
});

test('reset progres belajar ikut mengosongkan isian dan nomor percobaan soal', async () => {
  const { simpanIsianSoal, naikkanPercobaanSoal, bacaIsianSoal } = await import('../isianSoal');
  naikkanPercobaanSoal('K-01');
  simpanIsianSoal('K-01', { kepala: {}, sel: { a: { b: '1' } } }, 1);
  resetProgresBelajar();
  expect(bacaIsianSoal('K-01')).toBeNull();
});

// T095b: 5-1 dipecah.
test('5-1 lama yang selesai menandai 5-1b juga, dan aman diulang', () => {
  localStorage.setItem('arif-waris:progres-belajar', JSON.stringify({ '5-1-hajb': { pelajaranSlug: '5-1-hajb', selesai: true, diubahPada: WAKTU_LAMA } }));
  const pertama = bacaProgresBelajar();
  expect(pertama['5-1b-hajb-hirman']).toEqual({ pelajaranSlug: '5-1b-hajb-hirman', selesai: true, diubahPada: WAKTU_LAMA });
  expect(bacaProgresBelajar()).toEqual(pertama);
});

test('menyelesaikan 5-1 versi baru tidak menandai 5-1b selesai', () => {
  tandaiPelajaranSelesai('5-1-hajb');
  expect(bacaPelajaranSelesai()).toEqual(new Set(['5-1-hajb']));
  expect(bacaPelajaranSelesai()).toEqual(new Set(['5-1-hajb']));
  tandaiPelajaranSelesai('5-1b-hajb-hirman');
  expect(bacaPelajaranSelesai()).toEqual(new Set(['5-1-hajb', '5-1b-hajb-hirman']));
});
