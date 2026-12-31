// Ujian dijaga server dari sisi klien: penjaga layar, jam server, tryout, tamu, luring, penangguhan, dan kuis.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { buatMemori, buatMemoriPengguna, GalatPercobaan, type SesiUjian } from '@waris/data';
import { aturAkunLokal, bacaAntrean } from '../akun/antrean';
import { SesiKuis, soalPaket } from '../layar/belajar/KuisKonsep';
import { HalamanUjian } from '../layar/latihanSoal/HalamanUjian';
import { bacaUjianHitung, simpanRencanaUjian } from '../ujianHitung';

const repo = vi.hoisted(() => ({ isi: null as unknown }));
vi.mock('../akun/klien', () => ({ muatRepoAkun: async () => repo.isi }));

const KODE = 'G1-B-000000000004J180';
const SATU_JAM_MS = 3_600_000;
const ID_LAMA = '00000000-0000-4000-8000-0000000000aa';
const ID_SOAL = '00000000-0000-4000-8000-0000000000bb';
let server: ReturnType<typeof buatMemoriPengguna>;
let terlihat: DocumentVisibilityState;

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  vi.stubGlobal('scrollTo', () => {});
  server = buatMemoriPengguna(buatMemori({ sesi: { userId: 'a', email: 'a@tes.local' } }));
  server.aturUjian({ nilai: (sesi: SesiUjian) => Object.fromEntries(sesi.soal.map(({ kode }) => [kode, { benarSemua: true, benar: 3, total: 3 }])) });
  repo.isi = { pengguna: server.pengguna };
  aturAkunLokal('a');
  terlihat = 'visible';
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => terlihat });
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

const tunggu = (ms = 0) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const klik = async (nama: string | RegExp) => { fireEvent.click(screen.getByRole('button', { name: nama })); await tunggu(); };
const keadaan = async () => (await server.pengguna.ujian({ aksi: 'keadaan' })).sesi!;
const teks = () => document.body.textContent!;
async function pergi(lamaMs: number) {
  terlihat = 'hidden';
  // Dua peristiwa menyala bersamaan untuk satu kepergian.
  act(() => { window.dispatchEvent(new Event('blur')); document.dispatchEvent(new Event('visibilitychange')); });
  await tunggu(lamaMs);
  terlihat = 'visible';
  act(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); });
  await tunggu();
}
async function bukaUjian(sifat: 'tryout' | 'ujian') {
  simpanRencanaUjian({ soal: [KODE], menitPerSoal: 5, sifat });
  render(<HalamanUjian />);
  await tunggu();
}

test('ujian: di bawah ambang bukan pelanggaran, satu kepergian satu pelanggaran, yang kelima menghentikan', async () => {
  await bukaUjian('ujian');
  expect(document.querySelector('.tabel-kitab')).toBeNull();
  await klik('Mulai ujian');
  expect(document.querySelector('.tabel-kitab')).not.toBeNull();

  await pergi(2000);
  expect(screen.queryByRole('alertdialog')).toBeNull();
  expect((await keadaan()).pelanggaran).toBe(0);

  await pergi(4000);
  expect((await keadaan()).pelanggaran).toBe(1);
  expect(screen.getByRole('alertdialog').textContent).toContain('Sisa kesempatan: 4');
  await klik('Kembali ke soal');
  expect(screen.queryByRole('alertdialog')).toBeNull();

  for (let ke = 2; ke <= 5; ke++) await pergi(4000);
  expect((await keadaan()).alasanSelesai).toBe('dihentikan');
  expect(screen.queryByRole('alertdialog')).toBeNull();
  expect(teks()).toContain('Ujian dihentikan');
  expect(teks()).toContain('Mode ujian bisa dipakai lagi');
  expect(screen.getByRole('heading', { name: '1 dari 1 soal benar' })).toBeTruthy();
});

test('sisa waktu mengikuti jam server walau jam perangkat meleset', async () => {
  server.aturUjian({ sekarang: () => Date.now() + SATU_JAM_MS });
  await bukaUjian('ujian');
  await klik('Mulai ujian');
  expect(screen.getByRole('timer').textContent).toContain('5:00');
});

test('tryout: diawasi, lewat 5 kali tetap berjalan, langgar tidak dipanggil, jumlahnya tampil di hasil', async () => {
  const panggil = vi.spyOn(server.pengguna, 'ujian');
  await bukaUjian('tryout');
  await klik('Mulai tryout');
  expect(document.body.classList.contains('ujian-diawasi')).toBe(true);
  for (let ke = 1; ke <= 6; ke++) {
    await pergi(4000);
    expect(screen.getByRole('alertdialog').textContent).toContain(`(${ke} kali)`);
    expect(screen.getByRole('alertdialog').textContent).not.toContain('Sisa kesempatan');
    await klik('Kembali ke soal');
  }
  expect((await keadaan()).selesaiPada).toBeNull();
  expect(panggil.mock.calls.some(([permintaan]) => permintaan.aksi === 'langgar')).toBe(false);
  // Muat ulang tidak menghapus hitungannya.
  cleanup();
  render(<HalamanUjian />);
  await tunggu();
  await klik('Lanjutkan ujian');
  await klik('Kirim jawaban');
  await klik('Tetap kirim');
  expect(teks()).toContain('Kamu meninggalkan layar 6 kali');
});

