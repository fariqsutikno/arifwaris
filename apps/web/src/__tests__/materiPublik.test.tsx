import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { jalankan } from '@waris/latihan';
import { daftarPelajaran, daftarModul } from '../konten/sumber';
import { bacaKasusMateri } from '../konten/materiSementara';
import { Materi } from '../layar/belajar/Materi';
import { ContohJadi } from '../layar/belajar/ContohJadi';
import { kasusBaru, keJson, muatLokal, simpanLokal } from '../kasus';

it('55 pelajaran tersedia tanpa duplikat dan semuanya berlabel draf', () => {
  const pelajaran = daftarPelajaran();
  expect(pelajaran).toHaveLength(55);
  expect(daftarModul()).toHaveLength(15);
  expect(daftarModul().find(modul => modul.nomor === 10)?.judul).toBe('Kakek dan saudara');
  expect(new Set(pelajaran.map(isi => isi.slug)).size).toBe(55);
  expect(new Set(pelajaran.map(isi => isi.modul)).size).toBe(15);
  expect(pelajaran.every(isi => isi.perluCek)).toBe(true);
  render(<Materi slug="15-4-fikih-dan-khi" />);
  expect(document.querySelector('.lencana-draf')?.textContent).toMatch(/draf/i);
});

it('setiap berkas contoh yang dirujuk terbaca dan dapat dihitung', () => {
  const rujukan = daftarPelajaran().flatMap(pelajaran => pelajaran.blok.flatMap(blok => blok.jenis === 'kasusBerkas' ? [blok.berkas] : []));
  expect(rujukan.length).toBeGreaterThan(0);
  for (const nama of new Set(rujukan)) {
    const kasus = bacaKasusMateri(nama);
    expect(kasus, nama).toBeDefined();
    const tampil = jalankan(kasus!);
    expect(tampil.jenis, nama).not.toBe('galat');
    if (tampil.jenis !== 'galat') expect(tampil.hasil.status, nama).toBe('OK');
  }
  expect(bacaKasusMateri('../../tidak-ada.waris.json')).toBeUndefined();
});

it('contoh munasakhat terbuka hanya-baca tanpa menimpa kasus pengguna', () => {
  localStorage.clear();
  simpanLokal(kasusBaru('L'));
  const sebelum = keJson(muatLokal()!);
  const pelajaran = daftarPelajaran().find(isi => isi.slug === '11-1-munasakhat')!;
  const indeks = pelajaran.blok.findIndex(blok => blok.jenis === 'kasusBerkas');
  const { container } = render(<ContohJadi slug={pelajaran.slug} indeks={indeks} />);
  expect(screen.getByRole('link', { name: 'Kembali ke pelajaran' })).toBeTruthy();
  expect(container.querySelector('table')).not.toBeNull();
  expect(keJson(muatLokal()!)).toBe(sebelum);
});
