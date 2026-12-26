// Penyebab wafat per almarhum [R02-8]: penghalang qatl hanya terhadap orang yang wafat karenanya.
import { expect, test } from 'vitest';
import { hitungDzawilArham } from '../dzawilArham.js';
import { sahamDari } from '../gabung.js';
import { hitungGharqa } from '../gharqa.js';
import { hitungMunasakhat } from '../munasakhat.js';
import { hitungTaqdir } from '../taqdir.js';
import type { GrafKeluarga } from '../types.js';
import { input, p } from './fixtures/bab16.js';

// A wafat: anak lk ALI, BADU, DEDI. BADU menyebabkan wafatnya A. Lalu ALI wafat; ahli warisnya BADU dan DEDI.
const anak = (id: string) => p(id, 'L', { idAyah: 'A' });
const graf: GrafKeluarga = { idPewaris: 'A', orang: { A: p('A', 'L', { statusHidup: 'wafat' }), ALI: anak('ALI'), BADU: anak('BADU'), DEDI: anak('DEDI') }, pernikahan: [] };
const dasar = { ...input(graf), penyebabWafat: { A: ['BADU'] } };

test('B1: terhalang hanya dari yang dibunuhnya [R02-8]', () => {
  const hasil = hitungMunasakhat({ dasar, urutanWafat: ['ALI'] });
  expect(hasil).toMatchObject({ status: 'OK', jamiah: 4n, saham: { BADU: 1n, DEDI: 3n } });
});

test('menyebabkan wafat ALI saja: tetap mewarisi A', () => {
  const hasil = hitungMunasakhat({ dasar: { ...dasar, penyebabWafat: { ALI: ['BADU'] } }, urutanWafat: ['ALI'] });
  expect(hasil).toMatchObject({ jamiah: 3n, saham: { BADU: 1n, DEDI: 2n } });
});

test('gharqa A dan ALI: BADU terhalang dari harta A, tidak dari harta ALI', () => {
  const orang = { ...graf.orang, ALI: { ...graf.orang.ALI!, statusHidup: 'wafat' as const } };
  const hasil = hitungGharqa({ dasar: { ...dasar, graf: { ...graf, orang } }, anggota: ['A', 'ALI'], keadaan: 'serentak' });
  if (hasil.status !== 'OK') throw new Error(hasil.status);
  expect(hasil).toMatchObject({ harta: [{ mayit: 'A', saham: { DEDI: 1n } }, { mayit: 'ALI', saham: { BADU: 1n, DEDI: 1n } }] });
  expect(hasil.harta[0]!.saham.BADU ?? 0n).toBe(0n);
});

test('taqdir dengan munasakhat memakai aturan yang sama', () => {
  const orang = { ...graf.orang, CICI: p('CICI', 'P', { idAyah: 'A', statusHidup: 'mafqud' }) };
  const hasil = hitungTaqdir({ ...dasar, graf: { ...graf, orang } }, { urutanWafat: ['ALI'] });
  if (hasil.status !== 'OK') throw new Error(hasil.status);
  // Aqall BADU ada di dunia "CICI hidup": 2/5 harta ALI × 2/5 = 4/25, semuanya dari ALI, tidak dari A.
  expect(hasil.diberikan.BADU! * 25n).toBe(hasil.jamiah * 4n);
});

// D wafat; anak pr AP sudah wafat, meninggalkan cucu XL dan XP (dzawil arham lewat AP).
const grafCucu: GrafKeluarga = { idPewaris: 'D', orang: {
  D: p('D', 'L', { statusHidup: 'wafat' }), AP: p('AP', 'P', { idAyah: 'D', statusHidup: 'wafat' }),
  XL: p('XL', 'L', { idIbu: 'AP' }), XP: p('XP', 'P', { idIbu: 'AP' }) }, pernikahan: [] };
const cucu = (penyebabD: string[]) => {
  const hasil = hitungDzawilArham({ ...input(grafCucu), penyebabWafat: { D: penyebabD } });
  if (hasil.status !== 'OK') throw new Error(hasil.status);
  return { saham: sahamDari('D', hasil), statusXL: hasil.statusOrang.XL };
};

test('dzawil arham yang menyebabkan wafat terhalang; saudarinya mengambil semua [R02-8]', () => {
  const { saham, statusXL } = cucu(['XL']);
  expect(statusXL).toMatchObject({ jenis: 'mamnu', mani: 'qatl' });
  expect(saham).toEqual({ XP: 1n });
});

test('perantara yang menyebabkan wafat tidak menghalangi anak-anaknya [R02-8]', () => {
  expect(cucu(['AP']).saham).toEqual({ XL: 2n, XP: 1n });
});
