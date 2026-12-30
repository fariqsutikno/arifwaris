import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { MODUL_BERSOAL_HITUNG } from '@waris/content';
import {
  aksiDisarankan, ketersediaanBab, rekapBabDari, syaratNaik, tingkatBab, tingkatOtomatis,
  type HasilKuisSesi, type HasilSoalRingkas, type RekapBab,
} from '../penguasaan/tingkatBab.js';

const SEMUA = ['dasar', 'menengah', 'sulit'] as const;
const kosong: RekapBab = {
  adaSoalHitung: true, tingkatSoal: SEMUA, adaKuis: true, soalSelesai: 0, mandiri: { dasar: 0, menengah: 0, sulit: 0 }, kuisDikerjakan: 0, kuisTerbaik: null,
};
const rekap = (bagian: Partial<Omit<RekapBab, 'mandiri'>> & { mandiri?: Partial<RekapBab['mandiri']> } = {}): RekapBab => {
  const { mandiri, ...lain } = bagian;
  return { ...kosong, ...lain, mandiri: { ...kosong.mandiri, ...mandiri } };
};

describe('tingkatBab: bab dengan soal hitung dan kuis (spec 2.4)', () => {
  it.each<[string, RekapBab, number]>([
    ['belum ada apa pun', rekap(), 0],
    ['satu soal hitung selesai (apa pun hasilnya)', rekap({ soalSelesai: 1 }), 1],
    ['satu kuis bab dikerjakan', rekap({ kuisDikerjakan: 1, kuisTerbaik: 10 }), 1],
    ['dua soal Dasar mandiri belum cukup', rekap({ soalSelesai: 2, mandiri: { dasar: 2 } }), 1],
    ['tiga soal Dasar mandiri = Paham', rekap({ soalSelesai: 3, mandiri: { dasar: 3 } }), 2],
    ['Menengah tanpa Dasar tidak melompat (naik bertingkat)', rekap({ soalSelesai: 5, mandiri: { dasar: 2, menengah: 3 }, kuisTerbaik: 90, kuisDikerjakan: 1 }), 1],
    ['Menengah 3 tetapi kuis 69% = masih Paham', rekap({ soalSelesai: 6, mandiri: { dasar: 3, menengah: 3 }, kuisTerbaik: 69, kuisDikerjakan: 1 }), 2],
    ['Menengah 3 dan kuis 70% = Mahir', rekap({ soalSelesai: 6, mandiri: { dasar: 3, menengah: 3 }, kuisTerbaik: 70, kuisDikerjakan: 1 }), 3],
    ['Sulit 2 tetapi kuis 89% = masih Mahir', rekap({ soalSelesai: 8, mandiri: { dasar: 3, menengah: 3, sulit: 2 }, kuisTerbaik: 89, kuisDikerjakan: 2 }), 3],
    ['Sulit 2 dan kuis 90% = Dikuasai', rekap({ soalSelesai: 8, mandiri: { dasar: 3, menengah: 3, sulit: 2 }, kuisTerbaik: 90, kuisDikerjakan: 2 }), 4],
    ['Sulit 1 saja = Mahir', rekap({ soalSelesai: 7, mandiri: { dasar: 3, menengah: 3, sulit: 1 }, kuisTerbaik: 95, kuisDikerjakan: 1 }), 3],
  ])('%s', (_nama, masukan, harapan) => expect(tingkatBab(masukan)).toBe(harapan));
});

describe('tingkatBab: P1, bab tanpa kuis melewati syarat kuis', () => {
  it('bab hitung tanpa kuis bisa Mahir dan Dikuasai tanpa nilai kuis', () => {
    const tanpaKuis = { adaKuis: false };
    expect(tingkatBab(rekap({ ...tanpaKuis, soalSelesai: 6, mandiri: { dasar: 3, menengah: 3 } }))).toBe(3);
    expect(tingkatBab(rekap({ ...tanpaKuis, soalSelesai: 8, mandiri: { dasar: 3, menengah: 3, sulit: 2 } }))).toBe(4);
  });
  it('baris syarat kuis tidak ditampilkan bila bab belum punya kuis', () => {
    const tanpaKuis = rekap({ adaKuis: false });
    expect(syaratNaik(tanpaKuis, 3).map(syarat => syarat.jenis)).toEqual(['soal']);
    expect(syaratNaik(rekap(), 3).map(syarat => syarat.jenis)).toEqual(['soal', 'nilaiKuis']);
  });
  it('begitu kuis bab ada, syaratnya otomatis berlaku', () => {
    const masukan = rekap({ adaKuis: true, soalSelesai: 6, mandiri: { dasar: 3, menengah: 3 } });
    expect(tingkatBab(masukan)).toBe(2);
  });
});

