import { beforeEach, expect, test, vi } from 'vitest';
import { buatMemori, buatMemoriPengguna } from '@waris/data';
import { VERSI_KEBIJAKAN_PRIVASI } from '../akun/persetujuan';
import { akunLokal, antre, aturSimpanRiwayatDiAkun, bacaAntrean, kirimAntrean } from '../akun/antrean';
import { bacaIsianSoal, simpanIsianSoal } from '../isianSoal';
import { keluarDanBersihkan, kirimSebelumKeluar, mulaiSinkron } from '../akun/sinkron';
import { bacaPelajaranSelesai, bacaProgresLatihan, catatLatihan, resetProgresBelajar, tandaiPelajaranSelesai } from '../progres';

const A = { userId: 'a', email: 'a@tes.local' };
const B = { userId: 'b', email: 'b@tes.local' };
const setujui = (repo: ReturnType<typeof buatMemoriPengguna>) => {
  void repo.pengguna.aturPersetujuan('kebijakan_privasi', true, VERSI_KEBIJAKAN_PRIVASI);
  void repo.pengguna.aturPersetujuan('usia_18', true, VERSI_KEBIJAKAN_PRIVASI);
};
const siapkan = (sesi: typeof A | null) => {
  const bersama = buatMemori({ sesi });
  const repo = buatMemoriPengguna(bersama);
  if (sesi) setujui(repo);   // uji lain mengandaikan persetujuan sudah ada
  return { bersama, repo };
};
beforeEach(() => localStorage.clear());

test('tanpa sesi: tidak ada yang berubah', async () => {
  const { repo } = siapkan(null);
  tandaiPelajaranSelesai('x');
  expect(await mulaiSinkron(repo, vi.fn())).toBeNull();
  expect(akunLokal()).toBeNull();
});

test('login pertama: data lokal digabung & dikirim, data server masuk ke lokal', async () => {
  const { repo } = siapkan(A);
  await repo.pengguna.simpanProgresBelajar({ pelajaranSlug: 'server', selesai: true, diubahPada: '2026-09-27T00:00:00.000Z' });
  tandaiPelajaranSelesai('lokal');
  await mulaiSinkron(repo, vi.fn());
  expect(akunLokal()).toBe('a');
  expect(bacaPelajaranSelesai()).toEqual(new Set(['server', 'lokal']));
  expect((await repo.pengguna.bacaProgresBelajar()).map(baris => baris.pelajaranSlug).sort()).toEqual(['lokal', 'server']);
  expect(bacaAntrean()).toEqual([]);
});

test('buka berikutnya: server jadi acuan (hapus di perangkat lain tidak hidup lagi)', async () => {
  const { repo } = siapkan(A);
  await repo.pengguna.simpanRiwayat({ id: 'k1', kasus: {}, judul: 'x', disimpanPada: '2026-09-27T00:00:00.000Z' });
  await mulaiSinkron(repo, vi.fn());
  await repo.pengguna.hapusRiwayat('k1'); // perangkat lain menghapus
  await mulaiSinkron(repo, vi.fn());
  expect(localStorage.getItem('arif-waris:tersimpan')).toBe('[]');
});

test('akun lain masuk tanpa keluar: data akun lama dibersihkan, tidak digabung', async () => {
  const { bersama, repo } = siapkan(A);
  await mulaiSinkron(repo, vi.fn());
  tandaiPelajaranSelesai('milik-a');
  await mulaiSinkron(repo, vi.fn());
  bersama.masukSebagai(B);
  setujui(repo);
  await mulaiSinkron(repo, vi.fn());
  expect(bacaPelajaranSelesai().has('milik-a')).toBe(false);
  expect(await repo.pengguna.bacaProgresBelajar()).toEqual([]);
});

