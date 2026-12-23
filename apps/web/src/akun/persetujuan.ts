// Persetujuan terekam (UU PDP): kapan dialog kebijakan privasi harus muncul.
// Versi dinaikkan tiap kebijakan berubah bermakna; semua pengguna lalu diminta menyetujui lagi (spec 01 bagian 2.2).

import type { PersetujuanSaya } from '@waris/data';
import { NAMA_APLIKASI } from '../terjemah';
import { identitasDariEnv, TANGGAL_BERLAKU_KEBIJAKAN, VERSI_KEBIJAKAN_PRIVASI } from './identitasKebijakan';

export { TANGGAL_BERLAKU_KEBIJAKAN, VERSI_KEBIJAKAN_PRIVASI };

// 'kelas_berbagi_nilai' ada di CHECK DB tetapi belum ditulis klien: fitur kelas belum ada. Saat kelas mulai, tulis di sana dan perbarui kebijakan (memori: kebijakan-kelas-menyusul).
const sudahSetuju = (daftar: readonly PersetujuanSaya[], jenis: PersetujuanSaya['jenis']): boolean =>
  daftar.some(butir => butir.jenis === jenis && butir.setuju && butir.versi >= VERSI_KEBIJAKAN_PRIVASI);

// Akun lama tanpa catatan usia_18 ikut ditanya sekali (SEC-012).
export const perluSetujuKebijakan = (daftar: readonly PersetujuanSaya[]): boolean =>
  !sudahSetuju(daftar, 'kebijakan_privasi') || !sudahSetuju(daftar, 'usia_18');

// Pernah menyetujui versi lama: dialog menampilkan daftar yang berubah (SEC-035).
export const pernahSetujuVersiLama = (daftar: readonly PersetujuanSaya[]): boolean =>
  daftar.some(butir => butir.jenis === 'kebijakan_privasi' && butir.setuju && butir.versi < VERSI_KEBIJAKAN_PRIVASI);

// Identitas pengelola di teks kebijakan dan syarat; satu tempat untuk diganti (env saat build, mis. setelah berbadan hukum).
export const SISIPAN_KEBIJAKAN = {
  platform: NAMA_APLIKASI,
  ...identitasDariEnv(import.meta.env),
  versi: VERSI_KEBIJAKAN_PRIVASI,
  tanggal: TANGGAL_BERLAKU_KEBIJAKAN,
};