describe('tingkatBab: bab kuis saja', () => {
  const kuisSaja = (kuisTerbaik: number | null, kuisDikerjakan = kuisTerbaik === null ? 0 : 1) =>
    rekap({ adaSoalHitung: false, kuisTerbaik, kuisDikerjakan });
  it.each<[number | null, number]>([[null, 0], [0, 1], [49, 1], [50, 2], [69, 2], [70, 3], [89, 3], [90, 4], [100, 4]])(
    'nilai terbaik %s → tingkat %i', (nilai, harapan) => expect(tingkatBab(kuisSaja(nilai))).toBe(harapan));
  it('tidak punya syarat soal hitung dan tidak punya tingkat soal berikutnya', () => {
    expect(syaratNaik(kuisSaja(null), 1)).toEqual([{ jenis: 'kuisSekali', nilai: 0, target: 1, aksi: 'kuis' }]);
    expect(tingkatOtomatis(kuisSaja(60))).toBeNull();
    expect(aksiDisarankan(kuisSaja(60))).toBe('kuis');
  });
});

describe('tingkatBab: bab tanpa latihan', () => {
  const tanpa = rekap({ adaSoalHitung: false, adaKuis: false, kuisDikerjakan: 3, kuisTerbaik: 100 });
  it('tingkat 0, tanpa syarat, tanpa aksi', () => {
    expect(tingkatBab(tanpa)).toBe(0);
    expect(syaratNaik(tanpa, 1)).toEqual([]);
    expect(aksiDisarankan(tanpa)).toBeNull();
    expect(tingkatOtomatis(tanpa)).toBeNull();
  });
});

describe('aksiDisarankan dan tingkatOtomatis', () => {
  it('mengikuti syarat pertama yang belum terpenuhi', () => {
    expect(aksiDisarankan(rekap())).toBe('dasar');
    expect(aksiDisarankan(rekap({ soalSelesai: 1 }))).toBe('dasar');
    expect(aksiDisarankan(rekap({ soalSelesai: 3, mandiri: { dasar: 3 } }))).toBe('menengah');
    expect(aksiDisarankan(rekap({ soalSelesai: 6, mandiri: { dasar: 3, menengah: 3 }, kuisTerbaik: 50, kuisDikerjakan: 1 }))).toBe('kuis');
    expect(aksiDisarankan(rekap({ soalSelesai: 6, mandiri: { dasar: 3, menengah: 3 }, kuisTerbaik: 80, kuisDikerjakan: 1 }))).toBe('sulit');
    expect(aksiDisarankan(rekap({ soalSelesai: 8, mandiri: { dasar: 3, menengah: 3, sulit: 2 }, kuisTerbaik: 95, kuisDikerjakan: 1 }))).toBe('sulit');
  });
  it('syarat kuis membuat tingkat soal mengikuti tingkat bab', () => {
    const paham = rekap({ soalSelesai: 6, mandiri: { dasar: 3, menengah: 3 }, kuisTerbaik: 50, kuisDikerjakan: 1 });
    expect(tingkatBab(paham)).toBe(2);
    expect(tingkatOtomatis(paham)).toBe('menengah');
    const mahir = rekap({ soalSelesai: 8, mandiri: { dasar: 3, menengah: 3, sulit: 2 }, kuisTerbaik: 80, kuisDikerjakan: 1 });
    expect(tingkatBab(mahir)).toBe(3);
    expect(tingkatOtomatis(mahir)).toBe('sulit');
  });
});

describe('bab yang tidak punya semua tingkat soal', () => {
  const munasakhat = (bagian: Parameters<typeof rekap>[0] = {}) => rekap({ ...ketersediaanBab(11, true), ...bagian });
  it('munasakhat tanpa Dasar: mulai dari Menengah, bukan soal yang tidak ada', () => {
    expect(tingkatOtomatis(munasakhat())).toBe('menengah');
    expect(aksiDisarankan(munasakhat())).toBe('menengah');
  });
  it('tingkat yang dipakai beberapa langkah: targetnya menumpuk 3, 6, 8', () => {
    const sulitSaja = (sulit: number) => tingkatBab(rekap({ ...ketersediaanBab(13, false), soalSelesai: sulit, mandiri: { sulit } }));
    expect([2, 3, 5, 6, 7, 8].map(sulitSaja)).toEqual([1, 2, 2, 3, 3, 4]);
  });
  it.each(MODUL_BERSOAL_HITUNG.flatMap(modul => [true, false].map(adaKuis => [modul, adaKuis] as const)))(
    'modul %i (kuis: %s): tiap saran ada soalnya, dan mengikutinya sampai Dikuasai', (modul, adaKuis) => {
      let kini = rekap(ketersediaanBab(modul, adaKuis));
      for (let langkah = 0; langkah < 20 && tingkatBab(kini) < 4; langkah++) {
        const aksi = aksiDisarankan(kini)!;
        expect(kini.tingkatSoal).toContain(tingkatOtomatis(kini));
        if (aksi === 'kuis') { kini = { ...kini, kuisDikerjakan: 1, kuisTerbaik: 100 }; continue; }
        expect(kini.tingkatSoal).toContain(aksi);
        kini = { ...kini, soalSelesai: kini.soalSelesai + 1, mandiri: { ...kini.mandiri, [aksi]: kini.mandiri[aksi] + 1 } };
      }
      expect(tingkatBab(kini)).toBe(4);
    });
});

