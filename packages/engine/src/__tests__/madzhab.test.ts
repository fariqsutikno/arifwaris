import { describe, expect, test } from 'vitest';
import { hitung } from '../pipeline.js';
import { hitungMunasakhat } from '../munasakhat.js';
import { KONFIGURASI_BAWAAN, type InputEngine } from '../types.js';
import { BAB16_FIXTURES, input, p } from './fixtures/bab16.js';
import { M2 } from './fixtures/munasakhat.js';
import { KASUS_MADZHAB, grafK04_3Berkumpul } from './fixtures/madzhab.js';
import { periksaInvarian } from './invarian.property.test.js';

const denganRuleset = (dasar: InputEngine, ruleset: InputEngine['ruleset']): InputEngine => ({ ...dasar, ruleset });

describe('Kerangka ruleset', () => {
  test('[SYF] eksplisit = hasil lama untuk semua fixture bab 16', () => {
    for (const fixture of BAB16_FIXTURES) {
      expect(hitung(denganRuleset(fixture.input, 'syafii'))).toEqual(hitung(fixture.input));
    }
  });

  test('gerbang: pembunuh di mode [HNB] → TIDAK_DIDUKUNG dengan token R02-9 (K02-1 ditunda)', () => {
    const graf = {
      idPewaris: 'PW',
      orang: {
        PW: p('PW', 'L', { statusHidup: 'wafat' }),
        AL: p('AL', 'L', { idAyah: 'PW' }),
        AL2: p('AL2', 'L', { idAyah: 'PW' }),
      },
      pernikahan: [],
    };
    const masukan = { ...input(graf), penyebabWafat: { PW: ['AL2'] } };
    expect(hitung(denganRuleset(masukan, 'hanbali'))).toMatchObject({ status: 'TIDAK_DIDUKUNG', refs: expect.arrayContaining(['R02-9']) });
    expect(hitung(masukan).status).toBe('OK');
  });

  test('konfigurasi tidak sah: baitulMal di [HNB] → TIDAK_DIDUKUNG K09-1', () => {
    const graf = { idPewaris: 'PW', orang: { PW: p('PW', 'L', { statusHidup: 'wafat' }), AL: p('AL', 'L', { idAyah: 'PW' }) }, pernikahan: [] };
    const hasil = hitung({ ...input(graf, { kebijakanSisa: 'baitulMal', talakBainSaatMaradh: 'qaulJadid' }), ruleset: 'hanbali' });
    expect(hasil).toMatchObject({ status: 'TIDAK_DIDUKUNG', refs: ['K09-1'] });
  });

  test("konfigurasi tidak sah: qaul qadim talak ba'in di luar [SYF] → TIDAK_DIDUKUNG K02-3", () => {
    const graf = { idPewaris: 'PW', orang: { PW: p('PW', 'L', { statusHidup: 'wafat' }), AL: p('AL', 'L', { idAyah: 'PW' }) }, pernikahan: [] };
    const hasil = hitung({ ...input(graf, { kebijakanSisa: 'radd', talakBainSaatMaradh: 'qaulQadim' }), ruleset: 'maliki' });
    expect(hasil).toMatchObject({ status: 'TIDAK_DIDUKUNG', refs: ['K02-3'] });
  });

  test('munasakhat meneruskan ruleset ke tiap mayit', () => {
    const hasil = hitungMunasakhat({ ...M2.input, dasar: denganRuleset(M2.input.dasar, 'hanbali') });
    if (hasil.status === 'OK') {
      expect(hasil.daftarLangkah.every(langkah => langkah.hasil.ruleset === 'hanbali')).toBe(true);
    } else {
      expect(hasil.status).toBe('TIDAK_DIDUKUNG');
    }
  });
});

function sahamAkhir(hasil: Extract<ReturnType<typeof hitung>, { status: 'OK' }>) {
  const { totalKolom, baris } = hasil.tabel;
  const penyebut = totalKolom.tashih ?? totalKolom.radd ?? totalKolom.aul ?? totalKolom.ashl!;
  const saham = Object.fromEntries(baris.flatMap(b => Object.entries(b.perOrang)).filter(([, sel]) => sel.saham > 0n).map(([id, sel]) => [id, sel.saham]));
  return { saham, penyebut };
}

