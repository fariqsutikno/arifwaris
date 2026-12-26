// Temuan tinjauan akhir: keluarga yang diisi jujur lewat pertanyaan harus sampai ke angka engine yang benar.
// Semua perubahan lewat `rapikanOrang` dan `pengurangKeadaan`, seperti di layar.
import { describe, expect, test } from 'vitest';
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { jalankan } from '@waris/latihan';
import { ubahNama } from '../../checklist';
import { kasusBaru, type Kasus } from '../../kasus';
import { keadaanAwal, pengurangKeadaan } from '../../keadaan';
import { janinLahir, tambahJanin } from '../../keadaanOrang';
import { orangTetap } from '../kerabat';
import { daftarKartu, dicentang, nilaiPilihan, tempatOrang, type Pertanyaan } from '../pertanyaan';
import { aturHartaBersamaan, aturHilang, aturKeadaan, aturTetap, aturWaktu, centang, hapusOrang, jawabAnakSiapa, jawabPilihan, rapikanOrang, tambahOrang } from '../perubahan';
import { sebutan } from '../sebutan';
import { alasanWaktu, waktuTerpilih, type Waktu } from '../waktuWafat';
import { bagian, cari, centangHamil, diKartu, jawabSatu, lengkapi, semua } from './keluargaUji';

const PW = 'PEWARIS';
const JUTA = 1_000_000n;

const terapkan = (kasus: Kasus, ubah: (k: Kasus) => Kasus): Kasus => pengurangKeadaan({ ...keadaanAwal(null, null), kasus },
  { jenis: 'UBAH_KASUS', ubah: k => rapikanOrang(k, ubah(k)).kasus }).kasus!;
function tanya(kasus: Kasus, id: string): Pertanyaan {
  const p = cari(kasus, id);
  if (!p) throw new Error(`pertanyaan ${id} tidak ada: ${semua(kasus).map(satu => satu.id).join(', ')}`);
  return p;
}
const idTanya = (kasus: Kasus) => semua(kasus).map(p => p.id);
const waktu = (kasus: Kasus, id: string, orang: IdOrang, kapan: Waktu): Kasus =>
  terapkan(terapkan(kasus, k => aturKeadaan(k, tanya(k, id), orang, 'wafat')), k => aturWaktu(k, tanya(k, id), orang, kapan));
function tambah(kasus: Kasus, id: string, kunci: KunciAhliWaris, kapan: Waktu | 'hidup' = 'hidup'): [Kasus, IdOrang] {
  const sesudah = terapkan(kasus, k => tambahOrang(k, tanya(k, id), kunci));
  const orang = Object.keys(sesudah.graf.orang).find(satu => !kasus.graf.orang[satu] && !sesudah.graf.orang[satu]!.penghubung)!;
  return [kapan === 'hidup' ? terapkan(sesudah, k => aturKeadaan(k, tanya(k, id), orang, 'hidup')) : waktu(sesudah, id, orang, kapan), orang];
}
function tetap(kasus: Kasus, milik: IdOrang, kunci: 'AYAH' | 'IBU', kapan: Waktu | 'hidup' = 'hidup'): [Kasus, IdOrang] {
  const id = `orangTua:${milik}`;
  const sesudah = terapkan(kasus, k => aturTetap(k, tanya(k, id), kunci, 'hidup'));
  const orang = orangTetap(sesudah, milik, kunci)!;
  return [kapan === 'hidup' ? sesudah : waktu(sesudah, id, orang, kapan), orang];
}
const anakSiapa = (kasus: Kasus, id: string, orang: IdOrang, ya: boolean) => terapkan(kasus, k => jawabAnakSiapa(k, tanya(k, id), orang, ya));
const idHamilDi = (milik: IdOrang) => `hamilLain:${milik}`;
const hamilkan = (kasus: Kasus, milik: IdOrang, ibu: IdOrang, ya = true) => terapkan(kasus, k => centangHamil(k, milik, ibu, ya));
const calonHamil = (kasus: Kasus, milik: IdOrang) => cari(kasus, idHamilDi(milik))?.calon ?? [];
const pilih = (kasus: Kasus, id: string, nilai: string) => terapkan(kasus, k => jawabPilihan(k, tanya(k, id), nilai));
const berharta = (juta: bigint, jenisKelamin: 'L' | 'P' = 'L'): Kasus => {
  const dasar = kasusBaru(jenisKelamin);
  return { ...dasar, tirkah: { ...dasar.tirkah, kotor: juta * JUTA } };
};
/** Rupiah (juta) tiap penerima per harta, kelompok almarhum pertama yang wafat bersamaan. */
function hartaBersamaan(kasus: Kasus): Record<IdOrang, Record<IdOrang, bigint>> {
  const tampil = jalankan(kasus);
  if (tampil.jenis !== 'gharqa' || tampil.hasil.status !== 'OK') throw new Error(tampil.jenis);
  return Object.fromEntries(tampil.hasil.harta.map(({ mayit, nominal }) =>
    [mayit, Object.fromEntries(Object.entries(nominal).filter(([, n]) => n > 0n).map(([id, n]) => [id, n / JUTA]))]));
}

describe('C1: anak yang sudah tercatat dipilih, bukan dicatat dua kali, untuk orang tuanya yang wafat bersamaan [R13-10]', () => {
  test('suami 240 jt dan istri 60 jt, satu anak perempuan, orang tua keduanya hidup', () => {
    let k = berharta(240n);
    let istri: IdOrang; let anak: IdOrang; let ayah: IdOrang; let ibu: IdOrang; let ayahIstri: IdOrang; let ibuIstri: IdOrang;
    [k, istri] = tambah(k, `pasangan:${PW}`, 'ISTRI', 'tidakDiketahui');
    [k, anak] = tambah(k, `anak:${PW}`, 'ANAK_PR');
    [k, ayah] = tetap(k, PW, 'AYAH');
    [k, ibu] = tetap(k, PW, 'IBU');
    k = terapkan(k, satu => aturHartaBersamaan(satu, istri, 60n * JUTA));
    expect(tanya(k, `anakSiapa:${istri}`).calon).toEqual([anak]);
    k = anakSiapa(k, `anakSiapa:${istri}`, anak, true);
    expect(tanya(k, `anak:${istri}`).teks).toContain('punya anak lain?');
    [k, ayahIstri] = tetap(k, istri, 'AYAH');
    [k, ibuIstri] = tetap(k, istri, 'IBU');
    // [R04-4][R04-5] anak perempuan 1/2, ibu 1/6, ayah 1/6 dan sisanya.
    expect(hartaBersamaan(lengkapi(k))).toEqual({ [PW]: { [anak]: 120n, [ibu]: 40n, [ayah]: 80n }, [istri]: { [anak]: 30n, [ibuIstri]: 10n, [ayahIstri]: 20n } });
    expect(idTanya(k)).not.toContain(`nikah:${istri}:${PW}`);
  });

  test.each([['masih suami istri', 'ya'], ['sudah bercerai', 'tidak']])('ayah dan ibu bersamaan sesudah almarhum (%s): saudara di kartu ayah ditanyakan di kartu ibu', (_, nikah) => {
    let k = berharta(720n);
    let ayah: IdOrang; let ibu: IdOrang; let saudara: IdOrang;
    [k, ayah] = tetap(k, PW, 'AYAH', 'sesudah');
    [k, ibu] = tetap(k, PW, 'IBU', 'sesudah');
    k = pilih(k, `urutan:${[ayah, ibu].sort().join(':')}`, 'serentak');
    k = pilih(k, `nikah:${ayah}:${ibu}`, nikah);
    [k, saudara] = tambah(k, `anak:${ayah}`, 'ANAK_LK');
    // Almarhum sendiri sudah pasti anak ibunya: tidak ditanyakan.
    expect(tanya(k, `anakSiapa:${ibu}`).calon).toEqual([saudara]);
    k = anakSiapa(k, `anakSiapa:${ibu}`, saudara, true);
    expect(tanya(k, `anak:${ibu}`).keterangan).toContain('Sudah tercatat');
    expect(bagian(lengkapi(k))).toEqual({ [saudara]: '1/1' });
  });
});

