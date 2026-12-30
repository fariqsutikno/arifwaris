// Tujuh hal di layar Hasil yang bisa menyesatkan (docs/qa/tampungan-masalah-hasil.md).
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { KunciAhliWaris } from '@waris/engine';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru, type Kasus } from '../kasus';
import { terapkanKeadaan } from '../keadaanOrang';
import { Hasil } from '../layar/Hasil';
import { isian, jawabSisanya, tambahDzawil } from './fixtures/isian';

beforeEach(() => localStorage.clear());

const tirkah = (kotor: bigint) => ({ kotor, tajhiz: 0n, hutang: 0n, wasiat: 0n });
const dasar = (kunci: KunciAhliWaris[], kotor: bigint): Kasus => {
  const awal: Kasus = { ...kasusBaru('L'), tirkah: tirkah(kotor) };
  return { ...awal, graf: kunci.reduce((graf, k) => tambahAhliWaris(graf, 'PEWARIS', k), awal.graf) };
};
const anak = (kasus: Kasus) => Object.values(kasus.graf.orang).filter(o => o.idAyah === 'PEWARIS').map(o => o.id);
/** Janin `J` dari istri almarhum. */
const janin = (kasus: Kasus): Kasus => {
  const idIstri = kasus.graf.pernikahan.find(n => n.idSuami === 'PEWARIS')!.idIstri;
  return { ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang,
    J: { id: 'J', jenisKelamin: 'L', idAyah: 'PEWARIS', idIbu: idIstri, statusHidup: 'dalamKandungan', agama: 'islam' } } } };
};
/** Dua anak laki-laki: yang pertama wafat bersamaan, yang kedua hilang. */
const gharqaHilang = (kotor: bigint, keadaan: 'serentak' | 'terlupakan' = 'serentak') => {
  const awal = dasar(['ISTRI', 'ANAK_LK', 'ANAK_LK'], kotor);
  const [satu, dua] = anak(awal);
  return terapkanKeadaan(terapkanKeadaan(awal, satu!, { jenis: 'bersamaan', keadaan, tirkah: tirkah(kotor) }), dua!, { jenis: 'hilang' });
};
const tampilkan = (kasus: Kasus) => render(<Hasil kasus={kasus} idSesi="s" tujuan="hitung" kirim={() => {}} />).container;
const judul = () => screen.getByRole('heading', { level: 1 }).textContent;
const cap = (wadah: HTMLElement) => wadah.querySelector('.status-hero')!.textContent;

describe('1. cap dan judul mengikuti ada tidaknya bagian yang ditahan', () => {
  it('janin, harta belum diisi', () => {
    const wadah = tampilkan(janin(dasar(['ISTRI', 'ANAK_LK'], 0n)));
    expect(cap(wadah)).toBe('Sebagian ditahan');
    expect(judul()).toMatch(/ditahan/);
  });
  it.each([0n, 800n])('wafat bersamaan dengan orang hilang, harta %s', kotor => {
    const wadah = tampilkan(gharqaHilang(kotor));
    expect(cap(wadah)).toBe('Sebagian ditahan');
    expect(judul()).toMatch(/ditahan/);
  });
});

const kotak = (wadah: HTMLElement, id: string) => wadah.querySelector(`.pohon-hasil [data-orang="${id}"]`)!.closest('.tempat')!.textContent;

describe('2. orang hilang tidak ditulis "Tidak mewarisi"', () => {
  it.each(['serentak', 'terlupakan'] as const)('wafat bersamaan (%s), harta belum diisi', keadaan => {
    const kasus = gharqaHilang(0n, keadaan);
    expect(kotak(tampilkan(kasus), anak(kasus)[1]!)).toContain('Bagian ditahan');
  });
});

describe('3. janin disebut Janin, tanpa lambang kelamin', () => {
  it('judul kasus, baris daftar, dan penanda', () => {
    const kasus = janin(dasar(['ISTRI', 'ANAK_LK'], 800n));
    const wadah = tampilkan(kasus);
    expect(wadah.querySelector('.nama-kasus')!.textContent).toBe('Istri, Anak laki-laki, Janin');
    const baris = [...wadah.querySelectorAll('.baris-bagian')].find(satu => satu.querySelector('.nama-bagian')!.textContent!.startsWith('Janin'))!;
    expect(baris.querySelector('.nama-bagian')!.textContent).toBe('Janin');
    expect(baris.querySelector('.penanda-kelamin')!.textContent).toBe('');
  });
});

it('3. kepala jendela penjelasan janin tanpa peran berkelamin', () => {
  const wadah = tampilkan(janin(dasar(['ISTRI', 'ANAK_LK'], 800n)));
  fireEvent.click([...wadah.querySelectorAll<HTMLElement>('.baris-bagian .nama-bagian')].find(satu => satu.textContent === 'Janin')!);
  expect(screen.getByRole('dialog').querySelector('.kepala-modal')!.textContent).not.toMatch(/laki-laki|perempuan/i);
});

