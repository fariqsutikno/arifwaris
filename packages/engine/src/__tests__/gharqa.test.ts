import { describe, expect, test } from 'vitest';
import { hitungGharqa } from '../gharqa.js';
import { hitungTaqdir } from '../taqdir.js';
import type { GrafKeluarga, HartaGharqa, HasilGharqa, InputGharqa, Ruleset } from '../types.js';
import { input, p } from './fixtures/bab16.js';
import { grafG1 } from './fixtures/gharqa.js';
import { grafAnakBersaudara } from './fixtures/munasakhatGharqa.js';

const gharqa = (ruleset: Ruleset, keadaan: InputGharqa['keadaan'] = 'tidakDiketahui', anggota = ['ZAID', 'AMR', 'BAKR']): HasilGharqa =>
  hitungGharqa({ dasar: { ...input(grafG1), ruleset }, anggota, keadaan });

function ok(hasil: HasilGharqa) {
  if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil, (_, nilai) => (typeof nilai === 'bigint' ? String(nilai) : nilai)));
  return hasil;
}
const positif = (saham: Record<string, bigint>) => Object.fromEntries(Object.entries(saham).filter(([, nilai]) => nilai > 0n));

describe('Gharqa bab 13d', () => {
  test('G1 [HNB] tilad–tharif: Zaid 144, \'Amr 288, Bakr 72 [R13-19]', () => {
    const hasil = ok(gharqa('hanbali'));
    expect(hasil.metode).toBe('tilad');
    const [zaid, amr, bakr] = hasil.harta;
    expect(zaid!.jamiah).toBe(144n);
    expect(positif(zaid!.saham)).toEqual({ MZ: 24n, ZD: 72n, PAMAN: 17n, AW: 3n, AD1: 8n, AD2: 8n, MB: 8n, SB: 4n });
    expect(amr!.jamiah).toBe(288n);
    expect(bakr!.jamiah).toBe(72n);
  });

  test('G1 [SYF] tidak saling mewarisi: tiap harta untuk ahli waris yang hidup saja [R13-10]', () => {
    const hasil = ok(gharqa('syafii'));
    expect(hasil.metode).toBe('terpisah');
    const zaid = hasil.harta[0]!;
    expect(positif(zaid.saham)).toEqual({ MZ: zaid.jamiah / 6n, ZD: zaid.jamiah / 2n, PAMAN: zaid.jamiah / 3n });
    expect(zaid.jejak.some(langkah => langkah.jenis === 'MANI' && langkah.mani === 'istibham')).toBe(true);
  });

  test('keadaan serentak: [HNB] pun tidak saling mewarisi (ijma\')', () => {
    expect(ok(gharqa('hanbali', 'serentak')).metode).toBe('terpisah');
  });

  test('[SYF] keadaan 3 (terlupakan) → MAUQUF dengan skenario tiap urutan', () => {
    const hasil = gharqa('syafii', 'terlupakan', ['ZAID', 'AMR']);
    if (hasil.status !== 'MAUQUF') throw new Error(hasil.status);
    expect(hasil.skenario.map(skenario => skenario.urutan)).toEqual([['ZAID', 'AMR'], ['AMR', 'ZAID']]);
    // Zaid wafat lebih dulu: 'Amr mewarisi sepertiga Zaid bersama Bakr? Bakr wafat → 'Amr sendirian dapat 1/3, diteruskan ke ahli warisnya.
    const hartaZaid = hasil.skenario[0]!.harta[0]!;
    expect(hartaZaid.saham.AMR).toBeUndefined();
    expect(hartaZaid.saham.AW! > 0n).toBe(true);
  });

  test('[HNF]/[MLK] keadaan 3 → terpisah (K13d-1)', () => {
    // Tanpa anak pr para anggota: bagi anggota lain mereka dzawil arham, dan R14-4 belum dikaji untuk [HNF]/[MLK] (18.4).
    const { AD1: _a, AD2: _b, ZD: _c, ...orang } = grafG1.orang;
    for (const ruleset of ['hanafi', 'maliki'] as const) {
      const hasil = hitungGharqa({ dasar: { ...input({ ...grafG1, orang }), ruleset }, anggota: ['ZAID', 'AMR', 'BAKR'], keadaan: 'terlupakan' });
      expect(ok(hasil).metode).toBe('terpisah');
    }
  });

  test('anggota yang masih hidup → PERLU_INPUT', () => {
    expect(gharqa('syafii', 'tidakDiketahui', ['ZAID', 'PAMAN']).status).toBe('PERLU_INPUT');
  });

  test('Σ saham = jami\'ah di tiap harta', () => {
    for (const ruleset of ['syafii', 'hanbali'] as const) {
      for (const harta of ok(gharqa(ruleset)).harta) {
        expect(Object.values(harta.saham).reduce((a, b) => a + b, 0n)).toBe(harta.jamiah);
      }
    }
  });
});

