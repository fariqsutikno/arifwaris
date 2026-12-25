// Kasus versi 5: penyebab wafat per almarhum [R02-8], kelompok wafat bersamaan di urutan wafat [R12-6], jawaban per pertanyaan.
import { describe, expect, test } from 'vitest';
import { aturPenyebabWafat, bacaBerkasKasus, keJson, MAKS_ORANG, rapikanKeadaan, type Kasus } from '../kasus.js';
import { jalankan } from '../jalankan.js';
import { CONTOH_LAMA, kasusLama, kasusMG1, kasusMG5, keluargaDengan } from './fixtures/kasusV5.js';

function baca(teks: string): Kasus {
  const hasil = bacaBerkasKasus(teks);
  if (!hasil.berhasil) throw hasil.galat;
  return hasil.kasus;
}
const mentahV5 = () => JSON.parse(keJson(kasusMG1()));
const kodeGalat = (ubah: object) => {
  const hasil = bacaBerkasKasus(JSON.stringify({ ...mentahV5(), ...ubah }));
  return hasil.berhasil ? undefined : hasil.galat.kode;
};
const tanpaC = (kasus: Kasus): Kasus => {
  const { C: _, ...orang } = kasus.graf.orang;
  return { ...kasus, graf: { ...kasus.graf, orang } };
};

describe('berkas lama', () => {
  test('v4 → v5: penyebab wafat pindah ke almarhum pertama', () => {
    const kasus = baca(kasusLama());
    expect(kasus).toMatchObject({ versi: 5, penyebabWafat: { PW: ['BADU'] }, penyebabDipindah: true });
    expect(kasus.graf.orang.BADU).not.toHaveProperty('membunuhPewaris');
  });

  test('B1 lewat jalankan(): Badu 1/4, Dedi 3/4', () => {
    expect(jalankan(baca(kasusLama()))).toMatchObject({ jenis: 'munasakhat', hasil: { jamiah: 4n, saham: { BADU: 1n, DEDI: 3n } } });
  });

  test('v4: bagian yang sudah dijawab (termasuk dzawil arham) dan jawaban hamil menjadi jawaban isian', () => {
    const lama = { kelompokDijawab: { PW: ['anak', 'dzawilArham', 'halLain'], ALI: ['pasangan'] }, hamilDijawab: ['PW', 'ALI', 'DEDI'] };
    expect(baca(kasusLama(lama)).jawaban).toMatchObject({ 'anak:PW': 'ya', 'dzawilArham:PW': 'tidak', 'pasangan:ALI': 'tidak', 'hamil:ALI:PW': 'tidak' });
  });

  test('penyebabDipindah hanya bila angkanya bisa berubah', () => {
    const kasus = baca(kasusLama({ urutanWafat: [] }));
    expect(kasus.penyebabWafat).toEqual({ PW: ['BADU'] });
    expect(kasus.penyebabDipindah).toBeUndefined();
    // Spec 5.3: wafat bersamaan juga berarti lebih dari satu almarhum, walau tidak ada yang wafat sesudahnya.
    expect(baca(CONTOH_LAMA[3])).toMatchObject({ urutanWafat: [], gharqa: { anggota: ['PW', 'DEDI'] }, penyebabDipindah: true });
  });

  test.each([1, 2, 3, 4] as const)('contoh versi %i dibuka, disimpan, dibuka lagi: sama', versi => {
    const pertama = baca(CONTOH_LAMA[versi]);
    expect(pertama).toMatchObject({ versi: 5, penyebabWafat: { PW: ['BADU'] } });
    expect(baca(keJson(pertama))).toEqual(pertama);
  });
});

test.each(['constructor', 'toString', '__proto__'])('id orang bernama properti bawaan ditolak: %s', id => {
  const hasil = bacaBerkasKasus(kasusLama().replaceAll('BADU', id));
  expect(hasil.berhasil ? undefined : hasil.galat.kode).toBe('DATA_ORANG_RUSAK');
});

