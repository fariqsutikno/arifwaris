// Layar soal hitung dengan bar kerja (T2): lanjut dari detik tersimpan, batas habis tidak menggagalkan, Tanpa petunjuk, detikAktif terkirim.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeAll, beforeEach, expect, test, vi } from 'vitest';

const repo = vi.hoisted(() => ({ isi: null as unknown }));
vi.mock('../akun/klien', async asli => ({ ...await asli<object>(), muatRepoAkun: async () => repo.isi }));
import { Aplikasi } from '../Aplikasi';
import { muatSemuaLayar } from '../layar/malas';
import { cariSoalHitung } from '../konten/sumber';
import { bacaIsianSoal, simpanDetikAktif, simpanIsianSoal } from '../isianSoal';
import { bacaPercobaan } from '../percobaan';
import { simpanPengaturanKerja } from '../layar/latihanSoal/pengaturanKerja';
import { mulaiHitungUji, pasangServerUji } from '../ujian/akunUji';
import { urutanSoalHitung } from '../layar/belajar/KuisKonsep';
import { daftarSoalHitung } from '../konten/sumber';

beforeAll(muatSemuaLayar);
beforeEach(() => { cleanup(); localStorage.clear(); localStorage.setItem('arif-waris:tur:hasil', '1'); window.location.hash = '#/latihan'; });
const soal = () => urutanSoalHitung(daftarSoalHitung())[0]!;
const buka = async (kode: string) => { window.location.hash = `#/latihan/soal/${kode}`; render(<Aplikasi />); await waitFor(() => expect(document.querySelector('.ls-bar-kerja')).not.toBeNull()); };
const adaIsian = (kode: string) => { simpanIsianSoal(kode, { kepala: {}, sel: { a: { b: '1/2' } } }, 5, undefined, 1000); };

test('bar kerja: stopwatch, nomor, Simpan dan keluar', async () => {
  await buka(soal().kode);
  expect(document.querySelector('.ls-jam')?.textContent).toContain('waktu aktif');
  expect(screen.getByRole('button', { name: 'Simpan dan keluar' })).toBeTruthy();
  expect(cariSoalHitung(soal().kode)).toBeTruthy();
});

test('lanjut dari Lanjutkan meneruskan detik tersimpan', async () => {
  const { kode } = soal();
  adaIsian(kode); simpanDetikAktif(kode, 95);
  await buka(kode);
  expect(document.querySelector('.ls-jam')?.textContent).toMatch(/^1:3[5-6]/);
});

test('batas waktu habis: tampil lewat batas, soal tetap bisa dikerjakan', async () => {
  const { kode } = soal();
  adaIsian(kode); simpanDetikAktif(kode, 310);
  simpanPengaturanKerja(kode, { batasMenit: 5, tanpaPetunjuk: false });
  await buka(kode);
  expect(document.querySelector('.ls-jam')?.textContent).toContain('lewat batas, lanjutkan saja');
  expect(document.querySelector('.tabel-kitab')).not.toBeNull();
});

test('Simpan dan keluar menyimpan waktu, kembali ke Latihan, dan memberi tahu', async () => {
  const { kode } = soal();
  adaIsian(kode); simpanDetikAktif(kode, 95);
  await buka(kode);
  fireEvent.click(screen.getByRole('button', { name: 'Simpan dan keluar' }));
  await waitFor(() => expect(window.location.hash).toBe('#/latihan'));
  expect(await screen.findByText(/Tersimpan di Lanjutkan, waktu 1:3[5-6]/)).toBeTruthy();
  expect(bacaIsianSoal(kode)?.detikAktif).toBeGreaterThanOrEqual(95);
});

test('Tanpa petunjuk: tangga bantuan tidak ada walau salah berkali-kali', async () => {
  const { kode } = soal();
  simpanPengaturanKerja(kode, { batasMenit: null, tanpaPetunjuk: true });
  await buka(kode);
  const kotak = document.querySelector<HTMLInputElement | HTMLSelectElement>('.tabel-kitab tbody select, .tabel-kitab tbody input')!;
  for (let i = 0; i < 4; i += 1) fireEvent.change(kotak, { target: { value: kotak instanceof HTMLSelectElement ? kotak.options[1]!.value : '9' } });
  expect(screen.queryByRole('button', { name: 'Butuh petunjuk?' })).toBeNull();
  expect(within(document.body).queryByText(/dicatat 'dengan petunjuk'/)).toBeNull();
  expect(bacaPercobaan().every(k => k.aksi !== 'petunjuk')).toBe(true);
});

test('soal di ujian yang belum dikirim tidak terbuka di Lab; alamatnya dialihkan ke ujian', async () => {
  const { kode } = soal();
  pasangServerUji(repo);
  await mulaiHitungUji([kode], 5);
  // Server tak dipakai lagi sesudah ini: halaman memakai salinan di perangkat, dan Aplikasi tidak butuh repositori akun.
  repo.isi = null;
  window.location.hash = `#/latihan/soal/${kode}`;
  render(<Aplikasi />);
  await waitFor(() => expect(window.location.hash).toBe('#/latihan/ujian'));
  expect(await screen.findByRole('timer', {}, { timeout: 5000 })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Periksa' })).toBeNull();
});
