import { describe, expect, test } from 'vitest';
import type { JawabanAmin, PercakapanAmin, RingkasPercakapan } from '@waris/data';
import { cariPercakapanLanjut, kePesanTampil } from '../amin/lanjutPercakapan';

const SEKARANG = Date.parse('2026-12-01T10:00:00Z');
const ringkas = (halaman: string, judul: string, menitLalu: number): RingkasPercakapan => ({
  id: `${halaman}-${menitLalu}`, halaman, judulHalaman: judul, dibuatPada: '', diperbaruiPada: new Date(SEKARANG - menitLalu * 60_000).toISOString(),
  pertanyaanPertama: 'x', jumlahPertanyaan: 1, adaContoh: false,
});

describe('cariPercakapanLanjut', () => {
  test('halaman sama dalam 1 jam = lanjut', () => {
    expect(cariPercakapanLanjut([ringkas('hasil', 'Hasil', 59)], 'hasil', 'Hasil', SEKARANG)?.id).toBe('hasil-59');
  });
  test('lewat 1 jam, halaman lain, atau judul lain = baru', () => {
    expect(cariPercakapanLanjut([ringkas('hasil', 'Hasil', 60)], 'hasil', 'Hasil', SEKARANG)).toBeUndefined();
    expect(cariPercakapanLanjut([ringkas('materi', 'Hasil', 5)], 'hasil', 'Hasil', SEKARANG)).toBeUndefined();
    expect(cariPercakapanLanjut([ringkas('hasil', 'Lain', 5)], 'hasil', 'Hasil', SEKARANG)).toBeUndefined();
    expect(cariPercakapanLanjut([], 'hasil', 'Hasil', SEKARANG)).toBeUndefined();
  });
  test('hanya percakapan terakhir yang dipertimbangkan', () => {
    expect(cariPercakapanLanjut([ringkas('materi', 'M', 1), ringkas('hasil', 'Hasil', 5)], 'hasil', 'Hasil', SEKARANG)).toBeUndefined();
  });
});

test('kePesanTampil memetakan tanya, jawaban (idPesan dari baris), dan kalimat tetap', () => {
  const jawaban: JawabanAmin = { jenis: 'jawaban', idPercakapan: 'p', idPesan: '', jawaban: 'Jawab', cakupan: 'waris', dalil: [], tujuan: null, lanjutan: [], contoh: null, perluAhli: null, biaya: 1 };
  const percakapan: PercakapanAmin = { ...ringkas('hasil', 'Hasil', 1), pesan: [
    { id: 'a', peran: 'pengguna', pada: '', biaya: 0, nilai: null, isi: { pertanyaan: 'Apa?', kutipan: 'q' } },
    { id: 'b', peran: 'amin', pada: '', biaya: 1, nilai: 1, isi: jawaban },
    { id: 'c', peran: 'amin', pada: '', biaya: 0, nilai: null, isi: { jenis: 'soal_latihan' } },
  ] };
  const [tanya, jawab, tetap] = kePesanTampil(percakapan);
  expect(tanya).toEqual({ kunci: 'a', jenis: 'tanya', pertanyaan: 'Apa?', kutipan: 'q' });
  expect(jawab).toMatchObject({ kunci: 'b', jenis: 'jawab', nilai: 1, jawaban: { idPesan: 'b', jawaban: 'Jawab' } });
  expect(tetap).toEqual({ kunci: 'c', jenis: 'tetap', sebab: 'soal_latihan' });
});
