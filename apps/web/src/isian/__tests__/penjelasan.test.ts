// Bagian tiap orang per harta beserta alasannya, dan keterangan satu orang di pohon.
import { describe, expect, test } from 'vitest';
import type { IdOrang } from '@waris/engine';
import { kasusBaru, type Kasus } from '../../kasus';
import { jelaskanOrang } from '../penjelasan';
import { hasilTiapHarta, kartuLengkap, penerimaHarta } from '../pembagian';
import { aturKeadaan, aturWaktu, centang, jawabPilihan, tambahOrang } from '../perubahan';
import { sebutan, teksPolos } from '../sebutan';
import { gabungKejadian } from '../waktuWafat';
import { beriNama } from './alat';
import { cari, isi, jawab, lengkapi, semua, susun } from './keluargaUji';

const hubungan = (kasus: Kasus, id: IdOrang) => jelaskanOrang(kasus, id)!.baris.find(b => b.label === 'Hubungan')!.isi;
const sebabPolos = (kasus: Kasus, id: IdOrang) =>
  hasilTiapHarta(kasus, id).map(h => [h.harta, h.status, h.teks, teksPolos(kasus, h.sebab)]);
const ahmad = () => beriNama(kasusBaru('L'), 'PEWARIS', 'Ahmad');

test('istri kedua menikah lagi: nomor istri tidak tertukar', () => {
  const { kasus, id: [pertama, kedua] } = susun(ahmad(), ['PEWARIS', 'ISTRI'], ['PEWARIS', 'ISTRI', 'sesudah']);
  const tanya = cari(kasus, `pasangan:${kedua}`)!;
  const menikah = tambahOrang(kasus, tanya, 'SUAMI');
  const suami = cari(menikah, tanya.id)!.orang[0]!;
  const dijawab = aturKeadaan(menikah, cari(menikah, tanya.id)!, suami, 'hidup');
  expect([pertama!, kedua!].map(id => sebutan(dijawab, id))).toEqual(['Istri ke-1', 'Istri ke-2']);
  expect(penerimaHarta(dijawab, kedua!)!.has(suami)).toBe(true);
  expect(penerimaHarta(dijawab, kedua!)!.has('PEWARIS')).toBe(false);
});

test('tidak mendapat bagian: penghalangnya disebut sesuai engine', () => {
  const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak'], ['anak:PEWARIS', 'tidak']),
    ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum'], ['PEWARIS', 'SAUDARA_KANDUNG'], ['PEWARIS', 'SAUDARA_SEBAPAK']);
  const [, , kandung, sebapak] = dasar.id as [IdOrang, IdOrang, IdOrang, IdOrang];
  expect(hasilTiapHarta(dasar.kasus, kandung)[0]!.status).toBe('ya');
  expect(hasilTiapHarta(dasar.kasus, sebapak)[0]).toMatchObject({ status: 'tidak', sebab: ['Terhalang ', { orang: kandung }] });
});

test('hubungan di keterangan menandai orang yang disebut, termasuk "Suami Istri ke-2"', () => {
  let kasus = ahmad();
  kasus = tambahOrang(kasus, cari(kasus, 'pasangan:PEWARIS')!, 'ISTRI');
  const istri = cari(kasus, 'pasangan:PEWARIS')!.orang[0]!;
  expect(hubungan(kasus, istri)).toEqual(['Istri ', { orang: 'PEWARIS' }]);
  kasus = aturKeadaan(kasus, cari(kasus, 'pasangan:PEWARIS')!, istri, 'wafat');
  const kosong = jelaskanOrang(kasus, istri)!;
  expect(kosong.adaKosong).toBe(true);
  expect(kosong.baris.filter(b => b.kosong).map(b => teksPolos(kasus, b.isi))).toEqual(['Sebelum atau sesudah Ahmad?']);
  kasus = aturWaktu(kasus, cari(kasus, 'pasangan:PEWARIS')!, istri, 'sesudah');
  const nikah = semua(kasus).find(p => p.milik === istri && p.kunci.includes('SUAMI'))!;
  kasus = tambahOrang(kasus, nikah, 'SUAMI');
  const suami = semua(kasus).find(p => p.id === nikah.id)!.orang[0]!;
  expect(hubungan(kasus, suami)).toEqual(['Suami ', { orang: istri }]);
});

