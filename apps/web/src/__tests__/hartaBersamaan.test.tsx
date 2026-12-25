// Harta yang wafat bersamaan dengan almarhum pertama (gharqa): diisi per orang, dan yang berharta mendapat kartunya sendiri [R13-10].
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { jalankan } from '@waris/latihan';
import { ringkas } from '../hasil/ringkasan';
import { hasilTiapHarta, penerimaHarta } from '../isian/pembagian';
import { daftarKartu } from '../isian/pertanyaan';
import { aturHartaBersamaan, aturKeadaan, aturWaktu, jawabPilihan, rapikanOrang, tambahOrang, tersimpanDiKartu } from '../isian/perubahan';
import { gabungKejadian } from '../isian/waktuWafat';
import { sebutan } from '../isian/sebutan';
import { cari, diKartu, isi, lengkapi, semua, susun } from '../isian/__tests__/keluargaUji';
import { pengurangKeadaan } from '../keadaan';
import { kasusBaru, rapikanKeadaan, type Kasus } from '../kasus';
import { Hasil } from '../layar/Hasil';
import { JawabKeadaan } from '../layar/periksa/JawabKeadaan';
import { Wizard } from '../layar/Wizard';
import { KisahHarta } from '../layar/periksa/KisahHarta';
import { PohonIsian } from '../layar/keluarga/PohonIsian';
import { LangkahHarta } from '../layar/wizard/LangkahHarta';

afterEach(cleanup);

const JUTA_120 = 120_000_000n;

/** Ahmad dan anaknya, Ali, wafat bersamaan; Ahmad meninggalkan istri. */
function ahmadDanAli() {
  const awal = susun({ ...kasusBaru('L'), tirkah: { kotor: JUTA_120, tajhiz: 0n, hutang: 0n, wasiat: 0n } },
    ['PEWARIS', 'ISTRI'], ['PEWARIS', 'ANAK_LK', 'hidup', { nama: 'Ali' }]);
  const ali = awal.id[1]!;
  const wafat = aturKeadaan(awal.kasus, cari(awal.kasus, 'anak:PEWARIS')!, ali, 'wafat');
  const kasus = aturWaktu(wafat, cari(wafat, 'anak:PEWARIS')!, ali, 'serentak');
  return { kasus, ali, istri: awal.id[0]! };
}
const pemilikKartu = (kasus: Kasus) => daftarKartu(kasus).map(kartu => kartu.milik);

test('belum diisi, Rp 0, dan berharta: hanya yang berharta mendapat kartu, sesudah kartu almarhum pertama', () => {
  const { kasus, ali } = ahmadDanAli();
  expect(kasus.gharqa!.tirkah).toEqual({});
  expect(pemilikKartu(kasus)).toEqual(['PEWARIS']);
  expect(pemilikKartu(aturHartaBersamaan(kasus, ali, 0n))).toEqual(['PEWARIS']);
  const berharta = aturHartaBersamaan(kasus, ali, JUTA_120);
  expect(pemilikKartu(berharta)).toEqual(['PEWARIS', ali]);
  expect(diKartu(berharta, ali)).toEqual(expect.arrayContaining([`pasangan:${ali}`, `anak:${ali}`]));
  expect(diKartu(berharta, 'PEWARIS')).not.toContain(`anak:${ali}`);
  // Ahmad tidak ditanya di kartu Ali: ia tidak tercatat di pertanyaan mana pun di sana [R13-10].
  expect(daftarKartu(lengkapi(berharta))[1]!.daftar.flatMap(p => p.orang)).not.toContain('PEWARIS');
});

