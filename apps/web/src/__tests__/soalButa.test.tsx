// Soal buta (spec 4A.9): sebelum dikerjakan, pratinjau Soal acak tidak memuat judul soal (susunan keluarga).
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, test } from 'vitest';
import { daftarSoalHitung } from '../konten/sumber';
import { SoalAcak } from '../layar/belajar/SoalAcak';

beforeEach(() => localStorage.clear());
const soal = daftarSoalHitung();
const tanpaAksi = () => undefined;
test('Soal acak: pratinjau memakai kode, bukan judul', () => {
  render(<SoalAcak kasusSekarang={null} saatKerjakan={tanpaAksi} />);
  fireEvent.click(screen.getByRole('button', { name: /acak soal/i }));
  const pratinjau = document.querySelector('.pratinjau-acak') as HTMLElement;
  expect(within(pratinjau).getByText(/^Soal [A-Z]-\d+/)).toBeTruthy();
  expect(soal.some(isi => isi.judul.length > 8 && (pratinjau.textContent ?? '').includes(isi.judul))).toBe(false);
});
