// packages/content/src/__tests__/skema.test.ts
import { describe, expect, test } from 'vitest';
import { bacaIsi, keJson, type IsiKonten, type JenisKonten } from '../index.js';
import {
  CONTOH_FAQ, CONTOH_MODUL, CONTOH_PELAJARAN, CONTOH_SOAL_HITUNG, CONTOH_SOAL_KUIS, CONTOH_SYAHID, CONTOH_TANYA_JAWAB,
} from './contoh.js';

const bolakBalik = <J extends JenisKonten>(jenis: J, isi: IsiKonten[J]) => {
  const json = JSON.parse(JSON.stringify(keJson(jenis, isi)));
  const hasil = bacaIsi(jenis, json);
  if (!hasil.ok) throw new Error(`${jenis}: ${hasil.galat}`);
  expect(hasil.isi).toEqual(isi);
};

describe('skema isi konten', () => {
  test('tiap jenis lolos dan bolak-balik JSON tanpa berubah (termasuk bigint)', () => {
    bolakBalik('modul', CONTOH_MODUL);
    bolakBalik('materi', CONTOH_PELAJARAN);
    bolakBalik('soal_kuis', CONTOH_SOAL_KUIS);
    bolakBalik('soal_hitung', CONTOH_SOAL_HITUNG);
    bolakBalik('tanya_jawab', CONTOH_TANYA_JAWAB);
    bolakBalik('faq', CONTOH_FAQ);
    bolakBalik('kitab', { judul: 'Raudhah', tautan: 'https://contoh.org' });
    bolakBalik('syahid', CONTOH_SYAHID);
  });

  test('madzhab tanya jawab wajib dan dibatasi (T126a)', () => {
    const { madzhab: _, ...tanpaMadzhab } = CONTOH_TANYA_JAWAB;
    expect(bacaIsi('tanya_jawab', tanpaMadzhab).ok).toBe(false);
    expect(bacaIsi('tanya_jawab', { ...CONTOH_TANYA_JAWAB, madzhab: 'Zhahiri' }).ok).toBe(false);
  });

  test('tingkat kuis opsional (kosong = dasar, spec tahap 5), nilainya tetap dibatasi', () => {
    bolakBalik('soal_kuis', { ...CONTOH_SOAL_KUIS, tingkat: 'sulit' });
    expect(bacaIsi('soal_kuis', { ...CONTOH_SOAL_KUIS, tingkat: 'mudah' }).ok).toBe(false);
  });

  test('bigint disimpan sebagai string digit', () => {
    const soal = CONTOH_SOAL_HITUNG;
    const json = keJson('soal_hitung', soal) as { kasus: { harta: unknown } };
    expect(json.kasus.harta).toBe(soal.kasus.harta.toString());
  });

  test('isi rusak ditolak dengan pesan, tidak melempar', () => {
    expect(bacaIsi('faq', { id: 'x' }).ok).toBe(false);
    expect(bacaIsi('soal_hitung', { ...keJson('soal_hitung', CONTOH_SOAL_HITUNG) as object, kasus: { harta: '12a' } }).ok).toBe(false);
    expect(bacaIsi('cheatsheet', { judul: 'A', deskripsi: '', tautan: 'bukan-url' }).ok).toBe(false);
  });

  test('jenis baru kecil', () => {
    expect(bacaIsi('teks_edukasi', { id: 'Tabungan & kas' }).ok).toBe(true);
    expect(bacaIsi('ahwal', { kunci: 'SUAMI', baris: [{ bagian: '1/2', syarat: 'x', cocok: { fardh: '1/2' } }] }).ok).toBe(true);
    expect(bacaIsi('ahwal', { kunci: 'SUAMI', baris: [{ bagian: '1/2', syarat: 'x', cocok: { fardh: null } }] }).ok).toBe(true);
    expect(bacaIsi('cheatsheet', { judul: 'Peta hajb', deskripsi: '', tautan: null }).ok).toBe(true);
    expect(bacaIsi('panduan_fitur', { judul: 'Lab', isi: 'Tempat menghitung.', tujuan: 'lab' }).ok).toBe(true);
    expect(bacaIsi('panduan_fitur', { judul: 'Belajar', isi: 'Materi.', tujuan: 'materi', paramTujuan: '1-1-apa-itu-faraidh' }).ok).toBe(true);
    expect(bacaIsi('panduan_fitur', { judul: 'Lab', isi: 'x', tujuan: 'dapur' }).ok).toBe(false);
    expect(bacaIsi('panduan_fitur', { judul: 'Materi', isi: 'x', tujuan: 'materi' }).ok).toBe(false);
    expect(bacaIsi('panduan_fitur', { judul: 'Lab', isi: 'x', tujuan: 'lab', paramTujuan: 'a' }).ok).toBe(false);
    expect(bacaIsi('panduan_fitur', { judul: 'FAQ', isi: 'x', tujuan: 'faq' }).ok).toBe(true);
    expect(bacaIsi('panduan_fitur', { judul: 'FAQ', isi: 'x', tujuan: 'faq', paramTujuan: 'madzhab-apa' }).ok).toBe(true);
    expect(bacaIsi('panduan_fitur', { judul: 'TJ', isi: 'x', tujuan: 'tanya-jawab', paramTujuan: 'kasus-1' }).ok).toBe(true);
    expect(bacaIsi('glosarium_ar', { istilahId: 'ashabah', makna: 'عصبة' }).ok).toBe(true);
  });
});

