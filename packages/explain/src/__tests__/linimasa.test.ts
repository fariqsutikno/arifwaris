// Linimasa Langkah demi langkah: urutan tahap, kotak wakil, dan tabel bertahap harus sama dengan tabel engine (kasus bab 16).
import { hitung, type InputEngine } from '@waris/engine';
import { describe, expect, it } from 'vitest';
import { BAB16_FIXTURES, case01, case02, case05, case06, case07, case09, case10, caseNominal } from '../../../engine/src/__tests__/fixtures/bab16.js';
import { kotakWakil, susunLinimasa, type Linimasa } from '../linimasa.js';
import { kamusSnapshot } from './kamus.js';

function linimasaDari(input: InputEngine): { linimasa: Linimasa; hasil: Extract<ReturnType<typeof hitung>, { status: 'OK' }> } {
  const hasil = hitung(input);
  if (hasil.status !== 'OK') throw new Error(`kasus tidak OK: ${hasil.status}`);
  return { linimasa: susunLinimasa(hasil, input.graf, { kamus: kamusSnapshot }), hasil };
}

const URUTAN = ['harta', 'ahliWaris', 'bagian', 'ashl', 'penyesuaian', 'tashih', 'hasil'];

describe('susunLinimasa', () => {
  it('C16-01: asal 8 → tashih 24; kotak tashih memotong ulang kotak asal', () => {
    const { linimasa } = linimasaDari(case01.input);
    expect(linimasa.tahap.map(tahap => tahap.id)).toEqual(['ahliWaris', 'bagian', 'ashl', 'penyesuaian', 'tashih', 'hasil']);
    const kotak = (id: string) => linimasa.tahap.find(tahap => tahap.id === id)!.langkah[0]!.visual;
    expect(kotak('ashl')).toMatchObject({ jenis: 'kotak', jumlah: 8n, potong: 1n });
    // HSL-182: kotak masih utuh di langkah pembuka tashih; potongan baru muncul di langkah "dipotong".
    expect(kotak('tashih')).toMatchObject({ jenis: 'kotak', jumlah: 8n, potong: 1n });
    const sesudah = linimasa.tahap.find(tahap => tahap.id === 'tashih')!.langkah.find((langkah, urut) => urut > 0 && langkah.visual?.jenis === 'kotak')!.visual;
    expect(sesudah).toMatchObject({ jenis: 'kotak', jumlah: 8n, potong: 3n });
    expect(linimasa.tabel[0]!.map(kolom => kolom.kolom)).toEqual(['bagian', 'ashl', 'tashih', 'nominal']);
  });

  it('C16-01: istilah saham diperkenalkan sekali, di langkah pertama tahap ashl (HSL-102)', () => {
    const { linimasa } = linimasaDari(case01.input);
    const kalimat = (langkah: { narasi: { daftarPotongan: Array<{ teks: string }> } }) => langkah.narasi.daftarPotongan.map(potongan => potongan.teks).join('');
    const ashl = linimasa.tahap.find(tahap => tahap.id === 'ashl')!;
    expect(kalimat(ashl.langkah[0]!)).toContain('disebut saham');
    expect(ashl.langkah.slice(1).some(langkah => kalimat(langkah).includes('disebut saham'))).toBe(false);
  });

  it("C16-05 ('aul): bingkai 6 bertahan sampai langkah potong ulang, lalu kotak jadi 7 tanpa bingkai (HSL-108)", () => {
    const { linimasa } = linimasaDari(case05.input);
    const visual = linimasa.tahap.find(tahap => tahap.id === 'penyesuaian')!.langkah.map(langkah => langkah.visual);
    expect(visual[0]).toMatchObject({ jenis: 'kotak', bingkai: 6n });
    const berganti = visual.findIndex((satu, urut) => urut > 0 && satu?.jenis === 'kotak');
    expect(berganti).toBeGreaterThan(0);
    expect(visual[berganti]).toMatchObject({ jenis: 'kotak', jumlah: 7n });
    expect((visual[berganti] as { bingkai?: bigint }).bingkai).toBeUndefined();
  });

  it('C16-02: tanpa tashih, tidak ada tahap tashih dan kolomnya', () => {
    const { linimasa } = linimasaDari(case02.input);
    expect(linimasa.tahap.some(tahap => tahap.id === 'tashih')).toBe(false);
    expect(linimasa.tabel[0]!.some(kolom => kolom.kolom === 'tashih')).toBe(false);
  });

  it('harta dengan potongan: visual hitungan kotor − potongan = bersih', () => {
    const { linimasa } = linimasaDari(caseNominal.input);
    const harta = linimasa.tahap[0]!;
    expect(harta.id).toBe('harta');
    expect(harta.langkah[0]!.visual).toEqual({ jenis: 'harta', baris: [
      { kode: 'kotor', nilai: 150_000_000n }, { kode: 'tajhiz', nilai: 5_000_000n }, { kode: 'hutang', nilai: 25_000_000n },
      { kode: 'wasiat', nilai: 40_000_000n }, { kode: 'bersih', nilai: 80_000_000n },
    ] });
  });

  it('semua kasus bab 16 OK: urutan tetap, Σ isi kotak = jumlah × potong, tabel terisi penuh sesuai tabel engine', () => {
    for (const fixture of BAB16_FIXTURES) {
      const hasil = hitung(fixture.input);
      if (hasil.status !== 'OK' || hasil.tabel.baris.length === 0) continue;
      const linimasa = susunLinimasa(hasil, fixture.input.graf, { kamus: kamusSnapshot });
      const urutan = linimasa.tahap.map(tahap => URUTAN.indexOf(tahap.id));
      expect(urutan, fixture.id).toEqual([...urutan].sort((a, b) => a - b));
      // 'Aul/radd: isi asal masalah memang melebihi/kurang dari kotaknya; kotak tahap penyesuaian yang memakai bingkai.
      const adaPenyesuaian = hasil.tabel.totalKolom.aul !== undefined || hasil.tabel.totalKolom.radd !== undefined;
      for (const tahap of linimasa.tahap) {
        const visualKotak = tahap.langkah.flatMap(langkah => (langkah.visual?.jenis === 'kotak' ? [langkah.visual] : []));
        // Asal masalah mengisi kotak bertahap per kelompok: hanya kotak terakhir yang penuh.
        const diperiksa = tahap.id === 'ashl' ? visualKotak.slice(-1) : visualKotak;
        for (const visual of diperiksa) {
          if (adaPenyesuaian && tahap.id === 'ashl') continue;
          const jumlahIsi = visual.isi.reduce((total, isi) => total + isi.jumlah, 0n);
          expect(jumlahIsi, fixture.id).toBe(visual.jumlah * visual.potong);
        }
      }
      const terisi = new Set(linimasa.tahap.flatMap(tahap => tahap.langkah.flatMap(langkah => langkah.sel ?? [])));
      const penerima = hasil.tabel.baris.flatMap(baris => baris.anggota);
      for (const { kolom } of linimasa.tabel[0]!) {
        for (const id of penerima) expect(terisi.has(`${kolom}:${id}`), `${fixture.id} ${kolom}:${id}`).toBe(true);
      }
    }
  });
});

