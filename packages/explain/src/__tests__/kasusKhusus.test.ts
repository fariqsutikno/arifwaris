import { hitungGharqa, hitungTaqdir, type GrafKeluarga, type InputEngine, type InputGharqa } from '@waris/engine';
import { describe, expect, test, it } from 'vitest';
import { grafG1 } from '../../../engine/src/__tests__/fixtures/gharqa.js';
import { TAQDIR_FIXTURES } from '../../../engine/src/__tests__/fixtures/taqdir.js';
import { jelaskanGharqa, jelaskanTaqdir, keTeksBiasa, susunLinimasaTaqdir, type PenjelasanKasusKhusus } from '../index.js';
import { sebutHartaGharqa } from '../kasusKhusus.js';
import { kamusSnapshot } from './kamus.js';

const SEJUTA = { kotor: 7_200_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n };

function taqdir(id: string): PenjelasanKasusKhusus {
  const fixture = TAQDIR_FIXTURES.find(butir => butir.id === id)!;
  const hasil = hitungTaqdir({ ...fixture.input, tirkah: SEJUTA });
  if (hasil.status !== 'OK') throw new Error(hasil.status);
  return jelaskanTaqdir(hasil, fixture.input.graf, { kamus: kamusSnapshot });
}

function gharqa(ruleset: InputEngine['ruleset'], keadaan: InputGharqa['keadaan'], anggota: string[]): PenjelasanKasusKhusus {
  const dasar: InputEngine = { graf: grafG1, tirkah: SEJUTA, pembulatan: { satuan: 1n },
    konfigurasi: { kebijakanSisa: 'radd', talakBainSaatMaradh: 'qaulJadid' }, ruleset, versiKb: 'uji' };
  const hasil = hitungGharqa({ dasar, anggota, keadaan, tirkah: { ZAID: { ...SEJUTA, kotor: 1_440_000n } } });
  if (hasil.status !== 'OK' && hasil.status !== 'MAUQUF') throw new Error(hasil.status);
  return jelaskanGharqa(hasil, grafG1, keadaan, { kamus: kamusSnapshot });
}

const judul = (penjelasan: PenjelasanKasusKhusus) => penjelasan.daftarBagian.map(bagian => bagian.judul);
const teksBagian = (penjelasan: PenjelasanKasusKhusus, indeks: number) =>
  penjelasan.daftarBagian[indeks]!.daftarBab.flatMap(bab => bab.daftarBaris.map(keTeksBiasa));

describe('Penjelasan taqdir', () => {
  test('H1 [SYF]: 4 kemungkinan, mitra ashabah haml kelas D, mauquf beserta rupiah', () => {
    const penjelasan = taqdir('H1-SYF');
    expect(judul(penjelasan)).toEqual(['Ahli waris yang belum pasti', 'Semua kemungkinan', 'Yang dibagi sekarang']);
    expect(penjelasan.daftarBagian[1]!.daftarBab).toHaveLength(4);
    expect(teksBagian(penjelasan, 0)[1]).toContain('seluruh bagiannya ditahan sampai ia lahir');
    expect(teksBagian(penjelasan, 1)[0]).toBe('Jika janin yang dikandung ibu lahir tidak hidup:');
    expect(teksBagian(penjelasan, 2)).toEqual([
      'Ibu menerima bagian terkecilnya: 3/18 = Rp 1.200.000.',
      'Saudara laki-laki kandung belum menerima apa pun: ia berbagi ashabah dengan janin yang jumlahnya tidak dibatasi, jadi bagiannya belum dapat dipastikan.',
      'Bagian janin yang dikandung ibu ditahan seluruhnya.',
      'Ditahan (mauquf): 15/18 = Rp 6.000.000.',
    ]);
  });

  test('X2 [HNF]: khuntsa disebut dengan dua kemungkinan perannya; tanpa tabel kemungkinan', () => {
    const penjelasan = taqdir('X2-HNF');
    expect(judul(penjelasan)).toEqual(['Ahli waris yang belum pasti', 'Yang dibagi sekarang']);
    expect(teksBagian(penjelasan, 0)[2]).toContain('Menurut mazhab Hanafi, khuntsa (saudara laki-laki sebapak atau saudara perempuan sebapak) diberi');
    expect(teksBagian(penjelasan, 1)).toContain('Tidak ada bagian yang ditahan.');
  });

  test('X5b [MLK]: setengah-setengah — "menerima", bukan "bagian terkecilnya"', () => {
    expect(teksBagian(taqdir('X5b-MLK'), 1)[0]).toBe('Suami menerima: 21/48 = Rp 3.150.000.');
  });

  test('F1: mafqud ditahan; pembuka menyebut hukum asal hidup', () => {
    const penjelasan = taqdir('F1');
    expect(teksBagian(penjelasan, 0)[1]).toContain('Hukum asalnya ia masih hidup');
    expect(teksBagian(penjelasan, 2)).toContain('Bagian saudara laki-laki sebapak kedua ditahan seluruhnya.');
  });
});

