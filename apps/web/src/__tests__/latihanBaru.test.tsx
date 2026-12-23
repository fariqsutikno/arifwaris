import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type SoalHitung } from '@waris/content';
import { daftarSoalHitung } from '../konten/sumber';
import { Latihan } from '../layar/belajar/Latihan';
import { judulTopik, perBab, soalPaket } from '../layar/belajar/KuisKonsep';
import { catatLatihan, simpanSkorPaket } from '../progres';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('hasil sesi kuis', () => {
  it('hasil sesi menampilkan nilai terbaik; mengulang dengan nilai lebih buruk tidak menurunkannya', () => {
    const daftar = soalPaket('bab-1');
    simpanSkorPaket('bab-1', `${daftar.length}/${daftar.length}`);
    render(<Latihan paket="bab-1" kasusSekarang={null} saatKerjakan={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Mulai kuis' }));
    daftar.forEach(soal => {
      const salah = 'ABCD'[(soal.indeksBenar + 1) % soal.pilihan.length]!;
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${salah}\\. `) }));
      fireEvent.click(screen.getByRole('button', { name: 'Periksa' }));
      fireEvent.click(screen.getByRole('button', { name: /Soal berikutnya|Lihat hasil/ }));
    });
    expect(screen.getByText(/Nilai terbaikmu: 100% \(Sangat baik\)/)).toBeTruthy();
    expect(screen.getByText(/Belum melampaui nilai terbaikmu/)).toBeTruthy();
  });
});

describe('ulangi yang salah', () => {
  it('memuat hanya soal yang salah, dan tidak mengubah rekor paket', () => {
    const daftar = soalPaket('bab-1');
    render(<Latihan paket="bab-1" kasusSekarang={null} saatKerjakan={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Mulai kuis' }));
    daftar.forEach(soal => {
      const salah = 'ABCD'[(soal.indeksBenar + 1) % soal.pilihan.length]!;
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${salah}\\. `) }));
      fireEvent.click(screen.getByRole('button', { name: 'Periksa' }));
      fireEvent.click(screen.getByRole('button', { name: /Soal berikutnya|Lihat hasil/ }));
    });
    const rekorSebelum = localStorage.getItem('arif-waris:rekor-paket');
    fireEvent.click(screen.getByRole('button', { name: 'Ulangi soal yang belum benar' }));
    expect(screen.getByText(`Soal 1 dari ${daftar.length}`)).toBeTruthy();
    daftar.forEach(soal => {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${'ABCD'[soal.indeksBenar]}\\. `) }));
      fireEvent.click(screen.getByRole('button', { name: 'Periksa' }));
      fireEvent.click(screen.getByRole('button', { name: /Soal berikutnya|Lihat hasil/ }));
    });
    expect(screen.getByText(/Nilai terbaik paket tidak berubah/)).toBeTruthy();
    expect(localStorage.getItem('arif-waris:rekor-paket')).toBe(rekorSebelum);
    expect(screen.queryByRole('button', { name: 'Ulangi soal yang belum benar' })).toBeNull();
  });
});
