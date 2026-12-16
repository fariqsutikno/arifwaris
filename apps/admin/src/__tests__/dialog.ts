// Pembantu tes untuk dialog konfirmasi portal (konfirmasi.tsx): tunggu dialognya, isi alasan bila ada, lalu tekan tombol.
import { fireEvent, screen, within } from '@testing-library/react';

export async function jawabDialog(tombol: string, alasan?: string) {
  const dialog = await screen.findByRole('dialog');
  if (alasan !== undefined) fireEvent.change(within(dialog).getByRole('textbox'), { target: { value: alasan } });
  fireEvent.click(within(dialog).getByRole('button', { name: tombol }));
  return dialog;
}