describe('Penjelasan gharqa', () => {
  test('G1 [HNB] tilad: tharif diteruskan, jami\'ah sama dengan kitab', () => {
    const penjelasan = gharqa('hanbali', 'tidakDiketahui', ['ZAID', 'AMR', 'BAKR']);
    expect(judul(penjelasan)).toEqual(['Wafat bersamaan', 'Pembagian harta masing-masing']);
    const hartaBakr = penjelasan.daftarBagian[1]!.daftarBab[2]!.daftarBaris.map(keTeksBiasa);
    expect(hartaBakr[1]).toMatch(/jami'ah menjadi 72\.$/);
  });

  test('[SYF] keadaan 3: satu bagian per urutan yang mungkin', () => {
    expect(judul(gharqa('syafii', 'terlupakan', ['ZAID', 'AMR']))).toEqual([
      'Wafat bersamaan', 'Jika urutannya almarhum → saudara laki-laki sebapak', 'Jika urutannya saudara laki-laki sebapak → almarhum',
    ]);
  });
});

describe('Penjelasan gharqa × taqdir (13.0b)', () => {
  const grafHaml: GrafKeluarga = { ...grafG1, orang: { ...grafG1.orang,
    JANIN: { id: 'JANIN', jenisKelamin: 'L' as const, statusHidup: 'dalamKandungan' as const, agama: 'islam' as const, idAyah: 'AMR', idIbu: 'AW' } } };
  const jelaskan = (ruleset: InputEngine['ruleset'], graf = grafHaml) => {
    const dasar: InputEngine = { graf, tirkah: SEJUTA, pembulatan: { satuan: 1n },
      konfigurasi: { kebijakanSisa: 'radd', talakBainSaatMaradh: 'qaulJadid' }, ruleset, versiKb: 'uji' };
    const hasil = hitungGharqa({ dasar, anggota: ['ZAID', 'AMR', 'BAKR'], keadaan: 'tidakDiketahui', tirkah: { AMR: SEJUTA } });
    if (hasil.status !== 'OK') throw new Error(hasil.status);
    return jelaskanGharqa(hasil, graf, 'tidakDiketahui', { kamus: kamusSnapshot });
  };

  test('[SYF] harta yang memuat haml menyebut bagian yang ditahan', () => {
    const teks = teksBagian(jelaskan('syafii'), 1);
    expect(teks).toContain('Bagian janin yang dikandung istri dari almarhum ditahan seluruhnya.');
    expect(teks).toContain('Ditahan (mauquf): 63/72 = Rp 6.300.000.');
    expect(teks.some(baris => baris.includes('Kerabat'))).toBe(false);
  });

  test('[MLK] harta yang ditahan seluruhnya dijelaskan, bukan dikosongkan', () => {
    const { AD1: _a, AD2: _b, ZD: _c, ...orang } = grafHaml.orang;
    expect(teksBagian(jelaskan('maliki', { ...grafHaml, orang }), 1)).toContain(
      'Seluruh harta ini ditahan sampai janin lahir, sesuai mazhab Maliki.');
  });
});

// [R13-15] mitra ashabah haml ikut wafat: ahli warisnya "ditahan", bukan "gugur" atau "terhalang".
test('bagian yang turun lewat mitra janin disebut ditahan, dengan nama mitranya', () => {
  const p = (id: string, jenisKelamin: 'L' | 'P', extra = {}) => ({ id, jenisKelamin, statusHidup: 'hidup' as const, agama: 'islam' as const, ...extra });
  const graf: GrafKeluarga = { idPewaris: 'D', pernikahan: [{ idSuami: 'D', idIstri: 'W', status: 'utuh' }, { idSuami: 'X', idIstri: 'WX', status: 'utuh' }], orang: {
    D: p('D', 'L', { statusHidup: 'wafat' }), W: p('W', 'P'), J: p('J', 'L', { idAyah: 'D', idIbu: 'W', statusHidup: 'dalamKandungan' }),
    X: p('X', 'L', { idAyah: 'D', idIbu: 'W', nama: 'Umar' }), WX: p('WX', 'P', { nama: 'Aisyah' }),
  } };
  const { input: dasar } = TAQDIR_FIXTURES.find(butir => butir.id === 'H1-SYF')!;
  const hasil = hitungTaqdir({ ...dasar, graf }, { urutanWafat: ['X'] });
  if (hasil.status !== 'OK') throw new Error(hasil.status);
  const teks = teksBagian(jelaskanTaqdir(hasil, graf, { kamus: kamusSnapshot }), 2);
  expect(teks).toContain('Bagian Aisyah ditahan karena turun dari Umar, yang bagiannya menunggu janin lahir.');
  expect(teks).toContain('Istri menerima bagian yang sudah pasti: 312/2496. Bagian yang turun dari Umar ditahan sampai janin lahir.');
  const semua = [jelaskanTaqdir(hasil, graf, { kamus: kamusSnapshot }), susunLinimasaTaqdir(hasil, graf, { kamus: kamusSnapshot })];
  expect(JSON.stringify(semua, (_, nilai) => typeof nilai === 'bigint' ? String(nilai) : nilai)).not.toMatch(/bagian terkecilnya di antara|persekutuan terkecil/);
});

test('[R13-22] kakek, saudara kandung, janin sebapak: saudara menerima bagian terkecilnya, bukan disebut berbagi dengan janin', () => {
  const p = (id: string, jenisKelamin: 'L' | 'P', extra = {}) => ({ id, jenisKelamin, statusHidup: 'hidup' as const, agama: 'islam' as const, ...extra });
  const graf: GrafKeluarga = { idPewaris: 'D', pernikahan: [{ idSuami: 'A', idIstri: 'TIRI', status: 'utuh' }], orang: {
    D: p('D', 'L', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }), A: p('A', 'L', { statusHidup: 'wafat', idAyah: 'G' }), I: p('I', 'P', { statusHidup: 'wafat' }),
    G: p('G', 'L'), TIRI: p('TIRI', 'P', { nama: 'Aisyah' }), K: p('K', 'L', { idAyah: 'A', idIbu: 'I' }), J: p('J', 'L', { idAyah: 'A', idIbu: 'TIRI', statusHidup: 'dalamKandungan' }),
  } };
  const { input: dasar } = TAQDIR_FIXTURES.find(butir => butir.id === 'H1-SYF')!;
  const hasil = hitungTaqdir({ ...dasar, graf, tirkah: { ...SEJUTA, kotor: 720n } });
  if (hasil.status !== 'OK') throw new Error(hasil.status);
  const penjelasan = jelaskanTaqdir(hasil, graf, { kamus: kamusSnapshot });
  const kalimatJanin = 'Janin yang dikandung Aisyah masih dalam kandungan (haml). Ia tidak mendapat bagian pada kemungkinan mana pun, tetapi kelahirannya dapat mengubah bagian ahli waris lain. '
    + 'Jadi kalau ada yang ditahan, itu bagian mereka yang belum pasti, bukan bagian janin.';
  expect(teksBagian(penjelasan, 0)[1]).toBe(kalimatJanin);
  expect(susunLinimasaTaqdir(hasil, graf, { kamus: kamusSnapshot }).tahap[0]!.langkah.map(langkah => keTeksBiasa(langkah.narasi))).toContain(kalimatJanin);
  expect(teksBagian(penjelasan, 2)).toEqual([
    'Kakek menerima bagian terkecilnya: 10/30 = Rp 240.',
    'Saudara laki-laki kandung menerima bagian terkecilnya: 15/30 = Rp 360.',
    'Ditahan (mauquf): 5/30 = Rp 120.',
  ]);
  expect(JSON.stringify(susunLinimasaTaqdir(hasil, graf, { kamus: kamusSnapshot }), (_, nilai) => typeof nilai === 'bigint' ? String(nilai) : nilai)).not.toContain('berbagi ashabah');
});

