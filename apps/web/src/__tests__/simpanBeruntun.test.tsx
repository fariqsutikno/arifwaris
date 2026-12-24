// LAB-099: Simpan di dialog tambah orang yang diklik beruntun (sebelum render ulang) tidak boleh menggandakan anggota.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { BarisJumlah } from '../layar/LangkahAhliWaris';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru, rapikanKeadaan, type Kasus } from '../kasus';
import { PohonKeluarga } from '../layar/wizard/PohonKeluarga';

let terakhir: Kasus;
function Uji({ awal }: { awal: Kasus }) {
  const [kasus, setKasus] = useState(awal);
  terakhir = kasus;
  return <PohonKeluarga kasus={kasus} ubah={f => setKasus(k => rapikanKeadaan(f(k)))} />;
}

const jumlahOrang = (kasus: Kasus) => Object.keys(kasus.graf.orang).length;

/** Satu klik Simpan menambah Paman beserta penghubung (ayah-ibu) ke graf. */
function jumlahSetelahSatuKlik(): number {
  cleanup();
  render(<Uji awal={awal()} />);
  fireEvent.click(screen.getByRole('button', { name: /Tambah mertua, menantu, ipar/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Paman' }));
  fireEvent.click(screen.getByRole('radio', { name: 'Ayah' }));
  fireEvent.click(screen.getByRole('button', { name: 'Simpan' }));
  return jumlahOrang(terakhir);
}
const awal = (): Kasus => { const k = kasusBaru('L'); return { ...k, graf: tambahAhliWaris(k.graf, 'PEWARIS', 'ISTRI') }; };

it('Simpan "Tambah mertua, menantu, ipar" ×10 beruntun sama dengan sekali klik (tidak ganda)', () => {
  render(<Uji awal={awal()} />);
  fireEvent.click(screen.getByRole('button', { name: /Tambah mertua, menantu, ipar/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Paman' }));
  fireEvent.click(screen.getByRole('radio', { name: 'Ayah' }));
  const simpan = screen.getByRole('button', { name: 'Simpan' });
  act(() => { for (let i = 0; i < 10; i++) simpan.click(); });
  expect(jumlahOrang(terakhir)).toBe(jumlahSetelahSatuKlik());
});

it('Kurangi pada orang yang sudah diberi nama meminta konfirmasi dulu (LAB-098)', () => {
  const k = awal();
  const graf = { ...k.graf, orang: { ...k.graf.orang, O1: { ...k.graf.orang.O1!, nama: 'Fatimah' } } };
  const hapus = vi.fn();
  render(<BarisJumlah kunci="ISTRI" graf={graf} idMayit="PEWARIS" daftarOrang={['O1']} saatTambah={() => {}} saatKurang={hapus} saatUbahNama={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: /Kurangi/ }));
  expect(hapus).not.toHaveBeenCalled();
  expect(screen.getByRole('alertdialog').textContent).toContain('Fatimah');
  fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Hapus' }));
  expect(hapus).toHaveBeenCalledOnce();
});

it('Kurangi pada baris tanpa nama langsung jalan', () => {
  const hapus = vi.fn();
  render(<BarisJumlah kunci="ISTRI" graf={awal().graf} idMayit="PEWARIS" daftarOrang={['O1']} saatTambah={() => {}} saatKurang={hapus} saatUbahNama={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: /Kurangi/ }));
  expect(hapus).toHaveBeenCalledOnce();
});
