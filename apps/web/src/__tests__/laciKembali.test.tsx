import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Laci } from '../ui/Laci';

// T298 / BLJ-038: Kembali peramban menutup laci, fokus kembali ke tombol pemicu.
it('Kembali menutup laci dan fokus pulang ke tombol', async () => {
  render(<Laci id="l" label="Daftar materi" judul="J"><p>isi</p></Laci>);
  const tombol = screen.getByRole('button', { name: /Daftar materi/ });
  tombol.focus();
  fireEvent.click(tombol);
  expect(screen.getByRole('dialog')).toBeTruthy();
  await act(async () => { history.back(); await new Promise(r => setTimeout(r, 50)); });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(tombol);
});
