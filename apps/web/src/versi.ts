// Versi engine yang dipakai build ini (disuntik vite.config.ts). Admin mengimpor layar web tanpa suntikan itu,
// jadi nilainya jatuh ke 'tak-diketahui' di sana.

declare const __VERSI_ENGINE__: string | undefined;

export const VERSI_ENGINE: string = typeof __VERSI_ENGINE__ === 'string' ? __VERSI_ENGINE__ : 'tak-diketahui';

declare const __VERSI_APLIKASI__: string | undefined;
/** Versi yang tampil di Beranda dan dicatat pengamat uji (W-06). */
export const VERSI_APLIKASI: string = typeof __VERSI_APLIKASI__ === 'string' ? __VERSI_APLIKASI__ : 'tak-diketahui';
