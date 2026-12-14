import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { laporPenyimpananPenuh } from '../penyimpanan';
import { PeringatanPenyimpanan } from '../ui/PeringatanPenyimpanan';

test('LAB-094 [T274]: spanduk ditutup tidak muncul lagi pada tulisan gagal berikutnya', () => {
  render(<PeringatanPenyimpanan />);
  act(() => laporPenyimpananPenuh());
  expect(screen.getByRole('alert')).toBeTruthy();
  fireEvent.click(screen.getByRole('button'));
  expect(screen.queryByRole('alert')).toBeNull();
  act(() => laporPenyimpananPenuh());
  expect(screen.queryByRole('alert')).toBeNull();
});
