// Linimasa munasakhat: urutan tahap, satu babak tabel per mayit, kotak jami'ah pas, nama lintas mayit.
import { babakRantai } from '../munasakhat.js';
import { kotakWakil } from '../linimasa.js';
import { hitungMunasakhat, KONFIGURASI_BAWAAN, type InputMunasakhat } from '@waris/engine';
import { grafAnakBersaudara } from '../../../engine/src/__tests__/fixtures/munasakhatGharqa.js';
import { describe, expect, it } from 'vitest';
import { M2, M7, M8, M9, SISA_KELUAR_MAYIT_KEDUA } from '../../../engine/src/__tests__/fixtures/munasakhat.js';
import { susunLinimasaMunasakhat } from '../linimasaMunasakhat.js';
import { keTeksBiasa } from '../segments.js';
import { kamusSnapshot } from './kamus.js';

function linimasaDari(input: InputMunasakhat) {
  const hasil = hitungMunasakhat(input);
  if (hasil.status !== 'OK') throw new Error(hasil.status);
  return { hasil, linimasa: susunLinimasaMunasakhat(hasil, input.dasar.graf, { kamus: kamusSnapshot }) };
}

describe('skrip munasakhat', () => {
  it('M2: pembukaan bertanya, ada dasar munasakhat, sambungan menyebut pembagi baru, hasil akhir ditutup ringkasan', () => {
    const { linimasa } = linimasaDari(M2.input);
    const jenis = (id: string) => linimasa.tahap.find(tahap => tahap.id === id)!.langkah.map(langkah => langkah.jenis);
    const teks = (id: string) => linimasa.tahap.find(tahap => tahap.id === id)!.langkah.map(langkah => keTeksBiasa(langkah.narasi)).join(' ');
    expect(jenis('berantai')).toEqual(['tanya', 'dasar', 'logika', 'keluarga', 'jembatan']);
    expect(teks('berantai')).toContain('Ini disebut munasakhat');
    expect(jenis('menyambung')[0]).toBe('tanya');
    expect(jenis('menyambung').at(-1)).toBe('jembatan');
    expect(teks('menyambung')).toContain('menjadi 72');
    // Takarir tiap orang menyebut asal angka pengali (HSL-057).
    expect(teks('menyambung')).toMatch(/bagian semula \d+ dikali \d+ jadi \d+, ditambah bagian dari .+ \d+ dikali \d+ jadi \d+\. Jumlahnya \d+/);
    expect(jenis('hasilAkhir')[0]).toBe('tanya');
    expect(jenis('hasilAkhir').at(-1)).toBe('ringkas');
    expect(teks('hasilAkhir')).toContain('istri 2/9 dan anak laki-laki 7/9');
  });
});

describe('pembukaan dengan kelompok wafat bersamaan', () => {
  const linimasaKelompok = (ruleset: 'syafii' | 'hanbali', keadaan: 'serentak' | 'tidakDiketahui') => {
    const dasar = { graf: grafAnakBersaudara, tirkah: { kotor: 0n, tajhiz: 0n, hutang: 0n, wasiat: 0n }, pembulatan: { satuan: 1n },
      konfigurasi: KONFIGURASI_BAWAAN, ruleset, versiKb: 'uji' };
    const { linimasa } = linimasaDari({ dasar, urutanWafat: [{ anggota: ['B', 'C'], keadaan }] });
    const langkah = linimasa.tahap[0]!.langkah;
    return { narasi: langkah.map(satu => keTeksBiasa(satu.narasi)).join(' '), papan: keTeksBiasa(langkah[0]!.papan) };
  };

  it.each([
    ['syafii', 'serentak', /wafat bersamaan, jadi tidak saling mewarisi\./],
    ['syafii', 'tidakDiketahui', /Urutan wafat .+ tidak diketahui, jadi tidak saling mewarisi\./],
    ['hanbali', 'tidakDiketahui', /Urutan wafat .+ tidak diketahui\./],
  ] as const)('%s %s: keterangan sekali, tanpa panah di antara keduanya [R13-10][R13-19]', (ruleset, keadaan, kalimat) => {
    const { narasi, papan } = linimasaKelompok(ruleset, keadaan);
    expect(narasi.match(new RegExp(kalimat, 'g'))).toHaveLength(1);
    expect(papan.match(/→/g)).toHaveLength(1);
    expect(papan).toContain(' dan ');
  });
});