test('akun lain masuk saat antrean belum kosong: ditanya dulu; batal = sesi baru ditutup dan data tetap (SEC-043)', async () => {
  const { bersama, repo } = siapkan(A);
  await mulaiSinkron(repo, vi.fn());
  repo.pengguna.simpanProgresBelajar = vi.fn().mockRejectedValue(new Error('luring'));
  tandaiPelajaranSelesai('belum-terkirim');
  await mulaiSinkron(repo, vi.fn());
  expect(bacaAntrean().length).toBeGreaterThan(0);
  const jumlah = bacaAntrean().length;
  bersama.masukSebagai(B);
  setujui(repo);
  const tanya = vi.fn().mockResolvedValue(false);
  expect(await mulaiSinkron(repo, vi.fn(), tanya)).toBeNull();
  expect(tanya).toHaveBeenCalledWith(jumlah);
  expect(bacaPelajaranSelesai().has('belum-terkirim')).toBe(true);
  expect(await repo.akun.sesi()).toBeNull();
});

test('akun lain masuk saat antrean belum kosong: Lanjut masuk membersihkan data akun lama', async () => {
  const { bersama, repo } = siapkan(A);
  await mulaiSinkron(repo, vi.fn());
  repo.pengguna.simpanProgresBelajar = vi.fn().mockRejectedValue(new Error('luring'));
  tandaiPelajaranSelesai('belum-terkirim');
  await mulaiSinkron(repo, vi.fn());
  bersama.masukSebagai(B);
  setujui(repo);
  const sesi = await mulaiSinkron(repo, vi.fn(), vi.fn().mockResolvedValue(true));
  expect(sesi?.userId).toBe('b');
  expect(bacaPelajaranSelesai().has('belum-terkirim')).toBe(false);
});

test('antrean gagal terkirim: data lokal tidak ditimpa server', async () => {
  const { repo } = siapkan(A);
  await mulaiSinkron(repo, vi.fn());
  repo.pengguna.simpanProgresBelajar = vi.fn().mockRejectedValue(new Error('luring'));
  tandaiPelajaranSelesai('belum-terkirim');
  await mulaiSinkron(repo, vi.fn());
  expect(bacaPelajaranSelesai().has('belum-terkirim')).toBe(true);
  expect(await kirimSebelumKeluar(repo, 50)).toBeGreaterThan(0);
});

test('perubahan lokal masuk antrean selagi menunggu server: tidak ditimpa tarikan', async () => {
  const { repo } = siapkan(A);
  await mulaiSinkron(repo, vi.fn());
  const asli = repo.pengguna.bacaProgresBelajar.bind(repo.pengguna);
  // Kirim gagal (mis. jaringan putus tepat saat entri baru diantre) supaya entri tetap di antrean, apa pun urutan microtask.
  repo.pengguna.simpanProgresBelajar = vi.fn().mockRejectedValue(new Error('luring'));
  repo.pengguna.bacaProgresBelajar = async () => {
    // Simulasikan: pengguna menandai pelajaran selesai tepat selagi tarikan server masih menunggu jaringan.
    tandaiPelajaranSelesai('selama-tarik');
    return asli();
  };
  await mulaiSinkron(repo, vi.fn());
  expect(bacaAntrean().length).toBeGreaterThan(0);
  expect(bacaPelajaranSelesai().has('selama-tarik')).toBe(true);
});

test('perubahan lokal terkirim & keluar antrean selagi menunggu server: tetap tidak ditimpa tarikan', async () => {
  const { repo } = siapkan(A);
  await mulaiSinkron(repo, vi.fn());
  const asli = repo.pengguna.bacaProgresBelajar.bind(repo.pengguna);
  repo.pengguna.bacaProgresBelajar = async () => {
    // Snapshot server diambil sebelum perubahan, lalu perubahan terkirim sehingga antrean kosong lagi.
    const lama = await asli();
    tandaiPelajaranSelesai('selama-tarik');
    await kirimAntrean(repo.pengguna);
    return lama;
  };
  await mulaiSinkron(repo, vi.fn());
  expect(bacaAntrean()).toEqual([]);
  expect(bacaPelajaranSelesai().has('selama-tarik')).toBe(true);
});

