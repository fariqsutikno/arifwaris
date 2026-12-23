import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useWaktuAktif } from './waktuAktif';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function jamPalsu() {
  let sekarang = 1_000_000, terlihat = true;
  return { sumber: { sekarang: () => sekarang, terlihat: () => terlihat },
    maju: (ms: number, lihat = true) => { sekarang += ms; terlihat = lihat; act(() => { vi.advanceTimersByTime(ms); }); } };
}

it('tab tersembunyi tidak menambah detik; kembali terlihat melanjutkan tanpa lompatan', () => {
  const jam = jamPalsu();
  const { result } = renderHook(() => useWaktuAktif(0, true, jam.sumber));
  jam.maju(3000);
  expect(result.current.detik).toBe(3);
  jam.maju(60_000, false); // pindah tab satu menit
  expect(result.current.detik).toBe(3);
  jam.maju(2000, true);
  expect(result.current.detik).toBe(5);
});
it('meneruskan dari detik tersimpan (Lanjutkan)', () => {
  const jam = jamPalsu();
  const { result } = renderHook(() => useWaktuAktif(95, true, jam.sumber));
  jam.maju(2000);
  expect(result.current.detik).toBe(97);
  expect(result.current.ambilTerakhir()).toBe(97);
});
it('berhenti saat tidak berjalan (soal selesai)', () => {
  const jam = jamPalsu();
  const { result, rerender } = renderHook(({ jalan }) => useWaktuAktif(0, jalan, jam.sumber), { initialProps: { jalan: true } });
  jam.maju(4000);
  rerender({ jalan: false });
  jam.maju(10_000);
  expect(result.current.ambilTerakhir()).toBe(4);
});
