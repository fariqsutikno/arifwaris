import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PanggungPohon } from '../layar/wizard/PanggungPohon';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru } from '../kasus';
import { keluargaKarto } from './fixtures/kanvas';

describe('pohon samping langkah Keluarga (spec kanvas 5.11, 8)', () => {
  it('mengetuk simpul memanggil saatPilihOrang dan tidak membuka menu tambah', () => {
    const { kasus, budi } = keluargaKarto();
    const saatPilihOrang = vi.fn();
    render(<PanggungPohon kasus={kasus} saatPilihOrang={saatPilihOrang} />);
    fireEvent.click(screen.getByRole('button', { name: /^Ke isian Budi/ }));
    expect(saatPilihOrang).toHaveBeenCalledWith(budi);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.queryByText(/Tambah mertua/)).toBeNull();
  });

  it('label tombol simpul menyebut isian, bukan "Buka menu"', () => {
    const { kasus } = keluargaKarto();
    render(<PanggungPohon kasus={kasus} saatPilihOrang={() => undefined} />);
    const label = screen.getAllByRole('button').map(tombol => tombol.getAttribute('aria-label')).filter(Boolean);
    expect(label.some(nama => nama!.startsWith('Ke isian '))).toBe(true);
    expect(label.some(nama => nama!.startsWith('Buka menu'))).toBe(false);
  });

  it('simpul belum tahu, wafat, dan pemilik memakai kelas berbeda', () => {
    const { kasus, rina, slamet } = keluargaKarto();
    const grafBelumTahu = { ...kasus.graf, orang: { ...kasus.graf.orang, [rina]: { ...kasus.graf.orang[rina]!, statusHidup: 'tidakDiketahui' as const } } };
    const { container } = render(<PanggungPohon kasus={{ ...kasus, graf: grafBelumTahu }} saatPilihOrang={() => undefined} />);
    expect(container.querySelector(`[data-orang="${rina}"]`)!.textContent).toContain('belum tahu');
    expect(container.querySelector(`[data-orang="${slamet}"]`)!.className).toContain('w-wafat');
    expect(container.querySelector('[data-orang="PEWARIS"]')!.className).toContain('w-almarhum');
  });

  it('penghubung dan pewaris bukan tombol (tidak ada tombol nonaktif, tidak ada "Ke isian" almarhum)', () => {
    const dasar = kasusBaru('L');
    const kasus = { ...dasar, graf: tambahAhliWaris(dasar.graf, 'PEWARIS', 'PAMAN_KANDUNG') };
    const { container } = render(<PanggungPohon kasus={kasus} saatPilihOrang={() => undefined} />);
    const penghubung = container.querySelectorAll('.simpul.w-belum');
    expect(penghubung.length).toBeGreaterThan(0);
    expect([...penghubung].map(satu => satu.tagName)).toEqual([...penghubung].map(() => 'DIV'));
    expect(screen.getAllByRole('button').filter(tombol => (tombol as HTMLButtonElement).disabled)).toEqual([]);
    expect(screen.queryByRole('button', { name: /Ke isian almarhum/i })).toBeNull();
    expect(container.querySelector('[data-orang="PEWARIS"]')!.tagName).toBe('DIV');
  });
});

describe('penanda wafat dan sebutan simpul penghubung (C5-2, C5-3)', () => {
  it('penghubung memakai sebutan hubungan dan "belum diisi", tidak tampak wafat dan bukan "Belum bernama"', () => {
    const dasar = kasusBaru('L');
    const kasus = { ...dasar, graf: tambahAhliWaris(dasar.graf, 'PEWARIS', 'SAUDARA_KANDUNG') };
    const { container } = render(<PanggungPohon kasus={kasus} saatPilihOrang={() => undefined} />);
    const simpul = container.querySelector('.simpul.w-belum')!;
    expect(simpul.textContent).toContain('Ayah');
    expect(simpul.textContent).toContain('belum diisi');
    expect(simpul.textContent).not.toMatch(/Belum bernama|wafat/);
  });
});
