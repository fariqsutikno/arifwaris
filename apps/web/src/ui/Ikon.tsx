// Ikon garis milik Arif Waris: satu gaya dengan ikon yang sudah ada di layar hasil (stroke 2.2, ujung bulat,
// 24×24). Dipakai sebagai penanda jenis (pelajaran, soal, kuis, rujukan), bukan hiasan; selalu disertai label teks.

const JALUR = {
  pelajaran: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" /><path d="M9 8h7M9 12h5" /></>,
  hitung: <><rect x="4" y="2" width="16" height="20" rx="3" /><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3M8 18h4" /></>,
  kuis: <><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.8 2.8L16.5 9" /></>,
  acak: <><path d="M3 7h3.5c2 0 3.2 1 4.3 2.7l2.4 4.6c1.1 1.7 2.3 2.7 4.3 2.7H21" /><path d="M3 17h3.5c1.5 0 2.5-.6 3.4-1.6M13.6 8.6C14.5 7.6 15.5 7 17 7h4" /><path d="M18 4l3 3-3 3M18 14l3 3-3 3" /></>,
  tanya: <><path d="M4 5h16v11H9l-5 4z" /><path d="M9.5 9a2.5 2.5 0 1 1 3.3 2.4c-.5.2-.8.6-.8 1.1M12 14h.01" /></>,
  glosarium: <><path d="M5 3h11l3 3v15H5z" /><path d="M9 15l3-7 3 7M10 13h4" /></>,
  rujukan: <><path d="M7 3h11a2 2 0 0 1 2 2v2h-4" /><path d="M16 7v12a2 2 0 0 1-4 0v-1H4v1a2 2 0 0 0 2 2h10" /><path d="M7 3a2 2 0 0 0-2 2v13M9 8h3M9 12h3" /></>,
  rumah: <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" /></>,
  segarkan: <><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8" /><path d="M21 3v5h-5" /></>,
  riwayat: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></>,
  keluar: <><path d="M14 4h5v16h-5" /><path d="M10 8l-4 4 4 4M6 12h10" /></>,
  unduh: <><path d="M12 4v11M7 10l5 5 5-5" /><path d="M4 19h16" /></>,
  berkas: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 13h6M9 17h6" /></>,
  gambar: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>,
  benar: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  salah: <path d="M6 6l12 12M18 6L6 18" />,
  simpan: <path d="M6 4h12v16l-6-4-6 4z" />,
  pensil: <><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></>,
  daftar: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6h.01M4 12h.01M4 18h.01" /></>,
  sampah: <><path d="M4 7h16M9 7V4h6v3" /><path d="M6 7l1 13h10l1-13M10 11v6M14 11v6" /></>,
  tambah: <path d="M12 5v14M5 12h14" />,
  kembali: <path d="M15 5l-7 7 7 7" />,
  bagikan: <><path d="M12 15V3M7 8l5-5 5 5" /><path d="M5 12v8h14v-8" /></>,
  buka: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v6H4V6h6" /></>,
  kunci: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  zoomMasuk: <><circle cx="11" cy="11" r="7.5" /><path d="M21 21l-4.6-4.6M11 8v6M8 11h6" /></>,
  zoomKeluar: <><circle cx="11" cy="11" r="7.5" /><path d="M21 21l-4.6-4.6M8 11h6" /></>,
  perbesar: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  fokus: <><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3" /><circle cx="12" cy="12" r="3.5" /><path d="M12 12h.01" /></>,
  putar: <path d="M7 4.5v15l12-7.5z" />,
  jeda: <path d="M8 5v14M16 5v14" />,
  profil: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" /></>,
  peringkat: <><path d="M8 21h8M12 17v4" /><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3" /></>,
  lonceng: <><path d="M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15z" /><path d="M10 21a2 2 0 0 0 4 0" /></>,
  api: <path d="M12 3c.9 3.4 5 5.4 5 10a5 5 0 0 1-10 0c0-2 1-3.3 2.2-4.4.3 1.3 1 2.1 2 2.4C10.8 8.6 11.4 6 12 3z" />,
  suara: <><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" /></>,
  salin: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h8" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  mata: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  bawah: <path d="M6 9l6 6 6-6" />,
  naik: <path d="M12 19V5M6 11l6-6 6 6" />,
  turun: <path d="M12 5v14M6 13l6 6 6-6" />,
  tetap: <path d="M5 12h14" />,
  kanan: <path d="M9 6l6 6-6 6" />,
  lainnya: <><circle cx="5" cy="12" r="1.3" /><circle cx="12" cy="12" r="1.3" /><circle cx="19" cy="12" r="1.3" /></>,
  kirim: <path d="M4 12l16-8-6 16-3-6z" />,
  tautan: <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />,
  suka: <path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7" />,
  taksuka: <path d="M7 13V4H4v9zM7 13l4 7a2 2 0 0 0 3-2l-1-4h5a2 2 0 0 0 2-2.3l-1.2-6A2 2 0 0 0 16.8 4H7" />,
  timbang: <><path d="M12 4v16M7 20h10M5 8h14" /><path d="M5 8l-3 6a3 3 0 0 0 6 0zM19 8l-3 6a3 3 0 0 0 6 0z" /></>,
  koin: <><circle cx="12" cy="12" r="8" /><path d="M12 8v8M9.5 10.5h5" /></>,
  larang: <><circle cx="12" cy="12" r="8" /><path d="M6.5 6.5l11 11" /></>,
  jam: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  // Ikon profil (mockup v2 `I`): target level, kalender, piala julukan, lampu tips, gembok pribadi, kompas publik, kilat rekor.
  target: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3.5" /></>,
  kalender: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></>,
  piala: <path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6" />,
  lampu: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" />,
  gembok: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  kompas: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>,
  kilat: <path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z" />,
  // Ikon cadangan lencana (mockup v2 `I`): dipakai KomponenLencana selama ilustrasi lencana belum ada.
  bendera: <path d="M6 21V4M6 4h11l-2 4 2 4H6" />,
  buku: <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5ZM4 19a2 2 0 0 1 2-2h13" />,
  pintu: <path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10" />,
  generasi: <><circle cx="12" cy="5" r="2.5" /><circle cx="6" cy="19" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="M12 7.5V14M6 16.5V14h12v2.5" /></>,
  koleksi: <><rect x="4" y="9" width="16" height="11" rx="2" /><path d="M7 6h10M9 3h6" /></>,
  bulan: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />,
  laptop: <><rect x="5" y="5" width="14" height="10" rx="1.5" /><path d="M3 19h18" /></>,
  ponsel: <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>,
  matahari: <path d="M7 17a5 5 0 0 1 10 0M3 20h18M12 6v3M5.5 10.5l2 2M18.5 10.5l-2 2" />,
} as const;

