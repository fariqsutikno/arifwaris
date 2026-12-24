import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { PerangkatMasuk, RepositoriPengguna } from '@waris/data';
import { DaftarPerangkat } from './PerangkatSaya';

const perangkat = (idSesi: string, agenPengguna: string, perangkatIni: boolean): PerangkatMasuk =>
  ({ idSesi, agenPengguna, perangkatIni, masukPada: new Date().toISOString(), aktifTerakhir: new Date().toISOString() });

it('menamai perangkat, menandai perangkat ini, dan mengeluarkan yang lain setelah konfirmasi lalu memuat ulang', async () => {
  const ini = perangkat('a', 'Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/120.0', true);
  const lain = perangkat('b', 'Mozilla/5.0 (Linux; Android 14) AppleWebKit Chrome/120 Mobile Safari', false);
  const repo = {
    bacaPerangkat: vi.fn().mockResolvedValueOnce([ini, lain]).mockResolvedValue([ini]),
    keluarkanPerangkat: vi.fn().mockResolvedValue(true),
  } as unknown as RepositoriPengguna;
  render(<DaftarPerangkat repo={repo} />);

  expect((await screen.findByText('Chrome di Android')).closest('li')!.textContent).toContain('Aktif');
  expect(screen.getByText('Firefox di Linux').closest('li')!.textContent).toContain('Perangkat ini');

  fireEvent.click(screen.getByRole('button', { name: 'Keluarkan' }));
  fireEvent.click(screen.getAllByRole('button', { name: 'Keluarkan' }).at(-1)!);
  await vi.waitFor(() => expect(screen.queryByText('Chrome di Android')).toBeNull());
  expect(repo.keluarkanPerangkat).toHaveBeenCalledWith('b');
  expect(screen.queryByText('Keluarkan semua perangkat lain')).toBeNull();
});
