// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { PanelPerubahan } from '../hasil/PanelPerubahan';
import type { PerubahanBagian } from '../hasil/perubahan';

afterEach(cleanup);
const HANYA_NOMINAL: PerubahanBagian = { jenis: 'berubah', nama: 'Istri', lama: '1/8', baru: '1/8', selisih: 12_500_000n };

describe('panel "Apa yang berubah"', () => {
  it('bagian yang tetap tidak ditulis "1/8 → 1/8"', () => {
    render(<PanelPerubahan daftar={[HANYA_NOMINAL]} tampilkanUang saatTutup={() => {}} />);
    expect(screen.getByRole('listitem').textContent).toBe('Istri: +Rp 12,5 juta, bagiannya tetap 1/8');
  });

  it('rupiah tersembunyi dan hanya nominal yang berubah: panel tidak tampil', () => {
    const { container } = render(<PanelPerubahan daftar={[HANYA_NOMINAL]} tampilkanUang={false} saatTutup={() => {}} />);
    expect(container.textContent).toBe('');
  });
});
