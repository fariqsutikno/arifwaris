import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru, keJson } from '../kasus';
import { Aplikasi } from '../Aplikasi';
import { muatSemuaLayar } from '../layar/malas';

beforeAll(muatSemuaLayar);
beforeEach(() => { localStorage.clear(); localStorage.setItem('arif-waris:tur:wizard', '1'); window.location.hash = '#/hitung'; });

const denganIstri = () => { const k = kasusBaru('L', 'latihan'); return { ...k, graf: tambahAhliWaris(k.graf, 'PEWARIS', 'ISTRI') }; };

const mulai = () => {
  render(<Aplikasi />);
  fireEvent.click(screen.getByRole('button', { name: /^Mulai dari nol/ }));
  fireEvent.click(screen.getByRole('button', { name: /Belajar atau latihan soal/ }));
};

it('skenario baru langsung membuka langkah pewaris tanpa pilihan bawaan', () => {
  mulai();
  expect(screen.getByRole('heading', { name: /laki-laki atau perempuan/i })).toBeTruthy();
  expect(screen.getByRole('radio', { name: /Laki-laki/ }).getAttribute('aria-checked')).toBe('false');
  expect(screen.getByRole('radio', { name: /Perempuan/ }).getAttribute('aria-checked')).toBe('false');
});

it('tombol lanjut tidak pernah nonaktif: diklik saat kurang, alasan diumumkan dan tidak pindah langkah', () => {
  mulai();
  const lanjut = screen.getByRole('button', { name: /Lanjut: Harta/ });
  expect(lanjut.hasAttribute('disabled')).toBe(false);
  const status = () => document.querySelector('.bar-bawah [role=status]')!.textContent;
  expect(status()).toBe('');
  fireEvent.click(lanjut);
  expect(status()).toMatch(/Jenis kelamin almarhum belum dipilih/);
  expect(screen.getByRole('heading', { name: /laki-laki atau perempuan/i })).toBeTruthy();
  fireEvent.click(screen.getByRole('radio', { name: /Perempuan/ }));
  expect(status()).toBe('');   // tanda hilang begitu isian diubah
  fireEvent.click(screen.getByRole('button', { name: /Lanjut: Harta/ }));
  expect(screen.queryByRole('heading', { name: /laki-laki atau perempuan/i })).toBeNull();
});

it('stepper tidak bisa membuka langkah yang belum boleh', () => {
  mulai();
  fireEvent.click(screen.getByRole('radio', { name: /Laki-laki/ }));
  const ahliWaris = screen.getByRole('button', { name: /Keluarga/ });
  expect(ahliWaris.hasAttribute('disabled')).toBe(true);
});

