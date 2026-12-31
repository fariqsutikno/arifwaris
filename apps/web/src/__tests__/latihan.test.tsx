import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type SoalHitung } from '@waris/content';
import { daftarSoalHitung, daftarSoalKuis } from '../konten/sumber';
import { ringkas } from '../hasil/ringkasan';
import { jalankan, kasusDariSoal, susunSoalGharqa, susunTabelSoal } from '@waris/latihan';
import { revisiIdSoalHitung } from '../konten/sumber';
import { Latihan } from '../layar/belajar/Latihan';
import { PAKET_ACAK, durasiUjian, judulTopik, soalPaket } from '../layar/belajar/KuisKonsep';
import { bacaSkorPaket, catatLatihan } from '../progres';
import { pasangServerUji } from '../ujian/akunUji';

const repo = vi.hoisted(() => ({ isi: null as unknown }));
vi.mock('../akun/klien', async asli => ({ ...await asli<object>(), muatRepoAkun: async () => repo.isi }));
const tunggu = (ms = 0) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const klik = async (peran: 'button' | 'radio', nama: string | RegExp) => { fireEvent.click(screen.getByRole(peran, { name: nama })); await tunggu(); };
/** Tryout: akun, layar pembuka, dan server ujian di memori. */
async function mulaiTryout(paket: string) {
  vi.useFakeTimers();
  vi.stubGlobal('scrollTo', () => {});
  pasangServerUji(repo);
  render(<Latihan paket={paket} kasusSekarang={null} saatKerjakan={() => {}} />);
  await tunggu();
  await klik('radio', /^Tryout/);
  await klik('button', 'Mulai tryout');
}

// Draf sesi kuis disimpan di localStorage; tiap tes mulai bersih.
beforeEach(() => localStorage.clear());
afterEach(() => vi.useRealTimers());

describe('kunci soal hitung = hasil engine', () => {
  it.each(daftarSoalHitung().map(soal => [soal.kode, soal] as const))('%s', (_kode, soal) => {
    const kasus = kasusDariSoal(soal.kasus);
    const tampil = jalankan(kasus);
    if (tampil.jenis !== 'biasa' || tampil.hasil.status !== 'OK') throw new Error(JSON.stringify(tampil));
    const { penerima, penyebut } = ringkas(kasus, tampil);
    const sahamPerKunci: Record<string, bigint> = {};
    for (const orang of penerima) if (orang.saham > 0n) sahamPerKunci[orang.kunci!] = (sahamPerKunci[orang.kunci!] ?? 0n) + orang.saham;
    expect(sahamPerKunci).toEqual(soal.kasus.harapan.saham);
    expect(penyebut).toBe(soal.kasus.harapan.ashlAkhir);
  });
});

describe('setiap soal hitung terbit bisa dikerjakan sebagai tabel', () => {
  it.each(daftarSoalHitung().map(soal => [soal.kode, soal] as const))('%s: terbaca, engine OK, tabel didukung, revisi diketahui', (kode, soal) => {
    const tampil = jalankan(kasusDariSoal(soal.kasus));
    // Semua jenis harus tampil sebagai tabel: tanpa itu soal macet di mode belajar (kartu tebak lama sudah dihapus).
    const susunan = tampil.jenis === 'gharqa' ? susunSoalGharqa(tampil.hasil, id => id)
      : tampil.jenis === 'biasa' || tampil.jenis === 'munasakhat' || tampil.jenis === 'taqdir' ? susunTabelSoal(tampil.hasil as never, id => id)
      : { status: 'TIDAK_DIDUKUNG' as const };
    if ('status' in susunan) throw new Error(`${kode}: tabel soal belum didukung (jenis ${tampil.jenis}, ${susunan.status})`);
    expect(revisiIdSoalHitung(kode), `${kode}: revisiId hilang dari snapshot`).toBeTruthy();
  });
});

