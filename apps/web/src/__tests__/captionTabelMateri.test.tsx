import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { BlokMateri } from '../layar/belajar/Materi';

// T288: tabel materi punya <caption> dari judul bagian di atasnya.
it('tabel materi diberi caption', () => {
  const teks = (isi: string) => [{ jenis: 'teks' as const, teks: isi }] as never;
  render(<BlokMateri blok={{ jenis: 'tabel', kepala: [teks('A'), teks('B')], baris: [[teks('1'), teks('2')]] } as never} judulTabel={teks('Daftar bagian')} />);
  expect(screen.getByRole('table', { name: 'Daftar bagian' })).toBeTruthy();
});
