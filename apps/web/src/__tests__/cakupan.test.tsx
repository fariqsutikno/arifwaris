import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Cakupan } from '../layar/Cakupan';
import { TAUTAN_LAPORAN } from '../konten/umum';
import { bacaRute } from '../rute';

test('halaman Cakupan memuat daftar yang dihitung, yang belum, madzhab, dan metode', () => {
  render(<Cakupan />);
  for (const judul of ['Yang sudah dihitung', 'Yang belum dihitung', 'Madzhab dan sumbernya', 'Cara hitungan diuji']) {
    expect(screen.getByRole('heading', { name: judul })).toBeTruthy();
  }
  expect(screen.getByText(/Takharuj/)).toBeTruthy();
});

test('rute #/cakupan dikenali', () => {
  expect(bacaRute('#/cakupan')).toEqual({ halaman: 'cakupan' });
});

test('tanpa VITE_TAUTAN_LAPORAN tidak ada tujuan laporan (tautan tidak ditampilkan)', () => {
  expect(TAUTAN_LAPORAN).toBeUndefined();
});