const daftarDitahan = (wadah: HTMLElement) => [...wadah.querySelectorAll('.kelompok-ditahan .nama-bagian, .baris-ditahan b')].map(satu => satu.textContent);

describe('4. yang pasti tidak mendapat bagian tidak disebut ditahan', () => {
  it('janin saudara seibu, terhalang anak laki-laki', () => {
    const awal = dasar(['ISTRI', 'ANAK_LK', 'IBU'], 800n);
    const kasus: Kasus = { ...awal, graf: { ...awal.graf, orang: { ...awal.graf.orang, J: { id: 'J', jenisKelamin: 'L',
      idAyah: awal.graf.orang['PEWARIS']!.idAyah!, idIbu: awal.graf.orang['PEWARIS']!.idIbu!, statusHidup: 'dalamKandungan', agama: 'islam' } } } };
    const wadah = tampilkan(kasus);
    expect(daftarDitahan(wadah)).toEqual([]);
    expect(kotak(wadah, 'J')).toContain('Terhalang');
  });
  it('saudara hilang, terhalang anak laki-laki', () => {
    const awal = dasar(['ISTRI', 'ANAK_LK', 'SAUDARA_KANDUNG'], 800n);
    const idSaudara = Object.values(awal.graf.orang).find(o => o.id !== 'PEWARIS' && o.idAyah === awal.graf.orang['PEWARIS']!.idAyah)!.id;
    const wadah = tampilkan(terapkanKeadaan(awal, idSaudara, { jenis: 'hilang' }));
    expect(daftarDitahan(wadah)).toEqual([]);
    expect(kotak(wadah, idSaudara)).toContain('Terhalang');
  });
});

/** Isi pecahan kotak pohon pada langkah terakhir mode Langkah demi langkah. */
const kotakLangkahTerakhir = () => {
  fireEvent.click(screen.getByRole('button', { name: /Langkah demi langkah/ }));
  fireEvent.keyDown(document.body, { key: 'End' });
  const pohon = document.querySelector('.langkah-demi-langkah .pohon-hasil');
  return pohon && [...pohon.querySelectorAll('.frac, .alasan-node')].map(satu => satu.textContent);
};

describe('5. kotak pohon di langkah terakhir tidak lagi "?"', () => {
  it('janin: bagian pasti dan keterangan ditahan', () => {
    tampilkan(janin(dasar(['ISTRI', 'ANAK_LK'], 800n)));
    expect(kotakLangkahTerakhir()).toEqual(['1/8', 'Bagian ditahan', 'Bagian ditahan']);
  });
  it('dzawil arham', () => {
    const awal = jawabSisanya(isian({ ayah: 'wafat', ibu: 'wafat', pasangan: true }));
    const { kasus } = tambahDzawil(awal, 'bibiDariAyah');
    tampilkan({ ...kasus, tirkah: tirkah(800n), saya: null, pintu: 'baru' });
    const isi = kotakLangkahTerakhir()!;
    expect(isi).toContain('1/4');
    expect(isi).not.toContain('?');
  });
});

it('6. rincian munasakhat: ashabah di harta pertama, dzawil arham di harta kedua', () => {
  // Saudari almarhum = bibi dari ayah bagi anak perempuannya.
  const awal = dasar(['ANAK_PR', 'SAUDARI_KANDUNG'], 800n);
  const tanpaOrangTua = { ...awal, graf: { ...awal.graf, orang: Object.fromEntries(Object.entries(awal.graf.orang)
    .map(([id, o]) => [id, o.penghubung ? { ...o, statusHidup: 'wafat' as const } : o])) } };
  const wadah = tampilkan(terapkanKeadaan(tanpaOrangTua, anak(awal)[0]!, { jenis: 'wafatSesudah', hartaSudahDibagi: false }));
  fireEvent.click(screen.getByRole('button', { name: /^2\. / }));
  const rincian = wadah.querySelector('.ubin-urutan')!.textContent;
  expect(rincian).toMatch(/dzawil arham/i);
  expect(rincian).not.toContain('Sisa (ashabah)');
});

it('7. "Kenapa segitu?" menyebut tiap angka untuk kemungkinan yang mana', () => {
  tampilkan(janin(dasar(['ISTRI', 'ANAK_LK'], 800n)));
  fireEvent.click(screen.getAllByRole('button', { name: /Istri/ })[0]!);
  const angkaKemungkinan = [...screen.getByRole('dialog').querySelectorAll('.syarat-modal li')]
    .map(satu => satu.textContent!).filter(teks => teks.startsWith('Kemungkinan'));
  expect(angkaKemungkinan).toHaveLength(4);
  for (const teks of angkaKemungkinan) expect(teks).toMatch(/^Kemungkinan \d, jika janin .+ · Istri: \d+\/\d+\./);
});
