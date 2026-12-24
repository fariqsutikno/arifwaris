// LAB-094: penulisan localStorage yang gagal (penuh / mode privat) harus terlihat, bukan ditelan diam-diam.
import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { kasusBaru, simpanLokal } from '../kasus';
import { PembaruanKonten } from '../ui/PembaruanKonten';

afterEach(() => vi.restoreAllMocks());

it('simpanLokal yang gagal menampilkan spanduk penyimpanan penuh', () => {
  render(<PembaruanKonten />);
  expect(screen.queryByRole('alert')).toBeNull();
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('penuh', 'QuotaExceededError'); });
  act(() => simpanLokal(kasusBaru('L')));
  expect(screen.getByRole('alert').textContent).toContain('tidak tersimpan');
});
