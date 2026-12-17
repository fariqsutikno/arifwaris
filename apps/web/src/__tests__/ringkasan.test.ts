import { describe, expect, it } from 'vitest';
import type { KunciAhliWaris } from '@waris/engine';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru, type Kasus } from '../kasus';
import { jalankan } from '@waris/latihan';
import { adaTidakPas, pecahanTeks, persenTeks, ringkas, teksKelompok } from '../hasil/ringkasan';

const buat = (kunci: KunciAhliWaris[], tirkah: Kasus['tirkah']): Kasus => {
  const kasus = kasusBaru('L');
  return { ...kasus, tirkah, graf: kunci.reduce((graf, k) => tambahAhliWaris(graf, 'PEWARIS', k), kasus.graf) };
};
// Kasus prototipe (angka sudah dicek lewat engine): harta 110 jt − 2 − 3 − 5 = 100 jt.
const prototipe = () => buat(['ISTRI', 'IBU', 'AYAH', 'ANAK_LK', 'ANAK_PR', 'SAUDARA_KANDUNG'],
  { kotor: 110_000_000n, tajhiz: 2_000_000n, hutang: 3_000_000n, wasiat: 5_000_000n });

describe('ringkas', () => {
  const kasus = prototipe();
  const hasil = ringkas(kasus, jalankan(kasus));

  it('urutan baku HSL-192: pasangan, keturunan, orang tua, saudara', () => {
    expect(hasil.penerima.map(orang => orang.kunci)).toEqual(['ISTRI', 'ANAK_LK', 'ANAK_PR', 'AYAH', 'IBU']);
  });

  it('penerima dengan saham dari tashih 72 dan nominal engine', () => {
    expect(hasil.penyebut).toBe(72n);
    const ibu = hasil.penerima.find(orang => orang.kunci === 'IBU')!;
    expect(ibu).toMatchObject({ saham: 12n, nominal: 16_666_666n, kelompok: 'leluhur', nama: 'Ibu' });
    expect(hasil.penerima.map(orang => orang.saham).reduce((a, b) => a + b, 0n)).toBe(72n);
  });

  it('yang terhalang beserta penghalangnya', () => {
    expect(hasil.terhalang).toHaveLength(1);
    expect(hasil.terhalang[0]!.alasan).toMatch(/Anak laki-laki/);
    expect(hasil.terhalang[0]!.alasan).toMatch(/Ayah/);
  });

  it('rincian harta dari jejak TIRKAH', () => {
    expect(hasil.tirkah).toMatchObject({ kotor: 110_000_000n, wasiatDipakai: 5_000_000n, bersih: 100_000_000n });
  });

  it('tentang kasus: kelas, asal masalah dan nisbahnya, tashih', () => {
    expect(hasil.tentang.kelas).toBe('adilah');
    expect(hasil.tentang.ashl).toMatchObject({ nilai: 24n, hubungan: 'tawafuq' });
    expect(hasil.tentang.tashih).toMatchObject({ dari: 24n, jadi: 72n, hubungan: 'tabayun' });
  });
});

it('pecahan dua bentuk dan persen', () => {
  expect(pecahanTeks(12n, 72n, 'sederhana')).toBe('1/6');
  expect(pecahanTeks(12n, 72n, 'sama')).toBe('12/72');
  expect(persenTeks(12n, 72n)).toBe('16,67%');
  expect(persenTeks(9n, 72n)).toBe('12,5%');
});

it('ada tidak pas: hanya bila pembagian dengan pembulatan Rp 1 menyisakan sisa', () => {
  expect(adaTidakPas(prototipe())).toBe(true);
  expect(adaTidakPas(buat(['ISTRI', 'ANAK_LK', 'ANAK_PR'], { kotor: 24_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n }))).toBe(false);
  // Angka tidak kelipatan ribuan tapi habis dibagi tanpa sisa: tidak perlu ditawari pembulatan.
  expect(adaTidakPas(buat(['ISTRI', 'ANAK_LK'], { kotor: 8_000_008n, tajhiz: 0n, hutang: 0n, wasiat: 0n }))).toBe(false);
});

