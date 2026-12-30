import { describe, expect, it } from 'vitest';
import { babBerlatihan, gridKalender, KELOMPOK_PENGUASAAN, levelDariBab, nilaiKelompok, pilihRekorWaktu, selisihMinggu, tingkatKelompok, urutanHariMinggu } from './profil';
import type { BabRingkas } from '../latihanSoal/penguasaanPerangkat';

const bab = (modul: number, tingkat: 0 | 1 | 2 | 3 | 4, adaLatihan = true): BabRingkas => ({
  modul, tingkat, baru: false, terakhir: null,
  rekap: { adaSoalHitung: adaLatihan, tingkatSoal: ['dasar', 'menengah', 'sulit'], adaKuis: false, soalSelesai: 0, mandiri: { dasar: 0, menengah: 0, sulit: 0 }, kuisDikerjakan: 0, kuisTerbaik: null },
});
const semua = (tingkat: (modul: number) => 0 | 1 | 2 | 3 | 4, tanpaLatihan: number[] = []) =>
  Array.from({ length: 15 }, (_, i) => bab(i + 1, tingkat(i + 1), !tanpaLatihan.includes(i + 1)));

describe('kelompok penguasaan (spec §9.1 butir 4)', () => {
  it('pemetaan 15 bab ke 5 kelompok seperti spec, tiap bab tepat sekali', () => {
    expect(KELOMPOK_PENGUASAAN.map(k => k.modul)).toEqual([[1, 2], [5], [3, 4], [6, 7, 8], [9, 10, 11, 12, 13, 14, 15]]);
    expect(KELOMPOK_PENGUASAAN.flatMap(k => k.modul).sort((a, b) => a - b)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  });
  it('nilai = rata-rata tingkat bab anggota yang punya latihan; label dibulatkan ke bawah', () => {
    const ringkasan = semua(m => (m === 3 ? 4 : m === 4 ? 1 : 0));
    const membagi = KELOMPOK_PENGUASAAN[2]!;
    expect(nilaiKelompok(membagi, ringkasan)).toBe(2.5);
    expect(tingkatKelompok(membagi, ringkasan)).toBe(2);
  });
  it('bab tanpa latihan tidak ikut rata-rata; kelompok tanpa latihan sama sekali bernilai 0', () => {
    const ringkasan = semua(m => (m === 6 ? 3 : 0), [8]);
    expect(nilaiKelompok(KELOMPOK_PENGUASAAN[3]!, ringkasan)).toBe(1.5);
    expect(nilaiKelompok(KELOMPOK_PENGUASAAN[0]!, semua(() => 4, [1, 2]))).toBe(0);
  });
});

describe('levelDariBab', () => {
  it('memakai levelPelajar dengan bab berlatihan dari ringkasan; tanpa capaian = -1', () => {
    expect(levelDariBab(semua(() => 0))).toBe(-1);
    expect(babBerlatihan(semua(() => 0, [8, 12, 15]))).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14]));
    // Modul 1–3 Paham, dua dari tiga Mahir → A1.
    expect(levelDariBab(semua(m => (m === 1 || m === 2 ? 3 : m === 3 ? 2 : 0)))).toBe(0);
  });
});

describe('selisihMinggu', () => {
  it('naik, turun, sama, dan tanpa pembanding', () => {
    expect(selisihMinggu(5, 2)).toEqual({ arah: 'naik', selisih: 3 });
    expect(selisihMinggu(2, 5)).toEqual({ arah: 'turun', selisih: 3 });
    expect(selisihMinggu(4, 4)).toEqual({ arah: 'sama', selisih: 0 });
    expect(selisihMinggu(4, null)).toEqual({ arah: 'belum', selisih: 0 });
  });
});

describe('urutanHariMinggu: 7 kotak, kotak terakhir = hari ini', () => {
  it('Rabu 2026-12-16 → Kamis, Jumat, Sabtu, Minggu, Senin, Selasa, Rabu; yang berlatih menyala', () => {
    const kotak = urutanHariMinggu('2026-12-16', ['2026-12-12', '2026-12-16']);
    expect(kotak.map(k => k.hariKe)).toEqual([3, 4, 5, 6, 0, 1, 2]); // 0 = Senin
    expect(kotak.map(k => k.berlatih)).toEqual([false, false, true, false, false, false, true]);
    expect(kotak.map(k => k.hariIni)).toEqual([false, false, false, false, false, false, true]);
  });
});

describe('gridKalender: 12 minggu, Senin di atas', () => {
  it('84 sel dari Senin 11 minggu sebelum minggu ini; sel masa depan ditandai; tingkat warna dari jumlah', () => {
    const grid = gridKalender('2026-12-16', [{ tanggal: '2026-12-16', jumlah: 5 }, { tanggal: '2026-12-14', jumlah: 1 }, { tanggal: '2026-10-05', jumlah: 2 }]);
    expect(grid.sel).toHaveLength(84);
    expect(grid.sel[0]!.tanggal).toBe('2026-09-28');
    expect(grid.sel.find(s => s.tanggal === '2026-12-16')).toMatchObject({ jumlah: 5, warna: 3 });
    expect(grid.sel.find(s => s.tanggal === '2026-12-14')).toMatchObject({ jumlah: 1, warna: 1 });
    expect(grid.sel.find(s => s.tanggal === '2026-10-05')).toMatchObject({ jumlah: 2, warna: 2 });
    expect(grid.sel.find(s => s.tanggal === '2026-12-17')!.depan).toBe(true);
    expect(grid.totalSoal).toBe(8);
    expect(grid.totalHari).toBe(3);
  });
  it('label bulan di kolom minggu pertama bulan itu', () => {
    const grid = gridKalender('2026-12-16', []);
    expect(grid.bulan.find(b => b.kolom === 0)!.nomor).toBe(9);
    expect(grid.bulan.map(b => b.nomor)).toEqual([9, 10, 11, 12]);
  });
});

describe('pilihRekorWaktu', () => {
  const rekor = [
    { modul: 3, tingkat: 'dasar' as const, rekor: 20, rata: 30, dari: 4 }, { modul: 4, tingkat: 'dasar' as const, rekor: 25, rata: 35, dari: 2 },
    { modul: 6, tingkat: 'sulit' as const, rekor: 80, rata: 90, dari: 1 }, { modul: 5, tingkat: 'dasar' as const, rekor: 22, rata: 33, dari: 5 },
    { modul: 7, tingkat: 'dasar' as const, rekor: 21, rata: 31, dari: 3 },
  ];
  it('hanya tingkat yang dipilih, urut nomor bab, dipotong sejumlah tampil, sisa dihitung', () => {
    const hasil = pilihRekorWaktu(rekor, 'dasar', 3);
    expect(hasil.baris.map(b => b.modul)).toEqual([3, 4, 5]);
    expect(hasil.sisa).toBe(1);
    expect(pilihRekorWaktu(rekor, 'menengah', 3)).toEqual({ baris: [], sisa: 0 });
  });
});
