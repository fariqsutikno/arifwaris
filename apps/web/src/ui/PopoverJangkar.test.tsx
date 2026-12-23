import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { posisiJangkar, PopoverJangkar } from './PopoverJangkar';

afterEach(cleanup);

describe('posisiJangkar (spec §9.8)', () => {
  it('di bawah pemicu +8px, 12px di kiri pemicu', () => expect(posisiJangkar({ bottom: 100, left: 400 }, 1280)).toEqual({ top: 108, left: 388 }));
  it('dijepit ke 16px dari tepi kiri dan kanan layar (lebar popover 300px)', () => {
    expect(posisiJangkar({ bottom: 0, left: 5 }, 1280).left).toBe(16);
    expect(posisiJangkar({ bottom: 0, left: 1270 }, 1280).left).toBe(1280 - 300 - 16);
  });
});

describe('PopoverJangkar', () => {
  const tampil = () => render(<PopoverJangkar label="Apa itu Kaidah?" judul="Kaidah">{'Tahu siapa yang mewarisi.'}</PopoverJangkar>);
  it('tertutup di awal; tombol (i) membuka isi, Tutup/Esc menutup dan fokus kembali ke pemicu', () => {
    tampil();
    const pemicu = screen.getByRole('button', { name: 'Apa itu Kaidah?' });
    expect(pemicu.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('Tahu siapa yang mewarisi.')).toBeNull();
    fireEvent.click(pemicu);
    expect(screen.getByText('Tahu siapa yang mewarisi.')).toBeTruthy();
    expect(pemicu.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByText('Tahu siapa yang mewarisi.')).toBeNull();
    expect(document.activeElement).toBe(pemicu);
  });
  it('tombol Tutup di dalam popover menutupnya', () => {
    tampil();
    fireEvent.click(screen.getByRole('button', { name: 'Apa itu Kaidah?' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tutup' }));
    expect(screen.queryByText('Tahu siapa yang mewarisi.')).toBeNull();
  });
});
