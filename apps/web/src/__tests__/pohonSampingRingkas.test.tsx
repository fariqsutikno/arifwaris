import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru, type Kasus } from '../kasus';
import { PanggungPohon } from '../layar/wizard/PanggungPohon';

function kasusDenganSaudara(kunci: Parameters<typeof tambahAhliWaris>[2][]): Kasus {
  const kasus = kasusBaru('L');
  return { ...kasus, graf: kunci.reduce((graf, k) => tambahAhliWaris(graf, 'PEWARIS', k), kasus.graf) };
}

describe('pohon samping: saudara dilipat bila tidak muat', () => {
  const kasus = kasusDenganSaudara(['AYAH', 'IBU', 'SAUDARA_KANDUNG', 'SAUDARI_KANDUNG', 'SAUDARA_SEBAPAK', 'SAUDARA_SEIBU']);
  it('satu kotak berisi jumlahnya; menekannya membuka pohon lengkap yang memuat saudara', () => {
    render(<PanggungPohon kasus={kasus} saatPilihOrang={() => undefined} />);
    expect(document.querySelectorAll('.pohon-samping [data-ringkas]').length).toBe(1);
    expect(document.querySelector('.pohon-samping [data-ringkas] b')!.textContent).toMatch(/4 saudara/i);
    fireEvent.click(document.querySelector('.pohon-samping [data-ringkas]')!);
    const dialog = screen.getByRole('dialog');
    expect([...dialog.querySelectorAll('.simpul b')].map(b => b.textContent)).toContain('Saudara laki-laki sebapak');
    expect(dialog.closest('.pohon-baru')!.parentElement).toBe(document.body);
    fireEvent.click(screen.getByRole('button', { name: 'Tutup layar penuh' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByText('Lihat pohon lengkap'));
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('tanpa saudara tidak ada kotak lipatan', () => {
    render(<PanggungPohon kasus={kasusDenganSaudara(['AYAH', 'IBU'])} saatPilihOrang={() => undefined} />);
    expect(document.querySelector('[data-ringkas]')).toBeNull();
  });
});

describe('pratinjau pohon: pointer [LAB-079]', () => {
  it('isi pratinjau interaktif menerima pointer (CSS mematikannya untuk pratinjau murni)', () => {
    const { container } = render(<PanggungPohon kasus={kasusDenganSaudara(['AYAH'])} saatPilihOrang={() => undefined} />);
    expect((container.querySelector('.pratinjau-isi') as HTMLElement).style.pointerEvents).toBe('auto');
  });
});
