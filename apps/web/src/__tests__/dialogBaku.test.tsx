// Aturan baku dialog (T161-T164): gulir latar dikunci selama ada dialog dan dibuka lagi setelah semuanya tertutup;
// Batal sekunder dan lanjut primer; Ubah harta tak menutup lewat klik latar tetapi menyimpan lewat Enter.
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DialogKonfirmasi } from '../ui/Dialog';
import { useKunciGulir } from '../ui/fokus';

afterEach(cleanup);

function Kunci() { useKunciGulir(); return null; }

describe('kunci gulir dihitung', () => {
  it('dialog bertumpuk: gulir baru terbuka saat yang terakhir tertutup', () => {
    const a = render(<Kunci />);
    const b = render(<Kunci />);
    expect(document.body.style.overflow).toBe('hidden');
    a.unmount();
    expect(document.body.style.overflow).toBe('hidden');
    b.unmount();
    expect(document.body.style.overflow).toBe('');
  });
});

describe('DialogKonfirmasi', () => {
  it('Batal sekunder berfokus awal, lanjut primer', () => {
    const saatBatal = vi.fn();
    render(<DialogKonfirmasi judul="J" labelLanjut="Lanjut" saatLanjut={() => undefined} saatBatal={saatBatal}><p>x</p></DialogKonfirmasi>);
    const [batal, lanjut] = Array.from(document.querySelectorAll('.aksi-konfirmasi button'));
    expect(batal!.className).toContain('aw-btn-secondary');
    expect(lanjut!.className).toContain('aw-btn-primary');
    expect(document.activeElement).toBe(batal);
    fireEvent.keyDown(batal!, { key: 'Escape' });
    expect(saatBatal).toHaveBeenCalled();
    expect(document.body.style.overflow).toBe('hidden');
  });
});
