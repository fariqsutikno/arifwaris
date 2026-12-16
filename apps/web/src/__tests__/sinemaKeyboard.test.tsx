import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru } from '../kasus';
import { Hasil } from '../layar/Hasil';

// HSL-096/097/098/099: kendali keyboard dan jeda Sinema.
describe('Sinema: keyboard dan Lainnya', () => {
  const kasus = () => {
    const dasar = kasusBaru('L');
    return { ...dasar, tirkah: { kotor: 120_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n },
      graf: (['ISTRI', 'ANAK_LK'] as const).reduce((graf, kunci) => tambahAhliWaris(graf, 'PEWARIS', kunci), dasar.graf) };
  };
  const bukaSinema = () => {
    localStorage.setItem('arif-waris:langkah-tampilan', 'sinema');
    render(<Hasil kasus={kasus()} idSesi="s-sinema" tujuan="hitung" kirim={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Dari 1 sampai selesai/ }));
    return screen.getByRole('dialog', { name: 'Langkah demi langkah' });
  };
  const kemajuan = (mode: HTMLElement) => mode.querySelector('.kemajuan-ldl i.kini')!.parentElement!.querySelectorAll('i').length + ':' + [...mode.querySelectorAll('.kemajuan-ldl i')].findIndex(i => i.classList.contains('kini'));
  afterEach(() => { localStorage.clear(); vi.useRealTimers(); });

  it('fokus awal di Putar, Spasi memutar, bukan menutup (HSL-096)', () => {
    const mode = bukaSinema();
    expect(document.activeElement).toBe(within(mode).getByRole('button', { name: /Putar/ }));
    (document.activeElement as HTMLElement).blur();
    fireEvent.keyDown(document.body, { key: ' ' });
    expect(screen.queryByRole('dialog', { name: 'Langkah demi langkah' })).toBeTruthy();
    expect(within(mode).getByRole('button', { name: /Jeda/ })).toBeTruthy();
  });

  it('Kembali di langkah 1 tidak nonaktif sehingga fokus bertahan (HSL-099)', () => {
    const mode = bukaSinema();
    fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    const kembali = within(mode).getByRole('button', { name: /Kembali/ });
    kembali.focus();
    fireEvent.click(kembali); fireEvent.click(kembali);
    expect((kembali as HTMLButtonElement).disabled).toBe(false);
    expect(kembali.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(kembali);
  });

  it('putar otomatis berhenti selagi Lainnya terbuka (HSL-098)', () => {
    vi.useFakeTimers();
    const mode = bukaSinema();
    fireEvent.click(within(mode).getByRole('button', { name: /Putar/ }));
    fireEvent.click(within(mode).getByRole('button', { name: 'Lainnya' }));
    const sebelum = kemajuan(mode);
    act(() => { vi.advanceTimersByTime(30_000); });
    expect(kemajuan(mode)).toBe(sebelum);
    fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    expect(kemajuan(mode)).toBe(sebelum);
  });

  it('berpindah langkah menahan papan lama sebentar untuk silang-pudar, tersembunyi dari pembaca layar (HSL-100)', () => {
    vi.useFakeTimers();
    const mode = bukaSinema();
    expect(mode.querySelector('.papan-lama')).toBeNull();
    fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    const lama = mode.querySelector('.papan-lama')!;
    expect(lama.getAttribute('aria-hidden')).toBe('true');
    expect(mode.querySelector('.live-sinema .papan-lama')).toBeNull();
    act(() => { vi.advanceTimersByTime(250); });
    expect(mode.querySelector('.papan-lama')).toBeNull();
  });

  it('panah kanan di langkah terakhir tak menutup dialog; Putar di sana mengulang dari awal (HSL-070)', () => {
    const mode = bukaSinema();
    for (let langkah = 0; langkah < 300; langkah++) fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    expect(screen.queryByRole('dialog', { name: 'Langkah demi langkah' })).toBeTruthy();
    fireEvent.click(within(mode).getByRole('button', { name: /Putar/ }));
    expect(kemajuan(mode).endsWith(':0')).toBe(true);
  });

  it('Home dan End melompat ke awal dan akhir film (HSL-116)', () => {
    const mode = bukaSinema();
    fireEvent.keyDown(document.body, { key: 'End' });
    expect(Number(kemajuan(mode).split(':')[1])).toBe(mode.querySelectorAll('.kemajuan-ldl i').length - 1);
    fireEvent.keyDown(document.body, { key: 'Home' });
    expect(kemajuan(mode).endsWith(':0')).toBe(true);
  });

  it('tab tersembunyi menjeda putar otomatis (HSL-136)', () => {
    const mode = bukaSinema();
    fireEvent.click(within(mode).getByRole('button', { name: /Putar/ }));
    expect(within(mode).getByRole('button', { name: /Jeda/ })).toBeTruthy();
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    expect(within(mode).getByRole('button', { name: /Putar/ })).toBeTruthy();
  });
  it('ketuk tengah ruas tahap melompat ke langkah di posisi itu, bukan awal tahap (HSL-123)', () => {
    const mode = bukaSinema();
    const ruas = [...mode.querySelectorAll<HTMLElement>('.kemajuan-ldl .ruas')].find(satu => satu.querySelectorAll('i').length >= 3)!;
    ruas.getBoundingClientRect = () => ({ left: 0, width: 300, right: 300, top: 0, bottom: 10, height: 10, x: 0, y: 0, toJSON: () => ({}) });
    fireEvent.click(ruas, { clientX: 299 });
    const dalamRuas = [...ruas.querySelectorAll('i')];
    expect(dalamRuas[dalamRuas.length - 1]!.classList.contains('kini')).toBe(true);
    expect(ruas.getAttribute('title')).toBeTruthy();
  });

  it('melangkah manual membacakan narasi bila suara Indonesia nyala (HSL-124)', () => {
    const ucap = vi.fn();
    const awal = window.speechSynthesis;
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [{ lang: 'id-ID' }], speak: ucap, cancel: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() } });
    vi.stubGlobal('SpeechSynthesisUtterance', function (this: { text: string }, teks: string) { this.text = teks; });
    localStorage.setItem('arif-waris:suara', 'nyala');
    try {
      bukaSinema();
      expect(ucap).not.toHaveBeenCalled();
      fireEvent.keyDown(document.body, { key: 'ArrowRight' });
      expect(ucap).toHaveBeenCalled();
    } finally {
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: awal });
      vi.unstubAllGlobals();
    }
  });
  it('hasil berubah selagi terbuka: film diawali ulang dari langkah 1 (HSL-167)', () => {
    localStorage.setItem('arif-waris:langkah-tampilan', 'sinema');
    const { rerender } = render(<Hasil kasus={kasus()} idSesi="s-sinema" tujuan="hitung" kirim={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Dari 1 sampai selesai/ }));
    const mode = screen.getByRole('dialog', { name: 'Langkah demi langkah' });
    for (let langkah = 0; langkah < 4; langkah++) fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    expect(kemajuan(mode).endsWith(':4')).toBe(true);
    const lain = kasus();
    rerender(<Hasil kasus={{ ...lain, graf: tambahAhliWaris(lain.graf, 'PEWARIS', 'ANAK_PR') }} idSesi="s-sinema" tujuan="hitung" kirim={() => {}} />);
    expect(kemajuan(screen.getByRole('dialog', { name: 'Langkah demi langkah' })).endsWith(':0')).toBe(true);
  });
});
