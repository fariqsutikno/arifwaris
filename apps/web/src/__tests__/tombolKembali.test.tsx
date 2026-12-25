// Kembali di halaman bacaan (FAQ, Tentang, ...) menuju halaman asal, bukan selalu induknya.
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { TombolKembali } from '../ui/TombolKembali';

const aturRiwayat = (canGoBack: boolean) => Object.defineProperty(window, 'navigation', { value: { canGoBack }, configurable: true });
afterEach(() => { Reflect.deleteProperty(window, 'navigation'); vi.restoreAllMocks(); });

test.each([
  { keAsal: true, canGoBack: true, mundur: 1 },
  { keAsal: true, canGoBack: false, mundur: 0 },
  { keAsal: false, canGoBack: true, mundur: 0 },
])('keAsal=$keAsal, ada halaman sebelumnya=$canGoBack → mundur $mundur kali', ({ keAsal, canGoBack, mundur }) => {
  aturRiwayat(canGoBack);
  const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
  render(<TombolKembali href="#/belajar" keAsal={keAsal} />);
  fireEvent.click(screen.getByRole('link', { name: 'Kembali' }));
  expect(back).toHaveBeenCalledTimes(mundur);
});
