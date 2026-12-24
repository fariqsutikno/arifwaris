// Rekam video sinema: menu Lainnya memulai tangkapan, memutar dari awal, dan berhenti sendiri di akhir dengan mengunduh berkas.
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru } from '../kasus';
import { Hasil } from '../layar/Hasil';
import { mulaiRekam } from '../hasil/rekamVideo';

const berhenti = vi.fn(async () => new Blob(['x'], { type: 'video/webm' }));
const unduh = vi.fn();
const dihentikan = vi.hoisted(() => ({ panggil: undefined as (() => void) | undefined }));
vi.mock('../hasil/rekamVideo', () => ({
  bisaMerekam: () => true,
  taksiranMb: () => 3,
  namaBerkasRekaman: () => 'arif-waris-langkah-2026-12-16-0430.webm',
  mulaiRekam: vi.fn(async (_elemen: HTMLElement, saatDihentikan?: () => void) => { dihentikan.panggil = saatDihentikan; return { berhenti }; }),
  unduhVideo: (...argumen: unknown[]) => unduh(...argumen),
}));

describe('rekam video', () => {
  it('mulai dari menu Lainnya, sinema diputar sampai akhir, lalu berhenti dan mengunduh', async () => {
    let kasus = kasusBaru('L');
    kasus = { ...kasus, tirkah: { kotor: 24_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
    for (const kunci of ['ISTRI', 'ANAK_LK', 'ANAK_PR'] as const) kasus = { ...kasus, graf: tambahAhliWaris(kasus.graf, 'PEWARIS', kunci) };
    render(<Hasil kasus={kasus} idSesi="uji-rekam" tujuan="hitung" kirim={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Dari 1 sampai selesai/ }));
    const mode = () => screen.getByRole('dialog', { name: 'Langkah demi langkah' });
    fireEvent.click(within(mode()).getByRole('button', { name: 'Lainnya' }));
    vi.useFakeTimers();
    await act(async () => { fireEvent.click(within(mode()).getByRole('button', { name: /Rekam video/ })); await vi.advanceTimersByTimeAsync(50); });
    expect(mode().classList.contains('merekam')).toBe(true);
    expect(within(mode()).getByRole('button', { name: 'Berhenti merekam' })).toBeTruthy();
    // Tiap langkah menjadwalkan langkah berikutnya setelah render ulang, jadi waktu dimajukan per langkah.
    for (let langkah = 0; langkah < 80; langkah++) await act(async () => { await vi.advanceTimersByTimeAsync(4000); });
    vi.useRealTimers();
    expect(berhenti).toHaveBeenCalled();
    expect(unduh).toHaveBeenCalledWith(expect.any(Blob), 'arif-waris-langkah-2026-12-16-0430.webm');
    expect(mode().classList.contains('merekam')).toBe(false);
  });

  // HSL-111: "Berhenti berbagi" milik peramban menghentikan film dan memberi tahu pengguna; HSL-109: pesan tampil di badan dialog.
  it('peramban menghentikan berbagi: film berhenti, rekaman diakhiri, pesan tampil', async () => {
    berhenti.mockClear(); unduh.mockClear();
    let kasus = kasusBaru('L');
    kasus = { ...kasus, tirkah: { kotor: 24_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
    for (const kunci of ['ISTRI', 'ANAK_LK'] as const) kasus = { ...kasus, graf: tambahAhliWaris(kasus.graf, 'PEWARIS', kunci) };
    render(<Hasil kasus={kasus} idSesi="uji-rekam-henti" tujuan="hitung" kirim={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Dari 1 sampai selesai/ }));
    const mode = () => screen.getByRole('dialog', { name: 'Langkah demi langkah' });
    fireEvent.click(within(mode()).getByRole('button', { name: 'Lainnya' }));
    await act(async () => { fireEvent.click(within(mode()).getByRole('button', { name: /Rekam video/ })); await new Promise(selesai => setTimeout(selesai, 50)); });
    expect(mode().classList.contains('merekam')).toBe(true);
    await act(async () => { dihentikan.panggil?.(); await new Promise(selesai => setTimeout(selesai, 20)); });
    expect(within(mode()).getByRole('alert').textContent).toContain('Rekaman dihentikan');
    expect(berhenti).toHaveBeenCalled();
    expect(mode().classList.contains('merekam')).toBe(false);
  });

  // HSL-171: izin ditolak/dibatalkan punya pesan sendiri, bukan saran "pilih tab ini" saja.
  it('izin tangkap layar ditolak: pesan menyebut izin situs', async () => {
    vi.mocked(mulaiRekam).mockRejectedValueOnce(new DOMException('ditolak', 'NotAllowedError'));
    let kasus = kasusBaru('L');
    kasus = { ...kasus, tirkah: { kotor: 24_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
    for (const kunci of ['ISTRI', 'ANAK_LK'] as const) kasus = { ...kasus, graf: tambahAhliWaris(kasus.graf, 'PEWARIS', kunci) };
    render(<Hasil kasus={kasus} idSesi="uji-rekam-tolak" tujuan="hitung" kirim={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Dari 1 sampai selesai/ }));
    const mode = () => screen.getByRole('dialog', { name: 'Langkah demi langkah' });
    fireEvent.click(within(mode()).getByRole('button', { name: 'Lainnya' }));
    await act(async () => { fireEvent.click(within(mode()).getByRole('button', { name: /Rekam video/ })); await new Promise(selesai => setTimeout(selesai, 50)); });
    expect(within(mode()).getByRole('alert').textContent).toContain('izin');
  });

  // HSL-106, HSL-107: Putar berlabel kata dan ada petunjuk; kontrol utama mendahului ruas tahap di urutan Tab.
  it('Putar berlabel kata, petunjuk tampil, dan kontrol mendahului ruas tahap', () => {
    let kasus = kasusBaru('L');
    kasus = { ...kasus, tirkah: { kotor: 24_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
    for (const kunci of ['ISTRI', 'ANAK_LK'] as const) kasus = { ...kasus, graf: tambahAhliWaris(kasus.graf, 'PEWARIS', kunci) };
    render(<Hasil kasus={kasus} idSesi="uji-putar" tujuan="hitung" kirim={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Dari 1 sampai selesai/ }));
    const mode = screen.getByRole('dialog', { name: 'Langkah demi langkah' });
    fireEvent.click(within(mode).getByRole('button', { name: 'Sinema' }));
    const putar = within(mode).getByRole('button', { name: 'Putar otomatis' }) as HTMLButtonElement;
    expect(putar.textContent).toContain('Putar');
    expect(within(mode).getByText(/Tekan Putar agar film berjalan sendiri/)).toBeTruthy();
    const tombol: HTMLButtonElement[] = [...mode.querySelectorAll('button')];
    const ruasPertama = tombol.findIndex(satu => satu.classList.contains('ruas'));
    expect(tombol.indexOf(putar)).toBeLessThan(ruasPertama);
  });
});
