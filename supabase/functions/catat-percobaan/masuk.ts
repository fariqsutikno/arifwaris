// Pintu bundel untuk edge function: satu berkas ESM berisi penilai latihan + pembaca isi soal (lihat scripts/bundel-fungsi.ts).
// Fungsi edge tidak mengimpor paket workspace langsung (runtime Supabase tidak menghormati sloppy-imports; docs/design/.../hasil-spike-edge.md).
export { bacaDraf, bacaKiriman, bacaKirimanKegiatan, capaianBaru, evaluasiLencana, ketersediaanBab, muatSoalBank, nilaiKiriman, nilaiKuis, nilaiSoalUjian, profilKecakapan, rekapLencanaDariBahan, soalKecakapanDariBahan, tabelKanonik, tulisanLencana } from '../../../packages/latihan/src/index.ts';
export { bacaIsi } from '../../../packages/content/src/skema.ts';
export { kodePilihan } from '../../../packages/content/src/soal.ts';
export { MODUL_DARI_BAB_KB } from '../../../packages/content/src/kurikulum.ts';