describe('I1: ayah atau ibu yang sudah tercatat sebagai suami atau istri dipilih, bukan dicatat dua kali [KB 00 konvensi 4]', () => {
  test('ibu lalu saudari seibu wafat: suami ibu ditawarkan sebagai ayah saudari', () => {
    let k = berharta(720n);
    let ibu: IdOrang; let saudari: IdOrang; let suami: IdOrang;
    [k, ibu] = tetap(k, PW, 'IBU', 'sesudah');
    k = lengkapi({ ...k, jawaban: { ...k.jawaban, [`saudara:${PW}`]: 'ya' } });
    [k, saudari] = tambah(k, `saudara:${PW}`, 'SAUDARI_SEIBU', 'sesudah');
    [k, suami] = tambah(k, `pasangan:${ibu}`, 'SUAMI');
    expect(tanya(k, `ayah:${saudari}`).pilihan!.map(([nilai]) => nilai)).toEqual([suami, 'lain']);
    k = pilih(k, `ayah:${saudari}`, suami);
    expect(k.graf.orang[saudari]!.idAyah).toBe(suami);
    expect(Object.values(k.graf.orang).filter(o => o.penghubung && !Object.values(k.graf.orang).some(a => a.idAyah === o.id || a.idIbu === o.id))).toEqual([]);
    expect(Object.keys(bagian(lengkapi(k)))).toEqual([suami]);
  });

  test('ayah lalu saudari sebapak wafat: ibu tiri ditawarkan, ibu almarhum tidak; saudara sebapak lain ditanyakan', () => {
    let k = berharta(720n);
    let ayah: IdOrang; let ibu: IdOrang; let saudari: IdOrang; let saudara: IdOrang; let ibuTiri: IdOrang;
    [k, ayah] = tetap(k, PW, 'AYAH', 'sesudah');
    [k, ibu] = tetap(k, PW, 'IBU');
    k = lengkapi({ ...k, jawaban: { ...k.jawaban, [`saudara:${PW}`]: 'ya' } });
    [k, saudari] = tambah(k, `saudara:${PW}`, 'SAUDARI_SEBAPAK', 'sesudah');
    expect(idTanya(k)).not.toContain(`ibu:${saudari}`);
    [k, saudara] = tambah(k, `saudara:${PW}`, 'SAUDARA_SEBAPAK');
    // Dicatat sebagai saudara sebapak: sudah pasti ibunya bukan ibu almarhum.
    expect(idTanya(k).filter(id => id.startsWith(`anakSiapa:${ibu}`))).toEqual([]);
    k = pilih(k, `nikah:${ayah}:${ibu}`, 'ya');
    [k, ibuTiri] = tambah(k, `pasangan:${ayah}`, 'ISTRI');
    expect(tanya(k, `ibu:${saudari}`).pilihan!.map(([nilai]) => nilai)).toEqual([ibuTiri, 'lain']);
    k = pilih(k, `ibu:${saudari}`, ibuTiri);
    const p = tanya(k, `anakSiapa:${ibuTiri}:${ayah}`);
    expect([p.calon, p.kurang === null]).toEqual([[saudara], false]);
    const bukan = anakSiapa(k, p.id, saudara, false);
    expect(tanya(bukan, p.id).kurang).toBeNull();
    expect(idTanya(bukan).filter(id => id.startsWith(`anakSiapa:${ibu}`))).toEqual([]);
    k = anakSiapa(k, p.id, saudara, true);
    expect(k.graf.orang[saudara]!.idIbu).toBe(ibuTiri);
  });

  test('"Siapa ibunya?" belum dijawab: ibunya tidak ditanyakan untuk kedua kalinya di pertanyaan orang tua', () => {
    let k = berharta(720n);
    let istri: IdOrang; let anak: IdOrang;
    [k, istri] = tambah(k, `pasangan:${PW}`, 'ISTRI');
    [k, anak] = tambah(k, `anak:${PW}`, 'ANAK_LK', 'sesudah');
    expect(idTanya(k)).toContain(`ibu:${anak}`);
    expect(idTanya(k)).not.toContain(`orangTua:${anak}`);
    expect(tanya(pilih(k, `ibu:${anak}`, 'lain'), `orangTua:${anak}`).kunci).toEqual(['IBU']);
    expect(idTanya(pilih(k, `ibu:${anak}`, istri))).not.toContain(`orangTua:${anak}`);
  });
});

test('I1: mantan istri ayah yang sudah tercatat sebagai ibu almarhum ditawarkan sebagai ibu saudaranya', () => {
  let k = berharta(720n);
  let ayah: IdOrang; let ibu: IdOrang; let saudara: IdOrang; let ibuTiri: IdOrang | undefined;
  [k, ayah] = tetap(k, PW, 'AYAH', 'sesudah');
  [k, ibu] = tetap(k, PW, 'IBU');
  k = pilih(k, `nikah:${ayah}:${ibu}`, 'tidak');
  [k, saudara] = tambah(k, `anak:${ayah}`, 'ANAK_LK', 'sesudah');
  expect(tanya(k, `ibu:${saudara}`).pilihan!.map(([nilai]) => nilai)).toEqual([ibu, 'lain']);
  expect(pilih(k, `ibu:${saudara}`, ibu).graf.orang[saudara]!.idIbu).toBe(ibu);
  // Ibu lain yang baru dicatat untuknya bukan pilihan di pertanyaannya sendiri.
  k = pilih(k, `ibu:${saudara}`, 'lain');
  [k, ibuTiri] = tetap(k, saudara, 'IBU');
  expect(ibuTiri).not.toBe(ibu);
  expect(tanya(k, `ibu:${saudara}`).pilihan!.map(([nilai]) => nilai)).toEqual([ibu, 'lain']);
});

