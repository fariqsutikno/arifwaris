// LAB-037: tahun wafat hanya diterima dalam rentang 1900 sampai tahun ini.
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { IsianTahun } from '../layar/keluarga/IsianTahun';

const ketik = (nilai: string) => {
  const saatUbah = vi.fn();
  render(<IsianTahun label="Tahun" nilai={undefined} saatUbah={saatUbah} />);
  fireEvent.change(screen.getByRole('textbox'), { target: { value: nilai } });
  return saatUbah;
};

it('tahun wajar diterima', () => expect(ketik('2015')).toHaveBeenLastCalledWith({ tahun: 2015, kiraKira: false }));
it.each(['1500', '2099', '0012'])('tahun %s ditolak dengan pesan', nilai => {
  expect(ketik(nilai)).toHaveBeenLastCalledWith(undefined);
  expect(screen.getByRole('alert').textContent).toContain('1900');
});
