// Skrip belajar kasus biasa: pola tanya → dasar → keluarga → logika → hitung → jembatan, kalimat pendek, angka sama dengan tabel engine.
import { hitung, type Ruleset } from '@waris/engine';
import { describe, expect, it } from 'vitest';
import { KASUS_KAKEK } from './kasusKakek.js';
import { KASUS_MADZHAB } from '../../../engine/src/__tests__/fixtures/madzhab.js';
import { BAB16_FIXTURES, input as inputBab16, p as orangBab16, case01, case05, case03, case08, case09, case10, case12, case13, case14, case23, caseNeg1, caseNeg2, caseNominal } from '../../../engine/src/__tests__/fixtures/bab16.js';
import { susunLinimasa, type Langkah } from '../linimasa.js';
import { keTeksBiasa } from '../segments.js';
import { kamusSnapshot } from './kamus.js';

// Templat sendiri ≤ ±30 kata; sisanya ruang untuk sebutan peran bertingkat yang panjang ("anak laki-laki dari cucu laki-laki dari anak laki-laki").
const BATAS_KATA_NARASI = 55;

function langkahDari(fixture: typeof case01, idTahap: string): Langkah[] {
  const hasil = hitung(fixture.input);
  if (hasil.status !== 'OK') throw new Error('kasus tidak OK');
  return susunLinimasa(hasil, fixture.input.graf, { kamus: kamusSnapshot }).tahap.find(tahap => tahap.id === idTahap)?.langkah ?? [];
}
const jenisDari = (daftar: Langkah[]) => daftar.map(satu => satu.jenis);
const teksNarasi = (satu: Langkah) => keTeksBiasa(satu.narasi);

describe('skrip harta: potongan melebihi harta (LAB-052, LAB-053)', () => {
  const dengan = (tirkah: { kotor: bigint; tajhiz: bigint; hutang: bigint; wasiat: bigint }) => ({ ...caseNominal, input: { ...caseNominal.input, tirkah } });
  const JUTA = 1_000_000n;

  it('LAB-052: pengurangan memakai nilai terbayar, tanpa sisa negatif, lalu kalimat harta habis', () => {
    const teks = langkahDari(dengan({ kotor: 100n * JUTA, tajhiz: 60n * JUTA, hutang: 50n * JUTA, wasiat: 0n }), 'harta').map(teksNarasi).join('\n');
    expect(teks).not.toContain('−');
    expect(teks).toContain('Harta Rp 40.000.000 dikurangi utang Rp 40.000.000, tersisa Rp 0.');
    expect(teks).toContain('Harta habis untuk biaya jenazah dan utang, jadi tidak ada wasiat dan pembagian waris.');
  });

  it('LAB-053: wasiat di atas sisa disebut tak terpenuhi', () => {
    const teks = langkahDari(dengan({ kotor: 100n * JUTA, tajhiz: 0n, hutang: 0n, wasiat: 200n * JUTA }), 'harta').map(teksNarasi).join('\n');
    expect(teks).toContain('Bagian wasiat di atas Rp 100.000.000 tidak bisa dipenuhi dari tirkah.');
  });
});

describe('skrip hasil: keluarga besar (HSL-113)', () => {
  it('orang bersaham sama (≥5) disebut sekali dengan "masing-masing"; di bawah itu tetap satu per satu', () => {
    const anak = (jumlah: number) => {
      const daftar = Array.from({ length: jumlah }, (_, urut) => orangBab16(`S${urut}`, 'L', { idAyah: 'D' }));
      const graf = { idPewaris: 'D', orang: { D: orangBab16('D', 'L', { statusHidup: 'wafat' }), ...Object.fromEntries(daftar.map(orang => [orang.id, orang])) }, pernikahan: [] };
      const hasil = hitung(inputBab16(graf));
      if (hasil.status !== 'OK') throw new Error('kasus tidak OK');
      return susunLinimasa(hasil, graf, { kamus: kamusSnapshot });
    };
    const ringkas = (jumlah: number) => anak(jumlah).tahap.find(tahap => tahap.id === 'hasil')!.langkah.at(-1)!;
    expect(teksNarasi(ringkas(6))).toMatch(/masing-masing 1\/6/);
    expect(teksNarasi(ringkas(3))).not.toMatch(/masing-masing/);
  });
});

