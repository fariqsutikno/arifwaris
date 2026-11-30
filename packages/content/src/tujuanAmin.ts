// Daftar putih tujuan tautan di jawaban AMIN (spec AMIN 4.4). Server membuang tujuan di luar daftar ini;
// klien memetakan tiap id ke tautan lewat pembuat tautan rute.ts.

export const ID_TUJUAN = [
  'beranda', 'lab', 'riwayat', 'latihan', 'materi', 'glosarium', 'rujukan', 'faq', 'tanya-jawab', 'privasi', 'amin', 'izin-konteks',
] as const;
export type IdTujuan = (typeof ID_TUJUAN)[number];

/** Tujuan yang wajib membawa param (slug materi, id glosarium, kode rujukan). */
export const TUJUAN_WAJIB_PARAM: readonly IdTujuan[] = ['materi', 'glosarium', 'rujukan'];
/** Tujuan yang boleh membawa param: yang wajib, ditambah faq dan tanya-jawab (opsional, spec AMIN 4.4). */
export const TUJUAN_PARAM_BOLEH: readonly IdTujuan[] = [...TUJUAN_WAJIB_PARAM, 'faq', 'tanya-jawab'];