test('cucu dari anak perempuan yang ikut wafat tetap punya sebutan, bukan "Kerabat"', () => {
  const { kasus, id: [putri] } = susun(ahmad(), ['PEWARIS', 'ANAK_PR', 'sebelum']);
  const cucu = isi(kasus, putri!, 'ANAK_PR', 'sesudah');
  expect(sebutan(cucu.kasus, cucu.id)).toBe('Anak perempuan dari Anak perempuan');
});

describe('keterangan satu orang', () => {
  test('almarhum pertama tidak bisa diubah; orang yang tidak ada tidak punya keterangan', () => {
    expect(jelaskanOrang(ahmad(), 'PEWARIS')).toEqual(
      { judul: 'Ahmad', baris: [{ label: 'Keadaan', isi: ['Almarhum'] }], bisaDiubah: false, adaKosong: false });
    expect(jelaskanOrang(ahmad(), 'tidak-ada')).toBeNull();
  });
  test('belum dipilih, belum tahu kabarnya, lalu lengkap', () => {
    let kasus = ahmad();
    kasus = tambahOrang(kasus, cari(kasus, 'anak:PEWARIS')!, 'ANAK_LK');
    const anak = cari(kasus, 'anak:PEWARIS')!.orang[0]!;
    const baris = () => jelaskanOrang(kasus, anak)!.baris.map(b => [b.label, teksPolos(kasus, b.isi)]);
    expect(baris()).toContainEqual(['Keadaan', 'Masih hidup atau wafat?']);
    expect(baris()).toContainEqual(['Ibu', 'Belum dicatat, tidak memengaruhi harta Ahmad']);
    kasus = aturKeadaan(kasus, cari(kasus, 'anak:PEWARIS')!, anak, 'belumTahu');
    expect(baris()).toContainEqual(['Kabar', 'Hilang tanpa kabar atau tidak?']);
    kasus = aturKeadaan(kasus, cari(kasus, 'anak:PEWARIS')!, anak, 'hidup');
    expect(baris()).toContainEqual(['Keadaan', 'Masih hidup']);
    expect(jelaskanOrang(kasus, anak)).toMatchObject({ judul: 'Anak laki-laki', bisaDiubah: true, adaKosong: false });
  });
});

