// Mode uji (saran reviewer W-05): tim membuka situs dengan ?uji=1 untuk validasi ahli dan uji pengguna. Isinya: AMIN mati,
// streak/XP disembunyikan (CSS `html[data-uji]`), dan ada tautan "Hapus semua data di perangkat ini" di Beranda supaya kasus
// peserta sebelumnya tidak terlihat peserta berikutnya; tur layar juga tidak muncul. Berlaku per tab (sessionStorage), jadi peserta biasa tidak terpengaruh.
const KUNCI_MODE_UJI = 'labwaris.uji';

export function modeUji(): boolean {
  try { return sessionStorage.getItem(KUNCI_MODE_UJI) === '1'; } catch { return false; }
}

/** Dipanggil sekali saat aplikasi mulai. */
export function mulaiModeUji(): void {
  try {
    if (new URLSearchParams(location.search).get('uji') === '1') sessionStorage.setItem(KUNCI_MODE_UJI, '1');
  } catch { /* penyimpanan diblokir: mode uji tidak aktif */ }
  document.documentElement.toggleAttribute('data-uji', modeUji());
}

/** Kasus, riwayat, dan preferensi tersimpan di localStorage; cache konten (IndexedDB) bukan data peserta dan dibiarkan. */
export function hapusDataPerangkat(): void {
  try { localStorage.clear(); } catch { /* tidak ada yang bisa dihapus */ }
  location.reload();
}
