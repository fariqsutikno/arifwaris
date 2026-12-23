import { describe, expect, test } from 'vitest';
import { hitung } from '../pipeline.js';
import { BATAS_DUNIA, hitungTaqdir } from '../taqdir.js';
import type { HasilTaqdir, InputEngine } from '../types.js';
import { GRAF, TAQDIR_FIXTURES } from './fixtures/taqdir.js';
import { input, p } from './fixtures/bab16.js';
import { grafAnakBersaudara } from './fixtures/munasakhatGharqa.js';

type Ok = Extract<HasilTaqdir, { status: 'OK' }>;

function ok(masukan: InputEngine): Ok {
  const hasil = hitungTaqdir(masukan);
  if (hasil.status !== 'OK') throw new Error(`${hasil.status}: ${JSON.stringify(hasil)}`);
  return hasil;
}

const positif = (saham: Record<string, bigint>) => Object.fromEntries(Object.entries(saham).filter(([, nilai]) => nilai > 0n));
const jumlah = (saham: Record<string, bigint>) => Object.values(saham).reduce((a, b) => a + b, 0n);

describe('Taqdir bab 13 — haml, mafqud, khuntsa (kitab Lahim)', () => {
  for (const fixture of TAQDIR_FIXTURES) {
    test(`${fixture.id}: ${fixture.menguji}`, () => {
      const hasil = ok(fixture.input);
      expect(hasil.jamiah).toBe(fixture.expected.jamiah);
      expect(positif(hasil.diberikan)).toEqual(fixture.expected.diberikan);
      expect(hasil.mauquf).toBe(fixture.expected.mauquf);
      expect(jumlah(hasil.diberikan) + hasil.mauquf, "Σ diberikan + mauquf = jami'ah").toBe(hasil.jamiah);
      for (const dunia of hasil.daftarDunia) {
        expect(jumlah(dunia.saham) + dunia.kelompok.reduce((a, b) => a + b.saham, 0n), "Σ saham dunia = jami'ah").toBe(hasil.jamiah);
      }
    });
  }
});

