import { describe, expect, it } from 'vitest';
import type { Tingkat } from '@waris/content';
import type { ProgresLatihan } from '@waris/data';
import { ringkasBabPerangkat, type MasukanPerangkat } from './penguasaanPerangkat';

const progres = (soalSlug: string, diubahPada = '2026-12-10T00:00:00.000Z'): ProgresLatihan =>
  ({ soalSlug, jenis: 'hitung', benar: true, jawabanTerakhir: null, jumlahCoba: 1, diubahPada });

const soalInfo: Record<string, { modul: number[]; tingkat: Tingkat }> = {};
const masukan = (sebagian: Partial<MasukanPerangkat> = {}): MasukanPerangkat => ({
  progresHitung: {}, bantuan: {}, isian: {}, rekorPaket: {}, modulBerkuis: new Set([1, 2]), tersimpan: {},
  infoSoal: kode => soalInfo[kode] ?? null, ...sebagian,
});
const buatSoal = (kode: string, modul: number[], tingkat: Tingkat, predikat?: 'mandiri' | 'petunjuk' | 'dibuka') => {
  soalInfo[kode] = { modul, tingkat };
  return { progres: progres(kode), bantuan: predikat ? { xpHangus: false, predikat } : { xpHangus: false } };
};
const dari = (soal: Array<ReturnType<typeof buatSoal>>, kode: string[]) => ({
  progresHitung: Object.fromEntries(soal.map((isi, indeks) => [kode[indeks]!, isi.progres])),
  bantuan: Object.fromEntries(soal.map((isi, indeks) => [kode[indeks]!, isi.bantuan])),
});
const modul = (daftar: ReturnType<typeof ringkasBabPerangkat>, nomor: number) => daftar.find(isi => isi.modul === nomor)!;