test('harta Ali dibagi terpisah dan Ahmad tidak menerima', () => {
  const { kasus, ali, istri } = ahmadDanAli();
  const diisi = aturHartaBersamaan(kasus, ali, JUTA_120);
  const berharta = lengkapi(jawabPilihan(diisi, cari(diisi, `ibu:${ali}`)!, istri));
  const ringkasan = ringkas(berharta, jalankan(berharta));
  expect(ringkasan.gharqa!.harta.map(harta => harta.mayit)).toEqual(['PEWARIS', ali]);
  expect(Object.keys(ringkasan.gharqa!.harta[1]!.saham)).not.toContain('PEWARIS');
  expect([...penerimaHarta(berharta, ali)!]).toEqual([istri]);   // ibunya
  expect(hasilTiapHarta(berharta, istri).map(satu => satu.status)).toEqual(['ya', 'ya']);
  expect(hasilTiapHarta(berharta, ali)).toHaveLength(1);
});

test('harta Ali jadi Rp 0 sesudah kartunya terisi: keluarganya tetap tersimpan, disebut, dan kembali bersama kartunya', () => {
  const { kasus, ali } = ahmadDanAli();
  const berharta = aturHartaBersamaan(kasus, ali, JUTA_120);
  const p = cari(berharta, `pasangan:${ali}`)!;
  const ada = tambahOrang(berharta, p, 'ISTRI');
  const istriAli = cari(ada, p.id)!.orang[0]!;
  const beristri = aturKeadaan(ada, cari(ada, p.id)!, istriAli, 'hidup');
  const kosong = aturHartaBersamaan(beristri, ali, 0n);
  expect(tersimpanDiKartu(kosong, ali)).toEqual([istriAli]);
  expect(rapikanOrang(kosong, kosong).kasus.graf.orang[istriAli]).toBeDefined();
  expect(cari(aturHartaBersamaan(kosong, ali, JUTA_120), p.id)!.orang).toEqual([istriAli]);

  render(<LangkahHarta kasus={kosong} ubah={() => undefined} />);
  expect(screen.getByText(new RegExp(`${sebutan(kosong, istriAli)}.* tetap tersimpan`))).toBeDefined();
});

test('anak Ali ditanyakan di satu tempat saja, dan jawabannya ikut pindah bersama kartu Ali', () => {
  const { kasus, ali } = ahmadDanAli();
  const p = cari(kasus, `anak:${ali}`)!;
  const ada = tambahOrang(kasus, p, 'ANAK_LK');
  const cucu = cari(ada, p.id)!.orang[0]!;
  const bercucu = aturKeadaan(ada, cari(ada, p.id)!, cucu, 'hidup');
  const berharta = aturHartaBersamaan(bercucu, ali, JUTA_120);
  expect(diKartu(berharta, ali)).toContain(p.id);
  expect(daftarKartu(berharta).flatMap(k => k.daftar).filter(satu => satu.orang.includes(cucu)).map(satu => satu.id)).toEqual([p.id]);
});

test('yang tak lagi wafat bersamaan kehilangan hartanya', () => {
  const { kasus, ali } = ahmadDanAli();
  const berharta = aturHartaBersamaan(kasus, ali, JUTA_120);
  const p = cari(berharta, 'anak:PEWARIS')!;
  const belakangan = rapikanKeadaan(aturWaktu(berharta, p, ali, 'sesudah'));
  expect(belakangan.gharqa).toBeUndefined();
  expect(gabungKejadian(belakangan, 'PEWARIS', ali, 'serentak').gharqa!.tirkah).toEqual({});
});

test('pohon samping: harta Ali bisa dipilih', () => {
  const { kasus, ali } = ahmadDanAli();
  render(<PohonIsian kasus={aturHartaBersamaan(kasus, ali, JUTA_120)} sedangDiisi="PEWARIS" saatPilih={() => undefined} />);
  const pilihan = screen.getByRole('radio', { name: 'Harta Ali' });
  fireEvent.click(pilihan);
  expect(pilihan.getAttribute('aria-checked')).toBe('true');
});

