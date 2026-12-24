import { expect, it } from 'vitest';
import { BATAS_TAUTAN_BAGIKAN, GALAT_BATAS_TAUTAN, GALAT_TAUTAN_DIPAKAI } from '../antarmuka.js';
import { buatMemori } from '../index.js';
import { buatMemoriPengguna } from '../memori/pengguna.js';

const pengaturan = { slug: 'kasus-a', akses: 'email' as const, email: ['Teman@Tes.local'] };

it('slug unik antar kasus, boleh dipakai ulang setelah berhenti', async () => {
  const bersama = buatMemori();
  const { bagikan } = buatMemoriPengguna(bersama);
  bersama.masukSebagai({ userId: 'p1', email: 'p1@tes.local' });
  await bagikan.simpan('r1', pengaturan, { a: 1 });
  await expect(bagikan.simpan('r2', pengaturan, {})).rejects.toThrow(GALAT_TAUTAN_DIPAKAI);
  await bagikan.simpan('r1', { ...pengaturan, slug: 'kasus-b' }, { a: 1 });
  await bagikan.simpan('r2', pengaturan, { a: 2 });
  await bagikan.berhenti('r2');
  expect(await bagikan.bacaPengaturan('r2')).toBeNull();
});

it('akses email: anon diminta masuk, email terdaftar boleh, lain ditolak; privat tidak bocor', async () => {
  const bersama = buatMemori();
  const { bagikan } = buatMemoriPengguna(bersama);
  bersama.masukSebagai({ userId: 'p1', email: 'p1@tes.local' });
  await bagikan.simpan('r1', pengaturan, { a: 1 });
  await bagikan.simpan('r2', { slug: 'pribadi', akses: 'privat', email: [] }, {});
  bersama.masukSebagai(null);
  expect(await bagikan.baca('kasus-a')).toEqual({ status: 'perlu_masuk' });
  bersama.masukSebagai({ userId: 'teman', email: 'teman@tes.local' });
  expect(await bagikan.baca('kasus-a')).toMatchObject({ status: 'ok', milikSendiri: false });
  expect(await bagikan.baca('pribadi')).toEqual({ status: 'tidak_ada' });
  bersama.masukSebagai({ userId: 'asing', email: 'asing@tes.local' });
  expect(await bagikan.baca('kasus-a')).toEqual({ status: 'tidak_boleh' });
});

it('tautan ke-51 ditolak, tetapi mengubah tautan yang sudah ada tetap boleh (T240)', async () => {
  const bersama = buatMemori();
  const { bagikan } = buatMemoriPengguna(bersama);
  bersama.masukSebagai({ userId: 'p1', email: 'p1@tes.local' });
  for (let nomor = 0; nomor < BATAS_TAUTAN_BAGIKAN; nomor++) await bagikan.simpan(`r${nomor}`, { slug: `kasus-${nomor}`, akses: 'tautan', email: [] }, {});
  await expect(bagikan.simpan('baru', { slug: 'kasus-baru', akses: 'tautan', email: [] }, {})).rejects.toThrow(GALAT_BATAS_TAUTAN);
  await expect(bagikan.simpan('r0', { slug: 'kasus-0', akses: 'privat', email: [] }, {})).resolves.toBeUndefined();
});

it('profil publik: tanpa persetujuan ditolak; setelah setuju terbaca tanpa login; pribadi = tidak ada; tarik persetujuan = pribadi', async () => {
  const bersama = buatMemori();
  const { pengguna, bagikan } = buatMemoriPengguna(bersama);
  bersama.masukSebagai({ userId: 'p1', email: 'p1@tes.local' });
  const dasar = { namaTampilan: 'Satu', ikutPapanPeringkat: false, tampilkanAvatar: false, zonaWaktu: 'Asia/Jakarta', namaPengguna: 'siti.aminah', namaLengkap: 'Siti' };
  await expect(pengguna.simpanProfil({ ...dasar, publik: true })).rejects.toThrow('PUBLIK_BELUM_DISETUJUI');
  await pengguna.simpanProfil({ ...dasar, publik: false });
  expect(await bagikan.bacaProfilPublik('siti.aminah')).toBeNull();
  await pengguna.aturPersetujuan('profil_publik', true, 8);
  await pengguna.simpanProfil({ ...dasar, publik: true });
  bersama.masukSebagai(null);
  expect((await bagikan.bacaProfilPublik('SITI.aminah'))?.namaLengkap).toBe('Siti');
  expect(await bagikan.bacaProfilPublik('tidak.ada')).toBeNull();
  bersama.masukSebagai({ userId: 'p1', email: 'p1@tes.local' });
  await pengguna.aturPersetujuan('profil_publik', false, 8);
  expect(await bagikan.bacaProfilPublik('siti.aminah')).toBeNull();
});
