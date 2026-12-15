// Linimasa dzawil arham: tidak melempar untuk semua fixture, pola tanya → dasar → tanzil → bagi → turun → hasil.
import { hitungDzawilArham } from '@waris/engine';
import { describe, expect, it } from 'vitest';
import { DZAWIL_ARHAM_FIXTURES } from '../../../engine/src/__tests__/fixtures/dzawilArham.js';
import { susunLinimasa } from '../linimasa.js';
import { keTeksBiasa } from '../segments.js';
import { kamusSnapshot } from './kamus.js';

function linimasaDari(id: string) {
  const { input } = DZAWIL_ARHAM_FIXTURES.find(fixture => fixture.id === id)!;
  const hasil = hitungDzawilArham(input);
  if (hasil.status !== 'OK') throw new Error(hasil.status);
  return susunLinimasa(hasil, input.graf, { kamus: kamusSnapshot });
}

describe('linimasa dzawil arham', () => {
  it('semua fixture OK: tahap dzawilArham dibuka pertanyaan lalu dasar, ditutup tahap hasil beringkasan', () => {
    let jumlah = 0;
    for (const fixture of DZAWIL_ARHAM_FIXTURES) {
      const hasil = hitungDzawilArham(fixture.input);
      if (hasil.status !== 'OK') continue;
      jumlah++;
      const linimasa = susunLinimasa(hasil, fixture.input.graf, { kamus: kamusSnapshot });
      const tahap = linimasa.tahap.find(satu => satu.id === 'dzawilArham')!;
      expect(tahap, fixture.id).toBeDefined();
      expect(tahap.langkah[0]!.jenis, fixture.id).toBe('tanya');
      expect(tahap.langkah.some(langkah => langkah.jenis === 'dasar'), fixture.id).toBe(true);
      expect(linimasa.tahap.at(-1)!.id, fixture.id).toBe('hasil');
      expect(linimasa.tabel).toEqual([]);
    }
    expect(jumlah).toBeGreaterThan(5);
  });

  it('DA-01: pohon tampil di tahap dzawil arham dan di hasil, langkah tanzil menyorot kerabat dan perantara (HSL-169)', () => {
    const linimasa = linimasaDari('DA-01');
    const arham = linimasa.tahap.find(satu => satu.id === 'dzawilArham')!;
    expect(arham.langkah[0]!.visual?.jenis).toBe('pohon');
    const menyorot = arham.langkah.filter(langkah => langkah.visual?.jenis === 'pohon' && Object.keys(langkah.visual.sorot).length === 2);
    expect(menyorot.length).toBeGreaterThan(0);
    expect(linimasa.tahap.find(satu => satu.id === 'hasil')!.langkah[0]!.visual?.jenis).toBe('pohon');
  });

  it('DA-01 (khalah dan \'ammah): tanzil, bagi di antara perantara, lalu diturunkan', () => {
    const tahap = linimasaDari('DA-01').tahap.find(satu => satu.id === 'dzawilArham')!;
    const teks = tahap.langkah.map(langkah => keTeksBiasa(langkah.narasi)).join(' ');
    expect(teks).toContain('ditempatkan sebagai ibu (naik 1 tingkat)');
    expect(teks).toContain('Harta dibagi 3 potong, sesuai bagian tiap perantara menurut aturan ahli waris biasa: ibu 1 dan ayah 2');
    expect(teks).toContain('Bagian ayah, 2 dari 3, diteruskan kepada kerabat kedua');
    expect(teks).toContain('kerabat yang bukan penerima bagian pasti');
    expect(tahap.langkah.map(langkah => langkah.jenis)).toContain('jembatan');
  });
});

describe('gabung pasangan dua langkah (HSL-161, KB 14.9)', () => {
  const teksArham = (id: string) => linimasaDari(id).tahap.find(satu => satu.id === 'dzawilArham')!.langkah.map(langkah => keTeksBiasa(langkah.narasi)).join(' ');

  it('DA-09 istri + anak saudari: fardh penuh dari 4 bagian, lalu sisa 3 untuk dzawil arham; 1 + 3 = 4', () => {
    const teks = teksArham('DA-09');
    expect(teks).toContain('mendapat 1/4 penuh dari 4 bagian, tanpa dikurangi.');
    expect(teks).toContain('3 bagian sisanya untuk dzawil arham; 1 + 3 = 4.');
  });

  it('DA-08 suami: 1/2 penuh dari 2 bagian', () => {
    expect(teksArham('DA-08')).toMatch(/mendapat 1\/2 penuh dari 2 bagian/);
  });

  it('DA-10 empat istri (tashih zaujiyyah): tetap kalimat perbandingan lama, tanpa klaim 1/4 penuh', () => {
    expect(teksArham('DA-10')).not.toContain('penuh dari');
    expect(teksArham('DA-10')).toContain('sehingga pembaginya menjadi 16.');
  });
});
