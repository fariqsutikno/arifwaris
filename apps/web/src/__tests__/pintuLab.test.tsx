import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PintuLab } from '../layar/PintuLab';

describe('PintuLab (spec kanvas 3)', () => {
  it('tanpa pilihan bawaan', () => {
    render(<PintuLab saatPilih={() => undefined} />);
    // Dua tombol biasa, bukan radio: memilih langsung berpindah layar (LAB-017).
    expect(screen.getByRole('list', { name: 'Mau menghitung apa?' })).toBeTruthy();
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('mengklik kartu memanggil saatPilih dengan jenisnya', () => {
    const saatPilih = vi.fn();
    render(<PintuLab saatPilih={saatPilih} />);
    fireEvent.click(screen.getByRole('button', { name: /Belajar atau latihan soal/ }));
    expect(saatPilih).toHaveBeenLastCalledWith('latihan');
    fireEvent.click(screen.getByRole('button', { name: /Kasus keluarga sungguhan/ }));
    expect(saatPilih).toHaveBeenLastCalledWith('nyata');
  });

  it('kartu menyebut bedanya: satu kalimat keterangan, tanpa butir', () => {
    render(<PintuLab saatPilih={() => undefined} />);
    expect(screen.getByText('Isi jumlah ahli waris dengan cepat, seperti di buku.')).toBeTruthy();
    expect(screen.queryByText('Semua data dianggap sudah pasti')).toBeNull();
    expect(screen.getByText('Kami tanyakan satu per satu, termasuk yang belum kamu yakin.')).toBeTruthy();
    expect(screen.queryByText('Boleh menjawab "belum tahu"')).toBeNull();
  });
});
