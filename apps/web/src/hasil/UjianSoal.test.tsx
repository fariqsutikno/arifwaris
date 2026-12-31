// Ujian soal hitung: satu tenggat dan satu Kirim untuk sepaket soal, tanpa umpan sebelum Kirim; penilai server harus menerima
// kiriman yang sama dan memberi nilai yang sama.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { IsianTabel, Jangkar, KejadianPercobaan, TabelSoal } from '@waris/latihan';
import { bacaIsianSoal, bacaSemuaIsianSoal, kunciIsianUjian, simpanIsianSoal, simpanKeputusanGharqa } from '../isianSoal';
import { simpanTanggaSoal } from '../bantuanSoal';
import { bacaPercobaan } from '../percobaan';
import { bacaProgresLatihan } from '../progres';
import { bacaUjianHitung } from '../ujianHitung';
import { HalamanUjian } from '../layar/latihanSoal/HalamanUjian';
import { nilaiSoalUjian, susunSoalUjian, type SoalUjianSiap } from '../layar/latihanSoal/soalUjian';
import { kirimDrafUji, mulaiHitungUji, pasangServerUji } from '../ujian/akunUji';
import { muatSoalBank, nilaiKiriman, type Kiriman } from '../../../../packages/latihan/src/penilai';

const KODE_BIASA = 'G1-B-000000000004J180';
const KODE_MUNASAKHAT = 'G1-M-0000000000004G0AG8A32000';
const KODE_GHARQA_UJI = 'G1-G-000000000410000EF25WTG';
const MENIT = 60_000;
const repo = vi.hoisted(() => ({ isi: null as unknown }));
vi.mock('../akun/klien', () => ({ muatRepoAkun: async () => repo.isi }));
let server: ReturnType<typeof pasangServerUji>;
beforeEach(() => {
  localStorage.clear(); vi.stubGlobal('scrollTo', () => {});
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  server = pasangServerUji(repo);
});
afterEach(() => { cleanup(); vi.useRealTimers(); });
const tunggu = (ms = 0) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

/** Isian yang benar seluruhnya, dari kunci tabel; `kali` memperbesar kepala dan sahamnya (sebanding, tetap benar). */
function isianBenar(tabel: TabelSoal, kali = 1n, jangkar: Jangkar | null = null): IsianTabel {
  const isi = (kolom: TabelSoal['kolom'][number], kunci: string) => (kolom.jenis === 'pilih' ? kunci : String(BigInt(kunci) * kali));
  const kolomIsi = tabel.kolom.filter(kolom => !kolom.terkunci);
  return {
    kepala: Object.fromEntries(kolomIsi.filter(kolom => kolom.kepala !== undefined).map(kolom => [kolom.id, String(kolom.kepala! * kali)])),
    sel: Object.fromEntries(tabel.baris.map(baris => [baris.id, Object.fromEntries(kolomIsi.filter(kolom => baris.kunci[kolom.id] !== undefined && !(jangkar?.idBaris === baris.id && jangkar.idKolom === kolom.id)).map(kolom => [kolom.id, isi(kolom, baris.kunci[kolom.id]!)]))])),
    ...(tabel.pengali ? { pengali: Object.fromEntries(Object.entries(tabel.pengali.kunci).map(([id, nilai]) => [id, String(nilai)])) } : {}),
  };
}
const siap = (kode: string): SoalUjianSiap => susunSoalUjian(kode, bacaUjianHitung()!.id)!;
const jawabBenar = (kode: string) => siap(kode).bagian.forEach(({ kodeIsian, tabel, jangkar }) => simpanIsianSoal(kodeIsian, isianBenar(tabel, 1n, jangkar), 0, siap(kode).revisi));
async function buka() {
  cleanup();
  render(<HalamanUjian />);
  await tunggu();
  const lanjut = screen.queryByRole('button', { name: 'Lanjutkan ujian' });
  if (lanjut) fireEvent.click(lanjut);
}
const klik = async (nama: string) => { fireEvent.click(screen.getByRole('button', { name: nama })); await tunggu(); };
const terkirim = () => bacaPercobaan().filter(kejadian => kejadian.aksi === 'kirim');
function nilaiServer(kejadian: KejadianPercobaan) {
  const kiriman: Kiriman = { id: '', idSesiSoal: '', soalId: kejadian.soalId, revisiSoal: null, mode: 'ujian', aksi: 'kirim', isian: kejadian.isian, jangkar: kejadian.jangkar, gharqa: kejadian.gharqa ?? null, bantuan: null, dimulaiPada: null, detikAktif: null };
  const hasil = nilaiKiriman(kiriman, muatSoalBank(kejadian.soalId)!, 'uji');
  if (!hasil.ok) throw new Error(hasil.kode);
  return hasil.penilaian;
}

