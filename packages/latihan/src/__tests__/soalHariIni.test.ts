import { describe, expect, it } from 'vitest';
import { rencanaSoalHariIni, type BabUntukRencana } from '../soalHariIni.js';
import type { RekapBab, TingkatBab } from '../penguasaan/tingkatBab.js';
import type { HasilSoal } from '../penguasaan/tipe.js';

const rekap = (bagian: Partial<RekapBab> = {}): RekapBab => ({ adaSoalHitung: true, adaKuis: false, soalSelesai: 0, mandiri: { dasar: 0, menengah: 0, sulit: 0 }, kuisDikerjakan: 0, kuisTerbaik: null, ...bagian });
const bab = (modul: number, tingkat: TingkatBab, bagian: Partial<RekapBab> = {}): BabUntukRencana => ({ modul, tingkat, rekap: rekap(bagian) });
let urut = 0;
const soal = (bagian: Partial<HasilSoal>): HasilSoal => {
  urut += 1;
  return { soalId: `s${urut}`, modul: [3], tingkat: 'dasar', label: ['gharawain'], predikat: 'mandiri', detikAktif: 60, selesaiPada: '2026-12-10T05:00:00Z',
    terakhirDisentuh: '2026-12-10T05:00:00Z', periksaPertamaBenar: false, adaPeriksaSalah: false, ...bagian };
};
const TANGGAL = '2026-12-13';

describe('rencanaSoalHariIni', () => {
  it('pulihkan: soal dibuka kemarin → soal serupa (modul, label utama, tingkat sama), kemarin = true', () => {
    const dibuka = soal({ predikat: 'dibuka', modul: [4], tingkat: 'menengah', label: ['akdariyyah', 'x'], selesaiPada: '2026-12-12T05:00:00Z' });
    expect(rencanaSoalHariIni([dibuka], [bab(4, 2)], 4, TANGGAL)).toEqual({ modul: 4, tingkat: 'menengah', labelUtama: 'akdariyyah', alasan: 'pulihkan', kemarin: true });
  });
  it('pulihkan beberapa hari lalu: kemarin = false', () => {
    const dibuka = soal({ predikat: 'dibuka', selesaiPada: '2026-12-09T05:00:00Z' });
    expect(rencanaSoalHariIni([dibuka], [bab(3, 1)], 3, TANGGAL).kemarin).toBe(false);
  });
  it('dibuka hari ini belum masuk pulihkan (butuh ≥ 1 hari)', () => {
    const dibuka = soal({ predikat: 'dibuka', selesaiPada: '2026-12-13T02:00:00Z' });
    expect(rencanaSoalHariIni([dibuka], [bab(3, 1)], 3, TANGGAL).alasan).toBe('lanjutan');
  });
  it('sudah dipulihkan oleh soal mandiri berlabel dan bermodul sama sesudahnya → tidak pulihkan', () => {
    const dibuka = soal({ predikat: 'dibuka', selesaiPada: '2026-12-10T05:00:00Z' });
    const pulih = soal({ predikat: 'mandiri', selesaiPada: '2026-12-11T05:00:00Z' });
    expect(rencanaSoalHariIni([dibuka, pulih], [bab(3, 1)], 3, TANGGAL).alasan).toBe('lanjutan');
  });
  it('soal mandiri SEBELUM dibuka tidak memulihkan', () => {
    const lama = soal({ predikat: 'mandiri', selesaiPada: '2026-12-08T05:00:00Z' });
    const dibuka = soal({ predikat: 'dibuka', selesaiPada: '2026-12-10T05:00:00Z' });
    expect(rencanaSoalHariIni([lama, dibuka], [bab(3, 1)], 3, TANGGAL).alasan).toBe('pulihkan');
  });
  it('Periksa salah lalu ditinggal (belum selesai) ikut pulihkan', () => {
    const ditinggal = soal({ predikat: null, adaPeriksaSalah: true, selesaiPada: null, terakhirDisentuh: '2026-12-11T05:00:00Z' });
    expect(rencanaSoalHariIni([ditinggal], [bab(3, 1)], 3, TANGGAL).alasan).toBe('pulihkan');
  });
  it('yang paling baru dulu', () => {
    const lama = soal({ predikat: 'dibuka', modul: [3], selesaiPada: '2026-12-08T05:00:00Z' });
    const baru = soal({ predikat: 'dibuka', modul: [5], selesaiPada: '2026-12-11T05:00:00Z' });
    expect(rencanaSoalHariIni([lama, baru], [bab(3, 1), bab(5, 1)], 3, TANGGAL).modul).toBe(5);
  });
  it('batas hari memakai zona: 17.30 UTC tanggal 12 sudah tanggal 13 WIB, jadi bukan kemarin', () => {
    const dibuka = soal({ predikat: 'dibuka', selesaiPada: '2026-12-12T17:30:00Z' });
    expect(rencanaSoalHariIni([dibuka], [bab(3, 1)], 3, TANGGAL).alasan).toBe('lanjutan');
  });
  it('menujuMahir: bab Paham terkecil yang punya soal hitung, tingkat Menengah', () => {
    expect(rencanaSoalHariIni([], [bab(2, 3), bab(4, 2), bab(6, 2)], 3, TANGGAL)).toEqual({ modul: 4, tingkat: 'menengah', alasan: 'menujuMahir', kemarin: false });
  });
  it('menujuMahir melewati bab Paham tanpa soal hitung (kuis saja)', () => {
    expect(rencanaSoalHariIni([], [bab(2, 2, { adaSoalHitung: false, adaKuis: true }), bab(4, 2)], 3, TANGGAL).modul).toBe(4);
  });
  it('lanjutan: bab sedang dipelajari, tingkat = aksi disarankan', () => {
    const rencana = rencanaSoalHariIni([], [bab(3, 1, { soalSelesai: 3, mandiri: { dasar: 3, menengah: 0, sulit: 0 } })], 3, TANGGAL);
    expect(rencana).toEqual({ modul: 3, tingkat: 'menengah', alasan: 'lanjutan', kemarin: false });
  });
  it('lanjutan jatuh ke dasar bila aksi disarankan kuis atau tidak ada', () => {
    expect(rencanaSoalHariIni([], [bab(3, 0, { adaSoalHitung: false, adaKuis: false })], 3, TANGGAL).tingkat).toBe('dasar');
  });
  it('deterministik: masukan sama, keluaran sama', () => {
    const masukan = [soal({ predikat: 'dibuka', selesaiPada: '2026-12-10T05:00:00Z' })];
    expect(rencanaSoalHariIni(masukan, [bab(3, 1)], 3, TANGGAL)).toEqual(rencanaSoalHariIni(masukan, [bab(3, 1)], 3, TANGGAL));
  });
});
