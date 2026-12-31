import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { aturAkunLokal, bacaAntrean } from '../../akun/antrean';
import { soalPaket, SesiKuis } from '../belajar/KuisKonsep';
import { modulPaket } from './paketKuis';
import { bacaSesiKuisSelesai, bacaSesiKuisTertunda } from './sesiKuisLokal';
import { pasangServerUji } from '../../ujian/akunUji';

const repo = vi.hoisted(() => ({ isi: null as unknown }));
vi.mock('../../akun/klien', async asli => ({ ...await asli<object>(), muatRepoAkun: async () => repo.isi }));
const tunggu = (ms = 0) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

beforeEach(() => { localStorage.clear(); aturAkunLokal(null); repo.isi = null; });
afterEach(cleanup);

const mulai = () => {
  fireEvent.click(screen.getByRole('radio', { name: /Mode latihan/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Mulai kuis' }));
};
const jawab = (huruf: string) => {
  fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${huruf}\\. `) }));
  fireEvent.click(screen.getByRole('button', { name: 'Periksa' }));
};

describe('sesi kuis: tertunda dan selesai di perangkat', () => {
  it('bab KB utuh = kuis bab dengan modul terkunci; paket lain tanpa', () => {
    expect(modulPaket('bab-1')).toBe(1);
    expect(modulPaket('bab-4')).toBe(3);
    expect(modulPaket('acak')).toBeNull();
    expect(modulPaket('campur-5-1.2')).toBeNull();
  });

  it('menjawab satu soal menyimpan sesi tertunda; Lanjutkan memulihkan soal dan pilihannya', () => {
    const daftar = soalPaket('bab-1');
    render(<SesiKuis paket="bab-1" />);
    mulai();
    jawab('A');
    const tertunda = bacaSesiKuisTertunda();
    expect(tertunda).toHaveLength(1);
    expect(tertunda[0]).toMatchObject({ paket: 'bab-1', modulTerkunci: 1, mode: 'langsung', posisi: 0 });
    expect(tertunda[0]!.pilihan[0]).toMatch(/^p[0-9a-f]{8}$/);
    expect(tertunda[0]!.kodeSoal).toHaveLength(daftar.length);

    cleanup();
    render(<SesiKuis paket="bab-1" lanjut />);
    expect(screen.queryByRole('button', { name: 'Mulai kuis' })).toBeNull();
    // Mode latihan: pilihan yang sudah dijawab tampil lagi dengan umpannya.
    expect(screen.getByRole('status')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Soal berikutnya' }).hasAttribute('disabled')).toBe(false);
  });

  it('tanpa penanda lanjut, sesi tertunda tidak dipulihkan (kuis baru)', () => {
    render(<SesiKuis paket="bab-1" />);
    mulai();
    jawab('A');
    cleanup();
    render(<SesiKuis paket="bab-1" />);
    expect(screen.getByRole('button', { name: 'Mulai kuis' })).toBeTruthy();
  });

  it('tryout: memuat ulang tidak mengulang waktu, juga tanpa penanda lanjut; lewat tenggat langsung selesai', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('scrollTo', () => {});
    try {
      pasangServerUji(repo);
      const masuk = async () => { cleanup(); render(<SesiKuis paket="bab-1" />); await tunggu(); };
      await masuk();
      fireEvent.click(screen.getByRole('radio', { name: /^Tryout/ }));
      fireEvent.click(screen.getByRole('button', { name: 'Mulai tryout' }));
      await tunggu();
      const { batasPada } = bacaSesiKuisTertunda()[0]!;
      await tunggu(60_000);
      await masuk();
      expect(screen.queryByRole('button', { name: 'Mulai kuis' })).toBeNull();
      expect(bacaSesiKuisTertunda()[0]!.batasPada).toBe(batasPada);
      cleanup();
      vi.setSystemTime(batasPada! + 1000);
      await masuk();
      await tunggu(300);
      expect(bacaSesiKuisTertunda()).toEqual([]);
      expect(bacaSesiKuisSelesai()).toHaveLength(1);
    } finally { vi.useRealTimers(); }
  });

  it('selesai: sesi tercatat dengan jawabannya, tertunda dihapus, jawaban ke antrean membawa sesi yang sama', () => {
    aturAkunLokal('pengguna-uji');
    const daftar = soalPaket('bab-1');
    render(<SesiKuis paket="bab-1" />);
    mulai();
    daftar.forEach((soal, indeks) => {
      jawab('ABCD'[soal.indeksBenar]!);
      fireEvent.click(screen.getByRole('button', { name: indeks + 1 < daftar.length ? 'Soal berikutnya' : 'Lihat hasil' }));
    });
    expect(bacaSesiKuisTertunda()).toEqual([]);
    const [selesai] = bacaSesiKuisSelesai();
    expect(selesai).toMatchObject({ paket: 'bab-1', modulTerkunci: 1, jumlah: daftar.length, benar: daftar.length, mode: 'langsung' });
    expect(selesai!.jawaban.map(isi => isi.kode)).toEqual(daftar.map(soal => soal.kode));
    const kegiatan = bacaAntrean().flatMap(entri => (entri.tabel === 'kegiatan' && entri.baris.jenis === 'kuis' ? [entri.baris] : []));
    expect(kegiatan).toHaveLength(daftar.length);
    expect(new Set(kegiatan.map(baris => baris.sesi?.id))).toEqual(new Set([selesai!.id]));
    expect(kegiatan.every(baris => baris.sesi?.tutup === true && baris.sesi.modulTerkunci === 1 && baris.sesi.jumlahSoal === daftar.length)).toBe(true);
  });

  it('"Ulangi yang salah" hanya melatih: tidak jadi sesi tertunda maupun selesai', () => {
    const daftar = soalPaket('bab-1');
    render(<SesiKuis paket="bab-1" />);
    mulai();
    daftar.forEach((soal, indeks) => {
      jawab('ABCD'[(soal.indeksBenar + 1) % soal.pilihan.length]!);
      fireEvent.click(screen.getByRole('button', { name: indeks + 1 < daftar.length ? 'Soal berikutnya' : 'Lihat hasil' }));
    });
    expect(bacaSesiKuisSelesai()).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Ulangi soal yang belum benar' }));
    jawab('A');
    expect(bacaSesiKuisTertunda()).toEqual([]);
  });

  it('"Kerjakan lagi" ada juga saat masih ada yang salah, dan waktu ujiannya untuk seluruh paket, bukan sisa soal ulangan (K1-022, K1-024)', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('scrollTo', () => {});
    pasangServerUji(repo);
    const daftar = soalPaket('bab-1');
    const kerjakan = async (soal: (typeof daftar)[number], indeksPilihan: number, terakhir: boolean) => {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${'ABCD'[indeksPilihan]!}\\. `) }));
      fireEvent.click(screen.getByRole('button', { name: terakhir ? 'Selesaikan' : 'Soal berikutnya' }));
      await tunggu();
    };
    render(<SesiKuis paket="bab-1" />);
    fireEvent.click(screen.getByRole('radio', { name: /^Tryout/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Mulai tryout' }));
    await tunggu();
    const waktuPenuh = screen.getByRole('timer').textContent;
    for (const [indeks, soal] of daftar.entries()) await kerjakan(soal, indeks === 0 ? (soal.indeksBenar + 1) % soal.pilihan.length : soal.indeksBenar, indeks + 1 === daftar.length);
    expect(screen.getByRole('button', { name: 'Kerjakan lagi' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ulangi soal yang belum benar' }));
    expect(screen.getByRole('timer').textContent).not.toBe(waktuPenuh);
    await kerjakan(daftar[0]!, daftar[0]!.indeksBenar, true);
    fireEvent.click(screen.getByRole('button', { name: 'Kerjakan lagi' }));
    await tunggu();
    expect(screen.getByRole('timer').textContent).toBe(waktuPenuh);
    vi.useRealTimers();
  });
});
