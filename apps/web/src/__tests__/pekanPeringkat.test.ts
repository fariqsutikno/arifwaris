import { expect, test } from 'vitest';
import type { BarisPeringkat } from '@waris/data';
import { pekanPapan, perubahanPeringkat, targetTerdekat } from '../akun/pekanPeringkat';

const papan = (xpTurun: number[], sayaDi?: number): BarisPeringkat[] =>
  xpTurun.map((xp, urutan) => ({ peringkat: urutan + 1, namaTampilan: `P${urutan + 1}`, avatar: null, xp, streakSekarang: 0, saya: urutan === sayaDi }));

test('target: ambang terdekat di atas, cukup menyamai XP orang ke-k di antara peserta lain', () => {
  const xp = Array.from({ length: 30 }, (_, urutan) => 1000 - urutan * 10); // P20 = 810
  const daftar = papan(xp, 22); // saya peringkat 23, 780 XP
  expect(targetTerdekat(daftar, 23, 780)).toEqual({ ke: 20, perlu: 30, persen: 96 });
});

test('target: di luar 50 besar memakai baris ke-50; di puncak tidak ada target', () => {
  const daftar = [...papan(Array.from({ length: 50 }, (_, urutan) => 500 - urutan)), { ...papan([100])[0]!, peringkat: 87, saya: true }];
  expect(targetTerdekat(daftar, 87, 100)?.ke).toBe(50);
  expect(targetTerdekat(daftar, 87, 100)?.perlu).toBe(451 - 100);
  expect(targetTerdekat(papan([90, 80], 0), 1, 90)).toBeNull();
  expect(targetTerdekat(papan([90, 80], 1), 2, 80)).toEqual({ ke: 1, perlu: 10, persen: 89 });
});

test('target: papan terlalu pendek → tanpa target', () => {
  expect(targetTerdekat(papan([90, 80, 70, 60], 3), 4, 60)?.ke).toBe(3);
  expect(targetTerdekat(papan([90], 0).concat(papan([1])), 12, 1)).toBeNull();
});

test('perubahan peringkat: naik, turun, tetap; tanpa pembanding = null', () => {
  expect(perubahanPeringkat(31, 23)).toEqual({ arah: 'naik', selisih: 8 });
  expect(perubahanPeringkat(2, 5)).toEqual({ arah: 'turun', selisih: 3 });
  expect(perubahanPeringkat(4, 4)).toEqual({ arah: 'tetap', selisih: 0 });
  expect(perubahanPeringkat(null, 4)).toBeNull();
});

test('pekan papan dihitung di WIB: Minggu 23.30 WIB masih pekan itu, Senin 00.10 WIB pekan baru', () => {
  const minggu = pekanPapan(new Date('2026-12-13T23:30:00+07:00'));
  expect([minggu.senin.toISOString().slice(0, 10), minggu.minggu.toISOString().slice(0, 10), minggu.hariKe]).toEqual(['2026-12-07', '2026-12-13', 7]);
  const senin = pekanPapan(new Date('2026-12-14T00:10:00+07:00'));
  expect([senin.senin.toISOString().slice(0, 10), senin.hariKe]).toEqual(['2026-12-14', 1]);
});