let terakhir: Kasus;
function Uji({ awal, langkah }: { awal: Kasus; langkah: number }) {
  const [keadaan, kirim] = useReducer(pengurangKeadaan, { layar: 'wizard', langkah, kasus: awal, tujuan: null, jenisKasus: 'nyata' } as never);
  terakhir = keadaan.kasus!;
  return <Wizard keadaan={keadaan} kirim={kirim} />;
}

test('langkah Harta: isian per orang hanya bila ada yang wafat bersamaan', () => {
  render(<LangkahHarta kasus={kasusBaru('L')} ubah={() => undefined} />);
  expect(screen.queryByRole('textbox', { name: /^Harta Ali/ })).toBeNull();
  cleanup();
  const { kasus, ali } = ahmadDanAli();
  render(<Uji awal={{ ...kasus, pintu: 'baru' }} langkah={2} />);
  fireEvent.change(screen.getByRole('textbox', { name: 'Harta Ali' }), { target: { value: '120000000' } });
  expect(terakhir.gharqa!.tirkah[ali]!.kotor).toBe(JUTA_120);
  fireEvent.change(screen.getByRole('textbox', { name: 'Harta Ali' }), { target: { value: '' } });
  expect(terakhir.gharqa!.tirkah).toEqual({});
  fireEvent.click(screen.getByRole('button', { name: /Ali tidak punya harta/ }));
  expect(terakhir.gharqa!.tirkah[ali]!.kotor).toBe(0n);
});

test('Periksa: tautan "Isi harta Ali" membuka langkah Harta, lalu hilang sesudah diisi', () => {
  const { kasus, ali } = ahmadDanAli();
  render(<Uji awal={{ ...lengkapi(kasus), pintu: 'baru', saya: null }} langkah={4} />);
  fireEvent.click(screen.getByRole('button', { name: 'Isi harta Ali' }));
  const isian = screen.getByRole('textbox', { name: 'Harta Ali' });
  expect(document.activeElement).toBe(isian);
  fireEvent.change(isian, { target: { value: '120000000' } });
  fireEvent.click(screen.getByRole('button', { name: /Kembali ke Periksa/ }));
  expect(screen.queryByRole('button', { name: 'Isi harta Ali' })).toBeNull();
  expect(pemilikKartu(terakhir)).toEqual(['PEWARIS', ali]);
});

test.each([['sebelum', (kasus: Kasus, ali: string) => aturWaktu(kasus, cari(kasus, 'anak:PEWARIS')!, ali, 'sebelum')],
  ['hidup', (kasus: Kasus, ali: string) => aturKeadaan(kasus, cari(kasus, 'anak:PEWARIS')!, ali, 'hidup')]] as const)(
  'harta Ali Rp 0 lalu Ali jadi %s: keluarga yang tersimpan ikut hilang dan disebut', (_, ubahAli) => {
    const { kasus, ali } = ahmadDanAli();
    const berharta = aturHartaBersamaan(kasus, ali, JUTA_120);
    const p = cari(berharta, `pasangan:${ali}`)!;
    const ada = tambahOrang(berharta, p, 'ISTRI');
    const istriAli = cari(ada, p.id)!.orang[0]!;
    const kosong = aturHartaBersamaan(aturKeadaan(ada, cari(ada, p.id)!, istriAli, 'hidup'), ali, 0n);
    const hasil = rapikanOrang(kosong, ubahAli(kosong, ali));
    expect(hasil.lenyap).toEqual([istriAli]);
    expect(hasil.kasus.graf.orang[istriAli]).toBeUndefined();
  });

test('di Periksa, keadaan yang wafat bersamaan diubah lewat pertanyaannya di Keluarga, bukan diubah di tempat', () => {
  const { kasus, ali } = ahmadDanAli();
  const kirim = vi.fn();
  const ubah = vi.fn();
  render(<JawabKeadaan kasus={kasus} id={ali} milik="PEWARIS" ubah={ubah} kirim={kirim} />);
  expect(screen.queryAllByRole('radio')).toEqual([]);
  fireEvent.click(screen.getByRole('button', { name: /di Keluarga/ }));
  expect(kirim).toHaveBeenCalledWith({ jenis: 'KE_LANGKAH', langkah: 3, fokusTanya: 'anak:PEWARIS', dariPeriksa: true });
  expect(ubah).not.toHaveBeenCalled();
});

