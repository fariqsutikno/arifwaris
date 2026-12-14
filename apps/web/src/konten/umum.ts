// Teks umum di luar wizard.

import { NAMA_LAB, teksEdukasi } from '../terjemah';

/**
 * Tujuan laporan pengguna, diatur saat build lewat VITE_TAUTAN_LAPORAN (mis. `mailto:...`, `https://t.me/...`, atau formulir).
 * Kosong = tautan "Laporkan" tidak ditampilkan, daripada mengarah ke alamat contoh.
 */
export const TAUTAN_LAPORAN: string | undefined = import.meta.env.VITE_TAUTAN_LAPORAN || undefined;

export const TEKS_HITUNG = {
  judul: NAMA_LAB,
  janji: teksEdukasi('umum.ruang_buat_nyoba_simulasi_hitung_waris'),
  mulai: {
    baru: teksEdukasi('umum.isi_data_almarhum_ahli_waris_dan'),
    impor: teksEdukasi('umum.buka_file_json_hasil_ekspor_dari'),
  },
} as const;