test('soal_kuis: pengecoh lama digabung ke pembahasan; alasanPilihan harus lengkap untuk semua pilihan', () => {
  const soal = keJson('soal_kuis', CONTOH_SOAL_KUIS) as Record<string, unknown>;
  const lama = bacaIsi('soal_kuis', { ...soal, pengecoh: [{ jenis: 'teks', teks: 'Pilihan lain keliru.' }] });
  expect(lama.ok && lama.isi).not.toHaveProperty('pengecoh');
  expect(lama.ok && lama.isi.pembahasan.at(-1)).toEqual({ jenis: 'teks', teks: 'Pilihan lain keliru.' });
  const jumlahPilihan = CONTOH_SOAL_KUIS.pilihan.length;
  const lengkap = Array.from({ length: jumlahPilihan }, () => [{ jenis: 'teks', teks: 'alasan' }]);
  expect(bacaIsi('soal_kuis', { ...soal, alasanPilihan: lengkap }).ok).toBe(true);
  const kurang = bacaIsi('soal_kuis', { ...soal, alasanPilihan: lengkap.slice(1) });
  expect(!kurang.ok && kurang.galat).toMatch(/^alasanPilihan: /);
  expect(bacaIsi('soal_kuis', { ...soal, alasanPilihan: [[], ...lengkap.slice(1)] }).ok).toBe(false);
});

test('jenis tak dikenal (mis. dari DB yang lebih baru dari kode) ditolak, bukan melempar', () => {
  expect(bacaIsi('jenis_baru' as JenisKonten, {})).toEqual({ ok: false, galat: 'jenis konten tidak dikenal: jenis_baru' });
});

test('soal hitung menerima bentuk lama tanpa penanda dan bentuk berkas; berkas tanpa versi ditolak', () => {
  const dasar = keJson('soal_hitung', CONTOH_SOAL_HITUNG) as object;
  expect(bacaIsi('soal_hitung', dasar).ok).toBe(true);
  expect(bacaIsi('soal_hitung', { ...dasar, kasus: { bentuk: 'berkas', berkas: { versi: 4 } } }).ok).toBe(true);
  expect(bacaIsi('soal_hitung', { ...dasar, kasus: { bentuk: 'berkas', berkas: {} } }).ok).toBe(false);
});