test('keluar menghapus semua kunci arif-waris', async () => {
  const { repo } = siapkan(A);
  await mulaiSinkron(repo, vi.fn());
  localStorage.setItem('arif-waris:riwayat', '[]');
  localStorage.setItem('lain', '1');
  await keluarDanBersihkan(repo);
  expect(Object.keys(localStorage)).toEqual(['lain']);
});

test('keluar ikut membersihkan isian soal latihan di perangkat (S8)', async () => {
  const { repo } = siapkan(A);
  await mulaiSinkron(repo, vi.fn());
  simpanIsianSoal('H-01', { kepala: {}, sel: { a: { b: '1' } } }, 3);
  await keluarDanBersihkan(repo);
  expect(bacaIsianSoal('H-01')).toBeNull();
});

test('reset progres menghapus latihan di akun: tidak muncul lagi setelah sinkron', async () => {
  const { repo } = siapkan(A);
  await mulaiSinkron(repo, vi.fn());
  catatLatihan('kuis', 'K-01', true, 'p00000000');
  await kirimAntrean(repo.pengguna);
  resetProgresBelajar();
  catatLatihan('hitung', 'H-01', true, 0); // latihan sesudah reset tetap ada
  await mulaiSinkron(repo, vi.fn());
  expect(bacaProgresLatihan('kuis')).toEqual({});
  expect((await repo.pengguna.bacaProgresLatihan()).map(baris => baris.soalSlug)).toEqual(['H-01']);
});

test('SEC-013: belum setuju, atau galat baca persetujuan → tidak ada yang dibaca/ditulis ke server, data lokal utuh', async () => {
  const { repo } = siapkan(A);
  const jejak = [vi.spyOn(repo.pengguna, 'simpanRiwayat'), vi.spyOn(repo.pengguna, 'bacaRiwayat'), vi.spyOn(repo.pengguna, 'simpanProgresBelajar')];
  tandaiPelajaranSelesai('lokal');

  repo.pengguna.bacaPersetujuan = vi.fn().mockResolvedValue([]);
  expect(await mulaiSinkron(repo, vi.fn())).toEqual(A);
  repo.pengguna.bacaPersetujuan = vi.fn().mockRejectedValue(new Error('putus'));
  expect(await mulaiSinkron(repo, vi.fn())).toEqual(A);

  jejak.forEach(mata => expect(mata).not.toHaveBeenCalled());
  expect(akunLokal()).toBeNull();
  expect(bacaPelajaranSelesai().has('lokal')).toBe(true);
});

test('SEC-013 [T273]: Keluar sebelum setuju tidak mengirim antrean', async () => {
  const { repo } = siapkan(A);
  tandaiPelajaranSelesai('lokal');
  const kirim = vi.spyOn(repo.pengguna, 'simpanProgresBelajar');
  repo.pengguna.bacaPersetujuan = vi.fn().mockResolvedValue([]);
  expect(await kirimSebelumKeluar(repo, 50)).toBeGreaterThan(0);
  expect(kirim).not.toHaveBeenCalled();
});

test('SEC-013: sakelar "simpan riwayat di akun" mati → riwayat tidak diantrekan dan yang menunggu dibatalkan', async () => {
  const { repo } = siapkan(A);
  await mulaiSinkron(repo, vi.fn());
  repo.pengguna.simpanRiwayat = vi.fn().mockRejectedValue(new Error('luring'));
  const baris = { id: 'k1', kasus: {}, judul: 'x', disimpanPada: '2026-09-27T00:00:00.000Z' };
  antre({ tabel: 'tersimpan', baris });
  expect(bacaAntrean()).toHaveLength(1);
  aturSimpanRiwayatDiAkun(false);
  expect(bacaAntrean()).toEqual([]);
  antre({ tabel: 'tersimpan', baris });
  antre({ tabel: 'belajar', baris: { pelajaranSlug: 'x', selesai: true, diubahPada: baris.disimpanPada } });
  expect(bacaAntrean().map(entri => entri.tabel)).toEqual(['belajar']);
  aturSimpanRiwayatDiAkun(true);
});
