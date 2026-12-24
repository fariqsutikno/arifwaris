// Versi dan identitas pengelola di kebijakan; tanpa import.meta supaya bisa dibaca juga oleh plugin build
// halaman privasi statis (SEC-036). persetujuan.ts menimpa identitas dengan env bila ada.

// ponytail: konstanta di kode; pindah ke versiTerbit konten `teks_edukasi` bila kebijakan sering direvisi lewat portal.
export const VERSI_KEBIJAKAN_PRIVASI = 9;
// Berlaku untuk kebijakan privasi dan syarat layanan (satu persetujuan); ganti bersama versi.
export const TANGGAL_BERLAKU_KEBIJAKAN = '23 Desember 2026';

// Ganti penyedia/lokasi saat pindah (mis. ke VPS) lalu naikkan VERSI_KEBIJAKAN_PRIVASI.
export const IDENTITAS_BAWAAN = {
  pengelola: 'Fariq Sutikno',
  email: 'fariq@labwaris.my.id',
  penyedia_data: 'Supabase',
  lokasi_data: 'Mumbai, India',
  penyedia_web: 'Vercel',
};

/** Dipakai juga plugin build (env dari loadEnv), jadi env dioper, bukan dibaca di sini. */
export function identitasDariEnv(env: Record<string, string | undefined>) {
  return {
    pengelola: env.VITE_PENGELOLA || IDENTITAS_BAWAAN.pengelola,
    email: env.VITE_EMAIL_KONTAK || IDENTITAS_BAWAAN.email,
    penyedia_data: env.VITE_PENYEDIA_DATA || IDENTITAS_BAWAAN.penyedia_data,
    lokasi_data: env.VITE_LOKASI_DATA || IDENTITAS_BAWAAN.lokasi_data,
    penyedia_web: env.VITE_PENYEDIA_WEB || IDENTITAS_BAWAAN.penyedia_web,
  };
}
