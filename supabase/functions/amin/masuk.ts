// Pintu bundel untuk edge function amin (scripts/bundel-fungsi.ts → amin.js): alur + logika + penyedia + engine/konten dalam satu
// berkas ESM, karena runtime Supabase tidak mengimpor paket workspace langsung (lihat catat-percobaan/masuk.ts).
export { jawab } from './alur.ts';
export { awalHariWib, bacaPenyedia, RIWAYAT_PESAN_MAKS } from './logika.ts';
export { buatPemanggil } from './penyedia.ts';
export { mesin } from './mesin.ts';
