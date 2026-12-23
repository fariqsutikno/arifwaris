import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { SoalHitung } from '@waris/content';
import type { BarisRiwayatServer } from '@waris/data';
import { aturAkunLokal } from '../../akun/antrean';
import { buatBankSampel } from '../../bank/sampelDev';
import { catatPredikatSoal } from '../../bantuanSoal';
import { simpanIsianSoal, simpanDetikAktif } from '../../isianSoal';
import { daftarSoalHitung } from '../../konten/sumber';
import { catatLatihan } from '../../progres';
import { HalamanRiwayat } from './HalamanRiwayat';
import { catatSesiKuisSelesai } from './sesiKuisLokal';

beforeEach(() => { localStorage.clear(); aturAkunLokal(null); window.location.hash = ''; });
afterEach(cleanup);

const [soalA, soalB] = daftarSoalHitung() as [SoalHitung, SoalHitung];
const tampil = (lebih: Partial<Parameters<typeof HalamanRiwayat>[0]> = {}) =>
  render(<HalamanRiwayat kasusSekarang={null} saatKerjakan={() => {}} muatBank={() => buatBankSampel()} sekarang={() => Date.now()} {...lebih} />);
const baris = () => [...document.querySelectorAll('.ls-riw-daftar > li')];
const sesiKuis = (id: string, lebih = {}) => catatSesiKuisSelesai({
  id, paket: 'bab-4', modulTerkunci: 3, mode: 'langsung', jumlah: 5, benar: 4, selesai: Date.now(), jawaban: [], ...lebih,
});

describe('halaman Riwayat', () => {
  it('kosong total: kalimat kosong dan tanpa saringan', () => {
    tampil();
    expect(screen.getByRole('heading', { name: 'Riwayat soal' })).toBeTruthy();
    expect(screen.getByText('Belum ada riwayat. Soal yang kamu buka akan tercatat di sini.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Kuis' })).toBeNull();
  });

  it('soal hitung dan kuis bercampur; hasil, tingkat, bab, dan waktu tampil', () => {
    catatLatihan('hitung', soalA.kode, true, null);
    catatPredikatSoal(soalA.kode, 'mandiri', 125);
    sesiKuis('s1');
    tampil();
    expect(baris()).toHaveLength(2);
    const teks = baris().map(li => li.textContent ?? '');
    expect(teks.some(t => t.includes('Kuis 5 soal') && t.includes('80% · Baik'))).toBe(true);
    const hitung = teks.find(t => t.includes('Benar tanpa petunjuk'))!;
    expect(hitung).toContain('2:05');
    expect(hitung).toContain('Rekor');
  });

  it('soal belum selesai: "berjalan" dan tanpa rekor', () => {
    simpanIsianSoal(soalA.kode, { kepala: {}, sel: { x: { y: '1/2' } } }, 4);
    simpanDetikAktif(soalA.kode, 61);
    tampil();
    expect(baris()[0]!.textContent).toContain('Belum selesai');
    expect(baris()[0]!.textContent).toContain('1:01 berjalan');
  });

  it('saringan jenis dan hasil; hasil memaksa jenis soal hitung; kosong karena saringan bisa direset', () => {
    catatLatihan('hitung', soalA.kode, true, null);
    catatPredikatSoal(soalA.kode, 'mandiri');
    catatLatihan('hitung', soalB.kode, true, null);
    catatPredikatSoal(soalB.kode, 'dibuka');
    sesiKuis('s1');
    tampil();
    expect(baris()).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Kuis' }));
    expect(baris()).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Melihat jawaban' }));
    expect(baris()).toHaveLength(1);
    expect(baris()[0]!.textContent).toContain('Melihat jawaban');
    expect(screen.getByRole('button', { name: 'Soal hitung' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Dengan petunjuk' }));
    expect(baris()).toHaveLength(0);
    expect(screen.getByText('Tidak ada yang cocok dengan saringan ini.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan semua' }));
    expect(baris()).toHaveLength(3);
  });

  it('saringan bab dari alamat; chip bab bisa dihapus', () => {
    catatLatihan('hitung', soalA.kode, true, null);
    sesiKuis('s1', { modulTerkunci: 5 });
    tampil({ bab: 5 });
    expect(baris()).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /^Hapus saringan bab/ }));
    expect(baris()).toHaveLength(2);
  });

  it('Buka soal selesai membuka soalnya; Buka kuis menautkan ke hasil sesi itu', () => {
    const dibuka: SoalHitung[] = [];
    catatLatihan('hitung', soalA.kode, true, null);
    sesiKuis('sesi-1');
    tampil({ saatKerjakan: soal => dibuka.push(soal) });
    fireEvent.click(within(baris().find(li => !li.textContent!.includes('Kuis 5')) as HTMLElement).getByRole('button', { name: /^Buka / }));
    expect(dibuka).toEqual([soalA]);
    expect(within(baris().find(li => li.textContent!.includes('Kuis 5')) as HTMLElement).getByRole('link', { name: /^Buka / }).getAttribute('href')).toBe('#/latihan/kuis/hasil/sesi-1');
  });

  it('akun: baris dari server ikut, menggantikan perangkat dengan kode sama; gagal muat memberi catatan', async () => {
    catatLatihan('hitung', soalA.kode, true, null);
    catatPredikatSoal(soalA.kode, 'dibuka');
    const dariServer: BarisRiwayatServer[] = [{ jenis: 'hitung', soalId: soalA.kode, modul: [3], tingkat: 'dasar', predikat: 'mandiri', detikAktif: 90, waktu: new Date().toISOString(), jumlahSoal: null, persen: null }];
    const repo = { pengguna: { bacaRiwayatLatihan: async () => dariServer } };
    tampil({ sesi: { userId: 'u', email: 'a@b.c' }, repo: repo as never });
    await waitFor(() => expect(baris()[0]!.textContent).toContain('Benar tanpa petunjuk'));
    expect(baris()).toHaveLength(1);
    cleanup();
    const repoMati = { pengguna: { bacaRiwayatLatihan: async () => { throw new Error('mati'); } } };
    tampil({ sesi: { userId: 'u', email: 'a@b.c' }, repo: repoMati as never });
    await waitFor(() => expect(screen.getByText('Riwayat dari akunmu belum bisa dimuat. Yang tampil hanya dari perangkat ini.')).toBeTruthy());
  });

  it('muat bertahap: 30 baris pertama + Tampilkan 30 lagi', () => {
    for (let n = 0; n < 35; n++) sesiKuis(`s${n}`, { selesai: Date.now() - n * 1000 });
    tampil();
    expect(baris()).toHaveLength(30);
    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan 30 lagi' }));
    expect(baris()).toHaveLength(35);
    expect(screen.queryByRole('button', { name: 'Tampilkan 30 lagi' })).toBeNull();
  });
});
