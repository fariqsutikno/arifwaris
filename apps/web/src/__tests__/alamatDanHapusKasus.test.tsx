// Dua celah Aplikasi: alamat kasus B tak boleh ditimpa kasus A (LAB-102), dan kasus yang dihapus dari Kasusmu
// tak boleh tinggal di memori/simpanan otomatis lalu ditawarkan lagi (LAB-010).
import { act, render, screen } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { Aplikasi } from '../Aplikasi';
import { hapusKasus } from '../kasusmu';
import { kasusDariSusunan, SUSUNAN_CEPAT } from '../lab';
import { simpanLokal } from '../kasus';
import { catatRiwayat } from '../riwayat';

const kasusKe = (i: number) => {
  const dasar = kasusDariSusunan(SUSUNAN_CEPAT[0]!);
  return { ...dasar, tirkah: { ...dasar.tirkah, kotor: BigInt(1_000_000 * (i + 1)) } };
};
const sendiri = { jenis: 'sendiri' } as const;

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('arif-waris:tur:hasil', '1');
  catatRiwayat('a', kasusKe(0), Date.now(), sendiri);
  catatRiwayat('b', kasusKe(1), Date.now(), sendiri);
});

it('LAB-102: pindah alamat ke kasus B tidak ditimpa kembali ke kasus A', async () => {
  window.location.hash = '#/riwayat';
  render(<Aplikasi />);
  await act(async () => { window.location.hash = '#/hitung/a'; });
  await act(async () => { window.location.hash = '#/hitung/b'; });
  expect(window.location.hash).toBe('#/hitung/b');
});

it('LAB-010: kasus yang dihapus tidak tersisa di simpanan otomatis dan layar kembali ke Awal Hitung', async () => {
  simpanLokal(kasusKe(0));
  window.location.hash = '#/hitung/a';
  render(<Aplikasi />);
  await act(async () => { hapusKasus('a'); });
  expect(localStorage.getItem('arif-waris:kasus')).toBeNull();
  expect(screen.getByRole('button', { name: /Mulai dari nol/ })).toBeTruthy();
});