test('mengetik 0 berarti Rp 0; hanya isian yang dikosongkan yang berarti belum diisi', () => {
  const { kasus, ali } = ahmadDanAli();
  function Uji() {
    const [isiKasus, ubah] = useReducer((lama: Kasus, f: (k: Kasus) => Kasus) => f(lama), kasus);
    return <><LangkahHarta kasus={isiKasus} ubah={ubah} /><output>{String(isiKasus.gharqa!.tirkah[ali]?.kotor)}</output></>;
  }
  render(<Uji />);
  const isian = screen.getByRole<HTMLInputElement>('textbox', { name: `Harta ${sebutan(kasus, ali)}` });
  fireEvent.change(isian, { target: { value: '0' } });
  expect([isian.value, document.querySelector('output')!.textContent]).toEqual(['0', '0']);
  fireEvent.change(isian, { target: { value: '05' } });
  expect(isian.value).toBe('5');
  fireEvent.change(isian, { target: { value: '' } });
  expect([isian.value, document.querySelector('output')!.textContent]).toEqual(['', 'undefined']);
});

// ─── Angka pembagian ──────────────────────────────────────────────────────────

/** Ahmad dan Ali wafat bersamaan; istri Ahmad ibu Ali dan ibu Umar. Harta masing-masing Rp 120 juta kecuali disebut lain. */
function keluargaAhmad(hartaAli = JUTA_120) {
  const { kasus, ali, istri } = ahmadDanAli();
  const { kasus: berumar, id: umar } = isi(kasus, 'PEWARIS', 'ANAK_LK', 'hidup', { nama: 'Umar', ubah: { idIbu: istri } });
  // Ibu Ali ditanyakan di kartu Ahmad atau di kartu Ali; dijawab selagi Ali berharta supaya keduanya ada.
  const berharta = aturHartaBersamaan(berumar, ali, JUTA_120);
  const beribu = aturHartaBersamaan(jawabPilihan(berharta, cari(berharta, `ibu:${ali}`)!, istri), ali, hartaAli);
  return { kasus: beribu, ali, umar, istri };
}

/** Rupiah yang diterima tiap orang, per harta. */
function nominalPerHarta(kasus: Kasus) {
  const { gharqa } = ringkas(kasus, jalankan(kasus));
  return Object.fromEntries(gharqa!.harta.map(harta => [harta.mayit, Object.fromEntries(Object.entries(harta.nominal).filter(([, rp]) => rp > 0n))]));
}

/** Nenek = ibu istri Ahmad; Cucu = anak laki-laki Umar. */
function denganAhliWarisLanjutan(awal: Kasus, umar: string, istri: string) {
  const nenek = isi(awal, istri, 'IBU', 'hidup', { nama: 'Nenek' });
  const cucu = isi(nenek.kasus, umar, 'ANAK_LK', 'hidup', { nama: 'Cucu' });
  return { kasus: cucu.kasus, nenek: nenek.id, cucu: cucu.id };
}
const wafatSesudah = (kasus: Kasus, id: string) => aturWaktu(aturKeadaan(kasus, pertanyaan(kasus, id), id, 'wafat'), pertanyaan(kasus, id), id, 'sesudah');
const pertanyaan = (kasus: Kasus, id: string) => semua(kasus).find(p => p.orang.includes(id))!;

test('dua berharta: harta Ahmad untuk istri 1/8 dan Umar; harta Ali untuk ibunya 1/3 dan saudaranya', () => {
  const { kasus, ali, umar, istri } = keluargaAhmad();
  expect(nominalPerHarta(lengkapi(kasus))).toEqual({
    PEWARIS: { [istri]: 15_000_000n, [umar]: 105_000_000n },
    [ali]: { [istri]: 40_000_000n, [umar]: 80_000_000n },
  });
});