describe('Overlay madzhab — kasus bab 18.2', () => {
  for (const kasus of KASUS_MADZHAB) {
    for (const [ruleset, harapan] of Object.entries(kasus.harapan)) {
      test(`${kasus.id} ${kasus.kode} ${kasus.menguji} [${ruleset}]`, () => {
        const hasil = hitung({ ...input(kasus.graf), ruleset: ruleset as InputEngine['ruleset'] });
        if (harapan === 'TIDAK_DIDUKUNG') { expect(hasil.status).toBe('TIDAK_DIDUKUNG'); return; }
        if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
        periksaInvarian(kasus.graf, hasil);
        expect(sahamAkhir(hasil)).toEqual(harapan);
      });
    }
  }
});

describe('K04-3 nenek dua qarabah berkumpul — opsi Muhammad [HNF]', () => {
  test('hanafi dengan nenekDuaQarabahHanafi "muhammad" = per jihat, sama dengan hanbali', () => {
    const konfigurasi = { ...KONFIGURASI_BAWAAN, nenekDuaQarabahHanafi: 'muhammad' as const };
    const hasil = hitung({ ...input(grafK04_3Berkumpul, konfigurasi), ruleset: 'hanafi' });
    if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
    periksaInvarian(grafK04_3Berkumpul, hasil);
    expect(sahamAkhir(hasil)).toEqual({ saham: { G: 2n, H: 1n, AL: 15n }, penyebut: 18n });
  });
});

describe('K04-3 per jihat: qarabah yang tak terukur → TIDAK_DIDUKUNG', () => {
  const grafAyahHidup = {
    ...grafK04_3Berkumpul,
    orang: { ...grafK04_3Berkumpul.orang, A: p('A', 'L', { idAyah: 'B', idIbu: 'C' }) },
  };
  const muhammad = { ...KONFIGURASI_BAWAAN, nenekDuaQarabahHanafi: 'muhammad' as const };

  test('hanafi+muhammad: jalur lewat ayah yang hidup → TIDAK_DIDUKUNG K04-3', () => {
    expect(hitung({ ...input(grafAyahHidup, muhammad), ruleset: 'hanafi' })).toMatchObject({ status: 'TIDAK_DIDUKUNG', refs: ['K04-3'] });
  });

  test('syafii pada graf yang sama tetap berjalan (per badan tak terpengaruh)', () => {
    expect(hitung({ ...input(grafAyahHidup), ruleset: 'syafii' }).status).not.toBe('TIDAK_DIDUKUNG');
  });

  test('hanbali: jalur beda tingkat (ibu tingkat 2, ayah tingkat 3) → TIDAK_DIDUKUNG K04-3', () => {
    const graf = {
      idPewaris: 'PW',
      orang: {
        PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }),
        A: p('A', 'L', { statusHidup: 'wafat', penghubung: true, idIbu: 'C' }),
        C: p('C', 'P', { statusHidup: 'wafat', penghubung: true, idIbu: 'G' }),
        I: p('I', 'P', { statusHidup: 'wafat', penghubung: true, idIbu: 'G' }),
        G: p('G', 'P'),
        AL: p('AL', 'L', { idAyah: 'PW' }),
      },
      pernikahan: [],
    };
    expect(hitung({ ...input(graf), ruleset: 'hanbali' })).toMatchObject({ status: 'TIDAK_DIDUKUNG', refs: ['K04-3'] });
    expect(hitung({ ...input(graf), ruleset: 'syafii' }).status).toBe('OK');
  });
});

describe('Jejak KHILAF_MADZHAB', () => {
  const khilaf = (id: string, ruleset: InputEngine['ruleset']) => {
    const hasil = hitung(denganRuleset(input(KASUS_MADZHAB.find(kasus => kasus.id === id)!.graf), ruleset));
    return hasil.status === 'OK' ? hasil.jejak.flatMap(l => (l.jenis === 'KHILAF_MADZHAB' ? [`${l.kode}:${l.idOrang.join(',')}`] : [])) : [];
  };

  test.each([
    ['MZ1', 'hanbali', ['K04-2:NA']],
    ['MZ2', 'hanbali', ['K04-1:N3']],
    ['MZ3', 'maliki', ['K03-1:UK']],
    ['MZ4', 'hanbali', ['K03-1:UKB']],
    ['MZ8', 'hanafi', ['K07-1:SK']],
    ['MZ9', 'hanafi', ['K05-1:SK']],
    ['MZ11', 'hanafi', ['K05-1:SK', 'K05-1:SB']],
  ] as const)('%s [%s] memancarkan %j', (id, ruleset, harapan) => {
    expect(khilaf(id, ruleset).sort()).toEqual([...harapan].sort());
  });

  test('[SYF] tidak pernah memancarkan KHILAF_MADZHAB', () => {
    for (const kasus of KASUS_MADZHAB) expect(khilaf(kasus.id, 'syafii'), kasus.id).toEqual([]);
  });
});

