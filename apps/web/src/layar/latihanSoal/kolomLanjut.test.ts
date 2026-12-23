import { expect, test } from 'vitest';
import type { TabelSoal } from '@waris/latihan';
import { daftarSoalHitung } from '../../konten/sumber';
import { kolomLanjutDariSoal, kolomPertamaBelumTerisi } from './kolomLanjut';

const kolom = (id: string, lebih: object = {}) => ({ id, idJudul: id, tahapan: 'furudh', dimensi: 'kaidah', jenis: 'bulat', ...lebih });
const tabel = {
  kolom: [kolom('bagian', { jenis: 'pilih', pilihan: ['1/2', '1/4'] }), kolom('asalMasalah', { kepala: 4n }), kolom('saham')],
  baris: [
    { id: 'a', nama: 'A', kunci: { bagian: '1/4', saham: '1' }, kelompok: {} },
    { id: 'b', nama: 'B', kunci: { bagian: '1/2', saham: '2' }, kelompok: {} },
  ],
} as unknown as TabelSoal;

test('kolom pertama yang masih ada sel kosong; jangkar tidak dihitung kosong', () => {
  expect(kolomPertamaBelumTerisi(tabel, { kepala: {}, sel: {} }, null)?.id).toBe('bagian');
  const bagianTerisi = { kepala: {}, sel: { a: { bagian: '1/4' }, b: { bagian: '1/2' } } };
  expect(kolomPertamaBelumTerisi(tabel, bagianTerisi, null)?.id).toBe('asalMasalah');
  expect(kolomPertamaBelumTerisi(tabel, bagianTerisi, { idBaris: 'a', idKolom: 'bagian' })?.id).toBe('asalMasalah');
  expect(kolomPertamaBelumTerisi(tabel, { kepala: {}, sel: { b: { bagian: '1/2' } } }, { idBaris: 'a', idKolom: 'bagian' })?.id).toBe('asalMasalah');
});

test('semua terisi: tidak ada kolom lanjutan', () => {
  const penuh = { kepala: { asalMasalah: '4' }, sel: { a: { bagian: '1/4', saham: '1' }, b: { bagian: '1/2', saham: '2' } } };
  expect(kolomPertamaBelumTerisi(tabel, penuh, null)).toBeNull();
});

test('soal sungguhan: isian kosong menunjuk nama kolom, tidak melempar', () => {
  const soal = daftarSoalHitung()[0]!;
  const nama = kolomLanjutDariSoal(soal, { kepala: {}, sel: {} });
  expect(typeof nama).toBe('string');
  expect(nama!.length).toBeGreaterThan(0);
});