// 13.0b: kelompok gharqa + haml/mafqud/khuntsa dalam satu kasus → taqdir gabungan.
describe('Gharqa × taqdir (13.0b)', () => {
  // Istri 'Amr sedang mengandung anak 'Amr; paman mafqud.
  const grafHaml: GrafKeluarga = { ...grafG1, orang: { ...grafG1.orang, JANIN: p('JANIN', 'L', { idAyah: 'AMR', idIbu: 'AW', statusHidup: 'dalamKandungan' }) } };
  const grafMafqud: GrafKeluarga = { ...grafG1, orang: { ...grafG1.orang, PAMAN: { ...grafG1.orang.PAMAN!, statusHidup: 'mafqud' } } };
  const jumlah = (saham: Record<string, bigint>) => Object.values(saham).reduce((a, b) => a + b, 0n);
  const periksaHarta = (harta: HartaGharqa) => expect(jumlah(harta.saham) + harta.mauquf, "Σ saham + mauquf = jami'ah").toBe(harta.jamiah);

  test('[SYF] terpisah + haml: harta tiap anggota = hitungTaqdir dengan anggota itu sebagai pewaris', () => {
    const dasar = { ...input(grafHaml), ruleset: 'syafii' as const };
    const hasil = ok(hitungGharqa({ dasar, anggota: ['ZAID', 'AMR', 'BAKR'], keadaan: 'tidakDiketahui' }));
    for (const harta of hasil.harta) {
      const tunggal = hitungTaqdir({ ...dasar, graf: { ...grafHaml, idPewaris: harta.mayit } });
      if (tunggal.status !== 'OK') throw new Error(tunggal.status);
      expect(harta.saham).toEqual(tunggal.diberikan);
      expect(harta.mauquf).toBe(tunggal.mauquf);
      expect(harta.daftarDunia).toHaveLength(4); // [R13-20] [SYF] empat taqdir haml
      periksaHarta(harta);
    }
    expect(hasil.harta[1]!.mauquf > 0n).toBe(true);
  });

  test('[SYF] keadaan 3 + mafqud: tiap skenario urutan memuat harta dengan bagian paman ditahan', () => {
    const hasil = hitungGharqa({ dasar: { ...input(grafMafqud), ruleset: 'syafii' }, anggota: ['ZAID', 'AMR'], keadaan: 'terlupakan' });
    if (hasil.status !== 'MAUQUF') throw new Error(hasil.status);
    for (const harta of hasil.skenario.flatMap(skenario => skenario.harta)) {
      expect(harta.saham.PAMAN ?? 0n).toBe(0n);
      expect(harta.mauquf > 0n).toBe(true);
      periksaHarta(harta);
    }
  });

  test('[HNB] tilad + haml: 6 taqdir haml di tiap harta, tharif tetap digabung', () => {
    const hasil = ok(hitungGharqa({ dasar: { ...input(grafHaml), ruleset: 'hanbali' }, anggota: ['ZAID', 'AMR', 'BAKR'], keadaan: 'tidakDiketahui' }));
    expect(hasil.metode).toBe('tilad');
    for (const harta of hasil.harta) {
      expect(harta.daftarDunia).toHaveLength(6);
      periksaHarta(harta);
    }
    expect(hasil.harta[1]!.mauquf > 0n).toBe(true);
  });

  test('[MLK] + haml: harta ditandai mauquf semua, bukan menggagalkan seluruh gharqa [K13a-2]', () => {
    const { AD1: _a, AD2: _b, ZD: _c, ...orang } = grafHaml.orang;
    const hasil = ok(hitungGharqa({ dasar: { ...input({ ...grafHaml, orang }), ruleset: 'maliki' }, anggota: ['ZAID', 'AMR', 'BAKR'], keadaan: 'tidakDiketahui' }));
    for (const harta of hasil.harta) expect(harta.mauqufSemua?.refs).toEqual(['K13a-2']);
  });

  test('janin yang bukan kerabat seorang anggota tidak menahan hartanya [MLK], tidak menambah dunia [SYF] (13.0b butir 4)', () => {
    // Janin anak saudara seibu Bakr: kerabat Bakr saja, bukan kerabat Zaid dan 'Amr.
    const { AD1: _a, AD2: _b, ZD: _c, ...orang } = grafG1.orang;
    const graf: GrafKeluarga = { ...grafG1, orang: { ...orang, IS: p('IS', 'P'), JANIN_SB: p('JANIN_SB', 'L', { idAyah: 'SB', idIbu: 'IS', statusHidup: 'dalamKandungan' }) },
      pernikahan: [...grafG1.pernikahan, { idSuami: 'SB', idIstri: 'IS', status: 'utuh' }] };
    const maliki = ok(hitungGharqa({ dasar: { ...input(graf), ruleset: 'maliki' }, anggota: ['ZAID', 'AMR', 'BAKR'], keadaan: 'tidakDiketahui' }));
    expect(maliki.harta.map(harta => harta.mauqufSemua !== undefined)).toEqual([false, false, true]);
    const syafii = ok(hitungGharqa({ dasar: { ...input(graf), ruleset: 'syafii' }, anggota: ['ZAID', 'AMR', 'BAKR'], keadaan: 'tidakDiketahui' }));
    expect(syafii.harta[0]!.daftarDunia).toHaveLength(1);
    expect(syafii.harta[0]!.mauquf).toBe(0n);
  });

  test('[SYF] keadaan 3 + mafqud: status mas\'alah mayit berikutnya ikut dicatat untuk sebutan peran', () => {
    const hasil = hitungGharqa({ dasar: { ...input(grafMafqud), ruleset: 'syafii' }, anggota: ['ZAID', 'AMR'], keadaan: 'terlupakan' });
    if (hasil.status !== 'MAUQUF') throw new Error(hasil.status);
    expect(new Set(hasil.skenario[0]!.harta[0]!.daftarStatus.map(butir => butir.mayit))).toEqual(new Set(['ZAID', 'AMR']));
  });

  // Skenario "D lebih dulu" sama dengan rantai munasakhat D → K: ibu tidak boleh melebihi haknya saat lahir tepat dua perempuan.
  test('[SYF] keadaan 3 + kakek dan janin saudara: tiap skenario memakai juga kemungkinan tepat dua perempuan', () => {
    const sekandung = { idAyah: 'A', idIbu: 'I' };
    const graf: GrafKeluarga = { idPewaris: 'D', pernikahan: [{ idSuami: 'A', idIstri: 'TIRI', status: 'utuh' }, { idSuami: 'D', idIstri: 'W', status: 'utuh' }], orang: {
      D: p('D', 'L', { statusHidup: 'wafat', ...sekandung }), K: p('K', 'P', { statusHidup: 'wafat', ...sekandung }),
      A: p('A', 'L', { statusHidup: 'wafat', idAyah: 'G', penghubung: true }), G: p('G', 'L'), I: p('I', 'P'), W: p('W', 'P'), TIRI: p('TIRI', 'P'),
      J: p('J', 'L', { idAyah: 'A', idIbu: 'TIRI', statusHidup: 'dalamKandungan' }),
    } };
    const hasil = hitungGharqa({ dasar: { ...input(graf), ruleset: 'syafii' }, anggota: ['D', 'K'], keadaan: 'terlupakan' });
    if (hasil.status !== 'MAUQUF') throw new Error(hasil.status);
    const harta = hasil.skenario.find(skenario => skenario.urutan[0] === 'D')!.harta[0]!;
    expect(harta.saham.I! * 720n <= 162n * harta.jamiah).toBe(true);
    periksaHarta(harta);
  });

  test('tanpa ketidakpastian: mauquf 0 dan tanpa daftar dunia', () => {
    for (const harta of ok(gharqa('syafii')).harta) {
      expect(harta.mauquf).toBe(0n);
      expect(harta.daftarDunia).toBeUndefined();
    }
  });
});