// Kolom "perempuan berbilang" [SYF] memuat batas bawah kakek (1/3), yang tidak benar bila ditulis "dua anak perempuan" (kakek 1/2).
test('[R13-23] kakek dan janin sebapak: kakek menerima bagian terkecil, janin perempuan disebut "beberapa"', () => {
  const p = (id: string, jenisKelamin: 'L' | 'P', extra = {}) => ({ id, jenisKelamin, statusHidup: 'hidup' as const, agama: 'islam' as const, ...extra });
  const graf: GrafKeluarga = { idPewaris: 'D', pernikahan: [{ idSuami: 'A', idIstri: 'TIRI', status: 'utuh' }], orang: {
    D: p('D', 'L', { statusHidup: 'wafat', idAyah: 'A' }), A: p('A', 'L', { statusHidup: 'wafat', idAyah: 'G' }),
    G: p('G', 'L'), TIRI: p('TIRI', 'P', { nama: 'Aisyah' }), J: p('J', 'L', { idAyah: 'A', idIbu: 'TIRI', statusHidup: 'dalamKandungan' }),
  } };
  const { input: dasar } = TAQDIR_FIXTURES.find(butir => butir.id === 'H1-SYF')!;
  const teksKasus = (ruleset: 'syafii' | 'hanbali') => {
    const hasil = hitungTaqdir({ ...dasar, ruleset, graf, tirkah: { ...SEJUTA, kotor: 720n } });
    if (hasil.status !== 'OK') throw new Error(hasil.status);
    return jelaskanTaqdir(hasil, graf, { kamus: kamusSnapshot });
  };
  expect(teksBagian(teksKasus('syafii'), 2)[0]).toBe('Kakek menerima bagian terkecilnya: 2/6 = Rp 240.');
  expect(teksBagian(teksKasus('syafii'), 1).join(' ')).toContain('lahir beberapa anak perempuan');
  expect(teksBagian(teksKasus('syafii'), 1).join(' ')).not.toContain('lahir dua anak perempuan');
  expect(teksBagian(teksKasus('hanbali'), 1).join(' ')).toContain('lahir dua anak perempuan');
});