test('satu berharta, satu Rp 0: hanya harta Ahmad', () => {
  const { kasus, ali, umar, istri } = keluargaAhmad(0n);
  expect(nominalPerHarta(lengkapi(kasus))).toEqual({ PEWARIS: { [istri]: 15_000_000n, [umar]: 105_000_000n }, [ali]: {} });
});

test('suami istri tanpa anak, istri Rp 0 tanpa keluarga tercatat: Hasil tampil dan seluruh harta suami untuk saudaranya', () => {
  const awal = susun({ ...kasusBaru('L'), tirkah: { kotor: JUTA_120, tajhiz: 0n, hutang: 0n, wasiat: 0n } },
    ['PEWARIS', 'ISTRI'], ['PEWARIS', 'SAUDARA_KANDUNG', 'hidup', { nama: 'Badr' }]);
  const [istri, saudara] = awal.id as [string, string];
  const wafat = aturKeadaan(awal.kasus, pertanyaan(awal.kasus, istri), istri, 'wafat');
  const kasus = lengkapi(aturWaktu(wafat, pertanyaan(wafat, istri), istri, 'serentak'));
  expect(nominalPerHarta(kasus)).toEqual({ PEWARIS: { [saudara]: JUTA_120 } });
  expect(hasilTiapHarta(kasus, saudara).map(satu => satu.status)).toEqual(['ya']);
  render(<><Hasil kasus={kasus} idSesi="uji-harta-nol" tujuan="hitung" kirim={() => {}} /><PohonIsian kasus={kasus} sedangDiisi="PEWARIS" saatPilih={() => undefined} /></>);
  expect(screen.getByText('1 harta, terpisah', { exact: false })).toBeDefined();
});

test('istri wafat sesudahnya: bagiannya dari kedua harta diteruskan ke ibunya 1/6 dan Umar', () => {
  const dasar = keluargaAhmad();
  const lanjutan = denganAhliWarisLanjutan(dasar.kasus, dasar.umar, dasar.istri);
  const kasus = lengkapi(wafatSesudah(lanjutan.kasus, dasar.istri));
  expect(nominalPerHarta(kasus)).toEqual({
    PEWARIS: { [dasar.umar]: 117_500_000n, [lanjutan.nenek]: 2_500_000n },
    [dasar.ali]: { [dasar.umar]: 113_333_333n, [lanjutan.nenek]: 6_666_666n },
  });
});

test('kelompok kedua (istri dan Umar) wafat bersamaan sesudahnya: tidak saling mewarisi, diteruskan ke Cucu dan Nenek', () => {
  const dasar = keluargaAhmad();
  const lanjutan = denganAhliWarisLanjutan(dasar.kasus, dasar.umar, dasar.istri);
  const berurutan = wafatSesudah(wafatSesudah(lanjutan.kasus, dasar.istri), dasar.umar);
  const kasus = lengkapi(gabungKejadian(berurutan, dasar.istri, dasar.umar, 'serentak'));
  expect(kasus.urutanWafat).toEqual([{ anggota: [dasar.istri, dasar.umar], keadaan: 'serentak' }]);
  // Ibu Umar ikut wafat, jadi Nenek (ibunya ibu) mendapat 1/6 harta Umar: 105 juta → 17,5 + 87,5; 80 juta → 13,3 + 66,7.
  const dariTiapHarta = { [lanjutan.cucu]: 100_000_000n, [lanjutan.nenek]: 20_000_000n };
  expect(nominalPerHarta(kasus)).toEqual({ PEWARIS: dariTiapHarta, [dasar.ali]: dariTiapHarta });
});