// MG1 dengan B dan C sebagai almarhum pertama yang wafat bersamaan (bab 16 MG5, MG7).
describe('Gharqa lalu ada yang wafat sesudahnya [R12-6]', () => {
  const wafat = { statusHidup: 'wafat' as const };
  const grafBC: GrafKeluarga = { ...grafAnakBersaudara, orang: { ...grafAnakBersaudara.orang,
    B: { ...grafAnakBersaudara.orang.B!, ...wafat }, C: { ...grafAnakBersaudara.orang.C!, ...wafat } } };
  const gharqaBC = (tambahan: Partial<InputGharqa> = {}) =>
    hitungGharqa({ dasar: input(grafBC), anggota: ['B', 'C'], keadaan: 'serentak', ...tambahan });

  test('MG5: B dan C wafat bersamaan, lalu DC wafat [R12-6]', () => {
    const hasil = ok(gharqaBC({ wafatSesudahnya: ['DC'] }));
    expect(hasil.harta.map(({ mayit, jamiah, saham }) => ({ mayit, jamiah, saham }))).toEqual([
      { mayit: 'B', jamiah: 8n, saham: { WB: 1n, SB: 7n } }, { mayit: 'C', jamiah: 24n, saham: { WC: 7n, SB: 17n } }]);
    expect(hasil.metode).toBe('terpisah');
    for (const harta of hasil.harta) expect(harta.hasilBiasa).toBeUndefined();
    expect(hasil.harta[1]!.daftarStatus.map(butir => butir.mayit)).toEqual(['C', 'DC']);
    expect(hasil.harta[1]!.jejak).toContainEqual(expect.objectContaining({ jenis: 'MANI', mani: 'istibham', idOrang: 'B' }));
  });

  test('status DC di graf (hidup atau wafat) tidak mengubah hasil: urutan wafat yang menentukan', () => {
    const graf = { ...grafBC, orang: { ...grafBC.orang, DC: { ...grafBC.orang.DC!, ...wafat } } };
    expect(gharqaBC({ dasar: input(graf), wafatSesudahnya: ['DC'] })).toEqual(gharqaBC({ wafatSesudahnya: ['DC'] }));
  });

  test('daftar kosong sama dengan tanpa daftar', () => {
    expect(gharqaBC({ wafatSesudahnya: [] })).toEqual(gharqaBC());
    expect(ok(gharqaBC({ wafatSesudahnya: [] })).harta[0]!.hasilBiasa).toBeDefined();
  });

  test('penyebab wafat tetap terbawa ke mayit sesudahnya [R02-8]', () => {
    const dasar = { ...input(grafBC), penyebabWafat: { DC: ['WC'] } };
    // WC terhalang dari DC saja; bagiannya sebagai istri C tetap 1/8.
    expect(ok(gharqaBC({ dasar, wafatSesudahnya: ['DC'] })).harta[1]).toMatchObject({ jamiah: 8n, saham: { WC: 1n, SB: 7n } });
  });

  test('[SYF] terlupakan: wafat sesudahnya mengikuti tiap skenario urutan [R13-10]', () => {
    const hasil = gharqaBC({ keadaan: 'terlupakan', wafatSesudahnya: ['DC'] });
    if (hasil.status !== 'MAUQUF') throw new Error(hasil.status);
    expect(hasil.skenario.map(skenario => skenario.urutan)).toEqual([['B', 'C'], ['C', 'B']]);
    const [skenarioBC, skenarioCB] = hasil.skenario.map(skenario => skenario.harta.map(({ mayit, saham }) => ({ mayit, saham })));
    expect(skenarioBC).toEqual([{ mayit: 'B', saham: { WB: 1n, SB: 7n } }, { mayit: 'C', saham: { WC: 7n, SB: 17n } }]);
    // C lebih dulu: WC 1/8, DC 4/8, B 3/8 → B ke WB, SB; lalu DC ke WC (ibu 1/3) dan SB (ibnu 'amm).
    expect(skenarioCB).toEqual([{ mayit: 'C', saham: { WC: 56n, WB: 9n, SB: 127n } }, { mayit: 'B', saham: { WB: 1n, SB: 7n } }]);
  });

  test('batas skenario tetap berlaku: 5 anggota terlupakan → PERLU_INPUT', () => {
    const orang = { ...grafBC.orang, SB: { ...grafBC.orang.SB!, ...wafat }, WB: { ...grafBC.orang.WB!, ...wafat }, WC: { ...grafBC.orang.WC!, ...wafat } };
    expect(gharqaBC({ dasar: input({ ...grafBC, orang }), anggota: ['B', 'C', 'SB', 'WB', 'WC'], keadaan: 'terlupakan', wafatSesudahnya: ['DC'] }).status).toBe('PERLU_INPUT');
  });

  test.each(['serentak', 'terlupakan'] as const)("sisa yang keluar tetap terhitung (%s): Σ saham = jami'ah, ahli waris tidak mengambil sisa [R09-9]", keadaan => {
    // DC wafat meninggalkan ibu saja (tanpa SB): 1/3 untuk WC, sisanya ke baitul mal.
    const { SB: _, ...orang } = grafBC.orang;
    const dasar = { ...input({ ...grafBC, orang }), konfigurasi: { ...input(grafBC).konfigurasi, kebijakanSisa: 'baitulMal' as const } };
    const hasil = gharqaBC({ dasar, keadaan, wafatSesudahnya: ['DC'], tirkah: { C: { kotor: 2400n, tajhiz: 0n, hutang: 0n, wasiat: 0n } } });
    if (hasil.status !== 'OK' && hasil.status !== 'MAUQUF') throw new Error(JSON.stringify(hasil));
    const hartaC = (hasil.status === 'OK' ? hasil.harta : hasil.skenario[0]!.harta).find(harta => harta.mayit === 'C')!;
    // WC 1/8 + 1/3 × 1/2 = 7/24; sisa C 3/8 dan sisa DC 1/3.
    expect(hartaC).toMatchObject({ jamiah: 24n, saham: { WC: 7n, 'sisaKeluar:C': 9n, 'sisaKeluar:DC': 8n }, nominal: { WC: 700n } });
  });

  test('[SYF] terlupakan tanpa wafat sesudahnya: sisa yang keluar tetap terhitung [R09-9]', () => {
    const { SB: _, ...orang } = grafBC.orang;
    const dasar = { ...input({ ...grafBC, orang }), konfigurasi: { ...input(grafBC).konfigurasi, kebijakanSisa: 'baitulMal' as const } };
    const hasil = gharqaBC({ dasar, keadaan: 'terlupakan' });
    if (hasil.status !== 'MAUQUF') throw new Error(hasil.status);
    expect(hasil.skenario[0]!.urutan).toEqual(['B', 'C']);
    // Harta C: WC 1/8, DC 4/8; B sudah wafat, jadi sisa 3/8 ke baitul mal.
    const hartaC = hasil.skenario[0]!.harta.find(harta => harta.mayit === 'C')!;
    expect(hartaC).toMatchObject({ jamiah: 8n, saham: { WC: 1n, DC: 4n, 'sisaKeluar:C': 3n } });
  });

  test('MG7: dengan janin → TIDAK_DIDUKUNG', () => {
    const JN = p('JN', 'L', { statusHidup: 'dalamKandungan', idAyah: 'B', idIbu: 'WB' });
    const graf = { ...grafBC, orang: { ...grafBC.orang, JN } };
    expect(gharqaBC({ dasar: input(graf) }).status).toBe('OK');
    for (const keadaan of ['serentak', 'terlupakan'] as const) {
      expect(gharqaBC({ dasar: input(graf), keadaan, wafatSesudahnya: ['DC'] })).toMatchObject({ status: 'TIDAK_DIDUKUNG', alasan: expect.stringContaining('janin') });
    }
  });

  test('dikandung sesudah wafatnya seorang almarhum → TIDAK_DIDUKUNG, bukan dihitung diam-diam [R13-1]', () => {
    for (const wafatSesudahnya of [[], ['DC']]) {
      expect(gharqaBC({ wafatSesudahnya, dikandungSetelahWafat: { SB: 'B' } }))
        .toMatchObject({ status: 'TIDAK_DIDUKUNG', refs: ['R13-1'], alasan: expect.stringContaining('dikandung') });
      expect(gharqaBC({ wafatSesudahnya, dikandungSetelahWafat: {} })).toEqual(gharqaBC({ wafatSesudahnya }));
    }
  });

  test('[HNB] tilad dengan wafat sesudahnya → TIDAK_DIDUKUNG', () => {
    const dasar = { ...input(grafBC), ruleset: 'hanbali' as const };
    expect(gharqaBC({ dasar, keadaan: 'tidakDiketahui' }).status).toBe('OK');
    expect(gharqaBC({ dasar, keadaan: 'tidakDiketahui', wafatSesudahnya: ['DC'] })).toMatchObject({ status: 'TIDAK_DIDUKUNG', refs: ['R13-19'] });
    // Serentak: ijma' tidak saling mewarisi, jadi tetap terhitung. B dan C sebapak saja, supaya MA bukan nenek dua jalur [K04-3].
    const { idIbu: _b, ...B } = grafBC.orang.B!;
    const { idIbu: _c, ...C } = grafBC.orang.C!;
    const dasarSebapak = { ...dasar, graf: { ...grafBC, orang: { ...grafBC.orang, B, C } } };
    expect(gharqaBC({ dasar: dasarSebapak, wafatSesudahnya: ['DC'] })).toMatchObject({ status: 'OK', metode: 'terpisah',
      harta: [{ saham: { WB: 1n, SB: 7n } }, { saham: { WC: 7n, SB: 17n } }] });
  });

  test('kelompok di wafatSesudahnya diperiksa seperti di munasakhat (MG2, MG7)', () => {
    expect(gharqaBC({ wafatSesudahnya: [{ anggota: ['DC'], keadaan: 'serentak' }] }).status).toBe('PERLU_INPUT');
    expect(gharqaBC({ wafatSesudahnya: [{ anggota: ['DC', 'WB'], keadaan: 'terlupakan' }] })).toMatchObject({ status: 'TIDAK_DIDUKUNG', refs: ['R13-10'] });
    const hasil = ok(gharqaBC({ wafatSesudahnya: [{ anggota: ['DC', 'WB'], keadaan: 'serentak' }] }));
    expect(hasil.harta.map(harta => harta.saham)).toEqual([{ SB: 8n }, { WC: 7n, SB: 17n }]);
  });

  test('anggota yang juga tercatat di wafatSesudahnya → throw', () => {
    expect(() => gharqaBC({ wafatSesudahnya: ['C'] })).toThrow('tercatat wafat dua kali');
    // Diperiksa sebelum batas dukungan: input rusak tidak boleh tersamar sebagai TIDAK_DIDUKUNG.
    const dasar = { ...input(grafBC), ruleset: 'hanbali' as const };
    expect(() => gharqaBC({ dasar, keadaan: 'tidakDiketahui', wafatSesudahnya: [{ anggota: ['DC', 'B'], keadaan: 'serentak' }] })).toThrow('tercatat wafat dua kali');
  });
});

