import { expect, it } from 'vitest';
import { babSedangDipelajari } from './babSedang';
import type { BabRingkas } from './penguasaanPerangkat';

const ringkasan = Array.from({ length: 15 }, (_, i): BabRingkas => ({
  modul: i + 1, tingkat: 0, baru: false, terakhir: null,
  rekap: { adaSoalHitung: [3, 4, 5].includes(i + 1), tingkatSoal: ['dasar', 'menengah', 'sulit'], adaKuis: i + 1 <= 2, soalSelesai: 0, mandiri: { dasar: 0, menengah: 0, sulit: 0 }, kuisDikerjakan: 0, kuisTerbaik: null },
}));
const pelajaran = (kode: string) => ({ jenis: 'pelajaran' as const, kode, judul: kode, waktu: 1 });
const modulDari = (slug: string) => ({ a: 4, b: 8, c: 99 }[slug]);

it('tanpa jejak belajar: modul pertama yang bersoal hitung', () => expect(babSedangDipelajari([], modulDari, ringkasan)).toBe(3));
it('pelajaran terbaru menentukan modul', () => expect(babSedangDipelajari([pelajaran('a')], modulDari, ringkasan)).toBe(4));
it('modul tanpa latihan diganti modul berlatihan berikutnya', () => expect(babSedangDipelajari([pelajaran('b')], modulDari, ringkasan)).toBe(3));
it('slug tak dikenal dilewati ke yang berikutnya', () => expect(babSedangDipelajari([pelajaran('x'), pelajaran('a')], modulDari, ringkasan)).toBe(4));
