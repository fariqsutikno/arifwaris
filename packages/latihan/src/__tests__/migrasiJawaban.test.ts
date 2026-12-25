// Berkas versi 4: jawaban isian lama dibawa ke `jawaban` per pertanyaan, tanpa mengubah orang maupun angka.
import { describe, expect, test } from 'vitest';
import { p } from '@waris/engine/fixtures/bab16';
import { bacaBerkasKasus, keJson, type Kasus } from '../kasus.js';
import { jalankan } from '../jalankan.js';

const WAFAT = { statusHidup: 'wafat' } as const;
const anakPW = (id: string, tambahan: object = {}) => p(id, id === 'CICI' ? 'P' : 'L', { idAyah: 'PW', ...tambahan });
const graf = (tambahan: object[] = []) => ({
  idPewaris: 'PW',
  orang: Object.fromEntries([p('PW', 'L', WAFAT), p('SITI', 'P'), anakPW('ALI', { idIbu: 'SITI' }), anakPW('BADU'), anakPW('CICI'),
    ...(tambahan as ReturnType<typeof p>[])].map(o => [o.id, o])),
  pernikahan: [{ idSuami: 'PW', idIstri: 'SITI', status: 'utuh' as const }],
});
const mentah = (ubah: object = {}) => ({
  versi: 4, jenisKasus: 'nyata', graf: graf(), tirkah: { kotor: '2400', tajhiz: '0', hutang: '0', wasiat: '0' }, satuanPembulatan: '1', urutanWafat: ['ALI', 'BADU'], ...ubah,
});
function baca(isi: object): Kasus {
  const hasil = bacaBerkasKasus(JSON.stringify(isi));
  if (!hasil.berhasil) throw hasil.galat;
  return hasil.kasus;
}
/** Kasus yang sama tanpa lewat pembaca berkas: angka sebelum migrasi. */
const sebelumMigrasi = (isi: ReturnType<typeof mentah>): Kasus =>
  ({ ...isi, versi: 5, tirkah: { kotor: 2400n, tajhiz: 0n, hutang: 0n, wasiat: 0n }, satuanPembulatan: 1n }) as unknown as Kasus;

test('jawaban versi 4 terbawa: tidak ada yang ditanya ulang bila memang sudah dijawab', () => {
  const kasus = baca(mentah({ kelompokDijawab: { PW: ['pasangan', 'anak', 'saudara', 'jauh', 'halLain', 'dzawilArham'], BADU: ['pasangan'] }, hamilDijawab: ['SITI'] }));
  expect(kasus.jawaban).toMatchObject({
    'pasangan:PW': 'ya', 'anak:PW': 'ya', 'saudara:PW': 'tidak', 'jauh:PW': 'tidak', 'agama:PW': 'ya', 'sebab:PW': 'tidak',
    'dzawilArham:PW': 'tidak', 'pasangan:BADU': 'tidak', 'hamil:ALI:SITI': 'tidak',
  });
});

test('penyebab wafat dan beda agama terbaca sebagai jawaban "ada"', () => {
  const isi = mentah({ kelompokDijawab: { PW: ['halLain'] } });
  isi.graf.orang.BADU = anakPW('BADU', { membunuhPewaris: true, agama: 'nonIslam' });
  expect(baca(isi).jawaban).toMatchObject({ 'agama:PW': 'tidak', 'sebab:PW': 'ada' });
});

test('janin yang tercatat menjadi "ya"', () => {
  const isi = mentah({ graf: graf([p('JANIN', 'L', { idAyah: 'PW', idIbu: 'SITI', statusHidup: 'dalamKandungan' })]), urutanWafat: [], hamilDijawab: ['SITI'] });
  expect(baca(isi).jawaban).toMatchObject({ 'hamil:PW:SITI': 'ya' });
});

test('[R13-1] janin yang baru dikandung sesudah seorang almarhum wafat: "tidak" di kartu almarhum itu dan sebelumnya', () => {
  const isi = mentah({ graf: graf([p('JANIN', 'L', { idAyah: 'PW', idIbu: 'SITI', statusHidup: 'dalamKandungan' })]), hamilDijawab: ['SITI'], dikandungSetelahWafat: { JANIN: 'ALI' } });
  expect(baca(isi).jawaban).toMatchObject({ 'hamil:PW:SITI': 'tidak', 'hamil:ALI:SITI': 'tidak', 'hamil:BADU:SITI': 'ya' });
});

describe('urutan wafat', () => {
  const tunda = (bersamaan: boolean) => mentah({ belumPasti: [{ jenis: 'urutan', a: 'BADU', b: 'ALI', bersamaan }] });
  test('"bersamaan atau tidak tahu" menjadi kelompok [R13-10]', () => {
    const kasus = baca(tunda(true));
    expect(kasus.urutanWafat).toEqual([{ anggota: ['ALI', 'BADU'], keadaan: 'tidakDiketahui' }]);
    expect(kasus).not.toHaveProperty('belumPasti');
  });
  test('"belum tahu" dibuang supaya ditanya lagi', () => {
    const kasus = baca(tunda(false));
    expect(kasus.urutanWafat).toEqual(['ALI', 'BADU']);
    expect(kasus).not.toHaveProperty('belumPasti');
    expect(kasus.jawaban?.['urutan:ALI:BADU']).toBeUndefined();
  });
  test('dua pasangan "bersamaan" yang berbagi orang menjadi satu kelompok [R13-10]', () => {
    const pasangan = (a: string, b: string) => ({ jenis: 'urutan', a, b, bersamaan: true });
    const kasus = baca(mentah({ urutanWafat: ['ALI', 'BADU', 'CICI'], belumPasti: [pasangan('ALI', 'BADU'), pasangan('BADU', 'CICI')] }));
    expect(kasus.urutanWafat).toEqual([{ anggota: ['ALI', 'BADU', 'CICI'], keadaan: 'tidakDiketahui' }]);
  });
  test.each([
    ['dipastikan pengguna', { urutanDijawab: ['BADU'] }],
    ['tahunnya berbeda', { waktu: { ALI: { wafat: { tahun: 2020, kiraKira: false } }, BADU: { wafat: { tahun: 2021, kiraKira: false } } } }],
    ['versi 3', { versi: 3, jenisKasus: undefined }],
  ])('yang sudah terjawab tidak ditanya lagi: %s', (_nama, ubah) =>
    expect(baca(mentah(ubah)).jawaban).toMatchObject({ 'urutan:ALI:BADU': 'ALI' }));
});

test.each([
  ['urutan wafat', {}], ['tanpa urutan', { urutanWafat: [] }], ['"belum tahu" urutannya', { belumPasti: [{ jenis: 'urutan', a: 'BADU', b: 'ALI', bersamaan: false }] }],
  ['semua bagian dijawab', { kelompokDijawab: { PW: ['pasangan', 'anak', 'halLain'] }, hamilDijawab: ['SITI'] }],
])('angka tidak berubah oleh migrasi: %s', (_nama, ubah) => {
  const isi = mentah(ubah);
  const sesudah = jalankan(baca(isi));
  expect(sesudah.jenis).not.toBe('galat');
  expect(keJson(sesudah as unknown as Kasus)).toBe(keJson(jalankan(sebelumMigrasi(isi)) as unknown as Kasus));
});