describe('harta tiap almarhum', () => {
  test('penyebab wafat Ali terhalang dari harta Ali saja [R02-8]', () => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']),
      ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }], ['PEWARIS', 'ANAK_LK', 'hidup', { nama: 'Budi' }], ['PEWARIS', 'ANAK_PR']);
    const [ali, budi] = dasar.id as [IdOrang, IdOrang];
    let kasus = lengkapi(dasar.kasus);
    expect(kartuLengkap(kasus, ali)).toBe(true);
    kasus = jawabPilihan(kasus, cari(kasus, `sebab:${ali}`)!, 'ada');
    kasus = centang(kasus, cari(kasus, `sebab:${ali}`)!, budi, true);
    kasus = lengkapi(kasus);
    expect(sebabPolos(kasus, budi)).toEqual([
      ['Harta Ahmad', 'ya', 'Mendapat bagian', ''],
      ['Harta Ali', 'tidak', 'Tidak mendapat bagian', 'Menjadi penyebab wafatnya Ali'],
    ]);
  });

  test('yang wafat bersamaan tidak saling mewarisi [R12-6]', () => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']),
      ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }], ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Badu' }], ['PEWARIS', 'ANAK_PR']);
    const [ali, badu] = dasar.id as [IdOrang, IdOrang];
    const rantai = lengkapi(gabungKejadian(dasar.kasus, ali, badu, 'serentak'));
    expect(penerimaHarta(rantai, ali)!.has(badu)).toBe(false);
    expect(penerimaHarta(rantai, badu)!.has(ali)).toBe(false);
    expect(sebabPolos(rantai, ali)).toContainEqual(['Harta Badu', 'tidak', 'Tidak mendapat bagian', 'Yang wafat bersamaan tidak saling mewarisi']);

    const pertama = lengkapi(gabungKejadian(dasar.kasus, 'PEWARIS', ali, 'serentak'));
    expect(penerimaHarta(pertama, 'PEWARIS')!.has(ali)).toBe(false);
    expect(penerimaHarta(pertama, ali)!.has('PEWARIS')).toBe(false);
    // M2: terhadap almarhum yang wafat belakangan, sebabnya "wafat lebih dulu", bukan "bersamaan".
    expect(sebabPolos(pertama, ali)).toEqual([
      ['Harta Ahmad', 'tidak', 'Tidak mendapat bagian', 'Yang wafat bersamaan tidak saling mewarisi'],
      ['Harta Badu', 'tidak', 'Tidak mendapat bagian', 'Wafat lebih dulu dari Badu'],
    ]);
  });

  test('belum terjawab: tidak menebak bagian, menyebut sisa pertanyaan', () => {
    let kasus = ahmad();
    kasus = tambahOrang(kasus, cari(kasus, 'anak:PEWARIS')!, 'ANAK_LK');
    const anak = cari(kasus, 'anak:PEWARIS')!.orang[0]!;
    expect(hasilTiapHarta(kasus, anak)).toEqual([]);
    kasus = aturKeadaan(kasus, cari(kasus, 'anak:PEWARIS')!, anak, 'hidup');
    expect(kartuLengkap(kasus, 'PEWARIS')).toBe(false);
    expect(hasilTiapHarta(kasus, anak)[0]!.teks).toBe('Sementara: mendapat bagian');
    kasus = tambahOrang(kasus, cari(kasus, 'anak:PEWARIS')!, 'ANAK_PR');
    const sisa = semua(kasus).filter(p => p.kurang !== null).length;
    expect(sebabPolos(kasus, anak)).toEqual([['Harta Ahmad', 'belum', 'Dihitung sesudah semua terjawab', `Tinggal ${sisa} pertanyaan lagi`]]);
  });

  // Engine satu harta menganggap orang `tidakDiketahui` bukan ahli waris; itu tidak boleh tampil sebagai jawaban [R13-6].
  test('ada yang belum pasti: belum bisa dihitung', () => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']), ['PEWARIS', 'ANAK_LK', 'belumTahu'], ['PEWARIS', 'ANAK_PR']);
    const [hilang, anak] = dasar.id as [IdOrang, IdOrang];
    const kasus = lengkapi(dasar.kasus);
    expect(penerimaHarta(kasus, 'PEWARIS')).toBeNull();
    expect(sebabPolos(kasus, hilang)).toEqual([['Harta Ahmad', 'belum', 'Belum bisa dihitung', 'Masih ada yang belum pasti']]);
    expect(sebabPolos(kasus, anak)[0]![1]).toBe('belum');
  });

  test('yang dikandung sesudah seseorang wafat tidak mewarisi hartanya', () => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']), ['PEWARIS', 'ANAK_LK'], ['PEWARIS', 'ANAK_PR']);
    const [putra, putri] = dasar.id as [IdOrang, IdOrang];
    const kasus: Kasus = { ...lengkapi(dasar.kasus), dikandungSetelahWafat: { [putra]: 'PEWARIS' } };
    expect([...penerimaHarta(kasus, 'PEWARIS')!]).toEqual([putri]);
  });
});

