import { describe, expect, test, vi } from 'vitest';
import { turunkanPeran, type GrafKeluarga } from '@waris/engine';
import { hitungIsian, tambahAhliWaris } from '../grafAhliWaris';

// Dibungkus, bukan dipalsukan: hanya untuk menghitung berapa kali peran diturunkan ulang.
vi.mock('@waris/engine', async impor => {
  const asli = await impor<typeof import('@waris/engine')>();
  return { ...asli, turunkanPeran: vi.fn(asli.turunkanPeran) };
});

const grafPewaris = (): GrafKeluarga =>
  ({ idPewaris: 'PW', orang: { PW: { id: 'PW', jenisKelamin: 'L', statusHidup: 'wafat', agama: 'islam' } }, pernikahan: [] });
const grafDenganIstri = (idIstri: string): GrafKeluarga => ({
  ...grafPewaris(),
  orang: { ...grafPewaris().orang, [idIstri]: { id: idIstri, jenisKelamin: 'P', statusHidup: 'hidup', agama: 'islam' } },
  pernikahan: [{ idSuami: 'PW', idIstri, status: 'utuh' }],
});
const anakTerakhir = (graf: GrafKeluarga) => Object.values(graf.orang).filter(orang => orang.idAyah === 'PW').at(-1)!;

describe('orang tua lain anak', () => {
  test('tebakOrangTua: false → ibu anak tidak diisi walau istrinya satu', () => {
    const graf = tambahAhliWaris(grafDenganIstri('SITI'), 'PW', 'ANAK_LK', { tebakOrangTua: false });
    expect(anakTerakhir(graf)).toMatchObject({ idAyah: 'PW' });
    expect(anakTerakhir(graf).idIbu).toBeUndefined();
  });

  test('bawaan tetap menebak (latihan)', () =>
    expect(anakTerakhir(tambahAhliWaris(grafDenganIstri('SITI'), 'PW', 'ANAK_LK')).idIbu).toBe('SITI'));

  test('tebakOrangTua: false → istri yang ditambah sesudah anak tidak diangkat jadi ibunya', () => {
    const beranak = tambahAhliWaris(grafPewaris(), 'PW', 'ANAK_LK');
    expect(anakTerakhir(tambahAhliWaris(beranak, 'PW', 'ISTRI', { tebakOrangTua: false })).idIbu).toBeUndefined();
    expect(anakTerakhir(tambahAhliWaris(beranak, 'PW', 'ISTRI')).idIbu).toBeDefined();
  });

  test('tebakOrangTua: false berlaku juga untuk anak penghubung yang dibuat demi cucu', () => {
    const graf = tambahAhliWaris(grafDenganIstri('SITI'), 'PW', 'CUCU_LK', { tebakOrangTua: false });
    expect(anakTerakhir(graf)).toMatchObject({ penghubung: true });
    expect(anakTerakhir(graf).idIbu).toBeUndefined();
  });
});

describe('simpanan peran per graf', () => {
  test('peran satu mayit diturunkan sekali per graf', () => {
    const graf = tambahAhliWaris(grafPewaris(), 'PW', 'ANAK_LK');
    vi.mocked(turunkanPeran).mockClear();
    expect(hitungIsian(graf, 'PW')).toEqual(hitungIsian(graf, 'PW'));
    expect(turunkanPeran).toHaveBeenCalledTimes(1);
  });

  test('graf baru sesudah menambah orang tidak memakai peran graf lama', () => {
    const satuAnak = tambahAhliWaris(grafPewaris(), 'PW', 'ANAK_LK');
    expect(hitungIsian(satuAnak, 'PW').ANAK_LK).toHaveLength(1);
    expect(hitungIsian(tambahAhliWaris(satuAnak, 'PW', 'ANAK_LK'), 'PW').ANAK_LK).toHaveLength(2);
    expect(hitungIsian(satuAnak, 'PW').ANAK_LK).toHaveLength(1);
  });

  test('tiap mayit punya perannya sendiri pada graf yang sama', () => {
    const graf = tambahAhliWaris(grafPewaris(), 'PW', 'ANAK_LK');
    const idAnak = anakTerakhir(graf).id;
    expect(hitungIsian(graf, 'PW')).toEqual({ ANAK_LK: [idAnak] });
    expect(hitungIsian(graf, idAnak)).toEqual({});
  });

  test('mengubah hasil tidak merusak simpanan', () => {
    const graf = tambahAhliWaris(grafPewaris(), 'PW', 'ANAK_LK');
    hitungIsian(graf, 'PW').ANAK_LK!.push('PALSU');
    expect(hitungIsian(graf, 'PW').ANAK_LK).toHaveLength(1);
  });
});
