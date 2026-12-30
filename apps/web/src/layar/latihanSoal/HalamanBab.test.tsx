import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { SoalHitung } from '@waris/content';
import { aturAkunLokal } from '../../akun/antrean';
import { buatBankSampel } from '../../bank/sampelDev';
import { catatPredikatSoal } from '../../bantuanSoal';
import { daftarModul, daftarSoalHitung } from '../../konten/sumber';
import { catatLatihan } from '../../progres';
import { HalamanBab } from './HalamanBab';
import { catatSesiKuisSelesai } from './sesiKuisLokal';

beforeEach(() => { localStorage.clear(); aturAkunLokal(null); window.location.hash = ''; });
afterEach(cleanup);

/** Soal kurasi tingkat Dasar milik modul 3 (Bagian pasti). */
const soalModul3 = (): SoalHitung[] => daftarSoalHitung().filter(soal => soal.bab === 4);
const tampil = (bab: number, lebih: Partial<Parameters<typeof HalamanBab>[0]> = {}) =>
  render(<HalamanBab bab={bab} kasusSekarang={null} saatKerjakan={() => {}} muatBank={() => buatBankSampel()} sekarang={() => Date.now()} {...lebih} />);
const selesaikan = (soal: SoalHitung, predikat: 'mandiri' | 'petunjuk' | 'dibuka', detik = 90) => {
  catatLatihan('hitung', soal.kode, predikat !== 'dibuka', null);
  catatPredikatSoal(soal.kode, predikat, detik);
};

