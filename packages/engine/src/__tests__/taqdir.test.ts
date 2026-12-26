import { describe, expect, test } from 'vitest';
import { hitungMunasakhat } from '../munasakhat.js';
import { hitung } from '../pipeline.js';
import { BATAS_DUNIA, hitungTaqdir } from '../taqdir.js';
import type { GrafKeluarga, HasilTaqdir, InputEngine } from '../types.js';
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

  describe('[R13-20] [SYF] ibu mayit yang hamil, janin satu-satunya saudara: laki-laki berbilang menghajb ibu ke 1/6', () => {
    const { S: _saudara, ...tanpaSaudara } = GRAF.grafH1.orang;
    const ibuHamil: GrafKeluarga = { ...GRAF.grafH1, orang: tanpaSaudara };

    const setara = (saham: bigint | undefined, jamiah: bigint, pembilang: bigint, penyebut: bigint) => expect(saham! * penyebut).toBe(pembilang * jamiah);

    test('hanya ibu: diberi 1/6, bukan 1/5 dari radd perempuan berbilang', () => {
      const hasil = ok(input(ibuHamil));
      expect(hasil.daftarDunia.map(dunia => dunia.taqdir.J)).toEqual(['mati', 'lk', 'duaLk', 'pr', 'duaPr']);
      setara(hasil.diberikan.I, hasil.jamiah, 1n, 6n);
    });

    test('al-Hawi 8/171: suami + ibu hamil dari ayah mayit → suami 3/8, ibu 1/8, ditahan 4/8; satu lk ibu 1/3, dua lk 1/6', () => {
      const mayit = ibuHamil.orang[ibuHamil.idPewaris]!;
      const graf: GrafKeluarga = { ...ibuHamil,
        orang: { ...ibuHamil.orang, [mayit.id]: { ...mayit, jenisKelamin: 'P' }, SUAMI: p('SUAMI', 'L') },
        pernikahan: [...ibuHamil.pernikahan, { idSuami: 'SUAMI', idIstri: mayit.id, status: 'utuh' }] };
      const hasil = ok(input(graf));
      setara(hasil.diberikan.SUAMI, hasil.jamiah, 3n, 8n);
      setara(hasil.diberikan.I, hasil.jamiah, 1n, 8n);
      const dunia = (nilai: string) => hasil.daftarDunia.find(duniaIni => duniaIni.taqdir.J === nilai)!;
      setara(dunia('lk').saham.I, hasil.jamiah, 1n, 3n);
      setara(dunia('duaLk').saham.I, hasil.jamiah, 1n, 6n);
    });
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

  // [R13-1] syarat 1: ia harus sudah ada di rahim saat muwarrits wafat; berlaku juga untuk taqdir kembar.
  test('janin yang baru dikandung sesudah D wafat hanya ikut di harta S, juga bila kembar', () => {
    const graf: GrafKeluarga = { idPewaris: 'D', pernikahan: [], orang: {
      D: p('D', 'L', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }), A: p('A', 'L', { statusHidup: 'wafat' }), I: p('I', 'P'),
      S: p('S', 'P', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }), J: p('J', 'L', { statusHidup: 'dalamKandungan', idAyah: 'A', idIbu: 'I' }) } };
    const hasil = hitungTaqdir(input(graf), { urutanWafat: ['S'], dikandungSetelahWafat: { J: 'D' } });
    if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
    for (const { daftarStatus } of hasil.daftarDunia) expect(Object.keys(daftarStatus[0]!.statusOrang).filter(id => id.startsWith('J'))).toEqual([]);
    // Harta D tanpa janin: ibu 1/3, saudari 1/2, radd → 2/5 dan 3/5. Dari 3/5 milik S, ibu pasti dapat 1/6 (bila janinnya berbilang).
    expect(positif(hasil.diberikan)).toEqual({ I: hasil.jamiah / 2n });
    expect(hasil.mauquf * 2n).toBe(hasil.jamiah);
  });

  // [R13-1] [R13-23] bersama kakek, perempuan berbilang diwakili empat janin; semuanya belum ada saat D wafat.
  test('janin yang baru dikandung sesudah D wafat, bersama kakek: tidak satu pun kembarannya ikut di harta D', () => {
    const graf: GrafKeluarga = { idPewaris: 'D', pernikahan: [], orang: {
      D: p('D', 'L', { statusHidup: 'wafat', idAyah: 'A' }), G: p('G', 'L'), A: p('A', 'L', { statusHidup: 'wafat', idAyah: 'G' }), T: p('T', 'P'),
      S: p('S', 'P', { statusHidup: 'wafat', idAyah: 'A' }), J: p('J', 'L', { statusHidup: 'dalamKandungan', idAyah: 'A', idIbu: 'T' }) } };
    const hasil = hitungTaqdir(input(graf), { urutanWafat: ['S'], dikandungSetelahWafat: { J: 'D' } });
    if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
    expect(hasil.daftarDunia.map(dunia => dunia.taqdir.J)).toContain('duaPr');
    for (const { daftarStatus } of hasil.daftarDunia) expect(Object.keys(daftarStatus[0]!.statusOrang).filter(id => id.startsWith('J'))).toEqual([]);
    // Harta D: muqasamah kakek 2/3, S 1/3 [R08-2]. Dari 1/3 milik S, kakek pasti dapat 1/3-nya: 2/3 + 1/9 = 7/9.
    expect(positif(hasil.diberikan)).toEqual({ G: hasil.jamiah * 7n / 9n });
  });

  // [R13-1] syarat 1: janin harus sudah ada di rahim saat pewaris wafat. Di sini pewaris satu-satunya almarhum.
  test('almarhum tunggal: janin yang dikandung sesudah pewaris wafat tidak mewarisi dan tidak menghijab, juga kembarannya', () => {
    const { S: _saudara, ...tanpaSaudara } = GRAF.grafH1.orang;
    const graf: GrafKeluarga = { ...GRAF.grafH1, orang: tanpaSaudara };
    for (const ruleset of ['syafii', 'hanbali', 'maliki'] as const) {
      const hasil = hitungTaqdir({ ...input(GRAF.grafH1), ruleset }, { urutanWafat: [], dikandungSetelahWafat: { J: GRAF.grafH1.idPewaris } });
      if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
      // Tanpa janin: ibu 1/3, saudara 2/3; dua janin akan menghijab ibu ke 1/6.
      expect([hasil.jamiah, positif(hasil.diberikan), hasil.mauquf, hasil.daftarDunia.length]).toEqual([3n, { I: 1n, S: 2n }, 0n, 1]);
    }
    const hanyaIbu = hitungTaqdir(input(graf), { dikandungSetelahWafat: { J: graf.idPewaris } });
    expect(hanyaIbu).toMatchObject({ status: 'OK', mauquf: 0n });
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

describe('Taqdir haml — dunia yang jatuh ke dzawil arham [R13-4, R14-12, R14-13]', () => {
  const wafat = { statusHidup: 'wafat' as const, penghubung: true };
  const janin = (idAyah: string, idIbu: string) => p('J', 'L', { idAyah, idIbu, statusHidup: 'dalamKandungan' });
  const nikah = (idSuami: string, idIstri: string) => ({ idSuami, idIstri, status: 'utuh' as const });
  /** Pewaris D: orang tua dan kakek-nenek sudah wafat; yang diuji ditambahkan lewat argumen. */
  const keluarga = (orang: GrafKeluarga['orang'], pernikahan: GrafKeluarga['pernikahan']): InputEngine => input({
    idPewaris: 'D',
    orang: {
      D: p('D', 'L', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'M' }),
      A: p('A', 'L', { ...wafat, idAyah: 'KA', idIbu: 'NA' }), M: p('M', 'P', { ...wafat, idAyah: 'KM', idIbu: 'NM' }),
      KA: p('KA', 'L', wafat), NA: p('NA', 'P', wafat), KM: p('KM', 'L', wafat), NM: p('NM', 'P', wafat),
      ...orang,
    },
    pernikahan: [nikah('A', 'M'), ...pernikahan],
  });
  const bibi = { B: p('B', 'P', { idAyah: 'KA', idIbu: 'NA' }) };
  const istri = { W: p('W', 'P') };
  const istriHamil = { ...istri, J: janin('D', 'W') };
  const iparHamil = { SK: p('SK', 'L', { ...wafat, idAyah: 'A', idIbu: 'M' }), WS: p('WS', 'P'), J: janin('SK', 'WS') };
  const iparSeibuHamil = { SI: p('SI', 'L', { ...wafat, idIbu: 'M' }), WS: p('WS', 'P'), J: janin('SI', 'WS') };

  const periksa = (masukan: InputEngine, masalah: bigint[], jamiah: bigint, diberikan: Record<string, bigint>, mauquf: bigint) => {
    const hasil = ok(masukan);
    expect(hasil.daftarDunia.map(dunia => dunia.masalah)).toEqual(masalah);
    expect(hasil.jamiah).toBe(jamiah);
    expect(positif(hasil.diberikan)).toEqual(diberikan);
    expect(hasil.mauquf).toBe(mauquf);
    for (const dunia of hasil.daftarDunia) {
      expect(dunia.bagian!.reduce((total, baris) => total + baris.saham, 0n), 'Σ tabel dunia = asal masalah').toBe(dunia.masalah);
    }
  };

  test('istri hamil + bibi: lahir mati istri 1/4 & bibi sisanya; selain itu istri 1/8', () => {
    periksa(keluarga({ ...istriHamil, ...bibi }, [nikah('D', 'W')]), [4n, 8n, 8n, 8n], 8n, { W: 1n }, 7n);
  });

  test('istri hamil + cucu lk dari anak pr + bibi: lahir mati sisa 3/4 dibagi dua (anak pr : ayah)', () => {
    const cucu = { AP: p('AP', 'P', { ...wafat, idAyah: 'D' }), C: p('C', 'L', { idIbu: 'AP' }) };
    const masukan = keluarga({ ...istriHamil, ...cucu, ...bibi }, [nikah('D', 'W')]);
    periksa(masukan, [8n, 8n, 8n, 8n], 8n, { W: 1n }, 7n);
    expect(ok(masukan).daftarDunia[0]!.saham).toEqual({ W: 2n, C: 3n, B: 3n });
  });

  test('istri saudara hamil + bibi, tanpa pasangan: keponakan pr kalah oleh bibi (kedudukan ayah), bibi ditahan penuh', () => {
    periksa(keluarga({ ...iparHamil, ...bibi }, [nikah('SK', 'WS')]), [1n, 1n, 1n, 1n], 1n, {}, 1n);
  });

  test('istri saudara hamil + bibi + istri pewaris: istri 1/4, sisanya ditahan', () => {
    periksa(keluarga({ ...istri, ...iparHamil, ...bibi }, [nikah('D', 'W'), nikah('SK', 'WS')]), [4n, 4n, 4n, 4n], 4n, { W: 1n }, 3n);
  });

  test('bibi dari ibu + istri saudara seibu hamil: khalah 2/3, janin (dzawil arham, kembar di satu dunia) ditahan', () => {
    const khalah = { H: p('H', 'P', { idAyah: 'KM', idIbu: 'NM' }) };
    periksa(keluarga({ ...iparSeibuHamil, ...khalah }, [nikah('SI', 'WS')]), [1n, 3n, 3n, 6n], 6n, { H: 4n }, 2n);
  });

  // KB tidak menentukan bagian dzawil arham yang satu perantara dengan janin yang jumlahnya tak terbatas [R13-3, R13-15].
  test('[SYF] keponakan pr seibu yang berbagi perantara dengan janin: tidak didukung; [HNB] (maks. 2 janin) 1/3', () => {
    const masukan = keluarga({ ...iparSeibuHamil, X: p('X', 'P', { idAyah: 'SI', idIbu: 'WS' }) }, [nikah('SI', 'WS')]);
    const syafii = hitungTaqdir(masukan);
    expect(syafii).toMatchObject({ status: 'TIDAK_DIDUKUNG', refs: ['R13-4', 'R13-15'] });
    const hanbali = ok({ ...masukan, ruleset: 'hanbali' });
    expect([hanbali.jamiah, hanbali.diberikan.X, hanbali.mauquf]).toEqual([6n, 2n, 4n]);
  });

  test('[R13-8] orang hilang + bibi: hilang hidup menghalangi bibi, wafat bibi mendapat sisa', () => {
    const hilang = { Q: p('Q', 'L', { idAyah: 'A', idIbu: 'M', statusHidup: 'mafqud' }) };
    periksa(keluarga({ ...istri, ...hilang, ...bibi }, [nikah('D', 'W')]), [4n, 4n], 4n, { W: 1n }, 3n);
  });
});

// [R13-15] [SYF] 13a.4 + bab 12: bagian mitra ashabah haml belum pasti, jadi tidak bisa diteruskan ke ahli warisnya.
// Gabungan "mitra ikut wafat" tidak dibahas eksplisit; ini turunan «الميراث لا يستحق بالشك» (Bahr al-Madzhab 7/493) dan bab 12.
describe('Taqdir haml — mitra ashabah yang ikut wafat: bagian turunannya ditahan', () => {
  const wafat = { statusHidup: 'wafat' as const };
  const janin = (idAyah: string, idIbu: string) => p('J', 'L', { idAyah, idIbu, statusHidup: 'dalamKandungan' });
  const nikah = (idSuami: string, idIstri: string) => ({ idSuami, idIstri, status: 'utuh' as const });
  const pokok = {
    D: p('D', 'L', wafat), W: p('W', 'P'), J: janin('D', 'W'),
    X: p('X', 'L', { idAyah: 'D', idIbu: 'W' }), WX: p('WX', 'P'),
  };
  const kasus = (orang: GrafKeluarga['orang'], pernikahan = [nikah('D', 'W'), nikah('X', 'WX')]): InputEngine =>
    input({ idPewaris: 'D', orang: { ...pokok, ...orang }, pernikahan });
  const munasakhat = (masukan: InputEngine, urutanWafat: string[]): Ok => {
    const hasil = hitungTaqdir(masukan, { urutanWafat });
    if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
    expect(jumlah(hasil.diberikan) + hasil.mauquf).toBe(hasil.jamiah);
    for (const dunia of hasil.daftarDunia) expect(dunia.pengali * dunia.masalah).toBe(hasil.jamiah);
    return hasil;
  };
  const pemberian = (hasil: Ok, id: string) => hasil.jejak.find(langkah => langkah.jenis === 'TAQDIR_PEMBERIAN' && langkah.idOrang === id);

  test('istri anak lk yang wafat tidak diberi apa pun; ibu hanya menerima 1/8 dari suaminya', () => {
    const hasil = munasakhat(kasus({}), ['X']);
    expect(hasil.diberikan.WX).toBe(0n);
    expect(hasil.diberikan.W! * 8n).toBe(hasil.jamiah);
    expect(hasil.mauquf * 8n).toBe(7n * hasil.jamiah);
    expect(pemberian(hasil, 'WX')).toMatchObject({ alasan: 'lewatMitra', mitra: ['X'] });
    // W menerima 1/8 dari suaminya saja, lebih kecil daripada kolom mana pun: ditandai beserta mitra asalnya.
    expect(hasil.daftarDunia.every(dunia => dunia.saham.W! > hasil.diberikan.W!)).toBe(true);
    expect(pemberian(hasil, 'W')).toMatchObject({ alasan: 'aqall', mitra: ['X'] });
    // Angka "jika terbukti" tidak berubah.
    expect(hasil.daftarDunia.every(dunia => dunia.saham.WX! > 0n)).toBe(true);
  });

  test('dua tingkat: istri mitra ikut wafat, saudaranya juga tidak diberi apa pun', () => {
    const hasil = munasakhat(kasus({ H: p('H', 'L', wafat), BX: p('BX', 'L', { idAyah: 'H' }), WX: p('WX', 'P', { idAyah: 'H' }) }), ['X', 'WX']);
    expect(hasil.diberikan.BX).toBe(0n);
    expect(pemberian(hasil, 'BX')).toMatchObject({ alasan: 'lewatMitra', mitra: ['X'] });
  });

  test('mitra yang juga mendapat bagian pasti dari mayit lain tetap memperoleh bagian pasti itu', () => {
    // X anak istri kedua (W2). D wafat, lalu W2 wafat: 1/16 milik W2 pasti, seluruhnya ke X.
    const masukan = kasus({ W2: p('W2', 'P'), X: p('X', 'L', { idAyah: 'D', idIbu: 'W2' }) },
      [nikah('D', 'W'), nikah('D', 'W2'), nikah('X', 'WX')]);
    const hasil = munasakhat(masukan, ['W2']);
    expect(hasil.diberikan.X! * 16n).toBe(hasil.jamiah);
    expect(pemberian(hasil, 'X')).toMatchObject({ alasan: 'aqall', mitra: ['X'] });   // sisanya dari ashabah bersama janin
    // ...dan meneruskannya: X wafat, istrinya 1/4 dari yang pasti saja.
    const lanjut = munasakhat(masukan, ['W2', 'X']);
    expect(lanjut.diberikan.WX! * 64n).toBe(lanjut.jamiah);
  });

  test('sebagai skenario urutan gharqa dan bersama orang hilang: tetap ditahan', () => {
    const hasil = munasakhat(kasus({ Q: p('Q', 'L', { idAyah: 'D', idIbu: 'W', statusHidup: 'mafqud' }) }), ['X']);
    expect(hasil.diberikan.WX).toBe(0n);
  });

  test('[HNB] mitra tetap diberi bagian terkecil dan meneruskannya', () => {
    const hasil = munasakhat({ ...kasus({}), ruleset: 'hanbali' }, ['X']);
    expect([hasil.diberikan.WX, hasil.diberikan.W, hasil.jamiah].map(String)).toMatchInlineSnapshot(`
      [
        "2730",
        "6500",
        "37440",
      ]
    `);
  });

  test('tanpa janin tidak berubah: istri anak lk menerima 1/4 dari bagiannya', () => {
    const hasil = munasakhat(kasus({ J: p('J', 'L', { idAyah: 'D', idIbu: 'W' }) }), ['X']);
    expect(hasil.diberikan.WX! * 64n).toBe(7n * hasil.jamiah);
  });

  test('tidak pernah melebihi hak sebenarnya, untuk 0–8 janin yang lahir', () => {
    const susunan: Array<[GrafKeluarga['orang'], string[]]> = [
      [{}, ['X']],
      [{ H: p('H', 'L', wafat), BX: p('BX', 'L', { idAyah: 'H' }), WX: p('WX', 'P', { idAyah: 'H' }) }, ['X', 'WX']],
      [{ S: p('S', 'P', { idAyah: 'D', idIbu: 'W' }), AX: p('AX', 'L', { idAyah: 'X', idIbu: 'WX' }) }, ['X']],
      [{ S: p('S', 'P', { idAyah: 'D', idIbu: 'W' }) }, ['X', 'W']],
    ];
    for (const [tambahan, urutanWafat] of susunan) {
      const masukan = kasus(tambahan);
      const hasil = munasakhat(masukan, urutanWafat);
      for (let jumlahLk = 0; jumlahLk <= 8; jumlahLk++) {
        for (const jumlahPr of [0, 1, 2, 3]) {
          const { J: _janin, ...orang } = masukan.graf.orang;
          for (let ke = 0; ke < jumlahLk + jumlahPr; ke++) orang[`N${ke}`] = p(`N${ke}`, ke < jumlahLk ? 'L' : 'P', { idAyah: 'D', idIbu: 'W' });
          const nyata = hitungMunasakhat({ dasar: { ...masukan, graf: { ...masukan.graf, orang } }, urutanWafat });
          if (nyata.status !== 'OK') throw new Error(JSON.stringify(nyata));
          for (const [id, saham] of Object.entries(hasil.diberikan)) {
            expect(saham * nyata.jamiah <= (nyata.saham[id] ?? 0n) * hasil.jamiah, `${urutanWafat} ${id}: ${jumlahLk} lk ${jumlahPr} pr`).toBe(true);
          }
        }
      }
    }
  });

  test('fardh sekelompok dengan janin di taqdir lain (saudari seibu vs ibu yang wafat): tidak melebihi hak bila lahir 4 pr', () => {
    const masukan = input({ idPewaris: 'D', pernikahan: [nikah('F', 'M'), nikah('D', 'W')], orang: {
      F: p('F', 'L', wafat), M: p('M', 'P'), D: p('D', 'L', { ...wafat, idAyah: 'F', idIbu: 'M' }),
      W: p('W', 'P'), U: p('U', 'P', { idAyah: 'F' }), I: p('I', 'P', { idIbu: 'M' }), J: janin('F', 'M'),
    } });
    const hasil = munasakhat(masukan, ['M']);
    const { J: _janin, ...orang } = masukan.graf.orang;
    for (let ke = 0; ke < 4; ke++) orang[`N${ke}`] = p(`N${ke}`, 'P', { idAyah: 'F', idIbu: 'M' });
    const nyata = hitungMunasakhat({ dasar: { ...masukan, graf: { ...masukan.graf, orang } }, urutanWafat: ['M'] });
    if (nyata.status !== 'OK') throw new Error(JSON.stringify(nyata));
    expect(hasil.diberikan.I! * nyata.jamiah <= (nyata.saham.I ?? 0n) * hasil.jamiah).toBe(true);
  });

  describe('mitra dzawil arham / fardh yang ikut wafat: tidak diatur, tidak didukung', () => {
    const galat = /[[\]]|KB|\b(X|J|SI|WS|M|H|Y)\b/;
    const tidakDidukung = (masukan: InputEngine, urutanWafat: string[]) => {
      const hasil = hitungTaqdir(masukan, { urutanWafat });
      expect(hasil.status).toBe('TIDAK_DIDUKUNG');
      if (hasil.status === 'TIDAK_DIDUKUNG') expect(hasil.alasan).not.toMatch(galat);
    };
    const penghubung = { ...wafat, penghubung: true };
    const leluhur = { F: p('F', 'L', penghubung), M: p('M', 'P', penghubung), D: p('D', 'L', { ...wafat, idAyah: 'F', idIbu: 'M' }) };

    test('dzawil arham: keponakan pr seibu (satu perantara dengan janin) wafat', () => {
      tidakDidukung(input({ idPewaris: 'D', pernikahan: [nikah('SI', 'WS')], orang: {
        ...leluhur, SI: p('SI', 'L', { ...penghubung, idIbu: 'M' }), WS: p('WS', 'P'),
        X: p('X', 'P', { idAyah: 'SI', idIbu: 'WS' }), Y: p('Y', 'P', { idAyah: 'SI', idIbu: 'WS' }), J: janin('SI', 'WS'),
      } }), ['X']);
    });

    test('fardh: saudara seibu (1/3 bersama janin) wafat', () => {
      tidakDidukung(input({ idPewaris: 'D', pernikahan: [], orang: {
        ...leluhur, M: p('M', 'P'), H: p('H', 'L', penghubung),
        X: p('X', 'L', { idAyah: 'H', idIbu: 'M' }), J: janin('H', 'M'),
      } }), ['X']);
    });
  });
});

// [KH] Janin dari ibu yang berbeda bisa sebaris tetapi kepalanya tak sama (satu perempuan + perempuan berbilang), jadi tashihnya tidak selalu bisa dilepas.
describe('Taqdir haml — dua istri sama-sama hamil', () => {
  const orang = (id: string, jenisKelamin: 'L' | 'P', tambahan = {}) => ({ id, jenisKelamin, statusHidup: 'hidup' as const, agama: 'islam' as const, ...tambahan });
  const janin = (id: string, idIbu: string) => orang(id, 'L', { idAyah: 'M', idIbu, statusHidup: 'dalamKandungan' });
  const dasar: GrafKeluarga = {
    idPewaris: 'M',
    pernikahan: [{ idSuami: 'M', idIstri: 'A', status: 'utuh' }, { idSuami: 'M', idIstri: 'B', status: 'utuh' }],
    orang: { M: orang('M', 'L', { statusHidup: 'wafat' }), A: orang('A', 'P'), B: orang('B', 'P'), JA: janin('JA', 'A'), JB: janin('JB', 'B') } as GrafKeluarga['orang'],
  };
  const denganIbu: GrafKeluarga = { ...dasar, orang: { ...dasar.orang, M: { ...dasar.orang.M!, idIbu: 'I' }, I: orang('I', 'P') as GrafKeluarga['orang'][string] } };

  test.each([['tanpa ahli waris lain', dasar], ['dengan ibu', denganIbu]] as const)('%s: istri masing-masing 1/16, sisanya ditahan', (_nama, graf) => {
    // [R02-1] sisa ke baitul mal (semua janin lahir wafat) belum dikaji untuk [HNB], jadi [HNB] diuji bila ada ibu saja.
    for (const ruleset of graf === denganIbu ? ['syafii', 'hanbali'] as const : ['syafii'] as const) {
      const hasil = ok({ ...input(graf), ruleset });
      expect(hasil.diberikan.A).toBe(hasil.diberikan.B);
      expect(hasil.diberikan.A! * 16n).toBe(hasil.jamiah);
      expect(jumlah(hasil.diberikan) + hasil.mauquf).toBe(hasil.jamiah);
      for (const dunia of hasil.daftarDunia) expect(jumlah(dunia.saham) + dunia.kelompok.reduce((a, b) => a + b.saham, 0n)).toBe(hasil.jamiah);
      if (graf === denganIbu) expect(hasil.diberikan.I! * 6n).toBe(hasil.jamiah);
    }
  });
});

// [R13-22] + [R08-4]: janin sebapak terhalang saudara laki-laki kandung (mu'addah), jadi bagian saudara kandung tidak bergantung pada jumlah janin.
describe('Taqdir haml [SYF] — kakek, saudara, dan istri ayah yang hamil', () => {
  const wafat = { statusHidup: 'wafat' as const, penghubung: true };
  const seayah = { idAyah: 'A' };
  const sekandung = { idAyah: 'A', idIbu: 'I' };
  const HARTA = 720n;
  const TIRKAH = { kotor: HARTA, tajhiz: 0n, hutang: 0n, wasiat: 0n };
  /** Ayah wafat; TIRI = istri ayah, bukan ibu mayit. */
  const kasus = (orang: GrafKeluarga['orang'], { ibu = false, idIbuJanin = 'TIRI' } = {}): InputEngine => ({ ...input({
    idPewaris: 'D', pernikahan: [{ idSuami: 'A', idIstri: 'TIRI', status: 'utuh' }],
    orang: {
      D: p('D', 'L', { statusHidup: 'wafat', ...sekandung }), A: p('A', 'L', { ...wafat, idAyah: 'G' }), G: p('G', 'L'),
      I: p('I', 'P', ibu ? {} : wafat), TIRI: p('TIRI', 'P'),
      J: p('J', 'L', { ...seayah, idIbu: idIbuJanin, statusHidup: 'dalamKandungan' }), ...orang,
    },
  }), tirkah: TIRKAH });
  const denganJaninLahir = (masukan: InputEngine, jumlahLk: number, jumlahPr: number): InputEngine => {
    const { J: janin, ...orang } = masukan.graf.orang;
    for (let ke = 0; ke < jumlahLk + jumlahPr; ke++) orang[`N${ke}`] = { ...janin!, id: `N${ke}`, jenisKelamin: ke < jumlahLk ? 'L' : 'P', statusHidup: 'hidup' };
    return { ...masukan, graf: { ...masukan.graf, orang } };
  };
  const uang = (hasil: Ok) => ({ ...positif(hasil.nominal), ditahan: hasil.nominalMauquf });
  const K = p('K', 'L', sekandung);
  const K2 = p('K2', 'L', sekandung);
  const SAUDARI = p('SAUDARI', 'P', sekandung);
  const B = p('B', 'L', { ...seayah, idIbu: 'TIRI' });

  test('satu saudara kandung: kakek 240, saudara 360, ditahan 120', () => {
    const hasil = ok(kasus({ K }));
    expect(uang(hasil)).toEqual({ G: 240n, K: 360n, ditahan: 120n });
    const refs = (masukan: InputEngine, id: string) => ok(masukan).jejak.find(langkah => langkah.jenis === 'TAQDIR_PEMBERIAN' && langkah.idOrang === id)!.refs;
    expect(refs(kasus({ K }), 'K')).toEqual(['R13-4', 'R13-22']);
    expect(refs(kasus({ K }), 'G')).toEqual(['R13-4']);
    expect(refs(kasus({ K }, { idIbuJanin: 'I' }), 'K')).toEqual(['R13-15']);
    expect(refs({ ...kasus({ K }), ruleset: 'hanbali' }, 'K')).not.toContain('R13-22');
  });

  test('dua saudara kandung: 240 tiap orang, tidak ada yang ditahan', () => {
    expect(uang(ok(kasus({ K, K2 })))).toEqual({ G: 240n, K: 240n, K2: 240n, ditahan: 0n });
  });

  // Bagian terkecil saudari ada di taqdir lahir wafat: kakek 1/2, tiap saudari 1/4.
  test('dua saudari kandung: sebapak sama-sama terhalang [R08-4], jadi kakek 240, tiap saudari 180, ditahan 120', () => {
    expect(uang(ok(kasus({ SAUDARI, SAUDARI2: p('SAUDARI2', 'P', sekandung) })))).toEqual({ G: 240n, SAUDARI: 180n, SAUDARI2: 180n, ditahan: 120n });
  });

  // Mati: ibu 1/3, kakek 1/3, saudara 1/3. Laki-laki: ibu 1/6, kakek 5/18, saudara 5/9.
  test('kakek, ibu, saudara kandung: ibu 1/6, kakek 5/18, saudara 1/3', () => {
    expect(uang(ok(kasus({ K }, { ibu: true })))).toEqual({ I: 120n, G: 200n, K: 240n, ditahan: 160n });
  });

  // K menerima 360–480. Kakek juga leluhur K (1/6): 240 + 80 bila janin lahir laki-laki, 360 + 60 bila lahir wafat.
  test('saudara kandung yang ikut wafat: bagian pastinya diteruskan ke anaknya', () => {
    const hasil = hitungTaqdir(kasus({ K: { ...K, statusHidup: 'wafat' }, N: p('N', 'L', { idAyah: 'K' }) }), { urutanWafat: ['K'] });
    if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
    expect(uang(hasil)).toEqual({ G: 320n, N: 300n, ditahan: 100n });
  });

  test('tidak pernah melebihi hak sebenarnya, untuk 0–6 janin laki-laki dan 0–6 perempuan', () => {
    for (const masukan of [kasus({ K }), kasus({ K, K2 }), kasus({ K }, { ibu: true }), kasus({ K, SAUDARI }, { ibu: true }), kasus({ K, B }), kasus({}), kasus({ B }), kasus({}, { ibu: true, idIbuJanin: 'I' }), kasus({ K }, { ibu: true, idIbuJanin: 'I' }), kasus({ SAUDARI, SAUDARI2: p('SAUDARI2', 'P', sekandung) }, { ibu: true })]) {
      const hasil = ok(masukan);
      for (let jumlahLk = 0; jumlahLk <= 6; jumlahLk++) for (let jumlahPr = 0; jumlahPr <= 6; jumlahPr++) {
        const nyata = hitung(denganJaninLahir(masukan, jumlahLk, jumlahPr));
        if (nyata.status !== 'OK') throw new Error(JSON.stringify(nyata));
        const hak = Object.assign({}, ...nyata.tabel.baris.map(baris => baris.perOrang)) as Record<string, { saham: bigint }>;
        const masalah = Object.values(hak).reduce((total, { saham }) => total + saham, 0n);
        for (const [id, saham] of Object.entries(hasil.diberikan)) {
          expect(saham * masalah <= (hak[id]?.saham ?? 0n) * hasil.jamiah, `${id}: ${jumlahLk} lk ${jumlahPr} pr`).toBe(true);
        }
      }
    }
  });

  test('[R13-15] saudara yang berbagi dengan janin tetap ditahan; kakek diberi batas bawahnya [R13-23]', () => {
    expect(uang(ok(kasus({ B })))).toEqual({ G: 240n, ditahan: 480n });
    expect(uang(ok(kasus({ K }, { ibu: true, idIbuJanin: 'I' })))).toEqual({ I: 120n, G: 200n, ditahan: 400n });
  });

  describe('[R13-23] kakek bersama janin saudara: bagian terkecil di semua taqdir', () => {
    const ibuHamil = { ibu: true, idIbuJanin: 'I' };
    const denganPasangan = (masukan: InputEngine, jenisKelamin: 'L' | 'P'): InputEngine => ({ ...masukan, graf: { ...masukan.graf,
      orang: { ...masukan.graf.orang, D: { ...masukan.graf.orang.D!, jenisKelamin: jenisKelamin === 'L' ? 'P' : 'L' }, S: p('S', jenisKelamin) },
      pernikahan: [...masukan.graf.pernikahan, { idSuami: jenisKelamin === 'L' ? 'S' : 'D', idIstri: jenisKelamin === 'L' ? 'D' : 'S', status: 'utuh' }] } });
    const pemberian = (hasil: Ok, id: string) => hasil.jejak.find(langkah => langkah.jenis === 'TAQDIR_PEMBERIAN' && langkah.idOrang === id);

    test('janin sebapak saja: 1/3, bukan 1/2 seperti saat janinnya satu laki-laki', () => {
      const hasil = ok(kasus({}));
      expect(uang(hasil)).toEqual({ G: 240n, ditahan: 480n });
      expect(pemberian(hasil, 'G')).toMatchObject({ alasan: 'aqall', refs: ['R13-4', 'R13-23'] });
      // [bab 08] empat perempuan ke atas sudah membuat 1/3 lebih baik daripada muqasamah.
      const porsiKakek = Object.fromEntries(hasil.daftarDunia.map(dunia => [dunia.taqdir.J, dunia.saham.G! * HARTA / hasil.jamiah]));
      expect(porsiKakek).toEqual({ mati: 720n, lk: 360n, duaLk: 240n, pr: 480n, duaPr: 240n });
    });

    test('ibu mayit hamil: ibu 3, kakek 5, ditahan 10 dari 18', () => {
      const hasil = ok(kasus({}, ibuHamil));
      expect(uang(hasil)).toEqual({ I: 120n, G: 200n, ditahan: 400n });
      expect([hasil.jamiah, hasil.diberikan.I, hasil.diberikan.G, hasil.mauquf]).toEqual([18n, 3n, 5n, 10n]);
    });

    // Akdariyyah (satu pr) 'aul ke 9: suami 3/9. Janin berbilang: ibu 1/6, kakek 1/6, suami 1/2. Terkecil: ibu 1/6, kakek 1/6.
    test('suami dan ibu mayit yang hamil: suami 240, ibu 120, kakek 120', () => {
      expect(uang(ok(denganPasangan(kasus({}, ibuHamil), 'L')))).toEqual({ S: 240n, I: 120n, G: 120n, ditahan: 240n });
    });

    test('saudara yang benar berbagi tetap ditulis bersama janin, kakek punya angkanya sendiri', () => {
      const hasil = ok(kasus({ K }, ibuHamil));
      const laki = hasil.daftarDunia.find(dunia => dunia.taqdir.J === 'lk')!;
      expect(laki.bagian).toEqual([
        { anggota: ['I'], fardh: { n: 1n, d: 6n }, saham: 3n, perOrang: { I: 3n } },
        { anggota: ['G'], ashabah: true, saham: 5n, perOrang: { G: 5n } },
        { anggota: ['J', 'K'], ashabah: true, saham: 10n, perOrang: {}, bersama: true },
      ]);
      expect(pemberian(hasil, 'K')).toMatchObject({ alasan: 'kelasD', refs: ['R13-15'] });
    });

    // Hak ibu pada kelahiran nyata: lahir wafat 273⅓, 1 pr 190, 2 pr 162, 3 pr atau lebih 166⅔: terkecilnya di tepat dua.
    test('saudari kandung ikut wafat: ibu tidak diberi melebihi haknya saat lahir tepat dua perempuan', () => {
      const masukan = kasus({ W: p('W', 'P'), K: p('K', 'P', sekandung) }, { ibu: true });
      masukan.graf.pernikahan.push({ idSuami: 'D', idIstri: 'W', status: 'utuh' });
      const hasil = hitungTaqdir(masukan, { urutanWafat: ['K'] });
      if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
      expect(hasil.nominal.I).toBe(162n);
      expect(hasil.daftarDunia.map(dunia => dunia.taqdir.J)).toEqual(['mati', 'lk', 'duaLk', 'pr', 'duaPr', 'tepatDuaPr']);
    });

    // Ibu (sepupu ayah) juga ahli waris kakek: ia mitra janin di satu mas'alah, tetapi punya bagian pasti dari mas'alah lain.
    test('mitra di satu mas\'alah dengan bagian pasti dari mas\'alah lain: tepat dua perempuan tetap diperhitungkan', () => {
      const putus = { ...wafat, penghubung: true };
      const masukan = kasus({ G: p('G', 'L', { idIbu: 'BG' }), A: p('A', 'L', { ...putus, idAyah: 'G', idIbu: 'NG' }), NG: p('NG', 'P'), BG: p('BG', 'P'),
        P0: p('P0', 'L', { ...putus, idAyah: 'G' }), K: p('K', 'P', sekandung), C0: p('C0', 'L', { idAyah: 'P0' }),
        Q0: p('Q0', 'P', { idAyah: 'G' }), Q1: p('Q1', 'P', { idAyah: 'G' }), W: p('W', 'P') });
      masukan.graf.orang.I = p('I', 'P', { idAyah: 'P0' });
      masukan.graf.pernikahan.push({ idSuami: 'G', idIstri: 'NG', status: 'utuh' }, { idSuami: 'D', idIstri: 'W', status: 'utuh' });
      const urutanWafat = ['K', 'G'];
      const hasil = hitungTaqdir(masukan, { urutanWafat });
      if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
      const nyata = hitungMunasakhat({ dasar: denganJaninLahir(masukan, 0, 2), urutanWafat });
      if (nyata.status !== 'OK') throw new Error(JSON.stringify(nyata));
      expect(hasil.diberikan.I! * nyata.jamiah <= nyata.saham.I! * hasil.jamiah).toBe(true);
    });

    // Ibu (cucu dari kakek) mitra janin di mas'alah kakek; di mas'alah pewaris 1/3 dengan satu saudara, 1/6 dengan dua.
    test('mitra di satu mas\'alah dengan bagian pasti dari mas\'alah lain: dua saudara laki-laki tidak dilebur ke satu', () => {
      const putus = { ...wafat, penghubung: true };
      const masukan = kasus({ A: p('A', 'L', { ...putus, idAyah: 'G' }), P0: p('P0', 'L', { ...putus, idAyah: 'G' }), C1: p('C1', 'P', { idAyah: 'P0' }) });
      masukan.graf.orang.I = p('I', 'P', { idAyah: 'P0' });
      const urutanWafat = ['G', 'TIRI', 'I'];
      const hasil = hitungTaqdir(masukan, { urutanWafat });
      if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
      const nyata = hitungMunasakhat({ dasar: denganJaninLahir(masukan, 1, 2), urutanWafat });
      if (nyata.status !== 'OK') throw new Error(JSON.stringify(nyata));
      expect(hasil.diberikan.C1! * nyata.jamiah <= nyata.saham.C1! * hasil.jamiah).toBe(true);
    });

    // Empat cucu perempuan dari kakek meng-'aul-kan mas'alahnya, dan bagian kakek sendiri sudah turun ke 1/3.
    test('kakek ikut wafat sebelum janin lahir: ahli warisnya tidak pernah menerima melebihi hak', () => {
      const masukan = kasus({ G: p('G', 'L', { idAyah: 'BUYUT', idIbu: 'NENEK_G' }), BUYUT: p('BUYUT', 'L'), NENEK_G: p('NENEK_G', 'P'), ISTRI_G: p('ISTRI_G', 'P'), BIBI: p('BIBI', 'P', { idAyah: 'G' }) });
      masukan.graf.pernikahan.push({ idSuami: 'G', idIstri: 'ISTRI_G', status: 'utuh' });
      const hasil = hitungTaqdir(masukan, { urutanWafat: ['G'] });
      if (hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
      expect(hasil.diberikan.ISTRI_G! > 0n).toBe(true);
      for (let jumlahLk = 0; jumlahLk <= 6; jumlahLk++) for (let jumlahPr = 0; jumlahPr <= 6; jumlahPr++) {
        const nyata = hitungMunasakhat({ dasar: denganJaninLahir(masukan, jumlahLk, jumlahPr), urutanWafat: ['G'] });
        if (nyata.status !== 'OK') throw new Error(JSON.stringify(nyata));
        for (const [id, saham] of Object.entries(hasil.diberikan)) {
          expect(saham * nyata.jamiah <= (nyata.saham[id] ?? 0n) * hasil.jamiah, `${id}: ${jumlahLk} lk ${jumlahPr} pr`).toBe(true);
        }
      }
    });
  });
});
