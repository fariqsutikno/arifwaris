import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru } from '../kasus';
import { Hasil } from '../layar/Hasil';

// HSL-055: "Sembunyikan nominal" harus berlaku juga di Langkah demi langkah (teks dan suara memakai narasi yang sama).
describe('Langkah demi langkah: sembunyikan nominal', () => {
  const kasus = () => {
    const dasar = kasusBaru('L');
    return { ...dasar, tirkah: { kotor: 120_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n },
      graf: (['ISTRI', 'ANAK_LK', 'ANAK_PR'] as const).reduce((graf, kunci) => tambahAhliWaris(graf, 'PEWARIS', kunci), dasar.graf) };
  };
  const semuaTeks = (sembunyi: boolean) => {
    const { unmount } = render(<Hasil kasus={kasus()} idSesi="s-sembunyi" tujuan="hitung" kirim={() => {}} />);
    if (sembunyi) fireEvent.click(screen.getAllByRole('button', { name: /Sembunyikan nominal/ })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Dari 1 sampai selesai/ }));
    const mode = screen.getByRole('dialog', { name: 'Langkah demi langkah' });
    fireEvent.click(within(mode).getByRole('button', { name: 'Lainnya' }));
    fireEvent.click(screen.getByRole('button', { name: /Tampilkan semua/ }));
    const teks = mode.textContent ?? '';
    unmount();
    return teks;
  };
  it('rupiah tampil bila tidak disembunyikan, tak satu pun bila disembunyikan', () => {
    expect(semuaTeks(false)).toMatch(/Rp\s?\d/);
    expect(semuaTeks(true)).not.toMatch(/Rp\s?\d/);
  });
});
