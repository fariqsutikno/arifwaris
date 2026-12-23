import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeAll, beforeEach, expect, it } from 'vitest';
import { Aplikasi } from '../Aplikasi';
import { muatSemuaLayar } from '../layar/malas';

beforeAll(muatSemuaLayar);
beforeEach(() => { localStorage.clear(); localStorage.setItem('arif-waris:tur:wizard', '1'); window.location.hash = '#/latihan/hitung'; });

it('mengerjakan soal lalu kembali ke Lab Hitung: soal tidak ditawarkan lagi lewat Lanjutkan', () => {
  render(<Aplikasi />);
  fireEvent.click(screen.getByRole('button', { name: 'Beri aku soal' }));
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Mulai soal' }));
  // Soal sudah tampil sebagai kasus di kalkulator, tapi tidak tersimpan sebagai kasus terakhir.
  expect(Object.keys(localStorage).filter(kunci => /kasus/.test(kunci) && !/riwayat/.test(kunci))).toEqual([]);
  expect(localStorage.getItem('arif-waris:tujuan')).toBeNull();
});