describe('gharqa yang tidak dibagi terpisah: tidak ditebak', () => {
  const keluarga = () => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']),
      ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Hasan' }], ['PEWARIS', 'ANAK_PR', 'hidup', { nama: 'Siti' }]);
    const [hasan, siti] = dasar.id as [IdOrang, IdOrang];
    const wati = isi(dasar.kasus, hasan, 'ISTRI', 'hidup', { nama: 'Wati' });
    return { kasus: lengkapi(gabungKejadian(wati.kasus, 'PEWARIS', hasan, 'tidakDiketahui')), hasan, siti, wati: wati.id };
  };

  test('[HNB] saling mewarisi dari tilad [R13-19]', () => {
    const { kasus: dasar, hasan, siti, wati } = keluarga();
    const kasus: Kasus = { ...dasar, madzhab: 'hanbali' };
    const belum = [['Harta Ahmad', 'belum', 'Belum bisa dihitung',
      'Menurut madzhab Hanbali mereka saling mewarisi; rinciannya belum bisa ditampilkan di sini']];
    expect(penerimaHarta(kasus, 'PEWARIS')).toBeNull();
    for (const id of [wati, siti, hasan]) expect(sebabPolos(kasus, id)).toEqual(belum);
  });

  test('[SYF] urutan terlupakan ditahan [R13-10]', () => {
    const { kasus: dasar, hasan, siti } = keluarga();
    const kasus: Kasus = { ...dasar, gharqa: { ...dasar.gharqa!, keadaan: 'terlupakan' } };
    const belum = [['Harta Ahmad', 'belum', 'Belum bisa dihitung', 'Urutan wafatnya pernah diketahui lalu terlupa, jadi pembagiannya ditahan dulu']];
    expect(penerimaHarta(kasus, 'PEWARIS')).toBeNull();
    for (const id of [siti, hasan]) expect(sebabPolos(kasus, id)).toEqual(belum);
  });

  test('terlupakan di tengah rantai belum didukung engine, untuk semua harta', () => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']),
      ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }], ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Badu' }], ['PEWARIS', 'ANAK_PR', 'hidup', { nama: 'Siti' }]);
    const [ali, badu, siti] = dasar.id as [IdOrang, IdOrang, IdOrang];
    const serentak = lengkapi(gabungKejadian(dasar.kasus, ali, badu, 'serentak'));
    const kasus: Kasus = { ...serentak, urutanWafat: [{ anggota: [ali, badu], keadaan: 'terlupakan' }] };
    expect(sebabPolos(kasus, siti).map(([, status, , sebab]) => [status, sebab])).toEqual(
      Array(3).fill(['belum', 'Keadaan keluarga seperti ini belum bisa dihitung di aplikasi ini']));
  });
});

describe('engine menolak: tidak disebut "belum pasti"', () => {
  const anakTunggal = (ubah: (kasus: Kasus, anak: IdOrang) => Kasus) => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']), ['PEWARIS', 'ANAK_LK', 'hidup', { nama: 'Budi' }]);
    return { kasus: lengkapi(ubah(lengkapi(dasar.kasus), dasar.id[0]!)), anak: dasar.id[0]! };
  };

  test.each([
    ['Berbeda agama dengan Ahmad', (kasus: Kasus, anak: IdOrang): Kasus =>
      ({ ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, [anak]: { ...kasus.graf.orang[anak]!, agama: 'nonIslam' } } } })],
    ['Menjadi penyebab wafatnya Ahmad', (kasus: Kasus, anak: IdOrang): Kasus => ({ ...kasus, penyebabWafat: { PEWARIS: [anak] } })],
  ])('tidak ada ahli waris, penghalangnya tetap disebut: %s', (sebab, ubah) => {
    const { kasus, anak } = anakTunggal(ubah);
    expect(penerimaHarta(kasus, 'PEWARIS')).toEqual(new Set());
    expect(sebabPolos(kasus, anak)).toEqual([['Harta Ahmad', 'tidak', 'Tidak mendapat bagian', sebab]]);
  });

  test('madzhab yang metodenya belum ada', () => {
    const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']), ['PEWARIS', 'ANAK_PR', 'sebelum']);
    const cucu = isi(dasar.kasus, dasar.id[0]!, 'ANAK_PR');
    const kasus: Kasus = { ...lengkapi(cucu.kasus), madzhab: 'hanafi' };
    expect(sebabPolos(kasus, cucu.id)).toEqual([['Harta Ahmad', 'belum', 'Belum bisa dihitung',
      'Keadaan keluarga seperti ini belum bisa dihitung di aplikasi ini']]);
  });
});

test('wafat lebih dulu disebut terhadap pemilik kartunya, bukan almarhum pertama', () => {
  const dasar = susun(ahmad(), ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }]);
  const rina = isi(dasar.kasus, dasar.id[0]!, 'ISTRI', 'sebelum', { nama: 'Rina' });
  expect(teksPolos(rina.kasus, jelaskanOrang(rina.kasus, rina.id)!.baris.find(b => b.label === 'Keadaan')!.isi)).toBe('Wafat lebih dulu dari Ali');
});