describe('skrip belajar kasus biasa', () => {
  it('C16-01: tiap tahap berpola pertanyaan, dasar, keluarga, logika, hitungan, jembatan', () => {
    expect(jenisDari(langkahDari(case01, 'ahliWaris'))).toEqual(['peta', 'tanya', 'keluarga', 'jembatan']);
    expect(jenisDari(langkahDari(case01, 'bagian'))).toEqual(['dasar', 'dasar', 'keluarga', 'keluarga', 'jembatan']);
    expect(jenisDari(langkahDari(case01, 'ashl'))).toEqual(['logika', 'hitung', 'hitung', 'hitung']);
    expect(jenisDari(langkahDari(case01, 'penyesuaian'))).toEqual(['tanya', 'hitung']);
    expect(jenisDari(langkahDari(case01, 'tashih'))).toEqual(['tanya', 'keluarga', 'keluarga', 'logika', 'logika', 'logika', 'logika', 'hitung', 'hitung', 'jembatan']);
    expect(jenisDari(langkahDari(case01, 'hasil'))).toEqual(['hitung', 'hitung', 'hitung', 'ringkas']);
  });

  it('C16-01: baris hitung berlabel: ashl, jumlah, tashih, cek', () => {
    const hitungan = (idTahap: string) => langkahDari(case01, idTahap).flatMap(satu => (satu.hitungan ? [[satu.hitungan.label, satu.hitungan.isi].map(daftar => daftar.map(potongan => potongan.teks).join(''))] : []));
    expect(hitungan('ashl')).toEqual([['Istri', '8 × 1/8 = 8 ÷ 8 = 1'], ['Anak laki-laki dan anak perempuan', '8 − 1 = 7'], ['Ashl', '8']]);
    expect(hitungan('tashih')).toContainEqual(['Tashih', '8 × 3 = 24']);
    expect(hitungan('tashih')).toContainEqual(['Cek', '3 + 14 + 7 = 24']);
    expect(hitungan('ahliWaris')).toEqual([['Mewarisi', 'istri, anak laki-laki, dan anak perempuan']]);
  });

  it('C16-01: tashih bertanya dengan angka kasus, dan alasan semua kotak dipotong disebut', () => {
    const [tanya] = langkahDari(case01, 'tashih');
    expect(teksNarasi(tanya!)).toBe('Anak laki-laki dan anak perempuan mendapat 7 kotak bersama, laki-laki dua kali perempuan. Bisakah 7 dibagi seperti itu tanpa pecahan?');
    expect(langkahDari(case01, 'tashih').map(teksNarasi).join(' ')).toContain('Semua kotak ikut dipotong, bukan hanya kotak yang tidak habis dibagi');
  });

  it('C16-12: nilai tetap ditunjukkan untuk setiap kelompok yang kotaknya ikut dipotong', () => {
    const baris = langkahDari(case12, 'tashih').filter(satu => teksNarasi(satu).includes('kotaknya tetap'));
    expect(baris.length).toBe(2);
    expect(baris.every(satu => satu.hitungan !== undefined)).toBe(true);
  });

  it('C16-01: angka tashih sama dengan tabel (21 potong, 14 dan 7, jumlah 24)', () => {
    const teks = langkahDari(case01, 'tashih').map(teksNarasi).join(' ');
    expect(teks).toContain('8 × 3 = 24 potong');
    expect(teks).toContain('anak laki-laki: 14 potong dan anak perempuan: 7 potong');
    expect(teks).toContain('Jumlahnya 24');
  });

  it("C16-05 ('aul): jembatan penyebut beda, lalu tahap 'aul: pertanyaan, alasan bersama, potong ulang, contoh", () => {
    expect(teksNarasi(langkahDari(case05, 'bagian').at(-1)!)).toContain('belum bisa dijumlahkan');
    expect(jenisDari(langkahDari(case05, 'penyesuaian'))).toEqual(['tanya', 'hitung', 'tanya', 'logika', 'logika', 'logika', 'hitung', 'hitung', 'hitung']);
    expect(langkahDari(case05, 'penyesuaian').map(teksNarasi).join(' ')).toContain('7 kotak');
    expect(jenisDari(langkahDari(case05, 'tashih'))).toEqual(['hitung', 'jembatan']); // HSL-119: satu kelompok pas = satu langkah
  });

  it('C16-09 (radd tanpa pasangan): sisa ditanyakan, dasar radd, lalu dipotong ulang', () => {
    expect(jenisDari(langkahDari(case09, 'penyesuaian'))).toEqual(['tanya', 'hitung', 'tanya', 'dasar', 'dasar', 'keluarga', 'logika', 'hitung', 'hitung', 'hitung']);
    expect(teksNarasi(langkahDari(case09, 'penyesuaian').at(-1)!)).toContain('dari 4 kotak');
    // T198a: [SYF] menyebut alasan radd (baitul mal tidak berjalan sesuai syariat) [R09-8].
    expect(teksNarasi(langkahDari(case09, 'penyesuaian')[4]!)).toContain('baitul mal');
  });

  it("papan 'tanpa mu'ashshib' menyebut kata tanpa, bukan istilah telanjang yang tampak seperti ada mu'ashshib (HSL-103)", () => {
    const papan = langkahDari(case09, 'bagian').map(satu => keTeksBiasa(satu.papan));
    expect(papan.some(teks => teks.includes("tanpa mu'ashshib"))).toBe(true);
    expect(papan.some(teks => /· mu'ashshib/.test(teks))).toBe(false);
  });

  it('C16-10 (radd dengan pasangan): pasangan dikunci, sisa dibagi, hasil 16 potong', () => {
    const teks = langkahDari(case10, 'penyesuaian').map(teksNarasi).join(' ');
    expect(teks).toContain('tidak ikut radd');
    expect(teks).toContain('harta menjadi 16 potong');
    expect(teks).toContain('dari 16 kotak');
  });

  it('harta dengan potongan: tanya, dasar, pengurangan berurutan, hasil bersih', () => {
    const harta = langkahDari(caseNominal, 'harta');
    expect(jenisDari(harta)).toEqual(['peta', 'tanya', 'dasar', 'hitung', 'hitung', 'keluarga', 'hitung', 'hitung', 'jembatan']);
    const teks = harta.map(teksNarasi).join(' ');
    expect(teks).toContain('Harta Rp 150.000.000 dikurangi biaya jenazah Rp 5.000.000, tersisa Rp 145.000.000');
    expect(teks).toContain('melebihi batas 1/3');
    expect(teks).toContain('Jadi yang dibagi kepada ahli waris: Rp 80.000.000');
  });

  it('C16-23 (tashih dua kelompok): pengali bersama dicari, tiap kelompok dibagi', () => {
    const teks = langkahDari(case23, 'tashih').map(teksNarasi).join(' ');
    expect(teks).toContain('pengali bersama');
    expect(teks).toContain('habis dibagi');
  });

  it("C16-03 ('Umariyyatain): dasar kasus khusus, 1/3 sisa, dan ayah mengambil sisa karena TIDAK ada yang lebih dekat", () => {
    const bagian = langkahDari(case03, 'bagian');
    const teks = bagian.map(teksNarasi).join(' ');
    expect(teks).toContain("Ini disebut al-'Umariyyatain");
    expect(teks).toContain('Setelah istri mengambil 1/4, ibu mendapat 1/3 dari sisa itu, yaitu 1/4 dari seluruh harta');
    expect(teks).toContain('karena tidak ada anak laki-laki atau cucu laki-laki dari anak laki-laki');
    expect(bagian.every(satu => satu.jenis)).toBe(true);
  });

  it('C16-13 (musyarrakah): ibu turun karena dua saudara, lalu dasar musyarrakah dan bagian rata', () => {
    const teks = langkahDari(case13, 'bagian').map(teksNarasi).join(' ');
    expect(teks).toContain('punya dua saudara atau lebih');
    expect(teks).toContain('Ini disebut al-Musyarrakah');
    expect(teks).toContain('sama rata per orang');
    expect(teks).toContain('tanpa aturan ini saudara kandung tidak mendapat apa-apa'); // HSL-104
  });

  it('C16-12 (akdariyyah): dasar kasus khusus, kakek 1/6, saudari 1/2, gabungan dibagi 2 : 1', () => {
    const bagian = langkahDari(case12, 'bagian');
    const teks = bagian.map(teksNarasi).join(' ');
    expect(teks).toContain("Ini disebut al-Akdariyyah");
    expect(teks).toContain('Kakek diberi 1/6.');
    expect(teks).toContain('1/6 + 1/2 = 2/3');
    expect(teks).toContain('dua kali bagian saudari');
    expect(teks).toContain('tetapi ia juga tidak boleh gugur'); // HSL-104
    expect(bagian.every(satu => satu.jenis)).toBe(true);
  });

  it('C16-14 (kakek bersama saudara): dasar pilihan terbaik, pilihan dengan nilainya, yang terbesar dipilih', () => {
    const teks = langkahDari(case14, 'bagian').map(teksNarasi).join(' ');
    expect(teks).toContain('paling menguntungkannya');
    expect(teks).toContain('(muqasamah) = 3/16');
    expect(teks).toContain('Pilihan terbesarnya sepertiga sisa, yaitu 1/4');
    expect(teks).toContain('karena tidak ada anak laki-laki');
  });

  it("C16-08 (takmilah dan ma'a al-ghair): dasar pelengkap 2/3 dan saudari mengambil sisa", () => {
    const bagian = langkahDari(case08, 'bagian');
    const teks = bagian.map(teksNarasi).join(' ');
    expect(teks).toContain('sebagai pelengkap, supaya bagian mereka genap 2/3');
    expect(teks).toContain('mengambil sisa harta setelah bagian pasti dibagikan');
    expect(bagian.every(satu => satu.jenis)).toBe(true);
  });

  it('C16-23: nenek tanpa ibu punya dasar 1/6 dan alasan "tidak ada ibu"', () => {
    const teks = langkahDari(case23, 'bagian').map(teksNarasi).join(' ');
    expect(teks).toContain('Nenek mendapat 1/6 bila tidak ada ibu');
    expect(teks).toContain('tidak ada ibu, jadi');
  });

  it('mani\': pembunuh dan beda agama dijelaskan, lalu tinggal yang mewarisi', () => {
    for (const fixture of [caseNeg1, caseNeg2]) {
      const ahliWaris = langkahDari(fixture, 'ahliWaris');
      const teks = ahliWaris.map(teksNarasi).join(' ');
      expect(teks, fixture.id).toMatch(/membunuh|berbeda agama dengan/);
      expect(teks, fixture.id).toContain('jadi tidak mendapat warisan');
      expect(ahliWaris.every(satu => satu.jenis), fixture.id).toBe(true);
    }
  });

  it('khilaf madzhab: kalimat "Menurut madzhab …" masuk tahap siapa mewarisi, semua kasus overlay tidak melempar', () => {
    let jumlahKhilaf = 0;
    for (const kasus of KASUS_MADZHAB) {
      for (const ruleset of Object.keys(kasus.harapan) as Ruleset[]) {
        const masukan = { ...inputBab16(kasus.graf), ruleset };
        const hasil = hitung(masukan);
        if (hasil.status !== 'OK') continue;
        const linimasa = susunLinimasa(hasil, masukan.graf, { kamus: kamusSnapshot });
        if (!hasil.jejak.some(satu => satu.jenis === 'KHILAF_MADZHAB')) continue;
        jumlahKhilaf++;
        const teks = linimasa.tahap.find(tahap => tahap.id === 'ahliWaris')!.langkah.map(teksNarasi).join(' ');
        expect(teks, `${kasus.id} ${ruleset}`).toContain('Menurut madzhab');
      }
    }
    expect(jumlahKhilaf).toBeGreaterThan(0);
  });

  it('T032: musyarrakah [HNB] menambah kalimat pembanding K07-1 dan mencatat saudara kandung tanpa bagian', () => {
    const kasus = KASUS_MADZHAB.find(satu => satu.id === 'MZ8')!;
    const masukan = { ...inputBab16(kasus.graf), ruleset: 'hanbali' as const };
    const hasil = hitung(masukan);
    if (hasil.status !== 'OK') throw new Error('kasus tidak OK');
    const teks = susunLinimasa(hasil, masukan.graf, { kamus: kamusSnapshot }).tahap.find(tahap => tahap.id === 'ahliWaris')!.langkah.map(teksNarasi).join(' ');
    expect(teks).toContain("Menurut madzhab Syafi'i dan Maliki, saudara kandung digabung dengan saudara seibu dalam sepertiga (musyarrakah).");
    expect(teks).toContain('tidak terhalang, tetapi tidak mendapat bagian karena harta habis dibagi kepada ashabul furudh.');
  });

  it('hanya suami yang mewarisi: sisa keluar dijelaskan, bukan di-radd', () => {
    const graf = { idPewaris: 'D', orang: { D: orangBab16('D', 'P', { statusHidup: 'wafat' }), H1: orangBab16('H1', 'L') }, pernikahan: [{ idSuami: 'H1', idIstri: 'D', status: 'utuh' as const }] };
    const hasil = hitung(inputBab16(graf));
    if (hasil.status !== 'OK') throw new Error('kasus tidak OK');
    const linimasa = susunLinimasa(hasil, graf, { kamus: kamusSnapshot });
    const penyesuaian = linimasa.tahap.find(tahap => tahap.id === 'penyesuaian')!.langkah;
    expect(jenisDari(penyesuaian)).toEqual(['tanya', 'hitung', 'tanya', 'dasar', 'keluarga', 'hitung']);
    expect(penyesuaian.map(teksNarasi).join(' ')).toContain('suami atau istri tidak menerima radd');
    expect(linimasa.tahap.find(tahap => tahap.id === 'hasil')!.langkah.map(teksNarasi).join(' ')).toContain('Sisa: 1 bagian (1/2)');
  });

  it("tiga jalur kakek: muqasamah dengan arti, sisa sedikit (saudara tidak mendapat), mu'addah (sebapak dikembalikan)", () => {
    const teksKasus = (id: string) => {
      const kasus = KASUS_KAKEK.find(satu => satu.id === id)!;
      const hasil = hitung(kasus.input);
      if (hasil.status !== 'OK') throw new Error(hasil.status);
      const bagian = susunLinimasa(hasil, kasus.input.graf, { kamus: kamusSnapshot }).tahap.find(tahap => tahap.id === 'bagian')!.langkah;
      expect(bagian.every(satu => satu.jenis), id).toBe(true);
      return bagian.map(teksNarasi).join(' ');
    };
    const muqasamah = teksKasus('KK-1');
    expect(muqasamah).toContain('Muqasamah artinya kakek dihitung seperti satu saudara laki-laki');
    expect(muqasamah).toContain('(muqasamah) = 1/2');
    const sisaSedikit = teksKasus('KK-2');
    expect(sisaSedikit).toContain('sisa harta tinggal 1/6');
    expect(sisaSedikit).toContain('Sisa harta sudah habis, jadi saudara laki-laki kandung tidak mendapat bagian');
    expect(sisaSedikit).not.toContain('mengambil seluruh sisa');
    const muaddah = teksKasus('KK-3');
    expect(muaddah).toContain("Ini disebut al-Mu'addah");
    expect(muaddah).toContain('Saudara laki-laki kandung mengambil sisa harta, sedangkan saudara laki-laki sebapak tidak mendapat bagian');
  });

  it('kakek + saudari saja + anak pr: pilihan kakek tetap dijelaskan, saudari berbagi rata, sisa tidak pernah negatif', () => {
    const teksBagian = (id: string) => {
      const { graf } = KASUS_MADZHAB.find(satu => satu.id === id)!;
      const hasil = hitung(inputBab16(graf));
      if (hasil.status !== 'OK') throw new Error(hasil.status);
      return susunLinimasa(hasil, graf, { kamus: kamusSnapshot }).tahap.find(tahap => tahap.id === 'bagian')!.langkah.map(teksNarasi).join(' ');
    };
    const muqasamah = teksBagian('MZ12');
    expect(muqasamah).toContain('(muqasamah) = 1/3');
    expect(muqasamah).toContain('Muqasamah artinya kakek dihitung seperti satu saudara laki-laki');
    const limaSaudari = teksBagian('MZ15');
    expect(limaSaudari).toContain('dibagi sama rata');
    expect(limaSaudari).not.toContain('Laki-laki mendapat dua kali');
    expect(teksBagian('MZ16')).not.toContain('-1/12');
  });

  it('semua ahli waris ashabah (KK-4): harta dipotong menurut jatah, tanpa pecahan untuk disamakan', () => {
    const kasus = KASUS_KAKEK.find(satu => satu.id === 'KK-4')!;
    const hasil = hitung(kasus.input);
    if (hasil.status !== 'OK') throw new Error(hasil.status);
    const ashl = susunLinimasa(hasil, kasus.input.graf, { kamus: kamusSnapshot }).tahap.find(tahap => tahap.id === 'ashl')!.langkah;
    expect(jenisDari(ashl)).toEqual(['logika', 'hitung', 'hitung']);
    const teks = ashl.map(teksNarasi).join(' ');
    expect(teks).toContain('laki-laki 2, perempuan 1');
    expect(teks).toContain('Totalnya 5 jatah');
    expect(teks).toContain('Angka 5 ini disebut ashl (asal masalah)');
  });

  it('kasus bernominal: ada langkah rupiah per orang dan pembukanya menyebut rupiah', () => {
    const hasil = langkahDari(caseNominal, 'hasil');
    expect(hasil.some(satu => teksNarasi(satu).includes('potong, jadi Rp'))).toBe(true);
    expect(teksNarasi(langkahDari(caseNominal, 'harta')[0]!)).toContain('tiga hal');
  });

  it('semua kasus bab 16: tiap langkah berskrip pendek, bertanya hanya dengan tanda tanya, papan terisi', () => {
    for (const fixture of BAB16_FIXTURES) {
      const hasil = hitung(fixture.input);
      if (hasil.status !== 'OK' || hasil.tabel.baris.length === 0) continue;
      const linimasa = susunLinimasa(hasil, fixture.input.graf, { kamus: kamusSnapshot });
      for (const satu of linimasa.tahap.flatMap(tahap => tahap.langkah).filter(langkahIni => langkahIni.jenis)) {
        const narasi = teksNarasi(satu);
        expect(narasi.split(/\s+/).length, `${fixture.id}: ${narasi}`).toBeLessThanOrEqual(BATAS_KATA_NARASI);
        expect(keTeksBiasa(satu.papan).length, `${fixture.id}: papan kosong`).toBeGreaterThan(0);
        if (satu.jenis === 'tanya') expect(narasi, fixture.id).toMatch(/\?/);
      }
    }
  });
});

describe('bab harta: urutan hak atas tirkah (HSL-184, HSL-185)', () => {
  it('dasar menyebut urutan jenazah, utang, wasiat dari sisa; rujukan R01-1, R01-6, R01-4', () => {
    const dasar = langkahDari(caseNominal, 'harta').find(satu => satu.jenis === 'dasar')!;
    expect(teksNarasi(dasar)).toContain('Urutannya: biaya pengurusan jenazah, utang, lalu wasiat paling banyak 1/3 dari sisa.');
    expect(dasar.refs).toEqual(['R01-1', 'R01-6', 'R01-4']);
  });
});

describe('skrip penerima tunggal (HSL-159)', () => {
  const sendiri = { input: inputBab16({
    idPewaris: 'D',
    orang: {
      D: orangBab16('D', 'L', { statusHidup: 'wafat', idAyah: 'F1', idIbu: 'M1' }),
      F1: orangBab16('F1', 'L', { statusHidup: 'wafat', penghubung: true, idAyah: 'GF1' }),
      GF1: orangBab16('GF1', 'L'),
      M1: orangBab16('M1', 'P', { statusHidup: 'wafat', penghubung: true }),
    },
    pernikahan: [],
  }) } as typeof case01;

  it('kakek sendirian: bagian, asal masalah, penyesuaian, dan pembulatan dilewati; satu kalimat lalu hasil', () => {
    for (const tahap of ['bagian', 'ashl', 'penyesuaian', 'tashih']) expect(langkahDari(sendiri, tahap)).toEqual([]);
    expect(teksNarasi(langkahDari(sendiri, 'ahliWaris').at(-1)!)).toContain('satu-satunya ahli waris');
  });
});