describe('I1, satu tingkat di atasnya: kakek atau nenek yang sudah tercatat sebagai suami atau istri almarhum pertama', () => {
  function cucuWafat() {
    let k = berharta(720n);
    let istri: IdOrang; let anak: IdOrang; let cucu: IdOrang;
    [k, istri] = tambah(k, `pasangan:${PW}`, 'ISTRI');
    [k, anak] = tambah(k, `anak:${PW}`, 'ANAK_PR', 'sebelum');
    [k, cucu] = tambah(k, `anak:${anak}`, 'ANAK_PR', 'sesudah');
    const kakekNenek = `kakekNenek:${cucu}`;
    // Sampai ibunya ditanyakan: semua sebelum itu dijawab paling pendek.
    for (let i = 0; i < 40 && !cari(k, `ibu:${anak}`); i++) k = terapkan(k, satu => jawabSatu(satu, semua(satu).find(p => p.kurang !== null)!));
    return { k, istri, anak, cucu, kakekNenek };
  }

  test('ditanya ibunya siapa dulu; istri almarhum yang dipilih menjadi neneknya, bukan orang baru', () => {
    const { k, istri, anak, kakekNenek } = cucuWafat();
    const p = tanya(k, `ibu:${anak}`);
    expect([p.pilihan!.map(([nilai]) => nilai), p.kurang === null]).toEqual([[istri, 'lain'], false]);
    expect(cari(k, kakekNenek)?.kunci ?? []).not.toContain('NENEK_DARI_IBU');
    const dipilih = pilih(k, p.id, istri);
    expect(dipilih.graf.orang[anak]!.idIbu).toBe(istri);
    expect(cari(dipilih, kakekNenek)?.kunci ?? []).not.toContain('NENEK_DARI_IBU');
    expect(tanya(dipilih, p.id).kurang).toBeNull();
    expect(orangTetap(pilih(dipilih, p.id, 'lain'), anak, 'IBU')).toBeUndefined();
  });

  test('"Orang lain": neneknya ditanyakan seperti biasa', () => {
    const { k, anak, kakekNenek } = cucuWafat();
    expect(tanya(pilih(k, `ibu:${anak}`, 'lain'), kakekNenek).kunci).toContain('NENEK_DARI_IBU');
  });
});

describe('I2: urutan wafat yang bertentangan dengan tahunnya', () => {
  const bertahun = (kasus: Kasus, tahun: Record<IdOrang, number>): Kasus => terapkan({ ...kasus,
    waktu: Object.fromEntries(Object.entries(tahun).map(([id, satu]) => [id, { wafat: { tahun: satu, kiraKira: false } }])) }, k => k);
  function duaAnak() {
    let k = berharta(720n);
    let a: IdOrang; let b: IdOrang;
    [k, a] = tambah(k, `anak:${PW}`, 'ANAK_LK', 'sesudah');
    [k, b] = tambah(k, `anak:${PW}`, 'ANAK_LK', 'sesudah');
    return { k, a, b, id: `urutan:${[a, b].sort().join(':')}` };
  }

  test('dikunci beserta tahunnya; jawabannya mengikuti tahun dan tidak hilang', () => {
    const { k, a, b, id } = duaAnak();
    const kasus = bertahun(pilih(k, id, b), { [a]: 2010, [b]: 2012 });
    const p = tanya(kasus, id);
    expect(Object.keys(p.terkunci!).sort()).toEqual([b, 'serentak', 'tidakDiketahui'].sort());
    expect(p.terkunci![b]).toContain('2010');
    expect(p.terkunci![b]).toContain('2012');
    expect([p.kurang, nilaiPilihan(kasus, p)]).toEqual([null, a]);
    for (const nilai of [b, 'serentak', 'tidakDiketahui']) expect(pilih(kasus, id, nilai)).toEqual(kasus);
  });

  test('tahun yang sama, atau hanya satu yang bertahun, tidak mengunci apa pun', () => {
    const { k, a, b, id } = duaAnak();
    for (const tahun of [{ [a]: 2010, [b]: 2010 }, { [a]: 2010 }]) {
      const kasus = bertahun(k, tahun);
      expect(tanya(kasus, id).terkunci).toEqual({});
      expect(pilih(kasus, id, b).urutanWafat).toEqual([b, a]);
    }
  });

  test('tahun anggota kelompoknya ikut menentukan', () => {
    const { k, a, b, id } = duaAnak();
    const [tiga, c] = tambah(pilih(k, id, 'tidakDiketahui'), `anak:${PW}`, 'ANAK_LK', 'sesudah');
    const kasus = bertahun(tiga, { [a]: 2010, [c]: 2012 });
    const p = tanya(kasus, `urutan:${[b, c].sort().join(':')}`);
    expect(p.terkunci![c]).toContain('2010');
    expect(nilaiPilihan(kasus, p)).toBe(b);
  });
});

describe('I3: cucu yang terhalang di harta kakeknya ditanya anaknya, walau ayahnya punya kartu sendiri [R06-1]', () => {
  function cucuPenyebab() {
    let k = berharta(480n);
    let ayah: IdOrang; let cucuLk: IdOrang; let cucuPr: IdOrang;
    [k, cucuLk] = tambah(k, `anak:${PW}`, 'ANAK_LK');
    [k, cucuPr] = tambah(k, `anak:${PW}`, 'ANAK_PR');
    [k, ayah] = tetap(k, PW, 'AYAH', 'sesudah');
    expect(idTanya(k)).not.toContain(`anak:${cucuLk}`);
    k = { ...k, penyebabWafat: { [ayah]: [cucuLk] }, jawaban: { ...k.jawaban, [`sebab:${ayah}`]: 'ada' } };
    return { k, ayah, cucuLk, cucuPr };
  }

  test('ditanya sekali di kartu kakek', () => {
    const { k, ayah, cucuLk } = cucuPenyebab();
    expect(idTanya(k).filter(id => id === `anak:${cucuLk}`)).toHaveLength(1);
    expect(tanya(k, `anak:${cucuLk}`).milik).toBe(cucuLk);
    expect(diKartu(k, ayah)).toContain(`anak:${cucuLk}`);
    expect(idTanya(k).filter(id => id === `anak:${PW}`)).toHaveLength(1);
  });

  test('cicit laki-laki mengambil sisa harta kakek buyutnya', () => {
    const { k: awal, cucuLk, cucuPr } = cucuPenyebab();
    const [k, cicit] = tambah(awal, `anak:${cucuLk}`, 'ANAK_LK');
    // Almarhum: ayah 1/6 (80 jt), O2 dan O3 berbagi 400 jt 2:1. Harta ayah 80 jt: cucu pr 1/2, cicit lk sisanya; O2 terhalang [R02-8].
    // (400/3 + 40) / 480 = 13/36; 40/480 = 1/12.
    const hasil = bagian(lengkapi(k));
    expect([hasil[cucuPr], hasil[cicit]]).toEqual(['13/36', '1/12']);
  });
});

test('M2: kartu istri menyebut di mana anak bersama yang terlupa ditambahkan', () => {
  let k = berharta(240n);
  let istri: IdOrang;
  [k, istri] = tambah(k, `pasangan:${PW}`, 'ISTRI', 'sesudah');
  expect(tanya(k, `anak:${istri}`).keterangan).toContain('tambahkan di kartu almarhum');
  expect(tanya(k, `anak:${PW}`).keterangan).not.toContain('tambahkan');
  [k] = tambah(k, `anak:${PW}`, 'ANAK_PR');
  expect(tanya(k, `anak:${istri}`).keterangan).toContain('tambahkan di kartu almarhum');
});

