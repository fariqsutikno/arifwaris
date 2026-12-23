// Beranda: tautan tim tak terverifikasi tidak dipasang (BRD-002); ubin Latihan jujur soal asal angka (BRD-003).
import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Beranda } from '../layar/Beranda';

const tampil = () => render(<Beranda kasusTerakhir={null} saatKeHitung={() => {}} saatCoba={() => {}} />);

test('tentang tim: tak ada tautan pribadi tebakan', () => {
  tampil();
  const pie = screen.getByRole('contentinfo');
  expect(pie.querySelectorAll('a[href*="instagram.com"], a[href*="linkedin.com"], a[href*="github.com"]')).toHaveLength(0);
  expect(pie.textContent).toContain('Fariq bin Sutikno');
});

test('ubin Latihan menyebut jumlah soal yang sudah dikerjakan, bukan pecahan dari seluruh bank', () => {
  tampil();
  expect(screen.getByText(/\d+ soal hitung dikerjakan/)).toBeTruthy();
});

test('tamu baru: sapaan menyebut apa ini + satu ajakan; tanpa isian nama dan tanpa ajakan streak (BRD-023, BRD-024)', () => {
  localStorage.clear();
  render(<Beranda kasusTerakhir={null} saatKeHitung={() => {}} saatCoba={() => {}} saatMasuk={() => {}} />);
  expect(screen.getByText('Hitung pembagian warisan, lengkap dengan alasannya')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Coba contoh kasus' })).toBeTruthy();
  expect(screen.queryByLabelText('Siapa namamu?')).toBeNull();
  expect(screen.queryByText(/mulai streak/i)).toBeNull();
});
