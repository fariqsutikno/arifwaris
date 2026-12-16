import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { alamatAsetDimuat } from '../notifikasi/perangkat';
import { IndikatorLuring } from '../ui/IndikatorLuring';

afterEach(() => vi.restoreAllMocks());

test('PWA-002: spanduk luring muncul saat offline dan hilang saat tersambung lagi', () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
  render(<IndikatorLuring />);
  expect(screen.queryByRole('status')).toBeNull();
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  act(() => { window.dispatchEvent(new Event('offline')); });
  expect(screen.getByRole('status').textContent).toMatch(/luring/);
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
  act(() => { window.dispatchEvent(new Event('online')); });
  expect(screen.queryByRole('status')).toBeNull();
});

test('PWA-002: hanya berkas /assets/ satu origin yang diserahkan ke service worker, tanpa duplikat', () => {
  const asal = 'https://labwaris.test';
  expect(alamatAsetDimuat([
    `${asal}/assets/index-ab12.js`, `${asal}/assets/index-ab12.js`, `${asal}/ikon.svg`,
    'https://fonts.gstatic.com/assets/x.woff2', `${asal}/assets/gaya-cd34.css`,
  ], asal)).toEqual([`${asal}/assets/index-ab12.js`, `${asal}/assets/gaya-cd34.css`]);
});
