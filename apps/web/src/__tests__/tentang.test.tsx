import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { bacaRute, tautanTentang } from '../rute';
import { Tentang } from '../layar/Tentang';

it('alamat Tentang dikenal', () => expect(bacaRute(tautanTentang())).toEqual({ halaman: 'tentang' }));

it('Tentang memuat batas layanan, tim, dan jalan menghubungi; tanpa sebutan tugas akhir', () => {
  const { container } = render(<Tentang />);
  expect(screen.getByRole('heading', { level: 1, name: 'Tentang LabWaris' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Belum didukung' })).toBeTruthy();
  for (const nama of ['Fariq bin Sutikno', 'Riyan Maulana Sidiq', 'Muhammad Fatih Ikhsan', 'Muhammad Ridha Ar Rasyid']) expect(screen.getByText(nama)).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Hubungi Kami' }).getAttribute('href')).toMatch(/^mailto:/);
  expect(container.textContent).not.toMatch(/tugas akhir/i);
});
