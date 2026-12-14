import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru } from '../kasus';
import { Hasil } from '../layar/Hasil';

// HSL-080/081: tabel faraidh punya nama, kepala bersemantik kolom, nama orang = rowheader dengan tombol yang bisa difokus.
it('tabel faraidh: nama tabel, kolom, baris, dan tombol nama', () => {
  const dasar = kasusBaru('L');
  const kasus = { ...dasar, tirkah: { kotor: 120_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n },
    graf: (['ISTRI', 'ANAK_LK'] as const).reduce((graf, kunci) => tambahAhliWaris(graf, 'PEWARIS', kunci), dasar.graf) };
  render(<Hasil kasus={kasus} idSesi="s-tabel" tujuan="hitung" kirim={() => {}} />);
  const tabel = screen.getByRole('table', { name: 'Tabel faraidh' });
  expect(within(tabel).getAllByRole('columnheader').length).toBeGreaterThan(3);
  expect(within(tabel).getAllByRole('rowheader').length).toBeGreaterThan(2);
  const baris = within(tabel).getAllByRole('row').find(satu => satu.getAttribute('tabindex') !== null);
  expect(baris).toBeUndefined();
  const tombol = within(tabel).getAllByRole('button', { name: /Istri/ })[0]!;
  fireEvent.click(tombol);
  expect(screen.getAllByRole('dialog').length).toBeGreaterThan(0);
});
