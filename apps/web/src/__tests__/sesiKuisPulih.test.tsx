// Sesi kuis konsep: draf dipulihkan setelah muat ulang (LAT-002). LAT-001 tidak terjadi: soal berikutnya baru terbuka setelah soal ini dijawab.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { soalPaket } from '../layar/belajar/KuisKonsep';
import { Latihan } from '../layar/belajar/Latihan';

const PAKET = 'bab-2';
const mulaiUjian = () => {
  render(<Latihan tab="kuis" paket={PAKET} kasusSekarang={null} saatKerjakan={() => {}} />);
  fireEvent.click(screen.getByRole('radio', { name: /Mode ujian/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Mulai kuis' }));
};
const pilih = (huruf: string) => fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${huruf}\\. `) }));

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('sesi kuis mode ujian', () => {
  it('muat ulang di tengah sesi memulihkan soal, jawaban, dan posisi', () => {
    mulaiUjian();
    const soal = soalPaket(PAKET);
    pilih('B');
    fireEvent.click(screen.getByRole('button', { name: 'Soal berikutnya' }));
    cleanup();
    render(<Latihan tab="kuis" paket={PAKET} kasusSekarang={null} saatKerjakan={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Mulai kuis' })).toBeNull();
    expect(screen.getByRole('timer')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Soal sebelumnya' }));
    expect(screen.getByRole('button', { name: /^B\. / }).getAttribute('aria-pressed')).toBe('true');
    expect(soal.length).toBeGreaterThan(1);
  });

  it('hasil: fokus pindah ke judul skor dan nilai memakai %', () => {
    const jumlah = soalPaket(PAKET).length;
    mulaiUjian();
    for (let urutan = 0; urutan < jumlah; urutan++) {
      pilih('A');
      fireEvent.click(screen.getByRole('button', { name: urutan + 1 < jumlah ? 'Soal berikutnya' : 'Selesaikan' }));
    }
    expect(document.activeElement?.tagName).toBe('H1');
    expect(document.querySelector('.rincian-skor')?.textContent).toMatch(/\d+%/);
  });

  it('hasil dipulihkan saat kembali ke alamat yang sama (LAT-024)', () => {
    const jumlah = soalPaket(PAKET).length;
    mulaiUjian();
    for (let urutan = 0; urutan < jumlah; urutan++) {
      pilih('A');
      fireEvent.click(screen.getByRole('button', { name: urutan + 1 < jumlah ? 'Soal berikutnya' : 'Selesaikan' }));
    }
    const skor = document.querySelector('.skor-besar')?.textContent;
    cleanup();
    render(<Latihan tab="kuis" paket={PAKET} kasusSekarang={null} saatKerjakan={() => {}} />);
    expect(document.querySelector('.skor-besar')?.textContent).toBe(skor);
  });
});
