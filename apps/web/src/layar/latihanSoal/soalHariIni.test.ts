import { beforeEach, describe, expect, it } from 'vitest';
import { soalDariKode } from '@waris/latihan';
import type { RepositoriBankSoal } from '@waris/data';
import { KODE_SAMPEL_DEV } from '../../bank/sampelDev';
import { catatPredikatSoal } from '../../bantuanSoal';
import { catatLatihan } from '../../progres';
import { ringkasBabKosong } from './penguasaanPerangkat';
import { hasilDariPerangkat, pekanDari, soalHariIniTamu, tanggalLokal } from './soalHariIni';

beforeEach(() => localStorage.clear());

const sampelDasar = { kode: KODE_SAMPEL_DEV[0]!, soal: soalDariKode(KODE_SAMPEL_DEV[0]!) };
const modulSampel = (sampelDasar.soal as { modul: number[] }).modul[0]!;
// Bank tetap: abaikan saringan, selalu menawarkan satu kode sampel (yang disaring tingkat/modul adalah urusan bank, diuji di tempatnya).
const bankTetap = (kode: string[] = [sampelDasar.kode]) => ({ cariSoal: async () => kode }) as unknown as RepositoriBankSoal;
const siang = (tanggal: string) => new Date(`${tanggal}T12:00:00`).getTime();

describe('tanggal dan pekan', () => {
  it('tanggalLokal = tanggal kalender perangkat', () => {
    expect(tanggalLokal(siang('2026-12-13'))).toBe('2026-12-13');
  });
  it('pekanDari: Senin–Minggu yang memuat tanggal itu (Minggu termasuk pekan yang berakhir hari itu)', () => {
    expect(pekanDari('2026-12-13')).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
    expect(pekanDari('2026-12-14')[0]).toBe('2026-12-14');
  });
});

describe('soalHariIniTamu', () => {
  const masukan = async (tanggal: string) => ({ ringkasan: ringkasBabKosong(), babSedang: modulSampel, bank: bankTetap(), sekarang: siang(tanggal) });

  it('memilih satu soal, menyimpannya, dan sepanjang hari soalnya sama', async () => {
    const pertama = await soalHariIniTamu(await masukan('2026-12-13'));
    expect(pertama).not.toBeNull();
    expect(pertama!.alasan).toBe('lanjutan');
    expect(pertama!.selesai).toBe(false);
    expect(pertama!.pekan).toHaveLength(7);
    // Bank berbeda benih pun tidak mengubah hasil: baris tersimpan dipakai.
    const kedua = await soalHariIniTamu({ ...(await masukan('2026-12-13')), babSedang: modulSampel === 1 ? 2 : 1 });
    expect(kedua!.kode).toBe(pertama!.kode);
  });

  it('berganti hari = soal dihitung ulang; hari kemarin tetap di pekan', async () => {
    const kemarin = await soalHariIniTamu(await masukan('2026-12-12'));
    const hariIni = await soalHariIniTamu(await masukan('2026-12-13'));
    expect(hariIni!.tanggal).toBe('2026-12-13');
    expect(hariIni!.pekan.find(hari => hari.tanggal === '2026-12-12')!.ada).toBe(true);
    expect(kemarin).not.toBeNull();
  });

  it('selesai bila soalnya punya predikat dan dikerjakan hari itu; predikat ikut ke hasil', async () => {
    const sekarang = Date.now();
    const awal = await soalHariIniTamu({ ...(await masukan('2026-12-13')), sekarang });
    expect(awal!.selesai).toBe(false);
    catatLatihan('hitung', awal!.kode, true, {});
    catatPredikatSoal(awal!.kode, 'petunjuk');
    const sesudah = await soalHariIniTamu({ ...(await masukan('2026-12-13')), sekarang });
    expect(sesudah).toMatchObject({ kode: awal!.kode, selesai: true, predikat: 'petunjuk' });
    expect(sesudah!.pekan.find(hari => hari.tanggal === tanggalLokal(sekarang))!.selesai).toBe(true);
  });

  it('tanpa soal yang cocok di bank → null (kartu tidak dirender)', async () => {
    expect(await soalHariIniTamu({ ringkasan: ringkasBabKosong(), babSedang: modulSampel, bank: bankTetap([]), sekarang: siang('2026-12-13') })).toBeNull();
  });

  it('bank tak terhubung (null) → null', async () => {
    expect(await soalHariIniTamu({ ringkasan: ringkasBabKosong(), babSedang: modulSampel, bank: null, sekarang: siang('2026-12-13') })).toBeNull();
  });
});

describe('hasilDariPerangkat', () => {
  it('soal dibuka tercatat sebagai predikat dibuka dengan modul dan label', () => {
    catatLatihan('hitung', sampelDasar.kode, true, {});
    catatPredikatSoal(sampelDasar.kode, 'dibuka');
    const hasil = hasilDariPerangkat();
    expect(hasil).toHaveLength(1);
    expect(hasil[0]).toMatchObject({ soalId: sampelDasar.kode, predikat: 'dibuka', modul: (sampelDasar.soal as { modul: number[] }).modul });
  });
});
