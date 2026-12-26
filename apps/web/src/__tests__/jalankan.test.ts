import { describe, expect, it } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru, type Kasus } from '../kasus';
import { jalankan } from '@waris/latihan';
import { terapkanKeadaan } from '../keadaanOrang';

function dasar() {
  let kasus: Kasus = { ...kasusBaru('L'), tirkah: { kotor: 1_200_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
  for (const kunci of ['ISTRI', 'ANAK_LK'] as const) kasus = { ...kasus, graf: tambahAhliWaris(kasus.graf, 'PEWARIS', kunci) };
  const anak = Object.values(kasus.graf.orang).find(o => o.idAyah === 'PEWARIS')!.id;
  return { kasus, anak };
}

describe('jalankan memilih orkestrator', () => {
  it('biasa', () => expect(jalankan(dasar().kasus).jenis).toBe('biasa'));
  // [R13-1] syarat 1: sudah lahir pun, bila dikandung sesudah almarhum tunggal wafat ia bukan ahli warisnya.
  it('orang yang lahir dari kehamilan sesudah pewaris wafat tidak mewarisi dan tidak menghijab', () => {
    const { idPewaris } = kasusBaru('L').graf;
    const orang = (id: string, jenisKelamin: 'L' | 'P', tambahan = {}) => ({ id, jenisKelamin, statusHidup: 'hidup' as const, agama: 'islam' as const, ...tambahan });
    const seorangtua = { idAyah: 'AYAH', idIbu: 'IBU' };
    const kasus: Kasus = { ...kasusBaru('L'), tirkah: { kotor: 720n, tajhiz: 0n, hutang: 0n, wasiat: 0n }, graf: { idPewaris, pernikahan: [], orang: {
      [idPewaris]: orang(idPewaris, 'L', { statusHidup: 'wafat', ...seorangtua }), AYAH: orang('AYAH', 'L', { statusHidup: 'wafat' }), IBU: orang('IBU', 'P'),
      KAKAK: orang('KAKAK', 'L', seorangtua), ADIK: orang('ADIK', 'L', seorangtua) } } };
    const nominal = (tampil: ReturnType<typeof jalankan>) => tampil.jenis === 'biasa' && tampil.hasil.status === 'OK'
      ? Object.fromEntries(tampil.hasil.tabel.baris.flatMap(baris => Object.entries(baris.perOrang).map(([id, satu]) => [id, satu.nominal]))) : tampil;
    expect(nominal(jalankan(kasus))).toEqual({ IBU: 120n, KAKAK: 300n, ADIK: 300n });
    const sesudahWafat: Kasus = { ...kasus, dikandungSetelahWafat: { ADIK: idPewaris } };
    expect(nominal(jalankan(sesudahWafat))).toEqual({ IBU: 240n, KAKAK: 480n });
  });
  it('munasakhat', () => {
    const { kasus, anak } = dasar();
    const k = terapkanKeadaan(kasus, anak, { jenis: 'wafatSesudah', hartaSudahDibagi: false });
    expect(jalankan({ ...k, graf: tambahAhliWaris(k.graf, anak, 'ANAK_PR') }).jenis).toBe('munasakhat');
  });
  it('taqdir untuk orang hilang', () => {
    const { kasus, anak } = dasar();
    const hasil = jalankan(terapkanKeadaan(kasus, anak, { jenis: 'hilang' }));
    expect(hasil.jenis).toBe('taqdir');
    if (hasil.jenis === 'taqdir') expect(hasil.hasil.status).toBe('OK');
  });
  it('gharqa mendahului semua', () => {
    const { kasus, anak } = dasar();
    const k = terapkanKeadaan(kasus, anak, { jenis: 'bersamaan', keadaan: 'serentak', tirkah: { kotor: 10n, tajhiz: 0n, hutang: 0n, wasiat: 0n } });
    expect(jalankan(k).jenis).toBe('gharqa');
  });
  it('menunggu bila ada janin dan pengguna memilih tunggu', () => {
    const { kasus } = dasar();
    const janin = { id: 'J', jenisKelamin: 'L' as const, idAyah: 'PEWARIS', statusHidup: 'dalamKandungan' as const, agama: 'islam' as const };
    const k: Kasus = { ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, J: janin } }, pilihanJanin: 'tunggu' };
    expect(jalankan(k).jenis).toBe('menunggu');
    expect(jalankan({ ...k, pilihanJanin: 'hitungSekarang' }).jenis).toBe('taqdir');
  });
});

describe('jalankan memakai mazhab kasus', () => {
  // [K07-1] musyarrakah: Syafi'i tasyrik, Hanbali tanpa tasyrik.
  function musyarrakah(): Kasus {
    let kasus: Kasus = { ...kasusBaru('P'), tirkah: { kotor: 90_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
    for (const kunci of ['SUAMI', 'IBU', 'SAUDARA_SEIBU', 'SAUDARA_SEIBU', 'SAUDARA_KANDUNG'] as const)
      kasus = { ...kasus, graf: tambahAhliWaris(kasus.graf, 'PEWARIS', kunci) };
    return kasus;
  }
  const bagianSaudaraKandung = (kasus: Kasus) => {
    const hasil = jalankan(kasus);
    if (hasil.jenis !== 'biasa' || hasil.hasil.status !== 'OK') throw new Error(JSON.stringify(hasil.jenis));
    const id = Object.values(kasus.graf.orang).find(o => o.id !== 'PEWARIS' && o.idAyah === kasus.graf.orang.PEWARIS!.idAyah)?.id;
    return hasil.hasil.tabel.baris.find(b => b.perOrang[id!])?.perOrang[id!]?.nominal ?? 0n;
  };
  it('tanpa mazhab = Syafi\'i (tasyrik)', () => expect(bagianSaudaraKandung(musyarrakah())).toBeGreaterThan(0n));
  it('Hanbali: saudara kandung tidak mendapat', () => expect(bagianSaudaraKandung({ ...musyarrakah(), madzhab: 'hanbali' })).toBe(0n));
});
