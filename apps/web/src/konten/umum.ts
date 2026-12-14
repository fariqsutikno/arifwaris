// Teks umum di luar wizard.

import { NAMA_LAB, teksEdukasi } from '../terjemah';

/** Repo publik proyek; tautan ini membuka daftar laporan yang bisa dibaca tanpa akun (menulis laporan perlu akun GitHub). */
export const TAUTAN_LAPORAN = 'https://github.com/fariqsutikno/arifwaris/issues';

export const TEKS_HITUNG = {
  judul: NAMA_LAB,
  janji: teksEdukasi('umum.ruang_buat_nyoba_simulasi_hitung_waris'),
  mulai: {
    baru: teksEdukasi('umum.isi_data_almarhum_ahli_waris_dan'),
    impor: teksEdukasi('umum.buka_file_json_hasil_ekspor_dari'),
  },
} as const;
