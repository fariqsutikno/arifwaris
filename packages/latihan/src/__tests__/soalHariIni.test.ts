import { describe, expect, it } from 'vitest';
import { alasanDariTersimpan, alasanTersimpan, hasilSoalDariBaris, rencanaSoalHariIni, type BabUntukRencana } from '../soalHariIni.js';
import type { RekapBab, TingkatBab } from '../penguasaan/tingkatBab.js';
import type { HasilSoal } from '../penguasaan/tipe.js';

const rekap = (bagian: Partial<RekapBab> = {}): RekapBab => ({ adaSoalHitung: true, tingkatSoal: ['dasar', 'menengah', 'sulit'], adaKuis: false, soalSelesai: 0, mandiri: { dasar: 0, menengah: 0, sulit: 0 }, kuisDikerjakan: 0, kuisTerbaik: null, ...bagian });
const bab = (modul: number, tingkat: TingkatBab, bagian: Partial<RekapBab> = {}): BabUntukRencana => ({ modul, tingkat, rekap: rekap(bagian) });
let urut = 0;
const soal = (bagian: Partial<HasilSoal>): HasilSoal => {
  urut += 1;
  return { soalId: `s${urut}`, modul: [3], tingkat: 'dasar', label: ['gharawain'], predikat: 'mandiri', detikAktif: 60, selesaiPada: '2026-12-10T05:00:00Z',
    terakhirDisentuh: '2026-12-10T05:00:00Z', periksaPertamaBenar: false, adaPeriksaSalah: false, ...bagian };
};
const TANGGAL = '2026-12-13';

describe('rencanaSoalHariIni', () => {
  it('lanjutan: bab kuis saja dilewati, dan tingkatnya yang benar-benar ada', () => {
    const daftar = [bab(12, 0, { adaSoalHitung: false, tingkatSoal: [] }), bab(13, 0, { tingkatSoal: ['sulit'] })];
    expect(rencanaSoalHariIni([], daftar, 12, TANGGAL)).toMatchObject({ modul: 13, tingkat: 'sulit', alasan: 'lanjutan' });
  });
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

describe('alasan tersimpan (kolom soal_hari_ini.alasan)', () => {
  it('pulihkan kemarin dibedakan dari pulihkan lama; lainnya apa adanya', () => {
    expect(alasanTersimpan({ modul: 3, tingkat: 'dasar', alasan: 'pulihkan', kemarin: true })).toBe('pulihkan_kemarin');
    expect(alasanTersimpan({ modul: 3, tingkat: 'dasar', alasan: 'pulihkan', kemarin: false })).toBe('pulihkan');
    expect(alasanTersimpan({ modul: 3, tingkat: 'dasar', alasan: 'lanjutan', kemarin: false })).toBe('lanjutan');
  });
  it('bolak-balik; nilai tak dikenal null', () => {
    expect(alasanDariTersimpan('pulihkan_kemarin')).toEqual({ alasan: 'pulihkan', kemarin: true });
    expect(alasanDariTersimpan('menujuMahir')).toEqual({ alasan: 'menujuMahir', kemarin: false });
    expect(alasanDariTersimpan('acak')).toBeNull();
  });
});

describe('hasilSoalDariBaris (baris hasil_soal server → HasilSoal)', () => {
  it('memetakan kolom snake_case', () => {
    expect(hasilSoalDariBaris({ soal_id: 'k', modul: [3], tingkat: 'dasar', label: ['a'], predikat: 'dibuka', detik_aktif: null, selesai_pada: '2026-12-10T05:00:00Z',
      periksa_pertama_benar: false, ada_periksa_salah: true, terakhir_disentuh: '2026-12-10T06:00:00Z' }))
      .toEqual({ soalId: 'k', modul: [3], tingkat: 'dasar', label: ['a'], predikat: 'dibuka', detikAktif: null, selesaiPada: '2026-12-10T05:00:00Z',
        terakhirDisentuh: '2026-12-10T06:00:00Z', periksaPertamaBenar: false, adaPeriksaSalah: true });
  });
});