/** Semua sebelum pertanyaan `id` dijawab paling pendek. */
function lengkapiSebelum(awal: Kasus, id: string): Kasus {
  let kasus = awal;
  for (let i = 0; i < 60 && !cari(kasus, id); i++) kasus = terapkan(kasus, k => jawabSatu(k, semua(k).find(p => p.kurang !== null)!));
  return kasus;
}
const hilang = (kasus: Kasus, id: IdOrang): Kasus => terapkan(terapkan(kasus, k => aturKeadaan(k, tanya(k, `orangTua:${PW}`), id, 'belumTahu')), k => aturHilang(k, id, true));
/** Rupiah (juta) yang diserahkan sekarang, dan yang ditahan. */
function ditahan(kasus: Kasus): { diberi: Record<IdOrang, bigint>; ditahan: bigint } {
  const tampil = jalankan(kasus);
  if (tampil.jenis !== 'taqdir' || tampil.hasil.status !== 'OK') throw new Error(tampil.jenis);
  const { nominal, nominalMauquf } = tampil.hasil;
  return { diberi: Object.fromEntries(Object.entries(nominal).filter(([, n]) => n > 0n).map(([id, n]) => [id, n / JUTA])), ditahan: nominalMauquf / JUTA };
}

describe('X1: orang tua yang hilang dihukumi masih hidup, jadi pernikahannya tetap ditanya [R13-6]', () => {
  test('ayah wafat sesudah almarhum, ibu hilang: "masih istrinya?" ditanyakan dan mengubah angkanya', () => {
    let k = berharta(720n);
    let ayah: IdOrang; let ibu: IdOrang; let nenek: IdOrang;
    [k, ayah] = tetap(k, PW, 'AYAH', 'sesudah');
    [k, ibu] = tetap(k, PW, 'IBU');
    k = hilang(k, ibu);
    [k, nenek] = tetap(k, ayah, 'IBU');
    const nikah = `nikah:${ayah}:${ibu}`;
    expect(tanya(k, nikah).kurang).not.toBeNull();
    // Ibu hidup: ayah 2/3 (480 jt), dan sebagai istrinya ibu mengambil 1/4 dari itu. Ibu sudah wafat: semuanya lewat ayah ke nenek.
    expect(ditahan(lengkapi(pilih(k, nikah, 'ya')))).toEqual({ diberi: { [nenek]: 360n }, ditahan: 360n });
    expect(ditahan(lengkapi(pilih(k, nikah, 'tidak')))).toEqual({ diberi: { [nenek]: 480n }, ditahan: 240n });
  });
});

describe('X3: baris orang memakai urutan yang dipakai hitungan', () => {
  /** Anak wafat sesudah almarhum, lalu istrinya wafat; tahun mereka diisi di Periksa. */
  function anakDanMenantu(tahunAnak: number, tahunMenantu: number) {
    let k = berharta(720n);
    let anak: IdOrang; let menantu: IdOrang;
    [k, anak] = tambah(k, `anak:${PW}`, 'ANAK_LK', 'sesudah');
    [k, menantu] = tambah(k, `pasangan:${anak}`, 'ISTRI', 'sesudah');
    k = terapkan({ ...k, waktu: { [anak]: { wafat: { tahun: tahunAnak, kiraKira: false } }, [menantu]: { wafat: { tahun: tahunMenantu, kiraKira: false } } } }, satu => satu);
    return { k, anak, menantu, id: semua(k).find(p => p.orang.includes(menantu))!.id };
  }

  test('tahun menempatkannya lebih dulu: tampil "sebelum", dan pilihan lain dikunci dengan tahunnya', () => {
    const { k, anak, menantu, id } = anakDanMenantu(2012, 2010);
    expect(k.urutanWafat).toEqual([menantu, anak]);
    expect(waktuTerpilih(k, menantu, anak)).toBe('sebelum');
    expect(alasanWaktu(k, menantu, anak, 'sebelum')).toBeNull();
    for (const lain of ['sesudah', 'serentak', 'tidakDiketahui'] as const) {
      expect(alasanWaktu(k, menantu, anak, lain)).toContain('2010');
      expect(terapkan(k, satu => aturWaktu(satu, tanya(satu, id), menantu, lain))).toEqual(k);
    }
  });

  test('tahun menempatkannya belakangan: "sebelum" dikunci', () => {
    const { k, anak, menantu } = anakDanMenantu(2010, 2012);
    expect(waktuTerpilih(k, menantu, anak)).toBe('sesudah');
    expect(alasanWaktu(k, menantu, anak, 'sebelum')).toContain('2012');
    expect(alasanWaktu(k, menantu, anak, 'sesudah')).toBeNull();
  });

  test('tahun yang sama tidak mengunci apa pun', () => {
    const { k, anak, menantu } = anakDanMenantu(2010, 2010);
    for (const satu of ['sebelum', 'sesudah', 'serentak', 'tidakDiketahui'] as const) expect(alasanWaktu(k, menantu, anak, satu)).toBeNull();
  });
});

test('X4: orang tua dari ayah almarhum berikutnya disebut kakek atau nenek, bukan "ayah ayah"', () => {
  let k = berharta(720n);
  let anak: IdOrang; let cucu: IdOrang;
  [k] = tambah(k, `pasangan:${PW}`, 'ISTRI');
  [k, anak] = tambah(k, `anak:${PW}`, 'ANAK_LK', 'sebelum');
  [k, cucu] = tambah(k, `anak:${anak}`, 'ANAK_LK', 'sesudah');
  k = lengkapiSebelum(k, `ibu:${anak}`);
  const p = tanya(k, `ibu:${anak}`);
  expect([p.milik, p.teks, p.pendek]).toEqual([cucu, 'Siapa nenek Cucu laki-laki dari pihak ayah?', 'Nenek Cucu laki-laki dari pihak ayah']);
  const bernama = { ...k, graf: { ...k.graf, orang: { ...k.graf.orang, [anak]: { ...k.graf.orang[anak]!, nama: 'Hasan' } } } };
  expect(tanya(bernama, `ibu:${anak}`).teks).toBe('Siapa ibu Hasan?');
});

