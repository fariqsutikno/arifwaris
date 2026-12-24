// Dialog konfirmasi portal (ADM-016): fokus awal di Batal, Esc = Batal, alasan wajib ditolak di tempat, bahaya merah.
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { tanya } from '../konfirmasi';
import { jawabDialog } from './dialog';

test('fokus awal di Batal; Esc = Batal (null)', async () => {
  const janji = tanya({ judul: 'Hapus?', labelLanjut: 'Hapus', bahaya: true });
  const dialog = await screen.findByRole('dialog');
  await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: 'Batal' })));
  expect(within(dialog).getByRole('button', { name: 'Hapus' }).className).toMatch(/bg-destructive/);
  fireEvent.keyDown(dialog, { key: 'Escape' });
  expect(await janji).toBeNull();
});

test('alasan wajib: kosong ditolak dengan pesan, terisi dikembalikan', async () => {
  const janji = tanya({ judul: 'Kembalikan?', labelLanjut: 'Kirim', alasan: { label: 'Catatan', wajib: true } });
  const dialog = await jawabDialog('Kirim');
  expect(within(dialog).getByRole('alert').textContent).toMatch(/Catatan wajib diisi/);
  await jawabDialog('Kirim', '  perbaiki dalil ');
  expect(await janji).toEqual({ alasan: 'perbaiki dalil' });
});