test('paket: satu Kirim menilai semua soal, nilainya sama dengan penilai server, dan bertahan sesudah muat ulang', async () => {
  await mulaiHitungUji([KODE_BIASA, KODE_MUNASAKHAT], 5);
  jawabBenar(KODE_BIASA);
  await buka();
  expect(screen.queryByRole('button', { name: 'Periksa' })).toBeNull();
  expect(document.querySelector('.umpan-tabel, .tabel-kitab .kunci')).toBeNull();
  expect(screen.getByRole('button', { name: 'Soal 1, sudah lengkap' })).toBeTruthy();
  await klik('Soal berikutnya');
  await klik('Kirim jawaban');
  expect(screen.getByRole('alertdialog').textContent).toContain('Belum lengkap: soal 2.');
  expect(terkirim()).toHaveLength(0);
  await klik('Tetap kirim');
  expect(screen.getByRole('heading', { name: '1 dari 2 soal benar' })).toBeTruthy();
  expect(terkirim().map(kejadian => [kejadian.soalId, kejadian.mode, kejadian.benarSemua])).toEqual([[KODE_BIASA, 'ujian', true], [KODE_MUNASAKHAT, 'ujian', false]]);
  terkirim().forEach(kejadian => expect(nilaiServer(kejadian).benarSemua).toBe(kejadian.benarSemua));
  expect(new Set(bacaPercobaan().map(kejadian => kejadian.idSesiSoal)).size).toBe(2);
  expect(bacaProgresLatihan('hitung')[KODE_BIASA]?.benar).toBe(true);
  expect(bacaProgresLatihan('hitung')[KODE_MUNASAKHAT]?.benar).toBe(false);
  await buka();
  expect(screen.getByRole('heading', { name: '1 dari 2 soal benar' })).toBeTruthy();
  expect(document.querySelector('.umpan-tabel.benar')).not.toBeNull();
  await klik('Soal berikutnya');
  expect(document.querySelectorAll('td.keliru').length).toBeGreaterThan(0);
  expect(terkirim()).toHaveLength(2);
});

test('waktu tetap berjalan saat halaman ditutup, walau tabelnya kosong', async () => {
  await mulaiHitungUji([KODE_BIASA], 5);
  await buka();
  expect(screen.getByRole('timer').textContent).toContain('5:00');
  cleanup();
  vi.setSystemTime(Date.now() + 2 * MENIT);
  await buka();
  expect(screen.getByRole('timer').textContent).toContain('3:00');
});

test('lewat tenggat saat ditutup: dinilai sekali dari isian tersimpan begitu dibuka', async () => {
  await mulaiHitungUji([KODE_BIASA], 5);
  jawabBenar(KODE_BIASA);
  await kirimDrafUji(server);
  vi.setSystemTime(Date.now() + 60 * MENIT);
  await buka();
  await tunggu(300);
  expect(screen.getByText(/Waktu habis/)).toBeTruthy();
  expect(screen.getByRole('heading', { name: '1 dari 1 soal benar' })).toBeTruthy();
  await buka();
  await tunggu(300);
  expect(terkirim()).toHaveLength(1);
  expect(terkirim()[0]!.detikAktif).toBe(300);
});