describe('T032 (HSL-008): kakek bersama ibu / ibunya ayah', () => {
  const penghubung = { statusHidup: 'wafat', penghubung: true } as const;

  test('B04 (suami, ibu, kakek) [HNF]: tetap OK dan ibu 1/3 penuh membawa R07-1', () => {
    const hasil = hitung(denganRuleset(BAB16_FIXTURES.find(fixture => fixture.id === 'C16-04')!.input, 'hanafi'));
    expect(hasil.status).toBe('OK');
    if (hasil.status !== 'OK') return;
    const langkahIbu = hasil.jejak.find(langkah => langkah.jenis === 'FARDH' && langkah.kelompok === 'IBU');
    expect(langkahIbu?.refs).toEqual(['R04-4', 'R07-1']);
  });

  test('kakek + ibunya ayah + anak lk: [SYF]/[HNB] OK, [HNF] TIDAK_DIDUKUNG R04-6 butir 3', () => {
    const graf = {
      idPewaris: 'PW',
      orang: {
        PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A' }),
        A: p('A', 'L', { ...penghubung, idAyah: 'K', idIbu: 'N' }),
        K: p('K', 'L'),
        N: p('N', 'P'),
        AL: p('AL', 'L', { idAyah: 'PW' }),
      },
      pernikahan: [],
    };
    expect(hitung(denganRuleset(input(graf), 'syafii')).status).toBe('OK');
    expect(hitung(denganRuleset(input(graf), 'hanbali')).status).toBe('OK');
    expect(hitung(denganRuleset(input(graf), 'hanafi'))).toMatchObject({ status: 'TIDAK_DIDUKUNG', refs: ['R04-6'] });
  });
});

// T278: radd [HNB]/[HNF] = [SYF] default (sebanding fardh, kecuali pasangan). Mughni 6/295–296; Mabsuth 29/192–193.
describe('K09-1 radd [HNB]/[HNF]', () => {
  const ibu = p('IBU', 'P');
  const grafAnakPrIbu = {
    idPewaris: 'PW',
    orang: { PW: p('PW', 'L', { statusHidup: 'wafat', idIbu: 'IBU' }), IBU: ibu, AP: p('AP', 'P', { idAyah: 'PW' }) },
    pernikahan: [],
  };
  // Contoh Mabsuth 29/193: suami, ibu, anak pr → 16 (suami 4, anak pr 9, ibu 3).
  const grafSuamiIbuAnakPr = {
    idPewaris: 'PW',
    orang: { PW: p('PW', 'P', { statusHidup: 'wafat', idIbu: 'IBU' }), IBU: ibu, SU: p('SU', 'L'), AP: p('AP', 'P', { idIbu: 'PW' }) },
    pernikahan: [{ idSuami: 'SU', idIstri: 'PW', status: 'utuh' as const }],
  };
  for (const [nama, graf, harapan] of [
    ['anak pr + ibu → 4', grafAnakPrIbu, { AP: 3n, IBU: 1n }],
    ['suami + ibu + anak pr → 16', grafSuamiIbuAnakPr, { SU: 4n, AP: 9n, IBU: 3n }],
  ] as const) {
    for (const ruleset of ['hanbali', 'hanafi'] as const) {
      test(`${ruleset}: ${nama}, sama dengan [SYF]`, () => {
        const hasil = hitung(denganRuleset(input(graf), ruleset));
        if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
        periksaInvarian(graf, hasil);
        const syafii = hitung(input(graf));
        if (syafii.status !== 'OK') throw new Error('syafii');
        expect(hasil.tabel).toEqual(syafii.tabel);
        for (const [id, saham] of Object.entries(harapan)) expect(hasil.tabel.baris.find(b => b.anggota.includes(id))!.perOrang[id]!.saham).toBe(saham);
      });
    }
  }
  test('maliki: radd tetap TIDAK_DIDUKUNG', () => {
    expect(hitung(denganRuleset(input(grafAnakPrIbu), 'maliki')).status).toBe('TIDAK_DIDUKUNG');
  });
});