describe('halaman bab: kepala dan tangga', () => {
  it('bab belum disentuh: judul, tingkat Belum mulai, menuju Dicoba, tanpa fakta dan tanpa catatan', () => {
    tampil(3);
    const judul = daftarModul().find(isi => isi.nomor === 3)!.judul;
    expect(screen.getByRole('heading', { level: 1, name: judul })).toBeTruthy();
    expect(screen.getByText('Bab 3 dari 15')).toBeTruthy();
    expect(screen.getByText('Belum mulai')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Menuju Dicoba' })).toBeTruthy();
    expect(screen.getByText('Selesaikan 1 soal')).toBeTruthy();
    expect(screen.queryByText('Soal berikutnya')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Catatanmu di bab ini' })).toBeNull();
    expect(screen.getByText('Belum ada yang kamu kerjakan di bab ini.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Semua bab' }).getAttribute('href')).toBe('#/latihan');
  });

  it('empat anak tangga; yang sudah lewat bercentang, yang berikutnya "kini"', () => {
    const [soal] = soalModul3();
    selesaikan(soal!, 'dibuka');
    tampil(3);
    const langkah = [...document.querySelectorAll('.ls-langkah-isi')];
    expect(langkah).toHaveLength(4);
    expect(langkah[0]!.classList.contains('lewat')).toBe(true);
    expect(langkah[1]!.classList.contains('kini')).toBe(true);
    expect(screen.getByRole('heading', { name: 'Menuju Paham' })).toBeTruthy();
  });

  it('syarat soal: sisa soal, tombol Kerjakan membuka satu soal bab di tingkat itu tanpa dialog', async () => {
    const dibuka: SoalHitung[] = [];
    const daftar = soalModul3().filter(soal => soal.tingkat === 'dasar');
    selesaikan(daftar[0]!, 'mandiri');
    tampil(3, { saatKerjakan: soal => dibuka.push(soal) });
    expect(screen.getByText('2 soal dasar lagi')).toBeTruthy();
    expect(screen.getByRole('img', { name: '1 dari 3' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Kerjakan' }));
    await waitFor(() => expect(dibuka).toHaveLength(1));
    expect(dibuka[0]!.tingkat).toBe('dasar');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('syarat terpenuhi: "Terpenuhi" dan tanpa tombol', () => {
    const daftar = soalModul3().filter(soal => soal.tingkat === 'dasar');
    if (daftar.length < 3) return;
    daftar.slice(0, 3).forEach(soal => selesaikan(soal, 'mandiri'));
    tampil(3);
    expect(screen.getByRole('heading', { name: 'Menuju Mahir' })).toBeTruthy();
    expect(screen.getAllByText('Terpenuhi').length).toBeGreaterThan(0);
  });
});

describe('halaman bab: fakta, catatan, dan riwayat', () => {
  it('fakta kepala dan tabel catatan per tingkat setelah berlatih', () => {
    const [satu, dua] = soalModul3().filter(soal => soal.tingkat === 'dasar') as [SoalHitung, SoalHitung];
    selesaikan(satu, 'mandiri', 125);
    selesaikan(dua, 'petunjuk', 40);
    tampil(3);
    expect(screen.getByText('Soal berikutnya')).toBeTruthy();
    expect(screen.getByText('2 soal terakhir')).toBeTruthy();
    expect(screen.getByText(/1 tanpa petunjuk/)).toBeTruthy();
    expect(screen.getByText('Terakhir latihan')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Catatanmu di bab ini' })).toBeTruthy();
    const tabel = within(document.querySelector('.ls-catatan-bab')!);
    expect(tabel.getAllByText('2:05')).toHaveLength(2); // rekor dan rata-rata dari satu soal
    expect(tabel.getAllByText('Belum dicoba').length).toBe(2);
  });

  it('kartu kuis bab: nilai terbaik dan jumlah dikerjakan', () => {
    catatSesiKuisSelesai({ id: 'k1', paket: 'bab-4', modulTerkunci: 3, mode: 'langsung', jumlah: 5, benar: 4, selesai: Date.now(), jawaban: [] });
    tampil(3);
    expect(document.querySelector('.ls-nilai-besar')!.textContent).toContain('80%');
    expect(screen.getByText(/dikerjakan 1 kali/)).toBeTruthy();
  });

  it('riwayat di bab ini: 5 terbaru dan Lihat semua (n) ke Riwayat dengan saringan bab', () => {
    const daftar = soalModul3();
    daftar.slice(0, 6).forEach(soal => selesaikan(soal, 'mandiri'));
    tampil(3);
    expect(document.querySelectorAll('.ls-riw-daftar > li').length).toBe(Math.min(5, daftar.length));
    if (daftar.length > 5) expect(screen.getByRole('link', { name: `Lihat semua (${Math.min(6, daftar.length)})` }).getAttribute('href')).toBe('#/latihan/riwayat?bab=3');
  });
});

describe('halaman bab: jenis bab dan Beri aku soal', () => {
  it('Beri aku soal membuka dialog dengan bab terkunci', () => {
    tampil(3);
    fireEvent.click(screen.getByRole('button', { name: 'Beri aku soal' }));
    expect(screen.getByRole('dialog', { name: 'Beri aku soal' })).toBeTruthy();
    expect(within(screen.getByRole('dialog')).queryByText('Dari bab mana?')).toBeNull();
  });

  it('bab kuis saja (bab 1): tanpa "Soal berikutnya" dan tanpa kartu soal hitung', () => {
    catatSesiKuisSelesai({ id: 'k1', paket: 'bab-1', modulTerkunci: 1, mode: 'langsung', jumlah: 4, benar: 2, selesai: Date.now(), jawaban: [] });
    tampil(1);
    expect(screen.queryByText('Soal berikutnya')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Soal hitung' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Kuis bab' })).toBeTruthy();
  });

  it('munasakhat (11): Beri aku soal hanya menawarkan tingkat yang ada soalnya', () => {
    tampil(11);
    fireEvent.click(screen.getByRole('button', { name: 'Beri aku soal' }));
    const tingkat = within(screen.getByRole('group', { name: /tingkat/i })).getAllByRole('button').map(tombol => tombol.textContent);
    expect(tingkat).toEqual(['Otomatis', 'Menengah', 'Sulit']);
  });
});

describe('halaman bab: akun', () => {
  it('rekap server menentukan tingkat dan syarat', async () => {
    const dasar3 = { modul: 3, selesai: 3, mandiri: { dasar: 3, menengah: 0, sulit: 0 }, dicoba: { dasar: 3, menengah: 0, sulit: 0 }, kuisTerbaik: null, kuisJumlah: 0, terakhirPada: null };
    const repo = { pengguna: { bacaRekapLatihan: async () => ({ perModul: [dasar3], rekor: [], capaianBab: [] }), bacaRiwayatLatihan: async () => [] } };
    tampil(3, { sesi: { userId: 'u', email: 'a@b.c' }, repo: repo as never });
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Menuju Mahir' })).toBeTruthy());
  });
});