describe('tilad–tharif [HNB] di tengah rantai (MG3) [R13-19]', () => {
  const mg3 = () => linimasaDari({ urutanWafat: [{ anggota: ['B', 'C'], keadaan: 'tidakDiketahui' }], dasar: { graf: grafAnakBersaudara,
    tirkah: { kotor: 0n, tajhiz: 0n, hutang: 0n, wasiat: 0n }, pembulatan: { satuan: 1n }, konfigurasi: KONFIGURASI_BAWAAN, ruleset: 'hanbali', versiKb: 'uji' } });

  it('rantai: satu babak per mayit; mas\'alah C = tilad + tharif B', () => {
    const rantai = babakRantai(mg3().hasil);
    expect(rantai.map(babak => [babak.mayit, babak.daftarLangkah.map(langkah => langkah.mayit), babak.gabung?.jamiah])).toEqual(
      [['A', ['A'], undefined], ['B', ['B'], 16n], ['C', ['C', 'B'], 128n]]);
    expect(rantai[2]!.tharif.map(gabung => gabung.jamiah)).toEqual([64n]);
  });

  it('tiap penggabungan tampil sekali, sesudah babak yang menghasilkannya', () => {
    const { linimasa } = mg3();
    expect(linimasa.tahap.filter(tahap => tahap.id === 'menyambung').map(tahap => tahap.langkah.at(-2)!.visual))
      .toEqual([16n, 64n, 128n].map(jamiah => expect.objectContaining(kotakWakil(jamiah))));
    const judul = linimasa.tahap.map(tahap => tahap.judul).join('\n');
    expect(judul).toMatch(/\(mas'alah tilad\)/);
    expect(judul).toMatch(/\(mas'alah tharif\)/);
  });

  it('pembukaan menyebut B sekali', () => {
    const pembukaan = mg3().linimasa.tahap[0]!.langkah[0]!;
    expect(keTeksBiasa(pembukaan.papan).match(/→|dan/g)).toEqual(['→', 'dan']);
  });
});

describe('susunLinimasaMunasakhat', () => {
  for (const [nama, input] of [['M2', M2.input], ['M7', M7.input], ['M8', M8.input], ['M9', M9.input], ['sisa keluar mayit kedua', SISA_KELUAR_MAYIT_KEDUA]] as const) {
    it(`${nama}: pembukaan, babak tiap mayit, penyambungan, hasil akhir`, () => {
      const { hasil, linimasa } = linimasaDari(input);
      expect(linimasa.tahap[0]!.id).toBe('berantai');
      expect(linimasa.tahap.at(-1)!.id).toBe('hasilAkhir');
      expect(linimasa.tabel).toHaveLength(hasil.daftarLangkah.length);
      // Tiap babak punya tahapnya sendiri, berurutan.
      const babak = linimasa.tahap.flatMap(tahap => (tahap.babak === undefined ? [] : [tahap.babak]));
      expect(babak).toEqual([...babak].sort((a, b) => a - b));
      expect(new Set(babak).size).toBe(hasil.daftarLangkah.length);
      expect(linimasa.tahap.filter(tahap => tahap.id === 'menyambung').length).toBe(hasil.daftarLangkah.length - 1);
      // Kotak jami'ah: Σ isi = jumlah × potong, dan kotak hasil akhir berpenyebut jami'ah.
      const kotak = linimasa.tahap.flatMap(tahap => tahap.langkah.flatMap(langkah => (langkah.visual?.jenis === 'kotak' && ['menyambung', 'hasilAkhir'].includes(tahap.id) ? [langkah.visual] : [])));
      const terisi = (satu: (typeof kotak)[number]) => satu.isi.reduce((total, isi) => total + isi.jumlah, 0n);
      // T287: kotak penyambung terisi bertahap (mulai kosong); yang penuh hanya kotak terakhir tiap tahap dan hasil akhir.
      for (const satu of kotak) expect(terisi(satu)).toBeLessThanOrEqual(satu.jumlah * satu.potong);
      for (const tahap of linimasa.tahap.filter(satu => satu.id === 'menyambung')) {
        const visual = tahap.langkah.flatMap(langkah => (langkah.visual?.jenis === 'kotak' ? [langkah.visual] : []));
        expect(terisi(visual[0]!)).toBe(0n);
        expect(terisi(visual.at(-1)!)).toBe(visual.at(-1)!.jumlah * visual.at(-1)!.potong);
      }
      const akhir = linimasa.tahap.at(-1)!.langkah[0]!.visual;
      expect(akhir).toMatchObject({ jenis: 'kotak' });
      if (akhir?.jenis === 'kotak') expect(akhir.jumlah * akhir.potong).toBe(hasil.ikhtishar.jamiah);
      // Setiap id di kotak punya sebutan.
      for (const satu of kotak) for (const isi of satu.isi) expect(linimasa.nama![isi.anggota[0]!], isi.anggota[0]).toBeTruthy();
    });
  }

  it('M2: baris hitung per orang membawa hitungan berlabel (label = orang, isi = rumus)', () => {
    const { linimasa } = linimasaDari(M2.input);
    const hitungan = linimasa.tahap.flatMap(tahap => tahap.langkah).flatMap(langkah => (langkah.hitungan ? [langkah.hitungan] : []));
    expect(hitungan.length).toBeGreaterThan(0);
    expect(hitungan.every(satu => satu.label.length > 0 && satu.isi.length > 0)).toBe(true);
  });
});
