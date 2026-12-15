import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BarKerja } from './BarKerja';

afterEach(cleanup);
const dasar = { nomor: 'ABC-123', tingkat: 'menengah' as const, detik: 252, batasMenit: null, tampilWaktu: true, saatUbahTampil: () => {}, saatSimpanKeluar: () => {} };

it('stopwatch: waktu aktif m:ss, nomor, tingkat; angka tidak dibacakan tiap detik', () => {
  render(<BarKerja {...dasar} />);
  expect(screen.getByText('4:12')).toBeTruthy();
  expect(screen.getByText('waktu aktif')).toBeTruthy();
  expect(screen.getByText('ABC-123')).toBeTruthy();
  expect(screen.getByText('Menengah')).toBeTruthy();
  expect(document.querySelector('[aria-live="off"]')).not.toBeNull();
});
it('tanpa nomor: tampil "–"', () => {
  render(<BarKerja {...dasar} nomor={null} />);
  expect(screen.getByText('–')).toBeTruthy();
});
it('batas waktu: sisa, lalu lewat batas tanpa menutup apa pun', () => {
  const { rerender } = render(<BarKerja {...dasar} batasMenit={5} detik={240} />);
  expect(screen.getByText('1:00')).toBeTruthy();
  expect(screen.getByText('sisa waktu')).toBeTruthy();
  rerender(<BarKerja {...dasar} batasMenit={5} detik={310} />);
  expect(screen.getByText('0:10')).toBeTruthy();
  expect(screen.getByText('lewat batas, lanjutkan saja')).toBeTruthy();
  expect(document.querySelector('.habis')).not.toBeNull();
});
it('sembunyikan: angka tersembunyi dan tautan berganti; aksi memanggil penangan', () => {
  const ubah = vi.fn(), simpan = vi.fn();
  const { rerender } = render(<BarKerja {...dasar} saatUbahTampil={ubah} saatSimpanKeluar={simpan} />);
  fireEvent.click(screen.getByRole('button', { name: 'Sembunyikan' }));
  fireEvent.click(screen.getByRole('button', { name: 'Simpan dan keluar' }));
  expect(ubah).toHaveBeenCalledOnce();
  expect(simpan).toHaveBeenCalledOnce();
  rerender(<BarKerja {...dasar} tampilWaktu={false} />);
  expect(screen.getByRole('button', { name: 'Tampilkan waktu' })).toBeTruthy();
  expect(document.querySelector('.ls-jam')?.hasAttribute('hidden')).toBe(true);
});
