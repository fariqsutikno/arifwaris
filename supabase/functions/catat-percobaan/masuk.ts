// Pintu bundel untuk edge function: satu berkas ESM berisi penilai latihan + pembaca isi soal (lihat scripts/bundel-fungsi.ts).
// Fungsi edge tidak mengimpor paket workspace langsung (runtime Supabase tidak menghormati sloppy-imports; docs/design/.../hasil-spike-edge.md).
export { bacaKiriman, bacaKirimanKegiatan, capaianBaru, evaluasiLencana, muatSoalBank, nilaiKiriman, nilaiKuis, profilKecakapan, rekapLencanaDariBahan, soalKecakapanDariBahan, tabelKanonik, tulisanLencana } from '../../../packages/latihan/src/index.ts';
export { bacaIsi } from '../../../packages/content/src/skema.ts';
export { MODUL_BERSOAL_HITUNG, MODUL_DARI_BAB_KB } from '../../../packages/content/src/kurikulum.ts';