describe("'aul dan radd", () => {
  const kotakPenyesuaian = (input: InputEngine) => linimasaDari(input).linimasa.tahap.find(tahap => tahap.id === 'penyesuaian')!.langkah[0]!.visual;

  it("'aul: kotak menurut penyebut baru, bingkai = asal masalah (kotak di luar bingkai tidak muat)", () => {
    expect(kotakPenyesuaian(case05.input)).toMatchObject({ jenis: 'kotak', jumlah: 7n, potong: 1n, bingkai: 6n });
    expect(kotakPenyesuaian(case07.input)).toMatchObject({ jenis: 'kotak', jumlah: 10n, potong: 1n, bingkai: 6n });
    // 27 > 24 kotak: 9 kotak dibelah 3; bingkai 24 potongan = 8 kotak.
    expect(kotakPenyesuaian(case06.input)).toMatchObject({ jenis: 'kotak', jumlah: 9n, potong: 3n, bingkai: 8n });
  });

  it('radd tanpa pasangan: bingkai menyempit ke penyebut radd', () => {
    expect(kotakPenyesuaian(case09.input)).toMatchObject({ jenis: 'kotak', jumlah: 4n, potong: 1n, bingkai: 6n });
  });

  it('radd dengan pasangan: masalah baru dengan satuan lain, tanpa bingkai', () => {
    const visual = kotakPenyesuaian(case10.input);
    expect(visual).toMatchObject({ jenis: 'kotak', jumlah: 16n, potong: 1n });
    expect(visual && 'bingkai' in visual).toBe(false);
  });
});

