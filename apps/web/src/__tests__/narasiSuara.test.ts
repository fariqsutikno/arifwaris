import { afterEach, describe, expect, it, vi } from 'vitest';
import { lamaBacaMs, teksUcapan, ucapkan } from '../hasil/narasiSuara';

describe('narasiSuara', () => {
  it('rupiah dan pecahan diucapkan sebagai kata', () => {
    expect(teksUcapan('Istri: 9/72 = Rp 37.500.000.')).toBe('Istri: 9 per 72 sama dengan 37.500.000 rupiah.');
  });
  it('pecahan satuan, operator, dan tanggal (HSL-060)', () => {
    expect(teksUcapan('Kakek 1/6 + 1/2 = 2/3, 2 × 3 = 6.')).toBe('Kakek seperenam ditambah setengah sama dengan 2 per 3, 2 kali 3 sama dengan 6.');
    expect(teksUcapan('Pada 12/12/2026')).toBe('Pada 12/12/2026');
    expect(teksUcapan('Rp 10,37 M dan Rp 37,5 jt dari Ahmad')).toBe('10,37 miliar rupiah dan 37,5 juta rupiah dari Ahmad'); // HSL-190
    expect(teksUcapan('Rp 10,37 miliar dan Rp 37,5 juta')).toBe('10,37 miliar rupiah dan 37,5 juta rupiah'); // CPY-016: satuan ditulis utuh
  });
  it('lama baca punya batas bawah dan mengikuti kecepatan', () => {
    expect(lamaBacaMs('hai', 1)).toBe(2200);
    expect(lamaBacaMs('a'.repeat(100), 1)).toBe(5500);
    expect(lamaBacaMs('a'.repeat(100), 2)).toBe(2750);
  });

  describe('ucapkan bila mesin suara gagal (HSL-054)', () => {
    let ucapan: { onend?: () => void; onerror?: () => void };
    const pasangTiruan = () => {
      vi.useFakeTimers();
      vi.stubGlobal('SpeechSynthesisUtterance', class { onend?: () => void; onerror?: () => void; constructor() { ucapan = this; } });
      vi.stubGlobal('speechSynthesis', { getVoices: () => [], cancel: vi.fn(), speak: vi.fn() });
    };
    afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

    it('galat: lanjut setelah lama baca, bukan macet', () => {
      pasangTiruan();
      const lanjut = vi.fn();
      ucapkan('hai', 1, lanjut);
      ucapan.onerror!();
      vi.advanceTimersByTime(2199);
      expect(lanjut).not.toHaveBeenCalled();
      vi.advanceTimersByTime(2);
      expect(lanjut).toHaveBeenCalledTimes(1);
    });
    it('tanpa onend maupun onerror: batas cadangan melanjutkan sekali', () => {
      pasangTiruan();
      const lanjut = vi.fn();
      ucapkan('hai', 1, lanjut);
      vi.advanceTimersByTime(60_000);
      expect(lanjut).toHaveBeenCalledTimes(1);
    });
    it('speak melempar galat: tak naik ke layar, lanjut setelah lama baca (HSL-071)', () => {
      pasangTiruan();
      vi.stubGlobal('speechSynthesis', { getVoices: () => [], cancel: vi.fn(), speak: () => { throw new Error('suara tak valid'); } });
      const lanjut = vi.fn();
      expect(() => ucapkan('hai', 1, lanjut)).not.toThrow();
      vi.advanceTimersByTime(2201);
      expect(lanjut).toHaveBeenCalledTimes(1);
    });
    it('dibatalkan: tak melanjutkan', () => {
      pasangTiruan();
      const lanjut = vi.fn();
      ucapkan('hai', 1, lanjut)();
      vi.advanceTimersByTime(60_000);
      expect(lanjut).not.toHaveBeenCalled();
    });
  });
});

describe('ucapkan jeda/lanjut (HSL-077)', () => {
  it('jeda menahan mesin tanpa membatalkan, lanjut meneruskan', () => {
    const mesin = { speak: vi.fn(), cancel: vi.fn(), pause: vi.fn(), resume: vi.fn(), getVoices: () => [] };
    vi.stubGlobal('window', { speechSynthesis: mesin, setTimeout, clearTimeout });
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} });
    const ucapan = ucapkan('Satu kalimat.', 1, () => undefined);
    mesin.cancel.mockClear();
    ucapan.jeda(); ucapan.lanjut();
    expect(mesin.pause).toHaveBeenCalledOnce();
    expect(mesin.resume).toHaveBeenCalled();
    expect(mesin.cancel).not.toHaveBeenCalled();
    ucapan(); vi.unstubAllGlobals();
  });
});

describe('lamaTerbangMs (HSL-120)', () => {
  it('nol angka tak menambah lama; tiap angka tambahan menambah jeda', async () => {
    const { lamaTerbangMs } = await import('../hasil/terbangAngka');
    expect(lamaTerbangMs(0)).toBe(0);
    expect(lamaTerbangMs(1)).toBe(900);
    expect(lamaTerbangMs(3)).toBe(900 + 2 * 120);
  });
});