describe('wafat bersamaan', () => {
  test('kelompok di urutan wafat bertahan dan dihitung', () => {
    const kasus = kasusMG1();
    expect(baca(keJson(kasus)).urutanWafat).toEqual(kasus.urutanWafat);
    expect(jalankan(kasus)).toMatchObject({ jenis: 'munasakhat', hasil: { jamiah: 16n, saham: { WB: 1n, SB: 10n, WC: 1n, DC: 4n } } });
  });

  test('kelompok yang tinggal satu orang menjadi orang biasa', () =>
    expect(rapikanKeadaan(tanpaC(kasusMG1())).urutanWafat).toEqual(['B']));

  test('orang yang tercatat dua kali tinggal di tempat pertamanya', () => {
    const kasus = { ...kasusMG1(), urutanWafat: ['B', { anggota: ['B', 'C'], keadaan: 'serentak' as const }, 'C'] };
    expect(rapikanKeadaan(kasus).urutanWafat).toEqual(['B', 'C']);
  });

  test('gharqa almarhum pertama + wafat sesudahnya dihitung sebagai gharqa', () => {
    // KB 16 MG5: tanpa wafatSesudahnya, DC masih tercatat menerima dari harta C.
    expect(jalankan(baca(keJson(kasusMG5())))).toMatchObject({ jenis: 'gharqa', hasil: { status: 'OK',
      harta: [{ jamiah: 8n, saham: { WB: 1n, SB: 7n } }, { jamiah: 24n, saham: { WC: 7n, SB: 17n } }] } });
  });

  test('gharqa dengan anak yang dikandung sesudah wafat tidak dihitung diam-diam', () => {
    const kasus = { ...kasusMG5(), dikandungSetelahWafat: { SB: 'B' } };
    expect(jalankan(kasus)).toMatchObject({ jenis: 'gharqa', hasil: { status: 'TIDAK_DIDUKUNG', refs: ['R13-1'] } });
  });

  test('dikandung sesudah anggota selain almarhum pertama wafat: terbaca, lalu ditolak dengan alasan', () => {
    const kasus = baca(JSON.stringify({ ...JSON.parse(keJson(kasusMG5())), dikandungSetelahWafat: { SB: 'C' } }));
    expect(kasus.dikandungSetelahWafat).toEqual({ SB: 'C' });
    expect(jalankan(kasus)).toMatchObject({ jenis: 'gharqa', hasil: { status: 'TIDAK_DIDUKUNG', refs: ['R13-1'] } });
  });

  test.each([
    ['satu anggota', [{ anggota: ['B'], keadaan: 'serentak' }], 'DATA_KEADAAN_RUSAK'],
    ['keadaan tak dikenal', [{ anggota: ['B', 'C'], keadaan: 'toString' }], 'DATA_KEADAAN_RUSAK'],
    ['bukan kejadian', [null], 'BAGIAN_RUSAK'],
    ['orang tidak ada', [{ anggota: ['B', '__proto__'], keadaan: 'serentak' }], 'DAFTAR_WAFAT_ORANG_TIDAK_ADA'],
    ['orang ganda dalam kelompok', [{ anggota: ['B', 'B'], keadaan: 'serentak' }], 'ORANG_WAFAT_DUA_KALI'],
    ['orang ganda antar kejadian', ['B', { anggota: ['B', 'C'], keadaan: 'serentak' }], 'ORANG_WAFAT_DUA_KALI'],
    ['almarhum pertama ikut', [{ anggota: ['A', 'B'], keadaan: 'serentak' }], 'PEWARIS_DI_DAFTAR_WAFAT'],
  ])('kelompok rusak ditolak: %s', (_nama, urutanWafat, kode) => expect(kodeGalat({ urutanWafat })).toBe(kode));

  test('anggota gharqa ganda ditolak', () => {
    const mentah = JSON.parse(keJson(kasusMG5()));
    expect(() => baca(JSON.stringify({ ...mentah, gharqa: { ...mentah.gharqa, anggota: ['B', 'B', 'C'] } }))).toThrow('ORANG_WAFAT_DUA_KALI');
  });
});

