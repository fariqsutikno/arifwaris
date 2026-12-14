import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru, type Kasus } from '../kasus';
import { PertanyaanHamil } from '../layar/keadaan/PertanyaanHamil';

function keluargaAhmad(): Kasus {
  let kasus = kasusBaru('L');
  for (const kunci of ['ISTRI', 'ANAK_LK'] as const) kasus = { ...kasus, graf: tambahAhliWaris(kasus.graf, 'PEWARIS', kunci) };
  return kasus;
}

it('dialog janin dibatalkan di kartu: jawaban kembali ke Tidak (LAB-023)', () => {
  const kasus = keluargaAhmad();
  const idIstri = Object.keys(kasus.graf.orang).find(id => kasus.graf.orang[id]!.jenisKelamin === 'P')!;
  render(<PertanyaanHamil kasus={kasus} idMayit="PEWARIS" kartu={idIstri} ubah={() => undefined} />);
  fireEvent.click(screen.getByRole('radio', { name: /^Ya$/ }));
  expect(screen.getByRole('radio', { name: /^Ya$/ }).getAttribute('aria-checked')).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: /Batal/ }));
  expect(screen.getByRole('radio', { name: /^Tidak$/ }).getAttribute('aria-checked')).toBe('true');
});