describe('rekapBabDari', () => {
  const ada = { adaSoalHitung: true, tingkatSoal: SEMUA, adaKuis: true };
  const hasil: HasilSoalRingkas[] = [
    { modul: [3], tingkat: 'dasar', predikat: 'mandiri' },
    { modul: [3, 4], tingkat: 'dasar', predikat: 'mandiri' },
    { modul: [3], tingkat: 'dasar', predikat: 'petunjuk' },
    { modul: [3], tingkat: 'menengah', predikat: 'dibuka' },
    { modul: [3], tingkat: 'sulit', predikat: null },
    { modul: [5], tingkat: 'dasar', predikat: 'mandiri' },
  ];
  const kuis: HasilKuisSesi[] = [{ modulTerkunci: 3, persen: 60 }, { modulTerkunci: 3, persen: 80 }, { modulTerkunci: null, persen: 100 }, { modulTerkunci: 4, persen: 90 }];

  it('soal berlabel beberapa modul dihitung di tiap modulnya; belum selesai tidak dihitung', () => {
    expect(rekapBabDari(3, hasil, kuis, ada)).toEqual({ ...ada, soalSelesai: 4, mandiri: { dasar: 2, menengah: 0, sulit: 0 }, kuisDikerjakan: 2, kuisTerbaik: 80 });
    expect(rekapBabDari(4, hasil, kuis, ada)).toMatchObject({ soalSelesai: 1, mandiri: { dasar: 1 }, kuisDikerjakan: 1, kuisTerbaik: 90 });
  });
  it('kuis campuran (tanpa bab terkunci) tidak dihitung', () => {
    expect(rekapBabDari(9, [], [{ modulTerkunci: null, persen: 100 }], ada)).toMatchObject({ kuisDikerjakan: 0, kuisTerbaik: null });
  });
});

describe('tingkatBab: property', () => {
  const tingkatArb = fc.constantFrom(...(['dasar', 'menengah', 'sulit'] as const));
  const hasilArb: fc.Arbitrary<HasilSoalRingkas> = fc.record({
    modul: fc.constant([1]), tingkat: tingkatArb, predikat: fc.constantFrom('mandiri', 'petunjuk', 'dibuka', null),
  }) as fc.Arbitrary<HasilSoalRingkas>;
  const kuisArb: fc.Arbitrary<HasilKuisSesi> = fc.record({ modulTerkunci: fc.constant(1), persen: fc.integer({ min: 0, max: 100 }) });
  const adaArb = fc.record({ adaSoalHitung: fc.boolean(), adaKuis: fc.boolean() });
  const hitung = (hasil: HasilSoalRingkas[], kuis: HasilKuisSesi[], ada: { adaSoalHitung: boolean; adaKuis: boolean }) => tingkatBab(rekapBabDari(1, hasil, kuis, { ...ada, tingkatSoal: SEMUA }));

  it('menambah kejadian tidak pernah menurunkan tingkat', () => {
    fc.assert(fc.property(fc.array(hasilArb, { maxLength: 30 }), fc.array(kuisArb, { maxLength: 6 }), adaArb, hasilArb, kuisArb, (hasil, kuis, ada, soalBaru, kuisBaru) => {
      const sebelum = hitung(hasil, kuis, ada);
      return hitung([...hasil, soalBaru], kuis, ada) >= sebelum && hitung(hasil, [...kuis, kuisBaru], ada) >= sebelum;
    }));
  });

  it('menambah soal "dibuka" tidak pernah menaikkan tingkat selain dari Belum mulai ke Dicoba', () => {
    fc.assert(fc.property(fc.array(hasilArb, { maxLength: 30 }), fc.array(kuisArb, { maxLength: 6 }), adaArb, tingkatArb, (hasil, kuis, ada, tingkat) => {
      const sebelum = hitung(hasil, kuis, ada);
      const sesudah = hitung([...hasil, { modul: [1], tingkat, predikat: 'dibuka' }], kuis, ada);
      return sebelum === 0 ? sesudah <= 1 : sesudah === sebelum;
    }));
  });

  it('tingkat selalu bilangan bulat 0..4', () => {
    fc.assert(fc.property(fc.array(hasilArb, { maxLength: 40 }), fc.array(kuisArb, { maxLength: 6 }), adaArb, (hasil, kuis, ada) => {
      const tingkat = hitung(hasil, kuis, ada);
      return Number.isInteger(tingkat) && tingkat >= 0 && tingkat <= 4;
    }));
  });
});
