// Harta yang wafat bersamaan dengan almarhum pertama (gharqa): diisi per orang, dan yang berharta mendapat kartunya sendiri [R13-10].
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { afterEach, expect, test } from 'vitest';
import { jalankan } from '@waris/latihan';
import { ringkas } from '../hasil/ringkasan';
import { hasilTiapHarta, penerimaHarta } from '../isian/pembagian';
import { daftarKartu } from '../isian/pertanyaan';
import { aturHartaBersamaan, aturKeadaan, aturWaktu, jawabPilihan, rapikanOrang, tambahOrang, tersimpanDiKartu } from '../isian/perubahan';
import { gabungKejadian } from '../isian/waktuWafat';
import { sebutan } from '../isian/sebutan';
import { cari, diKartu, lengkapi, susun } from '../isian/__tests__/keluargaUji';
import { pengurangKeadaan } from '../keadaan';
import { kasusBaru, rapikanKeadaan, type Kasus } from '../kasus';
import { Wizard } from '../layar/Wizard';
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
