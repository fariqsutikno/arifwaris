import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { capaianBaru, rekapBabDariServer, tingkatDariServer, type RekapModulServer } from '../penguasaan/capaianBab.js';

const modul = (nilai: Partial<RekapModulServer> & { modul: number }): RekapModulServer => ({
  selesai: 0, mandiri: { dasar: 0, menengah: 0, sulit: 0 }, kuisJumlah: 0, kuisTerbaik: null, ...nilai,
});
const ada = () => ({ adaSoalHitung: true, tingkatSoal: ['dasar', 'menengah', 'sulit'] as const, adaKuis: false });

describe('tingkat bab dari rekap server', () => {
  it('bab tanpa baris = belum mulai', () => expect(tingkatDariServer(undefined, ada())).toBe(0));
  it('tiga soal Dasar mandiri = Paham', () =>
    expect(tingkatDariServer(modul({ modul: 3, selesai: 3, mandiri: { dasar: 3, menengah: 0, sulit: 0 } }), ada())).toBe(2));
  it('nilai kuis hanya berlaku bila bab punya kuis', () => {
    const dasar = modul({ modul: 3, selesai: 6, mandiri: { dasar: 3, menengah: 3, sulit: 0 }, kuisJumlah: 1, kuisTerbaik: 40 });
    expect(rekapBabDariServer(dasar, { adaSoalHitung: true, tingkatSoal: ['dasar', 'menengah', 'sulit'] as const, adaKuis: true }).kuisTerbaik).toBe(40);
    expect(tingkatDariServer(dasar, { adaSoalHitung: true, tingkatSoal: ['dasar', 'menengah', 'sulit'] as const, adaKuis: true })).toBe(2);
    expect(tingkatDariServer(dasar, ada())).toBe(3);
  });
});

describe('capaianBaru: baris capaian_bab yang perlu ditulis', () => {
  const rekap = [modul({ modul: 3, selesai: 3, mandiri: { dasar: 3, menengah: 0, sulit: 0 } })];
  it('menulis tiap tingkat 1..k yang belum tercatat', () =>
    expect(capaianBaru(rekap, () => ada(), [])).toEqual([{ modul: 3, tingkat: 1 }, { modul: 3, tingkat: 2 }]));
  it('tidak menulis ulang yang sudah ada', () =>
    expect(capaianBaru(rekap, () => ada(), [{ modul: 3, tingkat: 1 }])).toEqual([{ modul: 3, tingkat: 2 }]));
  it('tidak pernah menurun: capaian lama yang lebih tinggi dibiarkan', () =>
    expect(capaianBaru([], () => ada(), [{ modul: 3, tingkat: 3 }])).toEqual([]));
  it('properti: hasil tidak pernah memuat tingkat yang sudah tercatat dan selalu 1..4', () => {
    fc.assert(fc.property(
      fc.array(fc.record({ modul: fc.integer({ min: 1, max: 15 }), selesai: fc.nat(20), mandiri: fc.record({ dasar: fc.nat(10), menengah: fc.nat(10), sulit: fc.nat(10) }), kuisJumlah: fc.nat(3), kuisTerbaik: fc.option(fc.integer({ min: 0, max: 100 }), { nil: null }) }), { maxLength: 15 }),
      fc.array(fc.record({ modul: fc.integer({ min: 1, max: 15 }), tingkat: fc.integer({ min: 1, max: 4 }) }), { maxLength: 10 }),
      (rekapAcak, sudah) => {
        const baru = capaianBaru(rekapAcak, () => ({ adaSoalHitung: true, tingkatSoal: ['dasar', 'menengah', 'sulit'] as const, adaKuis: true }), sudah);
        return baru.every(b => b.tingkat >= 1 && b.tingkat <= 4 && !sudah.some(s => s.modul === b.modul && s.tingkat === b.tingkat));
      }));
  });
});