test('dikandung: dihitung per kejadian seperti engine, dan sebabnya disebut', () => {
  const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']),
    ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }], ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Badu' }], ['PEWARIS', 'ANAK_PR']);
  const [ali, badu] = dasar.id as [IdOrang, IdOrang];
  const bayi = isi(lengkapi(gabungKejadian(dasar.kasus, ali, badu, 'serentak')), badu, 'ANAK_LK', 'hidup', { nama: 'Bayi' });
  const kasus: Kasus = { ...lengkapi(bayi.kasus), dikandungSetelahWafat: { [bayi.id]: ali } };
  expect(penerimaHarta(kasus, badu)!.has(bayi.id)).toBe(false);
  expect(sebabPolos(kasus, bayi.id)[0]).toEqual(['Harta Ahmad', 'tidak', 'Tidak mendapat bagian', 'Belum dikandung saat Ahmad wafat']);
});

// [R02-1] juga dipakai gerbang madzhab untuk "belum dikaji": jangan dibaca sebagai "harta ke baitul mal".
test.each(['hanbali', 'hanafi'] as const)('hanya istri, %s: penolakan "belum dikaji" bukan "harta sudah habis"', madzhab => {
  const { kasus: dasar, id: [istri] } = susun(ahmad(), ['PEWARIS', 'ISTRI', 'hidup', { nama: 'Rina' }]);
  const kasus: Kasus = { ...lengkapi(dasar), madzhab };
  expect(sebabPolos(kasus, istri!)).toEqual([['Harta Ahmad', 'belum', 'Belum bisa dihitung',
    'Keadaan keluarga seperti ini belum bisa dihitung di aplikasi ini']]);
});

test.each(['sebelum', 'serentak', 'tidakDiketahui'] as const)('lahir sesudah Ali wafat tetapi urutannya %s: tidak melempar, sebabnya disebut', waktu => {
  const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']),
    ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }], ['PEWARIS', 'ANAK_PR', 'hidup', { nama: 'Siti' }]);
  const [ali, siti] = dasar.id as [IdOrang, IdOrang];
  const bayi = isi(dasar.kasus, ali, 'ANAK_LK', 'sesudah', { nama: 'Bayi' });
  const lengkap = lengkapi(bayi.kasus);
  // Bayi wafat lebih dulu dari Ali (atau bersamaan), padahal tercatat baru lahir sesudah Ali wafat.
  const urutanWafat: Kasus['urutanWafat'] = waktu === 'sebelum' ? [bayi.id, ali] : [{ anggota: [ali, bayi.id], keadaan: waktu }];
  const kasus: Kasus = { ...lengkap, urutanWafat, dikandungSetelahWafat: { [bayi.id]: ali } };
  for (const mayit of ['PEWARIS', ali, bayi.id]) expect(penerimaHarta(kasus, mayit)).toBeNull();
  expect(sebabPolos(kasus, siti)[0]).toEqual(['Harta Ahmad', 'belum', 'Belum bisa dihitung',
    'Bayi tercatat lahir sesudah Ali wafat, padahal wafatnya tidak sesudah Ali. Periksa urutan wafatnya']);
});

test.each(['syafii', 'hanbali'] as const)('cucu dari anak perempuan yang menjadi penyebab wafat, %s: sebabnya disebut', madzhab => {
  const dasar = susun(jawab(ahmad(), ['pasangan:PEWARIS', 'tidak']), ['PEWARIS', 'ANAK_PR', 'sebelum', { nama: 'Putri' }]);
  const cucu = isi(dasar.kasus, dasar.id[0]!, 'ANAK_PR', 'hidup', { nama: 'Cucu' });
  const lengkap = lengkapi(cucu.kasus);
  // Tanpa penerima, kartunya membuka pertanyaan lagi: lengkapi ulang.
  const kasus = lengkapi({ ...lengkap, madzhab, penyebabWafat: { PEWARIS: [cucu.id] }, jawaban: { ...lengkap.jawaban, 'sebab:PEWARIS': 'ada' } });
  expect(sebabPolos(kasus, cucu.id)).toEqual([['Harta Ahmad', 'tidak', 'Tidak mendapat bagian', 'Menjadi penyebab wafatnya Ahmad']]);
});