describe('X2: kehamilan ditanya bila janinnya mengubah bagian siapa pun, dan dari siapa bila itu menentukan [R13-1]', () => {
  test('ayah dan ibu hidup: janin ibu terhalang ayah, tetapi menurunkan ibu ke 1/6 [R06-6][R13-21]', () => {
    let k = berharta(720n);
    let ayah: IdOrang; let ibu: IdOrang;
    [k, ayah] = tetap(k, PW, 'AYAH');
    [k, ibu] = tetap(k, PW, 'IBU');
    k = hamilkan(lengkapiSebelum(k, idHamilDi(PW)), PW, ibu);
    // Dari siapa pun, janin itu tetap terhalang ayah dan sama-sama mengurangi ibu: tidak ditanyakan.
    expect(idTanya(k).filter(id => id.startsWith('ayah:'))).toEqual([]);
    expect(ditahan(lengkapi(k))).toEqual({ diberi: { [ayah]: 480n, [ibu]: 120n }, ditahan: 120n });
  });

  test('sudah ada dua saudara: ibu sudah 1/6, jadi kehamilannya tidak ditanyakan', () => {
    let k = berharta(720n);
    let ibu: IdOrang;
    [k] = tetap(k, PW, 'AYAH');
    [k, ibu] = tetap(k, PW, 'IBU');
    k = lengkapiSebelum(k, `saudara:${PW}`);
    [k] = tambah(k, `saudara:${PW}`, 'SAUDARA_KANDUNG');
    [k] = tambah(k, `saudara:${PW}`, 'SAUDARA_KANDUNG');
    expect(calonHamil(lengkapi(k), PW)).not.toContain(ibu);
  });

  test('ayah sudah wafat: ditanyakan siapa ayah janinnya, karena kandung dan seibu berbeda bagian (contoh H5)', () => {
    let k = berharta(720n, 'P');
    let suami: IdOrang; let ayah: IdOrang; let ibu: IdOrang;
    [k, suami] = tambah(k, `pasangan:${PW}`, 'SUAMI');
    [k, ayah] = tetap(k, PW, 'AYAH', 'sebelum');
    [k, ibu] = tetap(k, PW, 'IBU');
    k = hamilkan(lengkapiSebelum(k, idHamilDi(PW)), PW, ibu);
    const janin = Object.values(k.graf.orang).find(o => o.statusHidup === 'dalamKandungan')!.id;
    const p = tanya(k, `ayah:${janin}`);
    expect([p.teks, p.pilihan!.map(([nilai]) => nilai), p.kurang === null]).toEqual(['Siapa ayah janin yang dikandung Ibu?', [ayah, 'lain'], false]);
    // [R13-21] suami 3/8, ibu 1/8, ditahan 4/8. Janin seibu paling banyak 1/3: suami 1/2, ibu 1/6.
    expect(ditahan(lengkapi(pilih(k, p.id, ayah)))).toEqual({ diberi: { [suami]: 270n, [ibu]: 90n }, ditahan: 360n });
    expect(ditahan(lengkapi(pilih(k, p.id, 'lain')))).toEqual({ diberi: { [suami]: 360n, [ibu]: 120n }, ditahan: 240n });
  });

  test('anak perempuan menghalangi janin seibu, tetapi tidak yang sekandung: tetap ditanyakan [R06-5]', () => {
    let k = berharta(720n);
    let ibu: IdOrang;
    [k] = tambah(k, `anak:${PW}`, 'ANAK_PR');
    [k] = tetap(k, PW, 'AYAH', 'sebelum');
    [k, ibu] = tetap(k, PW, 'IBU');
    expect(calonHamil(lengkapiSebelum(k, idHamilDi(PW)), PW)).toContain(ibu);
  });
});

test('ayah wafat sesudah almarhum, pernikahannya dengan ibu baru dijawab di kartunya: janin ibu menjadi anaknya tanpa ditanya hamil lagi', () => {
  let k = berharta(720n);
  let ayah: IdOrang; let ibu: IdOrang;
  [k, ayah] = tetap(k, PW, 'AYAH', 'sesudah');
  [k, ibu] = tetap(k, PW, 'IBU');
  k = hamilkan(lengkapiSebelum(k, idHamilDi(PW)), PW, ibu);
  const idNikah = idTanya(lengkapiSebelum(k, `nikah:${ayah}:${ibu}`)).find(id => id === `nikah:${ayah}:${ibu}`)!;
  k = lengkapi(pilih(lengkapiSebelum(k, idNikah), idNikah, 'ya'));
  expect(calonHamil(k, ayah)).not.toContain(ibu);
  expect(Object.values(k.graf.orang).find(o => o.statusHidup === 'dalamKandungan')!.idAyah).toBe(ayah);
});

test('berkas lama: janin yang sengaja dicatat bukan dari suami ibunya tidak diberi ayah sewaktu hal lain diubah', () => {
  let k = berharta(720n);
  let ibu: IdOrang;
  [k] = tetap(k, PW, 'AYAH');
  [k, ibu] = tetap(k, PW, 'IBU');
  k = lengkapi(k);
  const lama = tambahJanin({ ...k, graf: { ...k.graf, pernikahan: [{ idSuami: k.graf.orang[PW]!.idAyah!, idIstri: ibu, status: 'utuh' }] }, jawaban: { ...k.jawaban, [`hamil:${PW}:${ibu}`]: 'ya' } }, ibu);
  const diubah = terapkan(lama, satu => ({ ...satu, graf: ubahNama(satu.graf, ibu, 'Siti') }));
  expect(Object.values(diubah.graf.orang).find(o => o.statusHidup === 'dalamKandungan')!.idAyah).toBeUndefined();
});

test('X2: menyelesaikan kartu berikutnya mempertahankan janin dan jawaban siapa ayahnya', () => {
  let k = berharta(720n);
  let ibu: IdOrang; let saudara: IdOrang;
  [k] = tetap(k, PW, 'AYAH', 'sebelum');
  [k, ibu] = tetap(k, PW, 'IBU');
  k = lengkapiSebelum(k, `saudara:${PW}`);
  [k, saudara] = tambah(k, `saudara:${PW}`, 'SAUDARA_KANDUNG', 'sesudah');
  k = hamilkan(lengkapiSebelum(k, idHamilDi(PW)), PW, ibu);
  const janin = Object.values(k.graf.orang).find(o => o.statusHidup === 'dalamKandungan')!.id;
  k = pilih(k, `ayah:${janin}`, k.graf.orang[PW]!.idAyah!);
  const selesai = lengkapi(k);
  expect(calonHamil(selesai, saudara)).not.toContain(ibu);
  expect(selesai.graf.orang[janin]).toEqual(k.graf.orang[janin]);
});

