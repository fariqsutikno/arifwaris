// Ganti bahasa memuat ulang halaman (kamus dan arah tulis dipasang sekali saat mulai), tetapi rute (hash) ikut terjaga
// dan posisi gulir dipulihkan sesudahnya, supaya pengguna tak kembali ke puncak halaman (LAB-048).

const KUNCI_GULIR_MUAT_ULANG = 'arif-waris:gulir-muat-ulang';
/** Isi halaman dimuat bertahap; posisi dicoba lagi sampai halaman cukup panjang. */
const JEDA_PULIH_MS = [0, 150, 400, 900];

export function muatUlangDenganPosisi(): void {
  try { sessionStorage.setItem(KUNCI_GULIR_MUAT_ULANG, JSON.stringify({ hash: window.location.hash, y: window.scrollY })); } catch { /* tanpa penyimpanan: cukup muat ulang */ }
  window.location.reload();
}

/** Dipanggil sekali saat aplikasi mulai: pulihkan gulir bila halaman ini dimuat ulang dari ganti bahasa di rute yang sama. */
export function pulihkanPosisiMuatUlang(): void {
  try {
    const mentah = sessionStorage.getItem(KUNCI_GULIR_MUAT_ULANG);
    if (!mentah) return;
    sessionStorage.removeItem(KUNCI_GULIR_MUAT_ULANG);
    const { hash, y } = JSON.parse(mentah) as { hash: string; y: number };
    if (hash !== window.location.hash || !(y > 0)) return;
    for (const jeda of JEDA_PULIH_MS) setTimeout(() => window.scrollTo({ top: y }), jeda);
  } catch { /* tak ada posisi untuk dipulihkan */ }
}
