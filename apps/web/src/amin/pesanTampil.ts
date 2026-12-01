// Satu butir di daftar pesan panel (percakapan yang sedang berjalan di layar ini).

import type { JawabanAmin } from '@waris/data';

export type PesanTampil =
  | { kunci: string; jenis: 'tanya'; pertanyaan: string; kutipan?: string }
  | { kunci: string; jenis: 'jawab'; jawaban: JawabanAmin; nilai: 1 | -1 | null }
  | { kunci: string; jenis: 'tetap'; sebab: 'luar_cakupan' | 'soal_latihan' }
  | { kunci: string; jenis: 'galat'; galat: 'IZIN_GAGAL' | 'BELUM_MASUK' | 'KOIN_HABIS' | 'TIDAK_SAH' | 'GAGAL_AI'; terisiPada?: string; /** KOIN_HABIS padahal saldo masih ada: batas pertanyaan harian, bukan koin habis. */ batas?: boolean };
