import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { lengkapi } from '../isian/__tests__/keluargaUji';
import { kasusBaru, type Kasus } from '../kasus';
import { keadaanAwal, pengurangKeadaan, type Aksi, type KeadaanAplikasi } from '../keadaan';
import { Wizard } from '../layar/Wizard';
import { t } from '../terjemah';

beforeEach(() => { localStorage.clear(); localStorage.setItem('arif-waris:tur:wizard', '1'); });

const denganHarta = (kasus: Kasus): Kasus => ({ ...kasus, pintu: 'baru', tirkah: { ...kasus.tirkah, kotor: 1_000_000n } });

function Papan({ kasus, langkah = 3 }: { kasus: Kasus; langkah?: number }) {
  const [keadaan, setKeadaan] = useState<KeadaanAplikasi>(() => pengurangKeadaan(keadaanAwal(kasus, null), { jenis: 'KE_LANGKAH', langkah }));
  return <Wizard keadaan={keadaan} kirim={(aksi: Aksi) => setKeadaan(k => pengurangKeadaan(k, aksi))} />;
}
const status = () => document.querySelector('.bar-bawah [role=status]')!.textContent;

describe('Wizard memakai kartu keluarga untuk kasus nyata', () => {
  it('nyata di langkah 3 merender kartu keluarga (pertanyaan pasangan), bukan daftar jumlah', () => {
    render(<Papan kasus={denganHarta(kasusBaru('L'))} />);
    expect(screen.getByRole('heading', { level: 3, name: /punya istri/ })).toBeTruthy();
    expect(screen.queryByText(t('hitung.keluarga_inti'))).toBeNull();
    expect(status()).toMatch(/^almarhum0 dari \d+$/i);
  });

  it('latihan di langkah 3 tetap merender LangkahAhliWaris', () => {
    render(<Papan kasus={denganHarta(kasusBaru('L', 'latihan'))} />);
    expect(screen.getByText(t('hitung.keluarga_inti'))).toBeTruthy();
    expect(screen.queryByText(/punya istri/)).toBeNull();
  });

  it('Lanjut saat belum lengkap: tidak pindah, status menyebut sisa pertanyaan, baris yang kurang ditandai dan difokuskan', () => {
    render(<Papan kasus={denganHarta(kasusBaru('L'))} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Ya' }));
    fireEvent.click(screen.getByRole('button', { name: /Lanjut: Periksa/ }));
    expect(status()).toMatch(/^Belum bisa lanjut, masih ada \d+ pertanyaan\./);
    const baris = document.querySelector('.orang[aria-invalid="true"]') as HTMLElement;
    expect(baris.getAttribute('aria-label')).toBe('Istri');
    expect(document.activeElement).toBe(baris);
  });

  it('semua pertanyaan terjawab: Lanjut membuka Periksa', () => {
    render(<Papan kasus={lengkapi(denganHarta(kasusBaru('L')))} />);
    expect(status()).toMatch(/^Belum ada kerabat yang masih hidup\./);
    fireEvent.click(screen.getByRole('button', { name: /Lanjut: Periksa/ }));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(t('hitung.periksa_pertanyaan'));
  });

  it('Periksa nyata tidak menampilkan LangkahKondisi', () => {
    render(<Papan kasus={lengkapi(denganHarta(kasusBaru('L')))} langkah={4} />);
    expect(screen.queryByText(t('hitung.kondisi_tanya_baru'))).toBeNull();
  });
});