test('kelompok yang wafat belakangan (tanpa kelompok pertama): tidak saling mewarisi atas harta Ahmad', () => {
  const awal = susun({ ...kasusBaru('L'), tirkah: { kotor: JUTA_120, tajhiz: 0n, hutang: 0n, wasiat: 0n } }, ['PEWARIS', 'ISTRI']);
  const istri = awal.id[0]!;
  const { kasus: beribu, id: [ali, umar] } = susun(awal.kasus, ['PEWARIS', 'ANAK_LK', 'hidup', { nama: 'Ali', ubah: { idIbu: istri } }],
    ['PEWARIS', 'ANAK_LK', 'hidup', { nama: 'Umar', ubah: { idIbu: istri } }]);
  const berumar = { id: umar! };
  const nenek = isi(beribu, istri, 'IBU', 'hidup', { nama: 'Nenek' });
  const berurutan = wafatSesudah(wafatSesudah(nenek.kasus, ali!), istri);
  const kasus = lengkapi(gabungKejadian(berurutan, ali!, istri, 'serentak'));
  const tampil = jalankan(kasus);
  if (tampil.jenis !== 'munasakhat' || tampil.hasil.status !== 'OK') throw new Error(tampil.jenis);
  // Ahmad: istri 15 juta, tiap anak 52,5 juta. Ali → Nenek 1/6, Umar 5/6; istri → Nenek 1/6, Umar 5/6.
  expect(Object.fromEntries(Object.entries(tampil.hasil.nominal).filter(([, rp]) => rp > 0n))).toEqual({ [berumar.id]: 108_750_000n, [nenek.id]: 11_250_000n });
});

// ─── Kalimat Periksa ──────────────────────────────────────────────────────────

const kisah = (kasus: Kasus) => render(<KisahHarta kasus={kasus} ubah={() => undefined} kirim={() => undefined} />).container.textContent!;

test('yang wafat bersamaan tidak disebut wafat sebelumnya; disebut sekali sebagai wafat bersamaan', () => {
  const { kasus, ali } = ahmadDanAli();
  const teks = kisah(lengkapi(kasus));
  expect(teks).not.toContain(`${sebutan(kasus, ali)} wafat.Sebelum`);
  expect(teks).not.toMatch(/Ali wafat\.|Ali[^.]*sudah wafat sebelumnya/);
  expect(teks.match(/wafat dalam kejadian yang sama/g)).toHaveLength(1);
  expect(teks).toMatch(/Almarhum dan Ali wafat dalam kejadian yang sama/);
  expect(teks).not.toContain('wafat sebelum almarhumAli');   // pohon kecil babak
});

test('babak kelompok yang wafat belakangan tidak menyebut rekannya wafat sebelumnya', () => {
  const dasar = keluargaAhmad();
  const lanjutan = denganAhliWarisLanjutan(dasar.kasus, dasar.umar, dasar.istri);
  const berurutan = wafatSesudah(wafatSesudah(lanjutan.kasus, dasar.istri), dasar.umar);
  const kasus = lengkapi(gabungKejadian(berurutan, dasar.istri, dasar.umar, 'serentak'));
  kisah(kasus);
  const cerita = screen.getAllByTestId('narasi').map(satu => satu.textContent ?? '');
  const sudahTiada = cerita.flatMap(teks => teks.split('.').filter(kalimat => kalimat.includes('sudah wafat sebelumnya')));
  // Babak Umar tidak menyebut ibunya, dan babak ibunya tidak menyebut Umar.
  expect(cerita).toHaveLength(3);
  expect(sudahTiada.join()).not.toMatch(/Umar|(^|,) Istri sudah/);
});

test('catatan "harta orang lain dihitung terpisah" tidak tampil bila harta yang wafat bersamaan ikut dibagi', () => {
  const { kasus, ali } = ahmadDanAli();
  expect(kisah(lengkapi(kasus))).toContain('dihitung terpisah');
  cleanup();
  expect(kisah(lengkapi(aturHartaBersamaan(kasus, ali, JUTA_120)))).not.toContain('dihitung terpisah');
});