describe('X2: perempuan hamil yang belum tercatat (istri lain ayah, janda anak) ditanyakan lewat ayah janinnya [R13-1]', () => {
  const janinLain = (kasus: Kasus, id: IdOrang, ya: boolean) => terapkan(kasus, k => centang(k, tanya(k, `hamilLain:${PW}`), id, ya));

  test('janda anak yang wafat lebih dulu: cucu dalam kandungan ikut mengambil sisa', () => {
    let k = berharta(720n);
    let anakLk: IdOrang; let anakPr: IdOrang; let ibu: IdOrang; let saudara: IdOrang;
    [k, anakPr] = tambah(k, `anak:${PW}`, 'ANAK_PR');
    [k, anakLk] = tambah(k, `anak:${PW}`, 'ANAK_LK', 'sebelum');
    k = lengkapiSebelum(k, `orangTua:${PW}`);
    [k] = tetap(k, PW, 'AYAH', 'sebelum');
    [k, ibu] = tetap(k, PW, 'IBU');
    k = lengkapiSebelum(k, `saudara:${PW}`);
    [k, saudara] = tambah(k, `saudara:${PW}`, 'SAUDARA_KANDUNG');
    k = lengkapiSebelum(k, `hamilLain:${PW}`);
    expect(tanya(k, `hamilLain:${PW}`).calon).toContain(anakLk);
    k = pilih(k, `hamilLain:${PW}`, 'ada');
    expect(tanya(k, `hamilLain:${PW}`).kurang).not.toBeNull();
    const hamil = janinLain(k, anakLk, true);
    expect(dicentang(hamil, tanya(hamil, `hamilLain:${PW}`))).toEqual([anakLk]);
    // Cucu perempuan bersama satu anak perempuan 1/6, cucu laki-laki mengambil semua sisa: saudara bisa gugur, jadi belum diberi [R13-4].
    expect(ditahan(lengkapi(hamil))).toEqual({ diberi: { [anakPr]: 360n, [ibu]: 120n }, ditahan: 240n });
    const [janin] = Object.values(hamil.graf.orang).filter(o => o.statusHidup === 'dalamKandungan');
    expect(tempatOrang(hamil, janin!.id)?.idTanya).toBe(`hamilLain:${PW}`);
    expect(sebutan(hamil, janin!.idIbu!)).toBe('perempuan yang hamil dari Anak laki-laki');
    // Dilepas lagi, atau dijawab "Tidak ada": tidak ada sisa di graf.
    for (const kembali of [janinLain(hamil, anakLk, false), pilih(hamil, `hamilLain:${PW}`, 'tidak')]) expect(kembali.graf).toEqual(k.graf);
    expect(bagian(lengkapi(pilih(hamil, `hamilLain:${PW}`, 'tidak')))[saudara]).toBe('1/3');
  });

  test('ayah masih hidup: anaknya dari istri lain mengurangi ibu, dan ayah ditawarkan sesudah ibu dan mantan istri', () => {
    let k = berharta(720n);
    let ayah: IdOrang; let ibu: IdOrang;
    [k, ayah] = tetap(k, PW, 'AYAH');
    [k, ibu] = tetap(k, PW, 'IBU');
    k = pilih(lengkapiSebelum(k, `hamilLain:${PW}`), `hamilLain:${PW}`, 'ada');
    expect(tanya(k, `hamilLain:${PW}`).calon).toEqual([ibu, PW, ayah]);
    expect(ditahan(lengkapi(janinLain(k, ayah, true)))).toEqual({ diberi: { [ayah]: 480n, [ibu]: 120n }, ditahan: 120n });
  });

  test.each(['istri lain dulu', 'ibu dulu'])('istri lain ayah dan ibu sama-sama hamil dari ayah (%s): dua janin, tidak dilebur', urutan => {
    let k = berharta(720n);
    let ayah: IdOrang; let ibu: IdOrang;
    [k, ayah] = tetap(k, PW, 'AYAH', 'sebelum');
    [k, ibu] = tetap(k, PW, 'IBU');
    const istriLain = (kasus: Kasus) => janinLain(pilih(lengkapiSebelum(kasus, `hamilLain:${PW}`), `hamilLain:${PW}`, 'ada'), ayah, true);
    const ibuHamil = (kasus: Kasus) => {
      const hamil = hamilkan(lengkapiSebelum(kasus, idHamilDi(PW)), PW, ibu);
      const janin = Object.values(hamil.graf.orang).find(o => o.statusHidup === 'dalamKandungan' && o.idIbu === ibu)!.id;
      return cari(hamil, `ayah:${janin}`) ? pilih(hamil, `ayah:${janin}`, ayah) : hamil;
    };
    k = urutan === 'ibu dulu' ? istriLain(ibuHamil(k)) : ibuHamil(istriLain(k));
    const janin = Object.values(k.graf.orang).filter(o => o.statusHidup === 'dalamKandungan');
    expect(janin.map(o => o.idAyah)).toEqual([ayah, ayah]);
    expect(janin.filter(o => o.idIbu === ibu)).toHaveLength(1);
    expect([k.jawaban![`hamilLain:${PW}`], k.jawaban![`hamil:${PW}:${ibu}`]]).toEqual(['ada', 'ya']);
  });

  test('sebutan ibu janinnya mengikuti nama dan nomor laki-lakinya yang sekarang', () => {
    let k = berharta(720n);
    let anak: IdOrang; let kedua: IdOrang;
    [k, anak] = tambah(k, `anak:${PW}`, 'ANAK_LK', 'sebelum');
    k = janinLain(pilih(lengkapiSebelum(k, `hamilLain:${PW}`), `hamilLain:${PW}`, 'ada'), anak, true);
    const ibuJanin = Object.values(k.graf.orang).find(o => o.statusHidup === 'dalamKandungan')!.idIbu!;
    [k, kedua] = tambah(k, `anak:${PW}`, 'ANAK_LK', 'sebelum');
    expect(sebutan(k, ibuJanin)).toBe('perempuan yang hamil dari Anak laki-laki ke-1');
    k = terapkan(k, satu => ({ ...satu, graf: ubahNama(satu.graf, anak, 'Hasan') }));
    expect(sebutan(k, ibuJanin)).toBe('perempuan yang hamil dari Hasan');
    expect(k.graf.orang[kedua]).toBeDefined();
  });

  test('laki-lakinya dihapus: janinnya ikut hilang dan dilaporkan, tanpa sisa', () => {
    let k = berharta(720n);
    let anak: IdOrang;
    [k, anak] = tambah(k, `anak:${PW}`, 'ANAK_LK', 'sebelum');
    k = janinLain(pilih(lengkapiSebelum(k, `hamilLain:${PW}`), `hamilLain:${PW}`, 'ada'), anak, true);
    const [janin] = Object.values(k.graf.orang).filter(o => o.statusHidup === 'dalamKandungan');
    const hasil = rapikanOrang(k, hapusOrang(k, tanya(k, `anak:${PW}`), anak));
    expect(hasil.lenyap).toContain(janin!.id);
    expect([anak, janin!.id, janin!.idIbu!].filter(id => hasil.kasus.graf.orang[id])).toEqual([]);
  });

  test('ada anak laki-laki hidup: tidak ada janin kerabat yang berpengaruh, jadi hanya mantan istri yang ditawarkan', () => {
    let k = berharta(720n);
    [k] = tambah(k, `anak:${PW}`, 'ANAK_LK');
    [k] = tetap(k, PW, 'AYAH');
    [k] = tetap(k, PW, 'IBU');
    expect(tanya(lengkapi(k), `hamilLain:${PW}`).calon).toEqual([PW]);
  });
});