test('[R13-1] janin yang dikandung sesudah pewaris wafat tidak diceritakan sebagai ahli waris yang ditahan', () => {
  const { input } = TAQDIR_FIXTURES.find(butir => butir.id === 'H1-SYF')!;
  const hasil = hitungTaqdir(input, { dikandungSetelahWafat: { J: input.graf.idPewaris } });
  if (hasil.status !== 'OK') throw new Error(hasil.status);
  expect(teksBagian(jelaskanTaqdir(hasil, input.graf, { kamus: kamusSnapshot }), 0)).toEqual(['Ibu menerima: 1/3.', 'Saudara laki-laki kandung menerima: 2/3.', 'Tidak ada bagian yang ditahan.']);
  expect(susunLinimasaTaqdir(hasil, input.graf, { kamus: kamusSnapshot }).tahap.map(tahap => tahap.id)).toEqual(['pemberian']);
});

it('sebutan harta gharqa memakai sebutan pemanggil, bukan "kerabat ke-N"', () => {
  const statusOrang = {};
  const harta = (mayit: string) => ({ mayit, daftarStatus: [{ mayit, statusOrang }], daftarDunia: [] });
  const hasil = { status: 'OK', harta: [harta('ZAID'), harta('AMR')] } as unknown as Parameters<typeof sebutHartaGharqa>[1];
  const graf = { ...grafG1, orang: { ...grafG1.orang, ASING: { ...grafG1.orang.ZAID!, id: 'ASING', nama: '' } } };
  const sebut = sebutHartaGharqa(graf, hasil, (hasil as { harta: Parameters<typeof sebutHartaGharqa>[2][] }).harta[1]!, { kamus: kamusSnapshot, bahasa: 'id' }, () => 'bibi dari ayah');
  expect(sebut('ASING').teks).toContain('ibi dari ayah');
});