describe('ringkasBabPerangkat', () => {
  it('selalu 15 modul; modul tanpa latihan apa pun = tingkat 0 dan tanpa latihan', () => {
    const daftar = ringkasBabPerangkat(masukan());
    expect(daftar.map(isi => isi.modul)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(modul(daftar, 8).tingkat).toBe(0);
    expect(modul(daftar, 8).rekap).toMatchObject({ adaSoalHitung: false, adaKuis: false });
    expect(modul(daftar, 3).rekap).toMatchObject({ adaSoalHitung: true, adaKuis: false });
    expect(modul(daftar, 1).rekap).toMatchObject({ adaSoalHitung: false, adaKuis: true });
  });

  it('tiga soal Dasar mandiri = Paham; soal dibuka tidak menaikkan', () => {
    const tiga = ['a', 'b', 'c'].map(kode => buatSoal(kode, [3], 'dasar', 'mandiri'));
    const dibuka = buatSoal('d', [3], 'dasar', 'dibuka');
    const hasil = ringkasBabPerangkat(masukan(dari([...tiga, dibuka], ['a', 'b', 'c', 'd'])));
    expect(modul(hasil, 3).tingkat).toBe(2);
    const duaDanDibuka = ringkasBabPerangkat(masukan(dari([tiga[0]!, tiga[1]!, dibuka], ['a', 'b', 'd'])));
    expect(modul(duaDanDibuka, 3).tingkat).toBe(1);
  });

  // USULAN spec 2026-12-13 §2.4: catatan lama tanpa predikat tidak dianggap mandiri.
  it('catatan tanpa predikat dianggap dibuka', () => {
    const lama = ['a', 'b', 'c'].map(kode => buatSoal(kode, [3], 'dasar'));
    expect(modul(ringkasBabPerangkat(masukan(dari(lama, ['a', 'b', 'c']))), 3).tingkat).toBe(1);
  });

  it('soal berlabel dua modul dihitung di tiap modulnya', () => {
    const tiga = ['a', 'b', 'c'].map(kode => buatSoal(kode, [3, 4], 'dasar', 'mandiri'));
    const hasil = ringkasBabPerangkat(masukan(dari(tiga, ['a', 'b', 'c'])));
    expect([modul(hasil, 3).tingkat, modul(hasil, 4).tingkat]).toEqual([2, 2]);
  });

  it('bab kuis saja: tingkat dari nilai terbaik paket bab KB yang dipetakan ke modul', () => {
    // KB 1 → modul 1; "4/5" = 80%: Dicoba, Paham (50), Mahir (70); Dikuasai butuh 90.
    const hasil = ringkasBabPerangkat(masukan({ rekorPaket: { 'bab-1': { terbaik: '4/5', jumlahCoba: 2 } } }));
    expect(modul(hasil, 1).tingkat).toBe(3);
    expect(modul(hasil, 1).rekap).toMatchObject({ kuisTerbaik: 80, kuisDikerjakan: 2 });
  });

  it('tingkat yang pernah dicapai tidak turun (P9)', () => {
    const hasil = ringkasBabPerangkat(masukan({ tersimpan: { 3: 3 } }));
    expect(modul(hasil, 3).tingkat).toBe(3);
    expect(modul(hasil, 3).baru).toBe(false);
  });

  it('naik melewati yang tersimpan ditandai baru supaya pemanggil menyimpannya', () => {
    const tiga = ['a', 'b', 'c'].map(kode => buatSoal(kode, [3], 'dasar', 'mandiri'));
    const hasil = ringkasBabPerangkat(masukan({ ...dari(tiga, ['a', 'b', 'c']), tersimpan: { 3: 1 } }));
    expect(modul(hasil, 3)).toMatchObject({ tingkat: 2, baru: true });
  });

  it('terakhir latihan = waktu terbaru progres atau isian modul itu', () => {
    const satu = buatSoal('a', [3], 'dasar', 'mandiri');
    const hasil = ringkasBabPerangkat(masukan({ ...dari([satu], ['a']), isian: { z: { diubahPada: Date.parse('2026-12-12T00:00:00.000Z') } }, infoSoal: kode => (kode === 'z' ? { modul: [3], tingkat: 'dasar' } : soalInfo[kode] ?? null) }));
    expect(modul(hasil, 3).terakhir).toBe(Date.parse('2026-12-12T00:00:00.000Z'));
    expect(modul(hasil, 4).terakhir).toBeNull();
  });
});

describe('kuis bab dari sesi tersimpan di perangkat', () => {
  it('sesi selesai dengan satu modul terkunci dihitung (terbaik dan jumlah); kuis campuran tidak', () => {
    const hasil = ringkasBabPerangkat(masukan({ sesiKuisSelesai: [{ modulTerkunci: 1, persen: 80 }, { modulTerkunci: 1, persen: 50 }, { modulTerkunci: null, persen: 100 }] }));
    expect(modul(hasil, 1).rekap).toMatchObject({ kuisDikerjakan: 2, kuisTerbaik: 80 });
    expect(modul(hasil, 1).tingkat).toBe(3); // bab kuis saja: 80% ≥ 70% = Mahir
    expect(modul(hasil, 2).rekap.kuisDikerjakan).toBe(0);
  });
  it('rekor paket lama dipakai bila modul itu belum punya sesi tersimpan, tidak digandakan bila sudah', () => {
    const rekorPaket = { 'bab-1': { terbaik: '3/4', jumlahCoba: 2 } };
    expect(modul(ringkasBabPerangkat(masukan({ rekorPaket })), 1).rekap).toMatchObject({ kuisDikerjakan: 2, kuisTerbaik: 75 });
    const dua = ringkasBabPerangkat(masukan({ rekorPaket, sesiKuisSelesai: [{ modulTerkunci: 1, persen: 100 }] }));
    expect(modul(dua, 1).rekap).toMatchObject({ kuisDikerjakan: 1, kuisTerbaik: 100 });
  });
});
