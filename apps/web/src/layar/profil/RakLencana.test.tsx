import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { LencanaServer, PorsiLencanaServer } from '@waris/data';
import { RakLencana } from './RakLencana';

afterEach(cleanup);

const dapat = (kunci: string, tingkat: 1 | 2 | 3, didapatPada = '2026-12-01T03:00:00Z') => ({ kunci, tingkat, didapatPada });
const lencana: LencanaServer = {
  didapat: [dapat('pembuka', 1), dapat('tak-putus', 1), dapat('tak-putus', 2, '2026-12-05T03:00:00Z')],
  kemajuan: [{ kunci: 'tak-putus', nilai: 31 }, { kunci: 'berdikari', nilai: 4 }],
};
const porsiBanyak: PorsiLencanaServer = { pelajar: 80, porsi: [{ kunci: 'pembuka', tingkat: 1, persen: 92 }, { kunci: 'tak-putus', tingkat: 1, persen: 3 }] };

describe('rak lencana', () => {
  it('tanpa lencana didapat: tidak dirender', () => {
    const { container } = render(<RakLencana lencana={{ didapat: [], kemajuan: [] }} porsi={null} />);
    expect(container.querySelector('.lnc-kartu')).toBeNull();
  });

  it('rak: tertinggi dulu, tooltip nama · tingkat, kaki "n dari m", tanpa emoji', () => {
    render(<RakLencana lencana={lencana} porsi={null} />);
    const tombol = screen.getAllByRole('button').filter(isi => isi.hasAttribute('data-tip'));
    expect(tombol.map(isi => isi.getAttribute('data-tip'))).toEqual(['Tak Putus · Perak', 'Pembuka · Didapat']);
    expect(screen.getByRole('img', { name: '2 dari 19 lencana didapat' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Lihat semua lencana' })).toBeTruthy();
    expect(screen.getByText(/dari 19 lencana didapat/).textContent).toBe('2 dari 19 lencana didapat');
  });

  it('rincian bertingkat: misi berikutnya, tangga tiga tingkat, sisa lagi, tanpa porsi bila pelajar sedikit', () => {
    render(<RakLencana lencana={lencana} porsi={{ pelajar: 10, porsi: [] }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Tak Putus, Perak. Lihat rincian' }));
    const dialog = screen.getByRole('dialog', { name: 'Tak Putus' });
    expect(within(dialog).getByText('Berikutnya: Berlatih 100 hari berturut-turut.')).toBeTruthy();
    expect(within(dialog).getByText('Perak · 5 Des 2026')).toBeTruthy();
    expect(within(dialog).getByText('69 lagi')).toBeTruthy();
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(3);
    expect(within(dialog).queryByText(/pelajar sudah mendapatkannya/)).toBeNull();
  });

  it('porsi pelajar dan label Langka (< 5%) bila cukup pelajar', () => {
    render(<RakLencana lencana={lencana} porsi={porsiBanyak} />);
    fireEvent.click(screen.getByRole('button', { name: 'Tak Putus, Perak. Lihat rincian' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Langka')).toBeTruthy();
    expect(within(dialog).getByText('3% pelajar sudah mendapatkannya')).toBeTruthy();
  });

  it('Semua lencana: kelompok dengan hitungan, status tiap ubin; pilih ubin membuka rincian, tautan kembali', () => {
    render(<RakLencana lencana={lencana} porsi={null} />);
    fireEvent.click(screen.getByRole('button', { name: 'Lihat semua lencana' }));
    const dialog = screen.getByRole('dialog', { name: 'Semua lencana' });
    expect(within(dialog).getByText('2 dari 19 sudah didapat. Pilih lencana untuk melihat cara mendapatkannya.')).toBeTruthy();
    expect(within(dialog).getByRole('heading', { name: 'Perjalanan 2/5' })).toBeTruthy();
    expect(within(dialog).queryByText('Bersama teman')).toBeNull();
    fireEvent.click(within(dialog).getByRole('button', { name: /Berdikari/ }));
    const rincian = screen.getByRole('dialog', { name: 'Berdikari' });
    expect(within(rincian).getByText('Belum didapat')).toBeTruthy();
    expect(within(rincian).getByText('Misi: Menyelesaikan 10 soal hitung tanpa petunjuk.')).toBeTruthy();
    expect(within(rincian).getByText('6 lagi')).toBeTruthy();
    fireEvent.click(within(rincian).getByRole('button', { name: /Semua lencana/ }));
    expect(screen.getByRole('dialog', { name: 'Semua lencana' })).toBeTruthy();
  });

  it('lencana sekali dapat: tanpa tangga; Esc menutup', () => {
    render(<RakLencana lencana={lencana} porsi={null} />);
    fireEvent.click(screen.getByRole('button', { name: 'Pembuka, Didapat. Lihat rincian' }));
    const dialog = screen.getByRole('dialog', { name: 'Pembuka' });
    expect(within(dialog).getByText('Menyelesaikan soal hitung pertama.')).toBeTruthy();
    expect(within(dialog).queryByText('Tingkatan')).toBeNull();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
