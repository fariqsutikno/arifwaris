import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hitungGharqa, KONFIGURASI_BAWAAN, type GrafKeluarga, type InputGharqa, type Orang } from '@waris/engine';
import { KONTEKS_KOSONG, susunSoalGharqa, type PercobaanTabel, type SoalGharqa } from '@waris/latihan';
import { bacaIsianSoal } from '../isianSoal';
import { GharqaLatihan } from './GharqaLatihan';

const orang = (id: string, jenisKelamin: 'L' | 'P', lain: Partial<Orang> = {}): Orang => ({ id, jenisKelamin, statusHidup: 'hidup', agama: 'islam', ...lain });
const wafat = (id: string, jenisKelamin: 'L' | 'P', lain: Partial<Orang> = {}) => orang(id, jenisKelamin, { statusHidup: 'wafat', ...lain });

// KB 13d.2: Zaid dan 'Amr wafat bersamaan; masing-masing punya ahli waris lain.
const graf: GrafKeluarga = { idPewaris: 'ZAID', pernikahan: [{ idSuami: 'AMR', idIstri: 'AW', status: 'utuh' }], orang: {
  KAKEK: wafat('KAKEK', 'L'), F: wafat('F', 'L', { idAyah: 'KAKEK' }), PAMAN: orang('PAMAN', 'L', { idAyah: 'KAKEK' }),
  MZ: orang('MZ', 'P'), MA: wafat('MA', 'P'),
  ZAID: wafat('ZAID', 'L', { idAyah: 'F', idIbu: 'MZ' }), ZD: orang('ZD', 'P', { idAyah: 'ZAID' }),
  AMR: wafat('AMR', 'L', { idAyah: 'F', idIbu: 'MA' }), AW: orang('AW', 'P'),
  AD1: orang('AD1', 'P', { idAyah: 'AMR', idIbu: 'AW' }), AD2: orang('AD2', 'P', { idAyah: 'AMR', idIbu: 'AW' }) } };
const soalDari = (keadaan: InputGharqa['keadaan']): SoalGharqa => {
  const susunan = susunSoalGharqa(hitungGharqa({ dasar: { graf, tirkah: { kotor: 0n, tajhiz: 0n, hutang: 0n, wasiat: 0n }, pembulatan: { satuan: 1n }, konfigurasi: KONFIGURASI_BAWAAN, ruleset: 'syafii', versiKb: 'uji' },
    anggota: ['ZAID', 'AMR'], keadaan }), id => id);
  if ('status' in susunan) throw new Error(susunan.status);
  return susunan;
};

const saatPercobaan = vi.fn();
const tampilkan = (soal: SoalGharqa, terbuka = false) => render(<GharqaLatihan soal={soal} namaDari={id => id} jangkar={soal.harta.map(() => null)} terbuka={terbuka} saatPercobaan={saatPercobaan} />);
afterEach(() => { cleanup(); saatPercobaan.mockClear(); });

