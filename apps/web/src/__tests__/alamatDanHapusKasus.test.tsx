// Dua celah Aplikasi: alamat kasus B tak boleh ditimpa kasus A (LAB-102), dan kasus yang dihapus dari Kasusmu
// tak boleh tinggal di memori/simpanan otomatis lalu ditawarkan lagi (LAB-010).
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, beforeEach, expect, it } from 'vitest';
import { Aplikasi } from '../Aplikasi';
import { muatSemuaLayar } from '../layar/malas';
import { hapusKasus } from '../kasusmu';
import { kasusDariSusunan, SUSUNAN_CEPAT } from '../lab';
import { kasusBaru, simpanLokal } from '../kasus';
import { tambahAhliWaris } from '../checklist';
import { catatRiwayat } from '../riwayat';

const kasusKe = (i: number) => {
  const dasar = kasusDariSusunan(SUSUNAN_CEPAT[0]!);
  return { ...dasar, tirkah: { ...dasar.tirkah, kotor: BigInt(1_000_000 * (i + 1)) } };
};
const sendiri = { jenis: 'sendiri' } as const;

beforeAll(muatSemuaLayar);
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
  expect(screen.getByRole('button', { name: /^Mulai dari nol/ })).toBeTruthy();
});

it('LAB-102 [T276], LAB-015: alamat kasus yang tak ditemukan tidak ditimpa ke kasus lama; dinormalkan ke Awal Lab', async () => {
  window.location.hash = '#/hitung';
  render(<Aplikasi />);
  await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: /^Lanjut / })[0]!); });
  expect(window.location.hash).toMatch(/^#\/hitung\/./);
  await act(async () => { window.location.hash = '#/hitung/tidak-ada'; await new Promise(selesai => setTimeout(selesai, 30)); });   // jsdom mengirim hashchange sesudah tugas berikutnya
  expect(window.location.hash).toBe('#/hitung');
  expect(screen.getByRole('button', { name: /^Mulai dari nol/ })).toBeTruthy();
});

it('LAB-010 [T275]: menghapus kasus lain berisi sama tidak mereset kasus yang sedang dibuka', async () => {
  const dasar = kasusBaru('L', 'latihan');
  const lengkap = { ...dasar, tirkah: { ...dasar.tirkah, kotor: 24_000_000n }, graf: tambahAhliWaris(dasar.graf, 'PEWARIS', 'ISTRI') };
  catatRiwayat('a', lengkap, Date.now(), sendiri);
  catatRiwayat('c', lengkap, Date.now(), sendiri);
  simpanLokal(lengkap);
  window.location.hash = '#/hitung';
  render(<Aplikasi />);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Lanjutkan/ })); });
  expect(screen.queryByRole('button', { name: /^Mulai dari nol/ })).toBeNull();
  await act(async () => { hapusKasus('c'); });
  expect(screen.queryByRole('button', { name: /^Mulai dari nol/ })).toBeNull();
});

it('LAB-042: #/hitung saat Hasil terbuka membuka Awal Lab, tidak tertinggal di Hasil', async () => {
  window.location.hash = '#/hitung';
  render(<Aplikasi />);
  await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: /^Lanjut / })[0]!); });
  expect(window.location.hash).toMatch(/^#\/hitung\/./);
  await act(async () => { window.location.hash = '#/hitung'; await new Promise(selesai => setTimeout(selesai, 30)); });
  expect(screen.getByRole('button', { name: /^Mulai dari nol/ })).toBeTruthy();
});
