import { beforeEach, expect, it } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { CONTOH_LAMA } from '../../../../packages/latihan/src/__tests__/fixtures/kasusV5';
import { dariJson, kasusBaru } from '../kasus';
import { MASA_SIMPAN, bacaRiwayat, catatBilaBelumAda, catatRiwayat, hapusRiwayat, jumlahRiwayatTakTerbaca, labelSumber, ringkasKasus, waktuRelatif } from '../riwayat';

const sendiri = { jenis: 'sendiri' } as const;

const kasus = (...daftar: Parameters<typeof tambahAhliWaris>[2][]) => {
  const dasar = kasusBaru('L', 'latihan');
  return { ...dasar, tirkah: { ...dasar.tirkah, kotor: 24_000_000n }, graf: daftar.reduce((graf, kunci) => tambahAhliWaris(graf, 'PEWARIS', kunci), dasar.graf) };
};

beforeEach(() => hapusRiwayat());

it('satu entri per sesi, terbaru di atas; kasus yang sama tidak dobel', () => {
  catatRiwayat('a', kasus('ISTRI'), 1, sendiri);
  catatRiwayat('b', kasus('ISTRI', 'ANAK_PR', 'ANAK_PR'), 2, sendiri);
  catatRiwayat('a', kasus('ISTRI', 'AYAH'), 3, sendiri);
  expect(bacaRiwayat().map(entri => [entri.id, entri.judul])).toEqual([['a', 'Istri, Ayah'], ['b', 'Istri, 2 Anak perempuan']]);
  catatRiwayat('c', kasus('ISTRI', 'AYAH'), 4, sendiri);
  expect(bacaRiwayat().map(entri => entri.id)).toEqual(['c', 'b']);
  hapusRiwayat('b');
  expect(bacaRiwayat().map(entri => entri.id)).toEqual(['c']);
});

it('sumber tercatat; entri yang tidak dibuka lebih dari 30 hari dibuang', () => {
  catatRiwayat('lama', kasus('ISTRI'), 0, sendiri);
  catatRiwayat('berkas', kasus('ANAK_PR'), MASA_SIMPAN + 1, { jenis: 'impor' });
  expect(bacaRiwayat().map(entri => [entri.id, labelSumber(entri.sumber)])).toEqual([['berkas', 'Dari berkas kasus']]);
});

it('ringkasan dan waktu relatif', () => {
  expect(ringkasKasus(kasus())).toEqual({ judul: 'Belum ada ahli waris', keterangan: 'Data belum lengkap', lengkap: false });
  expect(ringkasKasus(kasus('ISTRI'))).toEqual({ judul: 'Istri', keterangan: 'Dibagi Rp 24.000.000', lengkap: true });
  expect(waktuRelatif(0, 30_000)).toBe('baru saja');
  expect(waktuRelatif(0, 5 * 60_000)).toMatch(/5 menit/);
});

it('entri versi lain: dihitung, tidak tampil, tidak terpangkas 30 hari (SEC-038)', () => {
  localStorage.setItem('arif-waris:riwayat', JSON.stringify([{ id: 'x', waktu: 0, sumber: { jenis: 'sendiri' }, kasus: '{"versi":99}' }]));
  expect(bacaRiwayat()).toHaveLength(0);
  expect(jumlahRiwayatTakTerbaca()).toBe(1);
  catatRiwayat('baru', kasusBaru('L', 'latihan'), MASA_SIMPAN * 3, { jenis: 'sendiri' });
  expect(jumlahRiwayatTakTerbaca()).toBe(1);
});

it.each([1, 2, 3, 4] as const)('kasus versi %i yang sudah ada di riwayat tidak dicatat lagi sesudah dibaca ulang', versi => {
  localStorage.setItem('arif-waris:riwayat', JSON.stringify([{ id: 'lama', waktu: 1, sumber: sendiri, kasus: CONTOH_LAMA[versi] }]));
  const dibaca = dariJson(CONTOH_LAMA[versi]);
  if (!dibaca.berhasil) throw new Error('contoh tidak terbaca');
  catatBilaBelumAda('baru', dibaca.kasus, 2);
  expect(bacaRiwayat().map(entri => entri.id)).toEqual(['lama']);
  catatBilaBelumAda('lain', kasus('ISTRI'), 3);
  expect(bacaRiwayat().map(entri => entri.id)).toEqual(['lain', 'lama']);
});