describe('kehamilan yang ditanyakan di dua kartu: ayah wafat lebih dulu, ibu hidup, saudari kandung wafat sesudah almarhum', () => {
  const adaJanin = (kasus: Kasus) => Object.values(kasus.graf.orang).some(o => o.statusHidup === 'dalamKandungan');
  function duaKartu() {
    let k = berharta(720n);
    let ayah: IdOrang; let ibu: IdOrang; let saudari: IdOrang;
    [k, ayah] = tetap(k, PW, 'AYAH', 'sebelum');
    [k, ibu] = tetap(k, PW, 'IBU');
    [k, saudari] = tambah(lengkapiSebelum(k, `saudara:${PW}`), `saudara:${PW}`, 'SAUDARI_KANDUNG', 'sesudah');
    k = lengkapi(k);
    const sebut = (kasus: Kasus, milik: IdOrang, ya: boolean) => {
      const id = `hamilLain:${milik}`;
      const terbuka = pilih(kasus, id, ya ? 'ada' : 'tidak');
      return ya ? terapkan(terbuka, satu => centang(satu, tanya(satu, id), ayah, true)) : terbuka;
    };
    return { k, ayah, ibu, saudari, sebut };
  }

  test('kartu saudari Ya + Ayah, lalu Tidak: janinnya hilang dan ibu kembali menerima semuanya', () => {
    const { k, ayah, ibu, saudari, sebut } = duaKartu();
    expect(bagian(k)).toEqual({ [ibu]: '1/1' });
    const diakui = sebut(k, saudari, true);
    expect(adaJanin(diakui)).toBe(true);
    expect(tanya(diakui, `hamilLain:${saudari}`).calon).toContain(ayah);
    const dibatalkan = sebut(diakui, saudari, false);
    expect(adaJanin(dibatalkan)).toBe(false);
    expect(bagian(lengkapi(dibatalkan))).toEqual({ [ibu]: '1/1' });
  });

  test('sudah disebut di kartu pertama: kartu saudari tidak menanyakannya lagi, dan jawaban lamanya dibuang', () => {
    const { k, saudari, ayah, sebut } = duaKartu();
    const idKedua = `hamilLain:${saudari}`;
    const keduanya = sebut(sebut(k, saudari, true), PW, true);
    expect(cari(keduanya, idKedua)?.calon ?? []).not.toContain(ayah);
    expect(keduanya.jawaban![idKedua]).toBeUndefined();
    const pertamaTidak = sebut(keduanya, PW, false);
    expect(adaJanin(pertamaTidak)).toBe(false);
    expect(tanya(pertamaTidak, idKedua).kurang).not.toBeNull();
  });

  test('almarhum yang kartunya mengakui ternyata masih hidup: janinnya tidak ikut dihitung diam-diam', () => {
    const { k, saudari, ibu, sebut } = duaKartu();
    const hidup = (kasus: Kasus) => terapkan(kasus, satu => aturKeadaan(satu, tanya(satu, `saudara:${PW}`), saudari, 'hidup'));
    expect(adaJanin(hidup(sebut(k, saudari, true)))).toBe(false);
    expect(adaJanin(hidup(hamilkan(k, saudari, ibu)))).toBe(false);
  });

  // [R13-1] syarat 1: sudah ada di rahim saat muwarrits wafat. Kartu pertama dijawab "tidak hamil", jadi janinnya hanya ikut di harta saudari.
  test.each(['hamilLain', 'hamil'])('diakui hanya di kartu saudari (%s): harta almarhum pertama dibagi tanpa janin itu', jenis => {
    const { k, ayah, ibu, saudari, sebut } = duaKartu();
    // Ibu 2/5 dari almarhum (radd), lalu paling sedikit 1/6 dari 3/5 milik saudari.
    let diakui = sebut(k, saudari, true);
    if (jenis === 'hamil') {
      diakui = hamilkan(k, saudari, ibu);
      const janin = Object.values(diakui.graf.orang).find(o => o.statusHidup === 'dalamKandungan')!.id;
      diakui = pilih(diakui, `ayah:${janin}`, ayah);
    }
    expect(ditahan(lengkapi(diakui))).toEqual({ diberi: { [ibu]: 360n }, ditahan: 360n });
    const janin = Object.values(diakui.graf.orang).find(o => o.statusHidup === 'dalamKandungan')!.id;
    expect(diakui.dikandungSetelahWafat).toEqual({ [janin]: PW });
    // Pertanyaan kartu pertama tidak berubah karena janin yang belum ada waktu itu.
    expect(idTanya(diakui).filter(id => id.endsWith(PW))).toEqual(idTanya(k).filter(id => id.endsWith(PW)));
    // Lahir selamat: tetap bukan ahli waris almarhum pertama.
    const lahir = janinLahir(diakui, janin, { jenis: 'hidup', anak: ['L', 'P'] }).kasus;
    const bayi = Object.keys(lahir.graf.orang).filter(id => id === janin || !diakui.graf.orang[id]);
    expect(lahir.dikandungSetelahWafat).toEqual({ [bayi[0]!]: PW, [bayi[1]!]: PW });
    expect(bayi.map(id => lahir.graf.orang[id]!.idIbu)).toEqual([diakui.graf.orang[janin]!.idIbu, diakui.graf.orang[janin]!.idIbu]);
  });

  // `dalamKandungan` = belum lahir sampai sekarang, jadi yang sudah dikandung waktu almarhum pertama wafat juga dikandung waktu saudari wafat.
  test('ibu hamil waktu almarhum pertama wafat: kartu saudari tidak menanyakannya lagi, hanya ayah janinnya bila perlu', () => {
    const { k, ibu, saudari } = duaKartu();
    const kedua = `hamil:${saudari}:${ibu}`;
    const hamil = hamilkan(k, PW, ibu);
    expect(calonHamil(hamil, saudari)).not.toContain(ibu);
    expect([hamil.jawaban![kedua], hamil.dikandungSetelahWafat]).toEqual([undefined, undefined]);
    expect(idTanya(hamil).filter(id => id.startsWith('ayah:'))).toHaveLength(1);
    const batal = pilih(hamil, idHamilDi(PW), 'tidak');
    expect(adaJanin(batal)).toBe(false);
    expect(tanya(batal, idHamilDi(saudari)).kurang).not.toBeNull();
  });

  test('"Tidak" di kartu saudari tidak mengubah jawaban kartu pertama', () => {
    const { k, ibu, saudari } = duaKartu();
    const bolakBalik = pilih(hamilkan(k, saudari, ibu), idHamilDi(saudari), 'tidak');
    expect(bolakBalik.jawaban![`hamil:${PW}:${ibu}`]).toBe('tidak');
    expect(bagian(lengkapi(bolakBalik))).toEqual({ [ibu]: '1/1' });
  });

  test('kasus tersimpan yang memuat kedua jawaban: yang di kartu pertama berlaku', () => {
    const { k, ayah, ibu, saudari } = duaKartu();
    const kedua = `hamil:${saudari}:${ibu}`;
    const diakui = hamilkan(k, PW, ibu);
    const hamil = lengkapi(pilih(diakui, idTanya(diakui).find(id => id.startsWith('ayah:'))!, ayah));
    for (const nilai of ['ya', 'tidak']) {
      const tersimpan = { ...hamil, jawaban: { ...hamil.jawaban, [kedua]: nilai } };
      expect(calonHamil(tersimpan, saudari)).not.toContain(ibu);
      const dibuka = terapkan(tersimpan, satu => ({ ...satu }));
      expect(dibuka.jawaban).toEqual(hamil.jawaban);
      expect(ditahan(dibuka)).toEqual(ditahan(hamil));
    }
  });

  test('saudari sebapak dicatat sesudah janin istri lain ayah, lalu centangnya dilepas: ibu saudari itu tidak ikut terhapus', () => {
    let k = berharta(720n);
    let ayah: IdOrang; let saudari: IdOrang;
    [k, ayah] = tetap(k, PW, 'AYAH', 'sebelum');
    k = lengkapi(k);
    const id = `hamilLain:${PW}`;
    k = terapkan(pilih(k, id, 'ada'), satu => centang(satu, tanya(satu, id), ayah, true));
    [k, saudari] = tambah(k, `saudara:${PW}`, 'SAUDARI_SEBAPAK');
    const dilepas = terapkan(k, satu => centang(satu, tanya(satu, id), ayah, false));
    expect(adaJanin(dilepas)).toBe(false);
    const idIbu = dilepas.graf.orang[saudari]!.idIbu!;
    expect(dilepas.graf.orang[idIbu]).toBeDefined();
    expect(dilepas.graf.orang[idIbu]!.nama).toBeUndefined();
    expect(() => daftarKartu(dilepas)).not.toThrow();
  });
});

