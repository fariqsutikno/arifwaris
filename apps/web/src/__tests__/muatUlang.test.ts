import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { muatUlangDenganPosisi, pulihkanPosisiMuatUlang } from '../muatUlang';

// LAB-048: ganti bahasa memuat ulang tetapi gulir dan rute terjaga.
beforeEach(() => { vi.useFakeTimers(); sessionStorage.clear(); window.location.hash = '#/belajar'; });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

test('menyimpan posisi sebelum memuat ulang, lalu memulihkannya di rute yang sama sekali saja', () => {
  Object.defineProperty(window, 'scrollY', { value: 640, configurable: true });
  const muat = vi.fn();
  vi.spyOn(window, 'location', 'get').mockReturnValue({ ...window.location, hash: '#/belajar', reload: muat } as Location);
  muatUlangDenganPosisi();
  expect(muat).toHaveBeenCalled();
  const gulir = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  pulihkanPosisiMuatUlang();
  vi.advanceTimersByTime(1000);
  expect(gulir).toHaveBeenCalledWith({ top: 640 });
  gulir.mockClear();
  pulihkanPosisiMuatUlang();
  vi.advanceTimersByTime(1000);
  expect(gulir).not.toHaveBeenCalled();
});

test('rute lain: posisi lama dibuang', () => {
  sessionStorage.setItem('arif-waris:gulir-muat-ulang', JSON.stringify({ hash: '#/hitung', y: 300 }));
  const gulir = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  pulihkanPosisiMuatUlang();
  vi.advanceTimersByTime(1000);
  expect(gulir).not.toHaveBeenCalled();
});
