import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru } from '../kasus';
import { Hasil } from '../layar/Hasil';

// HSL-174: panah "menghalangi" harus tergambar di pohon Langkah demi langkah (Teks), bukan hanya di panel.
describe('Langkah demi langkah: panah hajb', () => {
  it('ayah menghalangi saudara kandung: label "menghalangi" muncul di tahap ahli waris', () => {
    const dasar = kasusBaru('L');
    const kasus = { ...dasar, tirkah: { kotor: 60_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n },
      graf: (['AYAH', 'IBU', 'SAUDARA_KANDUNG', 'SAUDARA_KANDUNG'] as const).reduce((graf, kunci) => tambahAhliWaris(graf, 'PEWARIS', kunci), dasar.graf) };
    render(<Hasil kasus={kasus} idSesi="s-panah" tujuan="hitung" kirim={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Dari 1 sampai selesai/ }));
    const mode = screen.getByRole('dialog', { name: 'Langkah demi langkah' });
    let ditemukan = false;
    for (let klik = 0; klik < 60 && !within(mode).queryByRole('button', { name: 'Selesai' }); klik++) {
      if (mode.querySelector('.label-panah')?.textContent === 'menghalangi') { ditemukan = true; break; }
      fireEvent.click(within(mode).getByRole('button', { name: /Lanjut/ }));
    }
    expect(ditemukan).toBe(true);
  });
});