// I1: tanda dari berkas lama dan dari kejadian "lahir" di Periksa bukan milik pertanyaan kehamilan, jadi tidak boleh ikut terhapus [R13-1].
describe('tanda "belum dikandung" yang bukan berasal dari jawaban kehamilan tetap berlaku', () => {
  const ubahNamaSaja = (kasus: Kasus) => pengurangKeadaan({ ...keadaanAwal(null, null), kasus }, { jenis: 'UBAH_KASUS', ubah: k => ({ ...k, nama: 'x' }) }).kasus!;
  function ibuHamil() {
    let k = berharta(720n);
    let ayah: IdOrang; let ibu: IdOrang; let saudari: IdOrang;
    [k, ayah] = tetap(k, PW, 'AYAH', 'sebelum');
    [k, ibu] = tetap(k, PW, 'IBU');
    [k, saudari] = tambah(lengkapiSebelum(k, `saudara:${PW}`), `saudara:${PW}`, 'SAUDARI_KANDUNG', 'sesudah');
    const kasus = tambahJanin(lengkapi(k), ibu, ayah);
    const janin = Object.values(kasus.graf.orang).find(o => o.statusHidup === 'dalamKandungan')!.id;
    return { kasus, ibu, saudari, janin, benar: { diberi: { [ibu]: 360n }, ditahan: 360n } };
  }

  test('kasus lama bertanda: mengubah nama tidak mengubah angka', () => {
    const { kasus, janin, benar } = ibuHamil();
    const { jawaban: _j, ...tanpaJawaban } = kasus;
    const sesudah = ubahNamaSaja({ ...tanpaJawaban, dikandungSetelahWafat: { [janin]: PW } } as Kasus);
    expect(sesudah.dikandungSetelahWafat).toEqual({ [janin]: PW });
    expect(ditahan(sesudah)).toEqual(benar);
  });

  test('"Ada yang lahir" di Periksa berlaku walau kehamilannya dijawab lewat isian', () => {
    const { kasus, ibu, janin, benar } = ibuHamil();
    const diakui = { ...kasus, jawaban: { ...kasus.jawaban, [`hamil:${PW}:${ibu}`]: 'ya' } };
    const sesudah = ubahNamaSaja({ ...diakui, peristiwa: [{ jenis: 'lahir', idOrang: janin, sesudahWafat: PW }] });
    expect(sesudah.dikandungSetelahWafat).toEqual({ [janin]: PW });
    expect(ditahan(sesudah)).toEqual(benar);
  });

  test('tanda milik janin yang sudah terhapus ikut dibuang', () => {
    const { kasus, janin } = ibuHamil();
    const { [janin]: _hapus, ...orang } = kasus.graf.orang;
    const sesudah = rapikanOrang(kasus, { ...kasus, dikandungSetelahWafat: { [janin]: PW }, graf: { ...kasus.graf, orang } }).kasus;
    expect(sesudah.dikandungSetelahWafat).toBeUndefined();
  });
});

// I2: satu kehamilan disebut dua kali: "perempuan lain, dari Ayah", lalu istri lain Ayah itu sendiri dicatat.
describe('istri lain ayah dicatat sesudah kehamilannya disebut lewat ayah', () => {
  function istriDicatatBelakangan(saudara: 'SAUDARI_KANDUNG' | 'SAUDARA_KANDUNG', sebutDulu: boolean) {
    let k: Kasus = { ...berharta(720n), madzhab: 'hanbali' };
    let ayah: IdOrang; let ibu: IdOrang; let kerabat: IdOrang; let istri: IdOrang;
    [k, ayah] = tetap(k, PW, 'AYAH', 'sesudah');
    [k, ibu] = tetap(k, PW, 'IBU');
    [k, kerabat] = tambah(lengkapiSebelum(k, `saudara:${PW}`), `saudara:${PW}`, saudara);
    k = lengkapi(k);
    const idLain = `hamilLain:${PW}`;
    if (sebutDulu) k = terapkan(pilih(k, idLain, 'ada'), satu => centang(satu, tanya(satu, idLain), ayah, true));
    [k, istri] = tambah(k, `pasangan:${ayah}`, 'ISTRI');
    k = lengkapiSebelum(k, idLain);
    return { k, ibu, kerabat, istri, idSama: `kehamilanSama:${PW}:${istri}`, idLain };
  }
  const nilai = (kasus: Kasus, id: string) => tanya(kasus, id).pilihan!.map(([satu]) => satu);
  const janinDi = (kasus: Kasus) => Object.values(kasus.graf.orang).filter(o => o.statusHidup === 'dalamKandungan');

  test.each([['SAUDARI_KANDUNG', 105n, 435n], ['SAUDARA_KANDUNG', 175n, 365n]] as const)('[HNB] %s: "orang yang sama" sama dengan hanya istri itu yang hamil', (saudara, bagianKerabat, mauquf) => {
    const { k, ibu, kerabat, istri, idSama, idLain } = istriDicatatBelakangan(saudara, true);
    // Istri itu belum pernah ditawarkan: jawaban lama tidak berlaku lagi, dan centang lamanya tetap ada.
    expect([nilaiPilihan(k, tanya(k, idLain)), dicentang(k, tanya(k, idLain)).length]).toEqual([undefined, 1]);
    const dicentangJuga = hamilkan(k, PW, istri);
    expect(nilai(dicentangJuga, idSama)).toEqual(['sama', 'lain']);
    expect(tanya(dicentangJuga, idSama).kurang).not.toBeNull();
    const dipindah = pilih(dicentangJuga, idSama, 'sama');
    expect(janinDi(dipindah).map(o => o.idIbu)).toEqual([istri]);
    expect(dicentang(dipindah, tanya(dipindah, idLain))).toEqual([istri]);
    expect(cari(dipindah, idSama)).toBeUndefined();
    const benar = { diberi: { [ibu]: 120n, [istri]: 60n, [kerabat]: bagianKerabat }, ditahan: mauquf };
    expect(ditahan(lengkapi(dipindah))).toEqual(benar);
    expect(ditahan({ ...lengkapi(dipindah), madzhab: 'syafii' })).toEqual({ diberi: { [ibu]: 120n, [istri]: 60n }, ditahan: 540n });
    const pembanding = istriDicatatBelakangan(saudara, false);
    const hanyaIstri = hamilkan(pembanding.k, PW, pembanding.istri);
    expect(cari(hanyaIstri, pembanding.idSama)).toBeUndefined();
    expect(Object.values(ditahan(lengkapi(hanyaIstri)).diberi)).toEqual(Object.values(benar.diberi));
  });

  test('"keduanya hamil" mencatat dua janin, dan masih bisa diganti; istri tidak dicentang membiarkan yang sudah disebut', () => {
    const { k, istri, idSama, idLain } = istriDicatatBelakangan('SAUDARI_KANDUNG', true);
    const dua = pilih(hamilkan(k, PW, istri), idSama, 'lain');
    expect([janinDi(dua).length, tanya(dua, idSama).kurang]).toEqual([2, null]);
    expect(janinDi(pilih(dua, idSama, 'sama')).map(o => o.idIbu)).toEqual([istri]);
    const dilepas = hamilkan(dua, PW, istri, false);
    expect(janinDi(dilepas).map(o => o.idIbu)).not.toContain(istri);
    expect(cari(dilepas, idSama)).toBeUndefined();
    const dibuka = pilih(k, idLain, 'ada');
    expect([janinDi(dibuka).length, tanya(dibuka, idLain).kurang]).toEqual([1, null]);
  });
});