describe('penyebab wafat', () => {
  test('per almarhum: disimpan, dihitung, dan dilepas', () => {
    const kasus = aturPenyebabWafat(aturPenyebabWafat(kasusMG1(), 'B', ['WB']), 'A', ['C']);
    expect(kasus.penyebabWafat).toEqual({ A: ['C'], B: ['WB'] });
    expect(baca(keJson(kasus)).penyebabWafat).toEqual(kasus.penyebabWafat);
    expect(aturPenyebabWafat(kasus, 'A', []).penyebabWafat).toEqual({ B: ['WB'] });
    expect(aturPenyebabWafat(aturPenyebabWafat(kasus, 'A', []), 'B', [])).toEqual(kasusMG1());
    // C terhalang dari A, WB dari B: seluruh harta A lewat B jatuh ke SB.
    expect(jalankan(kasus)).toMatchObject({ jenis: 'munasakhat', hasil: { jamiah: 1n, saham: { SB: 1n } } });
  });

  test('orang yang dihapus ikut keluar, sebagai almarhum maupun penyebab', () => {
    const kasus = { ...kasusMG1(), penyebabWafat: { A: ['B', 'C'], C: ['WC'] } };
    expect(rapikanKeadaan(tanpaC(kasus)).penyebabWafat).toEqual({ A: ['B'] });
    expect(rapikanKeadaan(tanpaC({ ...kasus, penyebabWafat: { A: ['C'] } }))).not.toHaveProperty('penyebabWafat');
  });

  test('hanya untuk yang masih almarhum: di urutan wafat atau anggota yang wafat bersamaan', () => {
    const kasus: Kasus = { ...kasusMG1(), penyebabWafat: { B: ['WB'] }, penyebabDipindah: true };
    expect(rapikanKeadaan(kasus)).toEqual(kasus);
    const tanpaB = rapikanKeadaan({ ...kasus, urutanWafat: ['C'] });
    expect(tanpaB).not.toHaveProperty('penyebabWafat');
    expect(tanpaB).not.toHaveProperty('penyebabDipindah');
    expect(rapikanKeadaan({ ...kasusMG5(), penyebabWafat: { C: ['WC'] } }).penyebabWafat).toEqual({ C: ['WC'] });
  });

  test('keterangan angka berubah hilang bila penyebab atau urutannya sudah tidak ada', () => {
    const kasus = baca(kasusLama());
    expect(rapikanKeadaan({ ...kasus, urutanWafat: [] })).not.toHaveProperty('penyebabDipindah');
    expect(rapikanKeadaan(aturPenyebabWafat(kasus, 'PW', []))).not.toHaveProperty('penyebabDipindah');
  });

  test.each([
    ['bukan objek', []], ['daftar bukan larik', { A: 'B' }], ['orang tidak ada', { A: ['HANTU'] }], ['almarhum tidak ada', { HANTU: ['B'] }],
    ['dirinya sendiri', { B: ['B'] }], ['orang ganda', { A: ['B', 'B'] }], ['kunci prototipe', JSON.parse('{"__proto__":["B"]}')],
  ])('rusak ditolak: %s', (_nama, penyebabWafat) => expect(kodeGalat({ penyebabWafat })).toBeDefined());

  test('tanda versi lama di berkas versi 5 dan penyebabDipindah selain true ditolak', () => {
    const { graf } = mentahV5();
    expect(kodeGalat({ graf: { ...graf, orang: { ...graf.orang, B: { ...graf.orang.B, membunuhPewaris: true } } } })).toBe('DATA_ORANG_RUSAK');
    expect(kodeGalat({ penyebabDipindah: 'ya' })).toBe('DATA_KEADAAN_RUSAK');
  });
});

describe('jawaban', () => {
  test('bertahan; yang menyebut orang yang sudah tidak ada dibuang', () => {
    const kasus: Kasus = { ...kasusMG1(), jawaban: { 'anak:A': 'ya', 'hamil:B:WC': 'tidak', 'saudara:C': 'tidak', 'tempat:DC': 'anak:C', 'anak:constructor': 'ya' } };
    expect(baca(keJson(kasus)).jawaban).toEqual({ 'anak:A': 'ya', 'hamil:B:WC': 'tidak', 'saudara:C': 'tidak', 'tempat:DC': 'anak:C' });
    expect(rapikanKeadaan(tanpaC(kasus)).jawaban).toEqual({ 'anak:A': 'ya', 'hamil:B:WC': 'tidak' });
  });

  test('jawaban rusak ditolak', () =>
    expect(bacaBerkasKasus(JSON.stringify({ ...mentahV5(), jawaban: { 'anak:PW': 3 } })).berhasil).toBe(false));

  test('batas panjang dan banyaknya', () => {
    const sebanyak = (jumlah: number) => Object.fromEntries(Array.from({ length: jumlah }, (_, urutan) => [`tanya${urutan}`, 'ya']));
    expect(kodeGalat({ jawaban: { 'anak:A': 'a'.repeat(200) } })).toBeUndefined();
    expect(kodeGalat({ jawaban: { 'anak:A': 'a'.repeat(201) } })).toBe('DATA_KEADAAN_RUSAK');
    expect(kodeGalat({ jawaban: { ['a'.repeat(201)]: 'ya' } })).toBe('DATA_KEADAAN_RUSAK');
    expect(kodeGalat({ jawaban: sebanyak(MAKS_ORANG * 10) })).toBeUndefined();
    expect(kodeGalat({ jawaban: sebanyak(MAKS_ORANG * 10 + 1) })).toBe('DATA_KEADAAN_RUSAK');
  });
});

test('143 orang bisa dibuka lagi; 201 ditolak', () => {
  expect(bacaBerkasKasus(keJson(keluargaDengan(143))).berhasil).toBe(true);
  expect(bacaBerkasKasus(keJson(keluargaDengan(201))).berhasil).toBe(false);
});
