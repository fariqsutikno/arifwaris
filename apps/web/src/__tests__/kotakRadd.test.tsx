import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KotakHarta } from '../hasil/KotakHarta';
import type { RingkasanHasil } from '../hasil/ringkasan';

// HSL-109: sisa radd tampak sebagai kotak kosong di bingkai lama, lalu penerima berdenyut saat bingkai diganti.
const ringkasan = { penerima: [{ id: 'A', nama: 'Anak perempuan' }, { id: 'B', nama: 'Ibu' }] } as unknown as RingkasanHasil;
const isi = [{ kelompok: 'a', anggota: ['A'], jumlah: 3n }, { kelompok: 'b', anggota: ['B'], jumlah: 1n }];
const visual = (bingkai?: bigint) => ({ jenis: 'kotak' as const, jumlah: 4n, potong: 1n, isi, ...(bingkai ? { bingkai } : {}) });

describe('KotakHarta radd', () => {
  it('menggambar kotak kosong untuk sisa, lalu menandai penerima saat bingkai diganti', () => {
    const { container, rerender } = render(<KotakHarta visual={visual(6n)} ringkasan={ringkasan} />);
    expect(container.querySelectorAll('.kt.sisa')).toHaveLength(2);
    expect(container.querySelectorAll('.kt.menerima')).toHaveLength(0);
    rerender(<KotakHarta visual={visual()} ringkasan={ringkasan} />);
    expect(container.querySelectorAll('.kt.sisa')).toHaveLength(0);
    expect(container.querySelectorAll('.kt.menerima')).toHaveLength(4);
  });
});
