// Satu-satunya tempat domain tautan profil dibaca (spec 2026-12-13 P8): env build VITE_DOMAIN_PUBLIK, cadangan = alamat tempat aplikasi
// dibuka. Tautan profil, Bagikan, Salin, dan awalan Edit profil memakai fungsi ini; ganti domain = ganti satu nilai env.

const dariEnv = (import.meta.env.VITE_DOMAIN_PUBLIK as string | undefined)?.trim().replace(/\/+$/, '');
export const DOMAIN_PUBLIK: string = dariEnv || window.location.origin;

export const alamatProfilPublik = (namaPengguna: string): string => `${DOMAIN_PUBLIK}/@${namaPengguna}`;