test('Tambah 1 menit hanya di menit terakhir dan ikut tersimpan', async () => {
  await mulaiHitungUji([KODE_BIASA], 5);
  await buka();
  expect(screen.queryByRole('button', { name: 'Tambah 1 menit' })).toBeNull();
  cleanup();
  vi.setSystemTime(Date.now() + 4.5 * MENIT);
  await buka();
  await klik('Tambah 1 menit');
  await buka();
  expect(screen.getByRole('timer').textContent).toContain('1:30');
});

test('isian sebanding yang bukan bentuk terkecil tetap benar', async () => {
  await mulaiHitungUji([KODE_BIASA], 5);
  const [bagian] = siap(KODE_BIASA).bagian;
  simpanIsianSoal(bagian!.kodeIsian, isianBenar(bagian!.tabel, 2n), 0, siap(KODE_BIASA).revisi);
  // Sel jangkar sudah diberi angkanya, jadi kelipatan hanya sah bila tidak ada jangkar.
  const soal = { ...siap(KODE_BIASA), bagian: [{ ...bagian!, jangkar: null }] };
  expect(nilaiSoalUjian(soal).benarSemua).toBe(true);
});

test('draf dan bantuan latihan soal yang sama tidak terbawa, dan draf ujian tidak memakai kunci latihan', async () => {
  const latihan: IsianTabel = { kepala: {}, sel: { a: { b: '1/2' } } };
  simpanIsianSoal(KODE_BIASA, latihan, 5);
  await mulaiHitungUji([KODE_BIASA], 5);
  simpanTanggaSoal(KODE_BIASA, { revisi: siap(KODE_BIASA).revisi, usaha: 5, salah: 5, dibuka: siap(KODE_BIASA).bagian[0]!.tabel.kolom.map(kolom => kolom.id), tingkatPetunjuk: {} });
  await buka();
  expect(document.querySelector('.tabel-kitab .kunci')).toBeNull();
  const kotak = document.querySelector<HTMLSelectElement | HTMLInputElement>('.tabel-kitab tbody select, .tabel-kitab tbody input')!;
  fireEvent.change(kotak, { target: { value: kotak instanceof HTMLSelectElement ? kotak.options[1]!.value : '9' } });
  expect(bacaIsianSoal(KODE_BIASA)?.isian).toEqual(latihan);
  expect(Object.keys(bacaSemuaIsianSoal())).toContain(kunciIsianUjian(KODE_BIASA));
});

test('gharqa: keputusan dikunci sekali tanpa umpan; keputusan salah bernilai nol, keputusan benar membuka tabelnya', async () => {
  await mulaiHitungUji([KODE_GHARQA_UJI], 5);
  const soal = siap(KODE_GHARQA_UJI);
  expect(soal.keputusanSoal).not.toBeNull();
  await buka();
  await klik('Kunci keputusan');
  expect(screen.getByText(/Pilih salah satu/)).toBeTruthy();
  expect(nilaiSoalUjian(soal).percobaan).toBeNull();

  const salah = soal.keputusanSoal === 'terakhirMewarisi' ? 'tidakSalingMewarisi' : 'terakhirMewarisi';
  simpanKeputusanGharqa(kunciIsianUjian(soal.kode), salah as never, soal.revisi);
  expect(nilaiSoalUjian(soal)).toMatchObject({ benar: 0, benarSemua: false, percobaan: { gharqa: { keputusan: salah, harta: [] } } });

  simpanKeputusanGharqa(kunciIsianUjian(soal.kode), soal.keputusanSoal!, soal.revisi);
  jawabBenar(soal.kode);
  await buka();
  expect(document.querySelectorAll('.tabel-kitab')).toHaveLength(soal.bagian.length);
  await klik('Kirim jawaban');
  expect(screen.getByRole('heading', { name: '1 dari 1 soal benar' })).toBeTruthy();
  expect(nilaiServer(terkirim()[0]!).benarSemua).toBe(true);
});
