import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SoalHitung } from '@waris/content';
import type { RepositoriBankSoal } from '@waris/data';
import { aturAkunLokal } from '../../akun/antrean';
import { catatPredikatSoal } from '../../bantuanSoal';
import { daftarSoalHitung } from '../../konten/sumber';
import { catatLatihan } from '../../progres';
import { HalamanLatihan } from './HalamanLatihan';
import { KartuSoalHariIni } from './KartuSoalHariIni';
import type { SoalHariIni } from './soalHariIni';

beforeEach(() => { localStorage.clear(); aturAkunLokal(null); window.location.hash = ''; });
afterEach(cleanup);

const PEKAN = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']
  .map((tanggal, urut) => ({ tanggal, ada: urut < 6, selesai: urut === 0 || urut === 3 }));
const contoh = (bagian: Partial<SoalHariIni> = {}): SoalHariIni => ({
  tanggal: '2026-12-13', kode: 'G1-B-000000000004J180', urutan: null, modul: 6, tingkat: 'menengah', alasan: 'pulihkan', kemarin: true,
  predikat: null, selesai: false, pekan: PEKAN, ...bagian,
});
const tampilKartu = (data: SoalHariIni, saatKerjakan = () => {}) => render(<KartuSoalHariIni data={data} judulModul="'Aul dan radd" saatKerjakan={saatKerjakan} />);

describe('KartuSoalHariIni', () => {
  it('pulihkan kemarin: judul bab, meta, alasan, tombol Kerjakan, tanggal beraria', () => {
    const saat = vi.fn();
    tampilKartu(contoh(), saat);
    expect(screen.getByRole('heading', { name: 'Soal hari ini' })).toBeTruthy();
    expect(screen.getByText('Berganti pukul 00.00')).toBeTruthy();
    expect(screen.getByRole('heading', { name: "Soal serupa di bab 'Aul dan radd" })).toBeTruthy();
    expect(screen.getByText('Kemarin kamu melihat jawaban di bab ini. Selesaikan yang serupa supaya benar-benar paham.')).toBeTruthy();
    expect(document.querySelector('.ls-sh-tanggal')!.getAttribute('aria-label')).toBe('Minggu, 13 Desember');
    fireEvent.click(screen.getByRole('button', { name: 'Kerjakan' }));
    expect(saat).toHaveBeenCalledOnce();
  });
  it('tiga alasan punya judul dan kalimat sendiri; beberapa hari lalu ≠ kemarin', () => {
    tampilKartu(contoh({ kemarin: false }));
    expect(screen.getByText(/^Beberapa hari lalu kamu melihat jawaban/)).toBeTruthy();
    cleanup(); tampilKartu(contoh({ alasan: 'menujuMahir' }));
    expect(screen.getByRole('heading', { name: "Satu langkah menuju Mahir di bab 'Aul dan radd" })).toBeTruthy();
    cleanup(); tampilKartu(contoh({ alasan: 'lanjutan' }));
    expect(screen.getByRole('heading', { name: "Soal berikutnya di bab 'Aul dan radd" })).toBeTruthy();
  });
  it('judul tidak menyebut isi soal; tombol tak pernah dinonaktifkan', () => {
    tampilKartu(contoh());
    expect(screen.getByRole('button', { name: 'Kerjakan' }).hasAttribute('disabled')).toBe(false);
    expect(document.querySelector('.ls-sh h3')!.textContent).not.toMatch(/ayah|ibu|suami|istri/i);
  });
  it('titik pekan: 7, yang selesai bercentang, hari ini bercincin, jumlah di teks dan aria', () => {
    tampilKartu(contoh());
    const daftar = screen.getByRole('list', { name: 'Soal hari ini yang dikerjakan minggu ini: 2 dari 7' });
    const titik = within(daftar).getAllByRole('listitem');
    expect(titik).toHaveLength(7);
    expect(titik.map(isi => isi.className)).toEqual(['on', '', '', 'on', '', '', 'kini']);
    expect(screen.getByText('2 soal hari ini minggu ini')).toBeTruthy();
  });
  it.each([['mandiri', 'Benar tanpa petunjuk. Soal berikutnya muncul besok.'], ['petunjuk', 'Benar dengan petunjuk. Soal berikutnya muncul besok.'], ['dibuka', 'Jawabannya sudah kamu lihat. Soal berikutnya muncul besok.']] as const)(
    'selesai (%s): Beres untuk hari ini, tanpa tombol Kerjakan', (predikat, kalimat) => {
      tampilKartu(contoh({ selesai: true, predikat }));
      expect(screen.getByRole('heading', { name: 'Beres untuk hari ini' })).toBeTruthy();
      expect(screen.getByText(kalimat)).toBeTruthy();
      expect(screen.getByText('Selesai')).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Kerjakan' })).toBeNull();
    });
  it('tanpa hitung mundur, bonus XP, atau kalimat bersalah (4A.6)', () => {
    tampilKartu(contoh());
    expect(document.querySelector('.ls-sh')!.textContent).not.toMatch(/XP|bonus|detik|jam lagi|sayang|jangan lewatkan|kehilangan/i);
  });
});

describe('Soal hari ini di halaman Latihan', () => {
  const [pertama, kedua] = daftarSoalHitung().filter(soal => soal.tingkat === 'dasar') as [SoalHitung, SoalHitung];
  const bank = (kode: string) => ({ cariSoal: async () => [kode], urutanNomorSoal: async () => 1 }) as unknown as RepositoriBankSoal;
  const tampil = (saatKerjakan: (soal: SoalHitung) => void = () => {}) =>
    render(<HalamanLatihan kasusSekarang={null} saatKerjakan={saatKerjakan} muatBank={() => Promise.resolve(bank(kedua.kode))} sekarang={() => Date.now()} />);

  it('pengguna kosong tidak melihat kartu', () => {
    tampil();
    expect(screen.queryByRole('heading', { name: 'Soal hari ini' })).toBeNull();
  });

  it('pengguna yang sudah menyelesaikan soal: kartu muncul, Kerjakan membuka soalnya', async () => {
    catatLatihan('hitung', pertama.kode, true, null);
    catatPredikatSoal(pertama.kode, 'mandiri');
    const saat = vi.fn();
    tampil(saat);
    expect(await screen.findByRole('heading', { name: 'Soal hari ini' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Kerjakan' }));
    expect(saat).toHaveBeenCalledWith(expect.objectContaining({ kode: kedua.kode }));
  });
});