test('ujian: keluar dari halaman lalu kembali dihitung satu pelanggaran, muat ulang cepat tidak', async () => {
  await bukaUjian('ujian');
  await klik('Mulai ujian');
  cleanup();
  await tunggu(2000);
  render(<HalamanUjian />);
  await tunggu();
  expect((await keadaan()).pelanggaran).toBe(0);
  cleanup();
  await tunggu(30_000);
  render(<HalamanUjian />);
  await tunggu();
  expect((await keadaan()).pelanggaran).toBe(1);
  expect(screen.getByRole('alertdialog').textContent).toContain('Sisa kesempatan: 4');
});

test('nilai tertunda di server tidak ditampilkan sebagai nol, dan bisa diminta lagi', async () => {
  server.aturUjian({ nilai: () => null });
  await bukaUjian('tryout');
  await klik('Mulai tryout');
  await klik('Kirim jawaban');
  await klik('Tetap kirim');
  expect(teks()).toContain('Nilai sedang disiapkan');
  expect(screen.queryByRole('heading', { name: /soal benar/ })).toBeNull();
  server.aturUjian({ nilai: sesi => Object.fromEntries(sesi.soal.map(({ kode }) => [kode, { benarSemua: true, benar: 3, total: 3 }])) });
  await klik('Coba lagi');
  expect(screen.getByRole('heading', { name: '1 dari 1 soal benar' })).toBeTruthy();
});

test('luring saat kirim: tanpa nilai, bisa dicoba lagi, dan tidak lewat antrean akun', async () => {
  await bukaUjian('tryout');
  await klik('Mulai tryout');
  const asli = server.pengguna.ujian;
  const putus = vi.spyOn(server.pengguna, 'ujian').mockRejectedValue(new GalatPercobaan(0, 'JARINGAN'));
  await klik('Kirim jawaban');
  await klik('Tetap kirim');
  expect(teks()).toContain('Jawaban belum terkirim');
  expect(screen.queryByRole('heading', { name: /soal benar/ })).toBeNull();
  expect(bacaUjianHitung()!.selesaiPada).toBeUndefined();
  putus.mockImplementation(asli);
  await klik('Coba kirim lagi');
  expect(screen.getByRole('heading', { name: '1 dari 1 soal benar' })).toBeTruthy();
  expect(bacaAntrean().filter(entri => entri.tabel === 'percobaan')).toEqual([]);
});

test('tamu: tryout dan ujian hanya ajakan masuk', async () => {
  aturAkunLokal(null);
  await bukaUjian('tryout');
  expect(screen.getByRole('button', { name: 'Masuk ke akun' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /^Mulai/ })).toBeNull();
  cleanup();
  render(<SesiKuis paket="bab-1" />);
  await tunggu();
  fireEvent.click(screen.getByRole('radio', { name: /^Tryout/ }));
  expect(screen.getByRole('button', { name: 'Masuk ke akun' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /^Mulai/ })).toBeNull();
});

test('ditangguhkan: ujian tidak bisa dimulai, tryout ditawarkan', async () => {
  await server.pengguna.ujian({ aksi: 'mulai', id: ID_LAMA, sifat: 'ujian', jenis: 'hitung', menitPerSoal: 5, soal: [{ kode: KODE, idSesiSoal: ID_SOAL, revisiSoal: null }] });
  for (let ke = 1; ke <= 5; ke++) await server.pengguna.ujian({ aksi: 'langgar', id: ID_LAMA, idKejadian: `00000000-0000-4000-8000-00000000000${ke}`, jenis: 'tab', detik: 4 });
  localStorage.clear();
  aturAkunLokal('a');
  await bukaUjian('ujian');
  expect(teks()).toContain('Mode ujian bisa dipakai lagi');
  expect(screen.queryByRole('button', { name: 'Mulai ujian' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Mulai tryout' })).toBeTruthy();
});

test('kuis ujian akun: draf sampai ke server, dinilai server, tanpa antrean kegiatan', async () => {
  const daftar = soalPaket('bab-1');
  render(<SesiKuis paket="bab-1" />);
  await tunggu();
  fireEvent.click(screen.getByRole('radio', { name: /Mode ujian/ }));
  await klik('Mulai ujian');
  expect((await keadaan()).jenis).toBe('kuis');
  for (const [urutan, soal] of daftar.entries()) {
    await klik(new RegExp(`^${'ABCD'[soal.indeksBenar]!}\\. `));
    if (urutan === 0) {
      await tunggu(1600);
      expect(Object.keys((await keadaan()).jawaban)).toEqual([soal.kode]);
    }
    await klik(urutan + 1 < daftar.length ? 'Soal berikutnya' : 'Selesaikan');
  }
  expect((await keadaan()).alasanSelesai).toBe('dikirim');
  expect(screen.getByRole('heading', { name: 'Skor' })).toBeTruthy();
  expect(bacaAntrean().filter(entri => entri.tabel === 'kegiatan')).toEqual([]);
});