describe('label bagian gabungan dan yang tidak kebagian (HSL-005, HSL-006)', () => {
  const HARTA = { kotor: 27_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n };
  const dari = (jenisKelamin: 'L' | 'P', kunci: KunciAhliWaris[]) => {
    const dasar = kasusBaru(jenisKelamin);
    const kasus = { ...dasar, tirkah: HARTA, graf: kunci.reduce((graf, k) => tambahAhliWaris(graf, 'PEWARIS', k), dasar.graf) };
    return ringkas(kasus, jalankan(kasus));
  };

  it('akdariyyah: kakek dan saudari berbagi bagian gabungan, bukan "bagian tertentu 2/3" masing-masing', () => {
    const { penerima } = dari('P', ['SUAMI', 'IBU', 'KAKEK', 'SAUDARI_KANDUNG']);
    expect(penerima.find(orang => orang.kunci === 'KAKEK')!.keterangan).toMatch(/^Bagian gabungan 2\/3, dibagi dengan /);
    expect(penerima.find(orang => orang.kunci === 'SAUDARI_KANDUNG')!.keterangan).toMatch(/^Bagian gabungan 2\/3, dibagi dengan Kakek/);
  });

  it('jadd wal ikhwah (tsulutsul baqi): kakek ditulis sepertiga sisa, bukan "bagian tertentu 1/4"', () => {
    const { penerima } = dari('L', ['ISTRI', 'KAKEK', 'SAUDARA_KANDUNG', 'SAUDARA_KANDUNG', 'SAUDARA_KANDUNG']);
    const kakek = penerima.find(orang => orang.kunci === 'KAKEK')!;
    expect(kakek.keterangan).toBe('Sepertiga dari sisa, yaitu 1/4 dari seluruh harta');
  });

  it("qarib masy'um: saudara sebapak yang kebagian 0 bukan penerima, masuk daftar tidak mendapat bagian", () => {
    const { penerima, terhalang } = dari('P', ['SUAMI', 'IBU', 'SAUDARI_KANDUNG', 'SAUDARA_SEBAPAK', 'SAUDARI_SEBAPAK']);
    expect(penerima.map(orang => orang.kunci)).not.toContain('SAUDARA_SEBAPAK');
    expect(penerima.every(orang => orang.saham > 0n)).toBe(true);
    expect(terhalang.filter(orang => orang.kunci === 'SAUDARA_SEBAPAK' || orang.kunci === 'SAUDARI_SEBAPAK')).toHaveLength(2);
  });
});

describe('teksKelompok (HSL-176)', () => {
  it('paman tidak berlabel "saudara"; saudara tetap', () => {
    expect(teksKelompok('saudara', 'PAMAN_KANDUNG')).not.toBe(teksKelompok('saudara'));
    expect(teksKelompok('saudara', 'SAUDARA_KANDUNG')).toBe(teksKelompok('saudara'));
  });
});

describe('terhalang pada kasus mafqud (T283)', () => {
  it('anak mafqud bukan penghalang: yang menghalangi hanya anak yang pasti hidup', () => {
    const dasar = buat(['ISTRI', 'ANAK_LK', 'ANAK_LK', 'SAUDARI_SEIBU'], { kotor: 100_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n });
    const [idMafqud] = Object.values(dasar.graf.orang).filter(orang => orang.idAyah === 'PEWARIS' && orang.jenisKelamin === 'L').map(orang => orang.id);
    const kasus = { ...dasar, graf: { ...dasar.graf, orang: { ...dasar.graf.orang, [idMafqud!]: { ...dasar.graf.orang[idMafqud!]!, nama: 'Si Hilang', statusHidup: 'mafqud' as const } } } };
    const saudari = ringkas(kasus, jalankan(kasus)).terhalang.find(orang => orang.kunci === 'SAUDARI_SEIBU');
    expect(saudari).toBeDefined();
    expect(saudari!.alasan).not.toMatch(/Si Hilang/);
  });
});