export type NamaIkon = keyof typeof JALUR;
export const jalurIkon = (nama: NamaIkon) => JALUR[nama];

export function Ikon({ nama, ukuran = 20 }: { nama: NamaIkon; ukuran?: number }) {
  return (
    <svg width={ukuran} height={ukuran} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="ikon">{JALUR[nama]}</svg>
  );
}

/** Api streak: ikon garis dua-nada jingga (kontur + inti), satu bahasa dengan ikon lain; bukan emoji (keputusan 2026-09-28). */
export function IkonApi({ ukuran = 18 }: { ukuran?: number }) {
  return (
    <svg width={ukuran} height={ukuran} viewBox="0 0 24 24" aria-hidden="true" className="ikon-api" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3c.9 3.4 5 5.4 5 10a5 5 0 0 1-10 0c0-2 1-3.3 2.2-4.4.3 1.3 1 2.1 2 2.4C10.8 8.6 11.4 6 12 3z" fill="#f2682a" fillOpacity=".18" stroke="#f2682a" strokeWidth="2" />
      <path d="M12 19a2.3 2.3 0 0 1-2.3-2.3c0-1.1.7-1.8 1.4-2.5.3.7.7 1 1.2 1.1.6-.5.9-1.2.9-2 .8.8 1.1 1.9 1.1 3.4A2.3 2.3 0 0 1 12 19z" fill="#f2682a" />
    </svg>
  );
}

/** Diksi streak lama di DB masih memuat emoji 🔥; ikonnya kini dari <IkonApi/>. */
export const tanpaEmojiApi = (teks: string): string => teks.replace(/🔥\s*/gu, '');
