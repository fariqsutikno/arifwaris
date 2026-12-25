import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru, type Kasus } from '../kasus';
import type { Aksi } from '../keadaan';
import type { Tujuan } from '../preferensi';
import { Hasil } from '../layar/Hasil';
import { bukaSemuaKolomLewatTangga } from './bukaTangga';

const tidakDidukung = vi.hoisted(() => ({ aktif: false }));
vi.mock('@waris/latihan', async importAsli => {
  const asli = await importAsli<typeof import('@waris/latihan')>();
  return { ...asli, jalankan: (kasus: Kasus) => (tidakDidukung.aktif
    ? { jenis: 'biasa', hasil: { status: 'TIDAK_DIDUKUNG', alasan: 'Alasan uji', refs: [] } }
    : asli.jalankan(kasus)) };
});

// [K07-1] musyarrakah: Syafi'i tasyrik, Hanbali tanpa tasyrik.
function musyarrakah(): Kasus {
  let kasus: Kasus = { ...kasusBaru('P'), tirkah: { kotor: 90_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
  for (const kunci of ['SUAMI', 'IBU', 'SAUDARA_SEIBU', 'SAUDARA_SEIBU', 'SAUDARA_KANDUNG'] as const)
    kasus = { ...kasus, graf: tambahAhliWaris(kasus.graf, 'PEWARIS', kunci) };
  return kasus;
}

function Uji({ awal, tujuan = 'hitung' }: { awal: Kasus; tujuan?: Tujuan }) {
  const [kasus, setKasus] = useState(awal);
  const kirim = (aksi: Aksi) => { if (aksi.jenis === 'UBAH_KASUS') setKasus(aksi.ubah); };
  return <Hasil kasus={kasus} idSesi="sesi-madzhab" tujuan={tujuan} kirim={kirim} />;
}

describe('pilihan mazhab di hasil', () => {
  it('bawaan Syafi\'i: tanpa catatan sumber dan tanpa label beda', () => {
    tidakDidukung.aktif = false;
    render(<Uji awal={musyarrakah()} />);
    expect(screen.getByText(/^Menurut mazhab Syafi'i, dibagi ke \d+ orang\.$/)).toBeTruthy();
    expect(screen.queryByText(/mengikuti kitab mazhab itu sendiri/)).toBeNull();
    expect(screen.queryByText("berbeda dari Syafi'i")).toBeNull();
  });

  it('ganti mazhab lewat dialog: Hanbali tampil di hero, catatan sumber, label per orang; kembali ke Syafi\'i menghapus field', () => {
    tidakDidukung.aktif = false;
    render(<Uji awal={musyarrakah()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ubah mazhab' }));
    const dialog = screen.getByRole('dialog', { name: 'Pilih mazhab' });
    expect((within(dialog).getByRole('radio', { name: /Syafi'i/ }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(within(dialog).getByRole('radio', { name: /Hanbali/ }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Pakai' }));
    expect(screen.queryByRole('dialog', { name: 'Pilih mazhab' })).toBeNull();
    expect(screen.getByText(/^Menurut mazhab Hanbali, dibagi ke \d+ orang\.$/)).toBeTruthy();
    expect(screen.getAllByText(/Mazhab Hanbali di sini mengikuti kitab mazhab itu sendiri/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("berbeda dari Syafi'i").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Ubah mazhab' }));
    const lagi = screen.getByRole('dialog', { name: 'Pilih mazhab' });
    fireEvent.click(within(lagi).getByRole('radio', { name: /Syafi'i/ }));
    fireEvent.click(within(lagi).getByRole('button', { name: 'Pakai' }));
    expect(screen.getByText(/^Menurut mazhab Syafi'i, dibagi ke \d+ orang\.$/)).toBeTruthy();
    expect(screen.queryByText("berbeda dari Syafi'i")).toBeNull();
  });

  it('Batal tidak mengubah mazhab', () => {
    tidakDidukung.aktif = false;
    render(<Uji awal={musyarrakah()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ubah mazhab' }));
    const dialog = screen.getByRole('dialog', { name: 'Pilih mazhab' });
    fireEvent.click(within(dialog).getByRole('radio', { name: /Maliki/ }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Batal' }));
    expect(screen.getByText(/^Menurut mazhab Syafi'i, dibagi ke \d+ orang\.$/)).toBeTruthy();
  });

  it('mode Belajar tidak punya tautan ganti mazhab', () => {
    tidakDidukung.aktif = false;
    render(<Uji awal={musyarrakah()} tujuan="belajar" />);
    expect(screen.queryByRole('button', { name: 'Ubah mazhab' })).toBeNull();
  });

  it('TIDAK_DIDUKUNG: alasan tampil; di mazhab lain ada tautan hitung menurut Syafi\'i yang menghapus mazhab', () => {
    tidakDidukung.aktif = true;
    const { unmount } = render(<Uji awal={musyarrakah()} />);
    expect(screen.getByText('Alasan uji')).toBeTruthy();
    expect(screen.queryByRole('button', { name: "hitung menurut Syafi'i" })).toBeNull();
    unmount();
    render(<Uji awal={{ ...musyarrakah(), madzhab: 'maliki' }} />);
    fireEvent.click(screen.getByRole('button', { name: "hitung menurut Syafi'i" }));
    expect(screen.queryByRole('button', { name: "hitung menurut Syafi'i" })).toBeNull();
    tidakDidukung.aktif = false;
  });
});

describe('panel Kata mazhab lain (mode Belajar)', () => {
  const istriAnak = (): Kasus => {
    let kasus: Kasus = { ...kasusBaru('P'), tirkah: { kotor: 90_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
    for (const kunci of ['SUAMI', 'ANAK_LK'] as const) kasus = { ...kasus, graf: tambahAhliWaris(kasus.graf, 'PEWARIS', kunci) };
    return kasus;
  };

  it('tampil di Belajar setelah jawaban dibuka: baris orang yang berbeda, judul kolom mengganti mazhab aktif', () => {
    tidakDidukung.aktif = false;
    render(<Uji awal={musyarrakah()} tujuan="belajar" />);
    bukaSemuaKolomLewatTangga();
    const panel = screen.getByRole('region', { name: 'Kata mazhab lain' });
    expect(within(panel).getAllByText(/seibu/).length).toBeGreaterThan(0);
    expect(within(panel).getByText(/sumber disebut di tiap titik/)).toBeTruthy();
    fireEvent.click(within(panel).getByRole('button', { name: 'Hanbali' }));
    expect(within(screen.getByRole('region', { name: 'Kata mazhab lain' })).getByRole('columnheader', { name: 'Hanbali' }).className).toContain('aktif');
  });

  it('tidak tampil bila tidak ada yang berbeda, saat menebak, atau di mode Hitung', () => {
    tidakDidukung.aktif = false;
    const { unmount } = render(<Uji awal={istriAnak()} tujuan="belajar" />);
    expect(screen.queryByRole('region', { name: 'Kata mazhab lain' })).toBeNull();
    unmount();
    const { unmount: lagi } = render(<Uji awal={musyarrakah()} tujuan="belajar" />);
    expect(screen.queryByRole('region', { name: 'Kata mazhab lain' })).toBeNull();
    lagi();
    render(<Uji awal={musyarrakah()} tujuan="hitung" />);
    expect(screen.queryByRole('region', { name: 'Kata mazhab lain' })).toBeNull();
  });
});