it('ulangi dari awal meminta konfirmasi di halaman', () => {
  mulai();
  fireEvent.click(screen.getByRole('radio', { name: /Laki-laki/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Mulai kasus baru' }));
  expect(screen.getByRole('alertdialog')).toBeTruthy();
  expect(screen.getByRole('alertdialog').textContent).toMatch(/data belum lengkap/);
  fireEvent.click(screen.getByRole('button', { name: 'Batal' }));
  expect(screen.queryByRole('alertdialog')).toBeNull();
  expect(screen.getByRole('heading', { name: /laki-laki atau perempuan/i })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Mulai kasus baru' }));
  fireEvent.click(screen.getByRole('button', { name: 'Mulai baru' }));
  expect(screen.getByRole('button', { name: /^Mulai dari nol/ })).toBeTruthy();
});

it('ringkasan kasus di samping langkah ikut terisi', () => {
  mulai();
  fireEvent.click(screen.getByRole('radio', { name: /Perempuan/ }));
  const ringkasan = screen.getByRole('complementary', { name: 'Ringkasan kasus' });
  expect(ringkasan.textContent).toMatch(/Perempuan/);
  expect(ringkasan.textContent).toMatch(/Belum ada/);
});

it('header tidak punya tombol simpan', () => {
  mulai();
  expect(screen.queryByRole('banner')?.textContent ?? '').not.toMatch(/Simpan file/);
});

describe('temuan review akhir', () => {
  const isiKasus = () => {
    mulai();
    fireEvent.click(screen.getByRole('radio', { name: /Laki-laki/ }));
  };

  it('setelah Reset, kasus lama tidak ditawarkan lagi', () => {
    isiKasus();
    fireEvent.click(screen.getByRole('button', { name: 'Mulai kasus baru' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mulai baru' }));
    expect(screen.queryByRole('button', { name: /Lanjutkan/ })).toBeNull();
  });

  it('skenario baru memberi tahu kasus berjalan tetap di riwayat, lalu ke pintu dan wizard', () => {
    isiKasus();
    fireEvent.click(screen.getByRole('button', { name: 'Kembali' }));
    const tombol = screen.getByRole('button', { name: /^Mulai dari nol/ });
    expect(screen.getByText(/tetap ada di Kasusmu/)).toBeTruthy();
    fireEvent.click(tombol);
    expect(screen.getByRole('heading', { name: 'Mau menghitung apa?' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Belajar atau latihan soal/ }));
    expect(screen.getByRole('heading', { name: /laki-laki atau perempuan/i })).toBeTruthy();
  });

  it('menu Hitung selalu membuka awal Hitung, bukan langsung ke skenario', () => {
    isiKasus();
    fireEvent.click(screen.getAllByRole('link', { name: 'Lab Hitung' })[0]!);
    expect(screen.getByRole('button', { name: /^Mulai dari nol/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Lanjutkan/ })).toBeTruthy();
  });

  it('dialog konfirmasi memfokuskan Batal dan tertutup dengan Esc', () => {
    isiKasus();
    fireEvent.click(screen.getByRole('button', { name: 'Mulai kasus baru' }));
    expect(document.activeElement?.textContent).toBe('Batal');
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });
});

it('ganti jenis kelamin setelah ada ahli waris: minta konfirmasi, lalu ahli waris dikosongkan, harta tetap', () => {
  localStorage.setItem('arif-waris:kasus', keJson({ ...denganIstri(), tirkah: { kotor: 5n, tajhiz: 0n, hutang: 0n, wasiat: 0n } }));
  render(<Aplikasi />);
  fireEvent.click(screen.getByRole('button', { name: /Lanjutkan/ }));
  // Kasus lengkap dilanjutkan di layar hasil; dari sana kembali ke langkah 1.
  fireEvent.click(screen.getAllByRole('button', { name: /Ubah data/ })[0]!);
  fireEvent.click(screen.getByRole('radio', { name: /Perempuan/ }));
  const dialog = screen.getByRole('alertdialog');
  expect(dialog.textContent).toMatch(/ahli waris/);
  fireEvent.click(screen.getByRole('button', { name: 'Batal' }));
  expect(screen.getByRole('radio', { name: /Laki-laki/ }).getAttribute('aria-checked')).toBe('true');
  fireEvent.click(screen.getByRole('radio', { name: /Perempuan/ }));
  fireEvent.click(screen.getByRole('button', { name: /Ganti dan kosongkan/ }));
  expect(screen.getByRole('radio', { name: /Perempuan/ }).getAttribute('aria-checked')).toBe('true');
  const ringkasan = screen.getByRole('complementary', { name: 'Ringkasan kasus' });
  expect(ringkasan.textContent).toMatch(/Belum ada/);
  expect(ringkasan.textContent).toMatch(/Rp 5/);
});

it('ringkasan kasus tanpa kotak centang (tidak terlihat seperti yang bisa dicentang)', () => {
  mulai();
  fireEvent.click(screen.getByRole('radio', { name: /Perempuan/ }));
  const ringkasan = screen.getByRole('complementary', { name: 'Ringkasan kasus' });
  expect(ringkasan.querySelector('.tanda-ringkas')).toBeNull();
  expect(ringkasan.textContent).not.toMatch(/✓/);
});

it('navigasi hash ke URL kasus lain di tab yang sama memulihkan kasus itu', async () => {
  const { catatRiwayat } = await import('../riwayat');
  const { ubahOrang } = await import('../checklist');
  const bernama = (nama: string) => { const k = { ...denganIstri(), tirkah: { ...denganIstri().tirkah, kotor: 24_000_000n } }; return { ...k, graf: ubahOrang(k.graf, 'PEWARIS', { nama }) }; };
  catatRiwayat('satu', bernama('Ahmad Satu'), Date.now(), { jenis: 'sendiri' });
  catatRiwayat('dua', bernama('Zaid Dua'), Date.now(), { jenis: 'sendiri' });
  window.location.hash = '#/hitung/satu';
  render(<Aplikasi />);
  expect(document.body.textContent).toMatch(/Ahmad Satu/);
  const { act } = await import('@testing-library/react');
  act(() => { window.location.hash = '#/hitung/dua'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
  expect(document.body.textContent).toMatch(/Zaid Dua/);
  expect(document.body.textContent).not.toMatch(/Ahmad Satu/);
  expect(window.location.hash).toBe('#/hitung/dua');
});
