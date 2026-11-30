// Panel dibuka lagi di halaman yang sama dalam 1 jam = lanjut percakapan terakhir (spec AMIN 10); selain itu mulai baru.
// Murni: menerima daftar ringkas (terbaru dulu) dan waktu sekarang dari pemanggil, menyerahkan percakapan yang dilanjutkan.

import type { JawabanAmin, PercakapanAmin, RingkasPercakapan } from '@waris/data';
import type { PesanTampil } from './pesanTampil';

const BATAS_LANJUT_MS = 60 * 60 * 1000;

export function cariPercakapanLanjut(daftar: readonly RingkasPercakapan[], halaman: string, judul: string, sekarang: number): RingkasPercakapan | undefined {
  const terakhir = daftar[0];
  return terakhir && terakhir.halaman === halaman && terakhir.judulHalaman === judul && sekarang - Date.parse(terakhir.diperbaruiPada) < BATAS_LANJUT_MS
    ? terakhir : undefined;
}

/** Isi jawaban di basis data tidak memuat `idPesan` dan `biaya`; keduanya diambil dari barisnya. */
export function kePesanTampil(percakapan: PercakapanAmin): PesanTampil[] {
  return percakapan.pesan.map((pesan): PesanTampil => {
    const { isi } = pesan;
    if (pesan.peran === 'pengguna' && 'pertanyaan' in isi) return { kunci: pesan.id, jenis: 'tanya', pertanyaan: isi.pertanyaan, ...(isi.kutipan ? { kutipan: isi.kutipan } : {}) };
    if ('jenis' in isi && isi.jenis === 'jawaban') return { kunci: pesan.id, jenis: 'jawab', jawaban: { ...(isi as JawabanAmin), idPesan: pesan.id, biaya: pesan.biaya }, nilai: pesan.nilai };
    return { kunci: pesan.id, jenis: 'tetap', sebab: 'jenis' in isi && isi.jenis === 'soal_latihan' ? 'soal_latihan' : 'luar_cakupan' };
  });
}
