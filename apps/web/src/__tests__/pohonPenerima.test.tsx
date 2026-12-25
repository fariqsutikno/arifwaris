// Pohon di samping isian: yang menurut hitungan sementara mendapat bagian tidak pernah dilipat [Pemilik].
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
    expect(container.querySelector<HTMLElement>('.pratinjau-pohon')!.style.overflow).toBe('auto');
  });
});