describe('Taqdir — perilaku lain', () => {
  test('pipeline menolak node yang belum pasti', () => {
    const hasil = hitung(input(GRAF.grafH1));
    expect(hasil.status).toBe('TIDAK_DIDUKUNG');
    expect(hasil.status === 'TIDAK_DIDUKUNG' && hasil.kode).toBe('PERLU_TAQDIR');
  });

  test('[K13a-2] [MLK] haml → seluruh tirkah ditahan', () => {
    expect(hitungTaqdir({ ...input(GRAF.grafH1), ruleset: 'maliki' }).status).toBe('MAUQUF_SEMUA');
  });

  test('tabel "jika terbukti": H1 [SYF] punya 4 dunia [R13-20], [HNB] 6, F1 punya 2', () => {
    expect(ok(input(GRAF.grafH1)).daftarDunia.map(dunia => dunia.taqdir.J)).toEqual(['mati', 'lk', 'pr', 'duaPr']);
    expect(ok({ ...input(GRAF.grafH1), ruleset: 'hanbali' }).daftarDunia).toHaveLength(6);
    expect(ok(input(GRAF.grafF1)).daftarDunia.map(dunia => dunia.taqdir)).toEqual([{ Q: 'hidup' }, { Q: 'mati' }]);
  });

  test('haml di taqdir 2 lk: saham kedua janin digabung ke node haml', () => {
    const duaLk = ok({ ...input(GRAF.grafH1), ruleset: 'hanbali' }).daftarDunia.find(dunia => dunia.taqdir.J === 'duaLk')!;
    expect(duaLk.saham).toEqual({ I: 12n, S: 20n, J: 40n });
  });

  test("[R13-20] H1 [SYF]: taqdir laki-laki dan perempuan berbilang berhenti di asal masalah, saham kelompok bersama (3 · 6 · 18 · 6, jami'ah 18)", () => {
    const hasil = ok(input(GRAF.grafH1));
    expect(hasil.daftarDunia.map(dunia => dunia.masalah)).toEqual([3n, 6n, 18n, 6n]);
    const [mati, lk, pr, duaPr] = hasil.daftarDunia;
    expect(mati!.saham).toEqual({ I: 6n, S: 12n });
    for (const dunia of [lk!, duaPr!]) {
      expect(dunia.saham).toEqual({ I: 3n });
      expect(dunia.kelompok).toEqual([{ anggota: ['S', 'J'], saham: 15n }]);
    }
    expect(pr!.saham).toEqual({ I: 3n, S: 10n, J: 5n });   // 1 pr: kepala diketahui, tetap per orang
    expect(pr!.kelompok).toEqual([]);
    expect(hasil.jamiah).toBe(18n);
    expect(hasil.diberikan.I).toBe(3n);
    expect(hasil.mauquf).toBe(15n);
  });

  describe('[R13-4] tabel per dunia (bagian + saham sebelum pengali), kunci tabel latihan B7', () => {
    const ringkas = (masukan: InputEngine) => ok(masukan).daftarDunia.map(dunia => ({
      masalah: dunia.masalah, pengali: dunia.pengali,
      baris: dunia.bagian!.map(baris => [baris.anggota.join('+'), baris.ashabah ? 'A' : '', baris.fardh ? `${baris.fardh.n}/${baris.fardh.d}` : '', baris.bersama ? 'bersama' : '', baris.saham] as const),
    }));

    test('mafqud 13b.6 F1: hidup 12 (ibu 1/6 2, saudara + hilang ashabah 10), wafat 3; pengali 1 dan 4', () => {
      const [hidup, wafat] = ok(input(GRAF.grafF1)).daftarDunia;
      expect([hidup!.masalah, wafat!.masalah, hidup!.pengali, wafat!.pengali]).toEqual([12n, 3n, 1n, 4n]);
      expect(hidup!.bagian!.map(baris => baris.perOrang)).toEqual([{ I: 2n }, { S: 5n, Q: 5n }]);
      expect(wafat!.bagian!.map(baris => baris.perOrang)).toEqual([{ I: 1n }, { S: 2n }]);
    });

    test('haml [HNB] 13a.7 H1: masalah 3, 12, 18, 18, 24, 6; pengali 24, 6, 4, 4, 3, 12 (jami\'ah 72)', () => {
      const dunia = ok({ ...input(GRAF.grafH1), ruleset: 'hanbali' }).daftarDunia;
      expect(dunia.map(d => d.masalah)).toEqual([3n, 12n, 18n, 18n, 24n, 6n]);
      expect(dunia.map(d => d.pengali)).toEqual([24n, 6n, 4n, 4n, 3n, 12n]);
      for (const d of dunia) expect(d.bagian!.reduce((jumlah, baris) => jumlah + baris.saham, 0n)).toBe(d.masalah);
    });

    test('haml [SYF] 13a.7 H1: 3 · 6 · 18 · 6, pengali 6, 3, 1, 3, saham kelompok bersama ditulis satu angka', () => {
      const dunia = ok(input(GRAF.grafH1)).daftarDunia;
      expect(dunia.map(d => d.pengali)).toEqual([6n, 3n, 1n, 3n]);
      expect(ringkas(input(GRAF.grafH1))[1]!.baris).toEqual([['I', '', '1/6', '', 1n], ['S+J', 'A', '', 'bersama', 5n]]);
      expect(dunia[2]!.bagian![1]!.perOrang).toEqual({ S: 10n, J: 5n });   // 1 pr: kepala diketahui
      for (const d of dunia) {
        const kelompok = d.kelompok.reduce((jumlah, k) => jumlah + k.saham, 0n);
        expect(d.bagian!.reduce((jumlah, baris) => jumlah + baris.saham, 0n) * d.pengali, 'bagian × pengali = jami\'ah').toBe(Object.values(d.saham).reduce((a, b) => a + b, 0n) + kelompok);
      }
    });

    test('khuntsa X5: ia laki-laki (ashabah) dan ia perempuan (fardh 1/2) punya tabel sendiri', () => {
      const [lk, pr] = ringkas(input(GRAF.grafX5));
      expect(lk!.baris.at(-1)).toEqual(['K', 'A', '', '', 1n]);
      expect(pr!.baris.at(-1)).toEqual(['K', '', '1/2', '', 3n]);
    });
  });

  test('[HNB] tidak memakai kelompok bersama: 2 lk dan 2 pr tetap per kepala', () => {
    const hasil = ok({ ...input(GRAF.grafH1), ruleset: 'hanbali' });
    expect(hasil.daftarDunia.every(dunia => dunia.kelompok.length === 0)).toBe(true);
  });

  test('nominal: diberikan + mauquf + selisih pembulatan = harta bersih', () => {
    const hasil = ok({ ...input(GRAF.grafX5), tirkah: { kotor: 1_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n }, pembulatan: { satuan: 1000n } });
    expect(jumlah(hasil.nominal) + hasil.nominalMauquf + hasil.pembulatan.sisaPembulatan).toBe(1_000_000n);
    expect(hasil.nominal.H).toBe(375_000n);
  });

  test('khuntsa sebagai pasangan → PERLU_INPUT', () => {
    const graf = { ...GRAF.grafX2, orang: { ...GRAF.grafX2.orang, H: { ...GRAF.grafX2.orang.H!, khuntsa: 'diharapkanJelas' as const } } };
    expect(hitungTaqdir(input(graf)).status).toBe('PERLU_INPUT');
  });

  test('[HNF] lebih dari satu khuntsa → TIDAK_DIDUKUNG', () => {
    expect(hitungTaqdir({ ...input(GRAF.grafX7), ruleset: 'hanafi' }).status).toBe('TIDAK_DIDUKUNG');
  });

  test('tanpa ketidakpastian: satu dunia, tanpa mauquf', () => {
    const graf = { ...GRAF.grafF1, orang: { ...GRAF.grafF1.orang, Q: { ...GRAF.grafF1.orang.Q!, statusHidup: 'hidup' as const } } };
    const hasil = ok(input(graf));
    expect(hasil.daftarDunia).toHaveLength(1);
    expect(hasil.mauquf).toBe(0n);
  });

  test('13.0b butir 2: taqdir + munasakhat — bagian saudara hadir yang wafat berpindah ke anaknya', () => {
    const graf = { ...GRAF.grafF1, orang: { ...GRAF.grafF1.orang,
      S: { ...GRAF.grafF1.orang.S!, statusHidup: 'wafat' as const }, N: { id: 'N', jenisKelamin: 'L' as const, idAyah: 'S', statusHidup: 'hidup' as const, agama: 'islam' as const } } };
    const hasil = hitungTaqdir(input(graf), { urutanWafat: ['S'] });
    if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
    expect(positif(hasil.diberikan)).toEqual({ I: 2n * hasil.jamiah / 12n, N: 5n * hasil.jamiah / 12n });
    expect(hasil.mauquf * 12n).toBe(5n * hasil.jamiah);
    // Status tiap mas'alah (pewaris, lalu S) ikut dicatat per dunia, untuk sebutan peran di rantai munasakhat.
    expect(hasil.daftarDunia[0]!.daftarStatus.map(butir => butir.mayit)).toEqual([graf.idPewaris, 'S']);
  });

  test('taqdir menerima kelompok wafat bersamaan di rantai [R12-6]', () => {
    // MG1 dengan satu anak lk A yang hilang.
    const HILANG = p('HILANG', 'L', { idAyah: 'A', idIbu: 'MA', statusHidup: 'mafqud' });
    const graf = { ...grafAnakBersaudara, orang: { ...grafAnakBersaudara.orang, HILANG } };
    const hasil = hitungTaqdir(input(graf), { urutanWafat: [{ anggota: ['B', 'C'], keadaan: 'serentak' }] });
    if (hasil.status !== 'OK') throw new Error(hasil.status);
    expect(hasil.daftarDunia).toHaveLength(2);
    // HILANG wafat = MG1 (16); hidup: 24 → WB 1, SB 7, WC 1, DC 4, HILANG 8 + 3 (saudara C). Jami'ah 48.
    expect(hasil.jamiah).toBe(48n);
    expect(positif(hasil.diberikan)).toEqual({ WB: 2n, SB: 14n, WC: 2n, DC: 8n });
    expect(hasil.mauquf).toBe(22n);
  });

  test('taqdir: kerabat anggota kelompok ikut dikumpulkan sebagai sumber', () => {
    // Saudari seibu DC (dari suami lain WC): bukan kerabat A, B, atau C; hanya kerabat DC.
    const KAKAK = p('KAKAK', 'P', { idIbu: 'WC', statusHidup: 'mafqud' });
    const graf = { ...grafAnakBersaudara, orang: { ...grafAnakBersaudara.orang, KAKAK } };
    const hasil = hitungTaqdir(input(graf), { urutanWafat: ['C', { anggota: ['B', 'DC'], keadaan: 'serentak' }] });
    expect(hasil).toMatchObject({ status: 'OK', daftarDunia: { length: 2 } });
  });

  test('13.0b butir 4: node belum pasti yang bukan kerabat pewaris tidak menambah dunia', () => {
    const graf = { ...GRAF.grafF1, orang: { ...GRAF.grafF1.orang,
      ASING: { id: 'ASING', jenisKelamin: 'L' as const, statusHidup: 'mafqud' as const, agama: 'islam' as const } } };
    expect(ok(input(graf)).daftarDunia).toHaveLength(ok(input(GRAF.grafF1)).daftarDunia.length);
  });

  test('13.0b butir 2: taqdir + dzawil arham — mafqud menghalangi dzawil arham di taqdir hidup', () => {
    const graf = { ...GRAF.grafF1, orang: { ...GRAF.grafF1.orang,
      I: { ...GRAF.grafF1.orang.I!, statusHidup: 'wafat' as const }, S: { ...GRAF.grafF1.orang.S!, statusHidup: 'wafat' as const },
      B: { id: 'B', jenisKelamin: 'P' as const, idAyah: 'S', statusHidup: 'hidup' as const, agama: 'islam' as const } } };
    const hasil = ok(input(graf));
    expect(positif(hasil.diberikan)).toEqual({});
    expect(hasil.mauquf).toBe(hasil.jamiah);
    expect(hasil.daftarDunia.find(dunia => dunia.taqdir.Q === 'mati')!.saham.B).toBe(hasil.jamiah);
  });

  test('13.0b butir 5: [HNB] khuntsa tak jelas dilebur di dalam tiap taqdir mafqud', () => {
    const graf = { ...GRAF.grafX5b, orang: { ...GRAF.grafX5b.orang, U: { ...GRAF.grafX5b.orang.U!, statusHidup: 'mafqud' as const } } };
    const hasil = ok({ ...input(graf), ruleset: 'hanbali' });
    expect(hasil.daftarDunia.map(dunia => dunia.taqdir)).toEqual([{ U: 'hidup' }, { U: 'mati' }]);
    expect(hasil.jejak.filter(langkah => langkah.jenis === 'TAQDIR_LEBUR')).toHaveLength(2);
    expect(hasil.diberikan.U).toBe(0n);
  });

  test(`lebih dari ${BATAS_DUNIA} dunia → PERLU_INPUT`, () => {
    const orang = { ...GRAF.grafF1.orang };
    for (let indeks = 0; indeks < 9; indeks++) orang[`Q${indeks}`] = { ...orang.Q!, id: `Q${indeks}` };
    expect(hitungTaqdir(input({ ...GRAF.grafF1, orang })).status).toBe('PERLU_INPUT');
  });
});