describe('GharqaLatihan', () => {
  it('keputusan salah → umpan Belum tepat, percobaan benarSemua false, tabel tidak muncul', () => {
    tampilkan(soalDari('tidakDiketahui'));
    fireEvent.click(screen.getByRole('button', { name: 'Yang terakhir mewarisi' }));
    expect(screen.getByText('Belum tepat', { exact: false })).toBeTruthy();
    expect((saatPercobaan.mock.calls[0]![0] as PercobaanTabel).benarSemua).toBe(false);
    expect(screen.queryByText('Harta ZAID')).toBeNull();
  });

  it('keputusan benar tersimpan: setelah dirender ulang (muat ulang) tabel langsung muncul tanpa memilih lagi', () => {
    const soal = soalDari('tidakDiketahui');
    const render1 = render(<GharqaLatihan soal={soal} namaDari={id => id} jangkar={soal.harta.map(() => null)} terbuka={false} saatPercobaan={saatPercobaan} kodeSoal="G-uji" />);
    fireEvent.click(screen.getByRole('button', { name: 'Tidak saling mewarisi' }));
    render1.unmount();
    render(<GharqaLatihan soal={soal} namaDari={id => id} jangkar={soal.harta.map(() => null)} terbuka={false} saatPercobaan={saatPercobaan} kodeSoal="G-uji" />);
    expect(screen.getByText('Harta ZAID')).toBeTruthy();
  });

  it('keputusan salah tidak disimpan', () => {
    const soal = soalDari('tidakDiketahui');
    const render1 = render(<GharqaLatihan soal={soal} namaDari={id => id} jangkar={soal.harta.map(() => null)} terbuka={false} saatPercobaan={saatPercobaan} kodeSoal="G-uji2" />);
    fireEvent.click(screen.getByRole('button', { name: 'Yang terakhir mewarisi' }));
    render1.unmount();
    expect(bacaIsianSoal('G-uji2')).toBeNull();
  });

  it('keputusan benar → tabel tiap harta muncul, belum ada percobaan sampai tabel diperiksa', () => {
    tampilkan(soalDari('tidakDiketahui'));
    fireEvent.click(screen.getByRole('button', { name: 'Tidak saling mewarisi' }));
    expect(screen.getByText('Harta ZAID')).toBeTruthy();
    expect(screen.getByText('Harta AMR')).toBeTruthy();
    expect(saatPercobaan).not.toHaveBeenCalled();
  });

  it('dua tabel harta: kotak Cara mengisi tabel hanya satu (ditambah satu milik langkah keputusan)', () => {
    tampilkan(soalDari('tidakDiketahui'));
    fireEvent.click(screen.getByRole('button', { name: 'Tidak saling mewarisi' }));
    expect(screen.getAllByRole('heading', { name: 'Cara mengisi' })).toHaveLength(2);
  });

  it('terlupakan [SYF]: Ditahan sampai jelas benar → satu percobaan benarSemua true, tanpa tabel', () => {
    tampilkan(soalDari('terlupakan'));
    fireEvent.click(screen.getByRole('button', { name: 'Ditahan sampai jelas' }));
    expect((saatPercobaan.mock.calls[0]![0] as PercobaanTabel).benarSemua).toBe(true);
    expect(screen.queryByText('Harta ZAID')).toBeNull();
  });
});

describe('GharqaLatihan: kiriman ke server', () => {
  it('keputusan salah dikirim sebagai gharqa tanpa harta', () => {
    tampilkan(soalDari('tidakDiketahui'));
    fireEvent.click(screen.getByRole('button', { name: 'Yang terakhir mewarisi' }));
    expect((saatPercobaan.mock.calls[0]![0] as PercobaanTabel).gharqa).toEqual({ keputusan: 'terakhirMewarisi', harta: [] });
  });
});

describe('GharqaLatihan: tangga bantuan dan isian tersimpan', () => {
  const bantuan = { konteks: KONTEKS_KOSONG, xp: { bobot: 30, masihAda: false, hangus: false }, saatPetunjuk: vi.fn(), saatBukaKolom: vi.fn() };
  const tampilkanDenganBantuan = () => render(<GharqaLatihan soal={soalDari('tidakDiketahui')} namaDari={id => id} jangkar={[null, null]} terbuka={false}
    saatPercobaan={saatPercobaan} bantuan={bantuan} kodeSoal="H-GH" revisiSoal="rev-1" />);

  it('langkah keputusan tanpa bantuan: tidak ada Lihat jawaban, tautan bantuan hanya di tabel harta', () => {
    tampilkanDenganBantuan();
    expect(screen.queryByRole('button', { name: 'Lihat jawaban' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Tidak saling mewarisi' }));
    expect(screen.queryByRole('button', { name: 'Butuh petunjuk?' })).toBeNull();
    const harta = screen.getAllByRole('combobox')[0]!;
    fireEvent.change(harta, { target: { value: 'Terhalang' } });
    const periksa = screen.getAllByRole('button', { name: 'Periksa' })[0]!;
    fireEvent.click(periksa);
    fireEvent.change(harta, { target: { value: '1/2' } });
    fireEvent.click(periksa);
    expect(screen.getAllByRole('button', { name: 'Butuh petunjuk?' })).toHaveLength(1);
  });

  it('isian tiap tabel harta tersimpan per soal dan harta', () => {
    tampilkanDenganBantuan();
    fireEvent.click(screen.getByRole('button', { name: 'Tidak saling mewarisi' }));
    fireEvent.change(screen.getAllByRole('combobox')[0]!, { target: { value: 'Terhalang' } });
    expect(Object.keys(bacaIsianSoal('H-GH:ZAID')?.isian.sel ?? {})).not.toHaveLength(0);
    expect(bacaIsianSoal('H-GH:AMR')).toBeNull();
  });
});