describe('anggota tanpa harta dan tanpa ahli waris tidak menggagalkan harta anggota lain', () => {
  // Suami dan istri tanpa anak wafat bersamaan; suami punya saudara kandung, keluarga istri tidak dicatat.
  const harta = (kotor: bigint) => ({ kotor, tajhiz: 0n, hutang: 0n, wasiat: 0n });
  const suamiIstri = (tambahan: Parameters<typeof p>[] = []): GrafKeluarga => ({
    idPewaris: 'S',
    orang: Object.fromEntries([p('AYAH', 'L', { statusHidup: 'wafat' }), p('IBU', 'P', { statusHidup: 'wafat' }),
      p('S', 'L', { statusHidup: 'wafat', idAyah: 'AYAH', idIbu: 'IBU' }), p('I', 'P', { statusHidup: 'wafat' }),
      p('SDR', 'L', { idAyah: 'AYAH', idIbu: 'IBU' }), ...tambahan.map(argumen => p(...argumen))].map(orang => [orang.id, orang])),
    pernikahan: [{ idSuami: 'S', idIstri: 'I', status: 'utuh' }],
  });
  const hitung = (graf: GrafKeluarga, lain: Partial<InputGharqa> = {}) => hitungGharqa(
    { dasar: input(graf), anggota: ['S', 'I'], keadaan: 'serentak', tirkah: { S: harta(1200n) }, ...lain });

  test('biasa: hanya harta suami, seluruhnya untuk saudaranya', () => {
    const hasil = ok(hitung(suamiIstri()));
    expect(hasil.harta.map(satu => [satu.mayit, satu.nominal])).toEqual([['S', { SDR: 1200n }]]);
  });

  test('harta habis oleh hutang sama dengan tidak ada yang dibagi', () => {
    const hasil = ok(hitung(suamiIstri(), { tirkah: { S: harta(1200n), I: { ...harta(100n), hutang: 100n } } }));
    expect(hasil.harta.map(satu => satu.mayit)).toEqual(['S']);
  });

  test('ada orang hilang (taqdir): harta suami tetap dibagi', () => {
    const hasil = ok(hitung(suamiIstri([['SDR2', 'L', { idAyah: 'AYAH', idIbu: 'IBU', statusHidup: 'mafqud' }]])));
    expect(hasil.harta.map(satu => [satu.mayit, satu.nominal.SDR, satu.nominalMauquf])).toEqual([['S', 600n, 600n]]);
  });

  test('ada yang wafat sesudahnya: harta suami diteruskan', () => {
    const graf = suamiIstri([['ANAK_SDR', 'L', { idAyah: 'SDR' }]]);
    const hasil = ok(hitung(graf, { wafatSesudahnya: ['SDR'] }));
    expect(hasil.harta.map(satu => [satu.mayit, satu.nominal])).toEqual([['S', { ANAK_SDR: 1200n }]]);
  });

  test('anggota berharta tanpa ahli waris tetap TIDAK_DIDUKUNG', () => {
    expect(hitung(suamiIstri(), { tirkah: { S: harta(1200n), I: harta(100n) } })).toMatchObject({ status: 'TIDAK_DIDUKUNG', mayit: 'I' });
  });

  test('tak seorang anggota pun bisa dibagi: tetap TIDAK_DIDUKUNG', () => {
    const { SDR: _sdr, ...orang } = suamiIstri().orang;
    expect(hitung({ ...suamiIstri(), orang }, { tirkah: {} })).toMatchObject({ status: 'TIDAK_DIDUKUNG' });
  });
});
