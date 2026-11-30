// Daftar putih tujuan tautan jawaban AMIN (spec-amin 4.4): satu sumber untuk fungsi `amin` (bundel) dan klien.
// File daun tanpa impor, supaya bisa dibundel ke edge function tanpa menarik paket konten lainnya.

export const ID_TUJUAN = ['beranda', 'lab', 'riwayat', 'latihan', 'materi', 'glosarium', 'rujukan', 'faq', 'tanya-jawab', 'privasi', 'amin', 'izin-konteks'] as const;
export type IdTujuan = typeof ID_TUJUAN[number];
export const TUJUAN_PARAM_WAJIB: readonly IdTujuan[] = ['materi', 'glosarium', 'rujukan'];
export const TUJUAN_PARAM_BOLEH: readonly IdTujuan[] = [...TUJUAN_PARAM_WAJIB, 'faq', 'tanya-jawab'];
