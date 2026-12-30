import { expect, it } from 'vitest';
import type { RekapLatihanServer } from '@waris/data';
import type { RekapBab } from '@waris/latihan';
import { gabungDenganServer } from './penguasaanAkun';
import type { BabRingkas } from './penguasaanPerangkat';

const kosong = (modul: number, lebih: Partial<RekapBab> = {}, tingkat: BabRingkas['tingkat'] = 0): BabRingkas => ({
  modul, tingkat, baru: false, terakhir: null,
  rekap: { adaSoalHitung: true, tingkatSoal: ['dasar', 'menengah', 'sulit'], adaKuis: false, soalSelesai: 0, mandiri: { dasar: 0, menengah: 0, sulit: 0 }, kuisDikerjakan: 0, kuisTerbaik: null, ...lebih },
});
const server = (lebih: Partial<RekapLatihanServer> = {}): RekapLatihanServer => ({ perModul: [], rekor: [], perTingkat: [], perHari: [], capaianBab: [], ...lebih });
const dasar = (jumlah: number) => ({ selesai: jumlah, mandiri: { dasar: jumlah, menengah: 0, sulit: 0 }, dicoba: { dasar: jumlah, menengah: 0, sulit: 0 }, kuisJumlah: 0, kuisTerbaik: null });

it('tanpa data server, ringkasan perangkat apa adanya', () => {
  const perangkat = [kosong(3, {}, 1)];
  expect(gabungDenganServer(perangkat, null)).toEqual(perangkat);
});

it('server menentukan hitungan; tingkat dari rekap server bila lebih tinggi dari perangkat', () => {
  const [bab] = gabungDenganServer([kosong(3)], server({ perModul: [{ modul: 3, terakhirPada: '2026-12-10T03:00:00Z', ...dasar(3) }] }));
  expect(bab!.tingkat).toBe(2);
  expect(bab!.rekap.mandiri.dasar).toBe(3);
  expect(bab!.terakhir).toBe(Date.parse('2026-12-10T03:00:00Z'));
});

it('tingkat tertinggi yang pernah dicapai (capaian_bab) tidak turun walau rekap sekarang lebih rendah', () => {
  const [bab] = gabungDenganServer([kosong(3)], server({ capaianBab: [{ modul: 3, tingkat: 3, dicapaiPada: '2026-12-01T00:00:00Z' }] }));
  expect(bab!.tingkat).toBe(3);
});

it('hasil perangkat yang belum tersinkron tetap menaikkan tingkat (tidak diturunkan server)', () => {
  const [bab] = gabungDenganServer([kosong(3, { soalSelesai: 3, mandiri: { dasar: 3, menengah: 0, sulit: 0 } }, 2)], server());
  expect(bab!.tingkat).toBe(2);
});

it('ketersediaan soal hitung dan kuis tetap dari perangkat (isi katalog), bukan dari server', () => {
  const [bab] = gabungDenganServer([kosong(1, { adaSoalHitung: false, adaKuis: true })], server({ perModul: [{ modul: 1, terakhirPada: null, ...dasar(0), kuisJumlah: 1, kuisTerbaik: 60 }] }));
  expect(bab!.rekap).toMatchObject({ adaSoalHitung: false, adaKuis: true, kuisTerbaik: 60, kuisDikerjakan: 1 });
  expect(bab!.tingkat).toBe(2);
});