describe('kotakWakil', () => {
  it('≤ 24 digambar apa adanya; lebih besar = kotak yang dibelah', () => {
    expect(kotakWakil(24n)).toEqual({ jumlah: 24n, potong: 1n });
    expect(kotakWakil(72n)).toEqual({ jumlah: 24n, potong: 3n });
    expect(kotakWakil(288n)).toEqual({ jumlah: 24n, potong: 12n });
  });
});

describe('arti istilah di papan (HSL-047)', () => {
  it('klausa "artinya" muncul sekali per istilah dan hanya di papan khusus', () => {
    const papan = BAB16_FIXTURES.flatMap(kasus => {
      const hasil = hitung(kasus.input);
      if (hasil.status !== 'OK') return [];
      const semua = susunLinimasa(hasil, kasus.input.graf, { kamus: kamusSnapshot }).tahap.flatMap(tahap => tahap.langkah.map(langkah => langkah.papan.daftarPotongan.map(potongan => potongan.teks).join('')));
      const dengan = semua.filter(teks => teks.includes('(artinya'));
      expect(dengan.length).toBeLessThanOrEqual(9);
      return dengan;
    });
    expect(papan.length).toBeGreaterThan(0);
  });
});

describe('satu istilah baru per langkah (HSL-105)', () => {
  it('tak ada papan dengan dua klausa "artinya"; tashih dan tawafuq ikut diberi arti', () => {
    const teksPapan = BAB16_FIXTURES.flatMap(kasus => {
      const hasil = hitung(kasus.input);
      if (hasil.status !== 'OK') return [];
      return susunLinimasa(hasil, kasus.input.graf, { kamus: kamusSnapshot }).tahap.flatMap(tahap => tahap.langkah.map(langkah => langkah.papan.daftarPotongan.map(potongan => potongan.teks).join('')));
    });
    expect(teksPapan.filter(teks => teks.split('(artinya').length > 2)).toEqual([]);
    for (const arti of ['memperbesar angka pembagi', 'sama-sama bisa dibagi angka lain']) {
      expect(teksPapan.some(teks => teks.includes(arti)), arti).toBe(true);
    }
  });
});

describe('pohon bertahap di tahap ahli waris (H2-008)', () => {
  it('terhalang baru ditandai sesudah baris "menghalangi"; tahap berakhir dengan sorot akhir', () => {
    let diperiksa = 0;
    for (const kasus of BAB16_FIXTURES) {
      const hasil = hitung(kasus.input);
      if (hasil.status !== 'OK' || !Object.values(hasil.statusOrang).some(status => status.jenis === 'mahjub')) continue;
      const tahap = susunLinimasa(hasil, kasus.input.graf, { kamus: kamusSnapshot }).tahap.find(satu => satu.id === 'ahliWaris');
      const pohon = tahap?.langkah.flatMap(langkah => (langkah.visual?.jenis === 'pohon' ? [Object.values(langkah.visual.sorot)] : [])) ?? [];
      if (!pohon.length) continue;
      expect(pohon[0]).not.toContain('mahjub');
      expect(pohon.at(-1)).toContain('mahjub');
      diperiksa++;
    }
    expect(diperiksa).toBeGreaterThan(0);
  });
});


describe('pembukaan madzhab (HSL-157)', () => {
  it('non-Syafi\'i: langkah pertama film menyebut madzhab; Syafi\'i tidak', () => {
    const pembuka = (ruleset: 'syafii' | 'hanafi') => {
      const { linimasa } = linimasaDari({ ...case01.input, ruleset });
      return JSON.stringify(linimasa.tahap[0]!.langkah[0]!.papan);
    };
    expect(pembuka('hanafi')).toContain('madzhab');
    expect(pembuka('syafii')).not.toContain('Perhitungan ini menurut madzhab');
  });
});
