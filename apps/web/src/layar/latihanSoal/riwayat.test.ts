import { describe, expect, it, test } from 'vitest';
import type { BarisRiwayatServer } from '@waris/data';
import { gabungRiwayat, saringRiwayat, susunRiwayat, type MasukanRiwayat } from './riwayat';

const info = { 'A': { modul: [3], tingkat: 'dasar' }, 'B': { modul: [3, 4], tingkat: 'dasar' }, 'C': { modul: [4], tingkat: 'sulit' }, 'D': { modul: [5], tingkat: 'menengah' } } as const;
const masukan = (lebih: Partial<MasukanRiwayat> = {}): MasukanRiwayat => ({
  progres: {
    A: { benar: true, diubahPada: '2026-12-10T10:00:00Z' },
    B: { benar: true, diubahPada: '2026-12-11T10:00:00Z' },
    C: { benar: false, diubahPada: '2026-12-12T10:00:00Z' },
  },
  predikat: { A: 'mandiri', B: 'mandiri', C: 'dibuka' },
  isian: { D: { diubahPada: Date.parse('2026-12-13T10:00:00Z'), terisi: 2, detikAktif: 40 } },
  sesiKuis: [{ id: 's1', paket: 'bab-4', modulTerkunci: 3, jumlah: 5, benar: 4, selesai: Date.parse('2026-12-09T10:00:00Z') }],
  infoSoal: kode => (info as Record<string, { modul: readonly number[]; tingkat: 'dasar' | 'menengah' | 'sulit' }>)[kode] ?? null,
  detik: { A: 300, B: 200 },
  ...lebih,
});

test('baris hitung dan kuis bercampur, terbaru dulu; soal belum selesai ikut', () => {
  const baris = susunRiwayat(masukan());
  expect(baris.map(b => (b.jenis === 'hitung' ? b.kode : b.id))).toEqual(['D', 'C', 'B', 'A', 's1']);
  expect(baris[0]).toMatchObject({ jenis: 'hitung', hasil: 'belum', detik: 40 });
  expect(baris[1]).toMatchObject({ hasil: 'dibuka' });
  expect(baris[4]).toMatchObject({ jenis: 'kuis', persen: 80, modul: 3 });
});

test('catatan lama tanpa predikat dianggap dibuka (tidak menaikkan tingkat tanpa bukti)', () => {
  const baris = susunRiwayat(masukan({ predikat: {} }));
  expect(baris.filter(b => b.jenis === 'hitung' && b.kode !== 'D').every(b => b.jenis === 'hitung' && b.hasil === 'dibuka')).toBe(true);
});

test('rekor: waktu tercepat soal mandiri per bab dan tingkat; soal berlabel dua bab ikut rekor tiap babnya', () => {
  const baris = susunRiwayat(masukan());
  const rekor = (kode: string) => baris.find(b => b.jenis === 'hitung' && b.kode === kode && b.rekor) !== undefined;
  expect(rekor('B')).toBe(true);
  expect(rekor('A')).toBe(false);
});

test('soal dibuka tidak pernah jadi rekor walau waktunya terpendek', () => {
  const baris = susunRiwayat(masukan({ predikat: { A: 'mandiri', B: 'dibuka', C: 'dibuka' } }));
  expect(baris.filter(b => b.jenis === 'hitung' && b.rekor).map(b => b.jenis === 'hitung' && b.kode)).toEqual(['A']);
});

test('saringan: jenis, hasil (memaksa hitung), bab', () => {
  const baris = susunRiwayat(masukan());
  const kode = (daftar: typeof baris) => daftar.map(b => (b.jenis === 'hitung' ? b.kode : b.id));
  expect(kode(saringRiwayat(baris, { jenis: 'kuis', hasil: 'semua', bab: null }))).toEqual(['s1']);
  expect(kode(saringRiwayat(baris, { jenis: 'semua', hasil: 'jawaban', bab: null }))).toEqual(['C']);
  expect(kode(saringRiwayat(baris, { jenis: 'hitung', hasil: 'belum', bab: null }))).toEqual(['D']);
  expect(kode(saringRiwayat(baris, { jenis: 'semua', hasil: 'semua', bab: 4 }))).toEqual(['C', 'B']);
  expect(kode(saringRiwayat(baris, { jenis: 'semua', hasil: 'petunjuk', bab: null }))).toEqual([]);
});

const hitungServer = (soalId: string, lebih: Partial<BarisRiwayatServer> = {}): BarisRiwayatServer =>
  ({ jenis: 'hitung', soalId, modul: [3], tingkat: 'dasar', predikat: 'mandiri', detikAktif: 90, waktu: '2026-12-14T10:00:00Z', jumlahSoal: null, persen: null, ...lebih });

describe('gabungRiwayat: server tetap penentu, yang belum tersinkron dari perangkat tetap tampil', () => {
  const lokal = () => susunRiwayat(masukan());
  it('baris server menggantikan baris perangkat dengan kode sama; sisanya dari perangkat', () => {
    const gabung = gabungRiwayat(lokal(), [hitungServer('A', { predikat: 'petunjuk', detikAktif: null })]);
    const a = gabung.find(b => b.jenis === 'hitung' && b.kode === 'A');
    expect(a).toMatchObject({ hasil: 'petunjuk', detik: null, waktu: Date.parse('2026-12-14T10:00:00Z') });
    expect(gabung.filter(b => b.jenis === 'hitung' && b.kode === 'A')).toHaveLength(1);
    expect(gabung.map(b => (b.jenis === 'hitung' ? b.kode : b.id))).toEqual(['A', 'D', 'C', 'B', 's1']);
  });
  it('soal server yang belum selesai (predikat null) = belum; sesi kuis server dipetakan', () => {
    const gabung = gabungRiwayat([], [hitungServer('X', { predikat: null, detikAktif: null }), { ...hitungServer('u1'), jenis: 'kuis', modul: [3], tingkat: null, predikat: null, detikAktif: null, jumlahSoal: 5, persen: 80 }]);
    expect(gabung.find(b => b.jenis === 'hitung')).toMatchObject({ hasil: 'belum', kode: 'X', tingkat: 'dasar' });
    expect(gabung.find(b => b.jenis === 'kuis')).toMatchObject({ id: 'u1', modul: 3, jumlah: 5, persen: 80, paket: '' });
  });
  it('sesi kuis yang sama (id sama) tidak ganda', () => {
    const gabung = gabungRiwayat(lokal(), [{ ...hitungServer('s1'), jenis: 'kuis', modul: [3], tingkat: null, predikat: null, detikAktif: null, jumlahSoal: 5, persen: 80 }]);
    expect(gabung.filter(b => b.jenis === 'kuis')).toHaveLength(1);
  });
  it('rekor dihitung ulang atas gabungan', () => {
    const gabung = gabungRiwayat(lokal(), [hitungServer('Z', { detikAktif: 50, modul: [3], waktu: '2026-12-20T00:00:00Z' })]);
    // Z memecahkan rekor bab 3; B (bab 3 dan 4) tetap rekor di bab 4 karena satu-satunya di sana.
    expect(gabung.filter(b => b.jenis === 'hitung' && b.rekor).map(b => b.jenis === 'hitung' && b.kode)).toEqual(['Z', 'B']);
    expect(gabung.find(b => b.jenis === 'hitung' && b.kode === 'A')).toMatchObject({ rekor: false });
  });
});