describe('halaman latihan', () => {
  it('paket acak berisi soal unik, paling banyak 10', () => {
    const acak = soalPaket(PAKET_ACAK);
    expect(new Set(acak.map(soal => soal.kode)).size).toBe(acak.length);
    expect(acak.length).toBe(Math.min(10, daftarSoalKuis().length));
  });

  it('sesi kuis mode latihan: fokus (tanpa tab), soal satu per satu, pembahasan langsung, skor + pembahasan di akhir', () => {
    const daftar = soalPaket('bab-1');
    render(<Latihan paket="bab-1" kasusSekarang={null} saatKerjakan={() => {}} />);
    expect(screen.queryByRole('link', { name: 'Soal hitung' })).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: /Mode latihan/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Mulai kuis' }));
    daftar.forEach((soal, indeks) => {
      expect(screen.getByText(`Soal ${indeks + 1} dari ${daftar.length}`)).toBeTruthy();
      const huruf = 'ABCD'[indeks === 0 ? soal.indeksBenar : (soal.indeksBenar + 1) % soal.pilihan.length]!;
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${huruf}\\. `) }));
      fireEvent.click(screen.getByRole('button', { name: 'Periksa' }));
      expect(screen.getByRole('status').textContent).toMatch(indeks === 0 ? /^\s*Benar/ : /Belum tepat/);
      fireEvent.click(screen.getByRole('button', { name: indeks + 1 < daftar.length ? 'Soal berikutnya' : 'Lihat hasil' }));
    });
    expect(document.querySelector('.skor-besar')?.textContent).toBe(`1/${daftar.length}`);
    expect(screen.getByRole('heading', { name: 'Pembahasan' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Pilih kuis lain' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ulangi soal yang belum benar' })).toBeTruthy();
    expect(bacaSkorPaket()['bab-1']).toBe(`1/${daftar.length}`);
  });

  it('sesi kuis mode ujian: jawaban bisa diganti dan soal sebelumnya dibuka lagi; penilaian baru saat diselesaikan', async () => {
    const daftar = soalPaket('bab-2');
    await mulaiTryout('bab-2');
    expect(screen.getByRole('button', { name: daftar.length > 1 ? 'Soal berikutnya' : 'Selesaikan' }).getAttribute('aria-disabled')).toBe('true');
    for (const [indeks, soal] of daftar.entries()) {
      if (indeks === 1) {
        fireEvent.click(screen.getByRole('button', { name: 'Soal sebelumnya' }));
        const pilihanTadi = screen.getByRole('button', { name: new RegExp(`^${'ABCD'[daftar[0]!.indeksBenar]}\\. `) });
        expect(pilihanTadi.getAttribute('aria-pressed')).toBe('true');
        fireEvent.click(screen.getByRole('button', { name: 'Soal berikutnya' }));
      }
      const salah = 'ABCD'[(soal.indeksBenar + 1) % soal.pilihan.length]!;
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${salah}\\. `) }));
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${'ABCD'[soal.indeksBenar]}\\. `) }));
      expect(screen.queryByRole('status')).toBeNull();
      await klik('button', indeks + 1 < daftar.length ? 'Soal berikutnya' : 'Selesaikan');
    }
    expect(document.querySelector('.skor-besar')?.textContent).toBe(`${daftar.length}/${daftar.length}`);
  });

  it('mode ujian: 5 soal = 3 menit, dibulatkan ke 30 detik; waktu habis = dikumpulkan otomatis, yang kosong salah', async () => {
    expect([durasiUjian(5), durasiUjian(10), durasiUjian(3), durasiUjian(1)]).toEqual([180, 360, 120, 30]);
    const daftar = soalPaket('bab-2');
    await mulaiTryout('bab-2');
    expect(screen.getByRole('timer')).toBeTruthy();
    await tunggu(durasiUjian(daftar.length) * 1000 + 500);
    vi.useRealTimers();
    expect(document.querySelector('.skor-besar')?.textContent).toBe(`0/${daftar.length}`);
    expect(screen.getAllByText('Tidak dijawab (waktu habis)')).toHaveLength(daftar.length);
    // LAT-023: soal kosong bukan "Salah"
    expect(document.querySelector('.skor-salah dd')?.textContent).toBe('0');
    expect(screen.getAllByText('Tidak dijawab').length).toBeGreaterThan(daftar.length - 1);
  });
});

describe('mode ujian: tambah waktu (LAT-003, WCAG 2.2.1)', () => {
  it('tautan "Tambah 1 menit" muncul saat sisa ≤ 60 detik dan menunda waktu habis', async () => {
    const daftar = soalPaket('bab-2');
    await mulaiTryout('bab-2');
    const durasiMs = durasiUjian(daftar.length) * 1000;
    if (durasiMs > 61_000) expect(screen.queryByRole('button', { name: 'Tambah 1 menit' })).toBeNull();
    await tunggu(durasiMs - 30_000);
    await klik('button', 'Tambah 1 menit');
    await tunggu(40_000);
    expect(document.querySelector('.skor-besar')).toBeNull();
    await tunggu(60_000);
    vi.useRealTimers();
    expect(document.querySelector('.skor-besar')).not.toBeNull();
  });
});

describe('KartuSoalKuis: penjelasan per pilihan', () => {
  it('pilihan salah yang dijawab langsung dijelaskan, pilihan salah lain bisa dibuka, pilihan benar tidak diulang (sudah di pembahasan)', async () => {
    const { KartuSoalKuis } = await import('../layar/belajar/KartuSoalKuis');
    const soal = daftarSoalKuis()[0]!;
    const alasanPilihan = soal.pilihan.map((_, i) => [{ jenis: 'teks' as const, teks: `alasan-${i}` }]);
    render(<KartuSoalKuis soal={{ ...soal, alasanPilihan }} />);
    const salah = soal.indeksBenar === 0 ? 1 : 0;
    fireEvent.click(screen.getAllByRole('button')[salah]!);
    fireEvent.click(screen.getByRole('button', { name: 'Periksa' }));
    expect(screen.getByText(`alasan-${salah}`)).toBeTruthy();
    expect(screen.queryByText(`alasan-${soal.indeksBenar}`)).toBeNull();
    const salahLain = soal.pilihan.map((_, i) => i).find(i => i !== salah && i !== soal.indeksBenar);
    if (salahLain !== undefined) expect(screen.getByText(`alasan-${salahLain}`).closest('details')).toBeTruthy();
  });
});
