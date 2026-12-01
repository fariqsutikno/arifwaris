// Tes layar Pengaturan: AMIN mati bawaan, menghidupkan minta konfirmasi, mematikan langsung, bukan admin ditolak.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { buatMemori } from '@waris/data';
import type { Peran } from '@waris/content';
import { KonteksRepo } from '../repo';
import { PengaturanFitur } from '../layar/PengaturanFitur';

afterEach(cleanup);

function tampilkan(peran: Peran) {
  const m = buatMemori({ sesi: { userId: 'u', email: 'u@x.id' }, peran: { u: peran } });
  render(<KonteksRepo.Provider value={{ repo: m, sesi: { userId: 'u', email: 'u@x.id' }, peran }}><PengaturanFitur /></KonteksRepo.Provider>);
  return m;
}

test('mati bawaan; menghidupkan butuh konfirmasi; mematikan langsung', async () => {
  const m = tampilkan('admin');
  expect(await screen.findByText(/Sedang mati/)).toBeTruthy();
  fireEvent.click(screen.getByText('Hidupkan AMIN'));
  fireEvent.click(screen.getByText('Batal'));
  expect(await m.amin.aminAktif()).toBe(false);
  fireEvent.click(screen.getByText('Hidupkan AMIN'));
  fireEvent.click(screen.getByText('Ya, hidupkan'));
  expect(await screen.findByText(/Sedang hidup/)).toBeTruthy();
  expect(await m.amin.aminAktif()).toBe(true);
  fireEvent.click(screen.getByText('Matikan AMIN'));
  expect(await screen.findByText(/Sedang mati/)).toBeTruthy();
  expect(await m.amin.aminAktif()).toBe(false);
});

test('bukan admin: galat ditampilkan, saklar tetap mati', async () => {
  const m = tampilkan('penulis');
  fireEvent.click(await screen.findByText('Hidupkan AMIN'));
  fireEvent.click(screen.getByText('Ya, hidupkan'));
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(await m.amin.aminAktif()).toBe(false);
});
