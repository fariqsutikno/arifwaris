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

test('ubin Latihan menyebut soal pilihan, bukan "soal hitung" yang mengesankan seluruh bank', () => {
  tampil();
  expect(screen.getByText(/\/\d+ soal pilihan/)).toBeTruthy();
});
