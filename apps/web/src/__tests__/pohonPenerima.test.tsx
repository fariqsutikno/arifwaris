// Pohon di samping isian: yang menurut hitungan sementara mendapat bagian tidak pernah dilipat [Pemilik].
import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { GrafKeluarga, Orang } from '@waris/engine';
import { PratinjauPohon } from '../hasil/PratinjauPohon';
import { ringkaskanSampaiMuat } from '../isian/pohon/ringkas';
import { PohonIsian } from '../layar/keluarga/PohonIsian';
import { isian, jawabSisanya, tambahDzawil } from './fixtures/isian';

it('istri dan bibi dari ayah yang hidup: bibinya tampil, bukan dilipat', () => {
  const { kasus, id } = tambahDzawil(jawabSisanya(isian({ ayah: 'wafat', ibu: 'wafat', pasangan: true })), 'bibiDariAyah');
  const { container } = render(<PohonIsian kasus={kasus} sedangDiisi="PEWARIS" saatPilih={() => {}} />);
  expect(container.querySelector(`[data-orang="${id}"]`)).not.toBeNull();
});

it('kelompok yang berisi penerima tetap melipat sisanya, dan jalur ke penerima tetap tersambung', () => {
  const orang = (id: string, asal: Partial<Orang> = {}): Orang => ({ id, jenisKelamin: 'L', statusHidup: 'hidup', agama: 'islam', ...asal });
  const graf: GrafKeluarga = {
    idPewaris: 'P', pernikahan: [{ idSuami: 'KAKEK', idIstri: 'NENEK', status: 'utuh' }],
    orang: Object.fromEntries([orang('KAKEK'), orang('NENEK', { jenisKelamin: 'P' }), orang('AYAH', { idAyah: 'KAKEK', idIbu: 'NENEK' }), orang('P', { idAyah: 'AYAH' }),
      ...['BIBI', 'PAMAN1', 'PAMAN2', 'PAMAN3'].map(id => orang(id, { idAyah: 'KAKEK', idIbu: 'NENEK' }))].map(o => [o.id, o])),
  };
  const { graf: ringkas, lipatan } = ringkaskanSampaiMuat(graf, () => false, id => id === 'BIBI');
  expect(Object.keys(ringkas.orang)).toEqual(expect.arrayContaining(['BIBI', 'KAKEK', 'NENEK']));
  const [kotak, kelompok] = [...lipatan][0]!;
  expect(kelompok.isi.sort()).toEqual(['PAMAN1', 'PAMAN2', 'PAMAN3']);
  expect(ringkas.orang[kotak]).toMatchObject({ idAyah: 'KAKEK' });
});

describe('pohon yang tidak muat', () => {
  it('berhenti mengecil di skala terbaca dan digeser', () => {
    const ukuran = { offsetWidth: 2000, offsetHeight: 400, clientWidth: 400 };
    const asli = Object.entries(ukuran).map(([nama, nilai]) => {
      const lama = Object.getOwnPropertyDescriptor(HTMLElement.prototype, nama);
      Object.defineProperty(HTMLElement.prototype, nama, { configurable: true, get: () => nilai });
      return () => { if (lama) Object.defineProperty(HTMLElement.prototype, nama, lama); else delete (HTMLElement.prototype as unknown as Record<string, unknown>)[nama]; };
    });
    const { container } = render(<PratinjauPohon skalaMin={0.75} interaktif><span /></PratinjauPohon>);
    const isi = container.querySelector<HTMLElement>('.pratinjau-isi')!;
    asli.forEach(pulihkan => pulihkan());
    expect(isi.style.transform).toBe('scale(0.75)');
    const kotak = container.querySelector<HTMLElement>('.pratinjau-pohon')!;
    expect([kotak.style.overflowX, kotak.style.overflowY]).toEqual(['auto', 'hidden']);
  });
});

// Panel 273 px (layar 1024) dan 358 px (HP 390): semua penerima ada di dalam lebar panel, tanpa digeser.
it.each([273, 358])('panel %i px: istri, almarhum, dan bibi dari ayah muat tanpa digeser', lebarPanel => {
  const lama = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
  const ukuran = (nama: 'offsetWidth' | 'offsetHeight', sisi: 'width' | 'height') => {
    const asli = Object.getOwnPropertyDescriptor(HTMLElement.prototype, nama);
    Object.defineProperty(HTMLElement.prototype, nama, { configurable: true, get(this: HTMLElement) { return parseFloat((this.firstElementChild as HTMLElement | null)?.style[sisi] ?? '0') || 0; } });
    return () => { if (asli) Object.defineProperty(HTMLElement.prototype, nama, asli); else delete (HTMLElement.prototype as unknown as Record<string, unknown>)[nama]; };
  };
  const pulihkan = [ukuran('offsetWidth', 'width'), ukuran('offsetHeight', 'height')];
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => lebarPanel });
  // jsdom tanpa ResizeObserver: pengukuran ulang sesudah pohon disusun menurut lebar panel dipicu dari sini.
  const amatan: Array<() => void> = [];
  vi.stubGlobal('ResizeObserver', class { constructor(ukur: () => void) { amatan.push(ukur); } observe() {} disconnect() {} });
  try {
    const { kasus, id } = tambahDzawil(jawabSisanya(isian({ ayah: 'wafat', ibu: 'wafat', pasangan: true })), 'bibiDariAyah');
    const { container } = render(<PohonIsian kasus={kasus} sedangDiisi="PEWARIS" saatPilih={() => {}} />);
    act(() => amatan.forEach(ukur => ukur()));
    const pohon = container.querySelector<HTMLElement>('.pratinjau-isi')!;
    const skala = Number(/scale\((.+)\)/.exec(pohon.style.transform)![1]);
    const bagan = pohon.querySelector<HTMLElement>('.bagan')!;
    expect(skala).toBeGreaterThanOrEqual(0.75);
    expect(parseFloat(bagan.style.width) * skala).toBeLessThanOrEqual(lebarPanel);
    expect(container.querySelector<HTMLElement>('.pratinjau-pohon')!.style.overflowX).toBe('');
    const x = (orang: string) => parseFloat(container.querySelector(`[data-orang="${orang}"]`)!.closest<HTMLElement>('.tempat')!.style.left);
    const ayah = kasus.graf.orang['PEWARIS']!.idAyah!;
    expect(x(id)).toBeLessThan(x(ayah));
  } finally {
    vi.unstubAllGlobals();
    pulihkan.forEach(f => f());
    if (lama) Object.defineProperty(HTMLElement.prototype, 'clientWidth', lama); else delete (HTMLElement.prototype as unknown as Record<string, unknown>)['clientWidth'];
  }
});
