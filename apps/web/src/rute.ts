// Rute halaman berbasis `location.hash` supaya halaman belajar bisa dibagikan lewat URL (`#/belajar/1-1-apa-itu-faraidh`,
// `#/glosarium/ashabah`, `#/rujukan/R09-4`).
// `#/` (atau hash tak dikenal) = Beranda; `#/hitung` = awal kalkulator. Kasus yang sedang dikerjakan punya id sendiri di URL
// (`#/hitung/<id>` = hasil, `/langkah/3` = wizard langkah 3, `/cerita`), jadi muat ulang kembali ke halaman itu.
// Soal hitung: `#/latihan/soal/<kode>` (soal tidak masuk riwayat, jadi tidak punya id kasus).
// Contoh jadi dari materi: `#/lab/contoh/<slug>/<indeksBlok>`.
// Segmen ekstra pada `/langkah/3/<n>` (URL lama dari alur Babak) diabaikan.

import { JUMLAH_MODUL } from '@waris/content';
import { startTransition, useEffect, useState } from 'react';
import { semuaLayarSiap } from './layar/malas';

export type Rute =
  | { halaman: 'beranda' }
  | { halaman: 'kalkulator'; kasus?: PosisiKasus; soal?: string }
  | { halaman: 'belajar' }
  | { halaman: 'contoh'; slug: string; /** -1 = bukan bilangan bulat tak negatif (alamat ketikan). */ indeks: number }
  | { halaman: 'materi'; slug: string }
  /** utama = daftar bab; kuis = sesi paket `paket`; bab = halaman bab 1..15 (T3); riwayat (T3). */
  | { halaman: 'latihan'; layar: 'utama' | 'riwayat' | 'bab' | 'kuis' | 'hasil-kuis' | 'ujian'; bab?: number; paket?: string; /** hasil-kuis: id sesi yang dibuka dari Riwayat. */ sesiId?: string; /** Kuis: teruskan sesi tertunda. */ lanjut?: boolean }
  | { halaman: 'faq'; id?: string }
  | { halaman: 'tanya-jawab'; slug?: string }
  | { halaman: 'riwayat' }
  | { halaman: 'peringkat' }
  | { halaman: 'profil' }
  | { halaman: 'pengaturan' }
  /** Profil orang lain, dibuka lewat `/@nama` (dipindah ke `#/@nama`). */
  | { halaman: 'profil-publik'; nama: string }
  | { halaman: 'amin' }
  | { halaman: 'tentang' }
  | { halaman: 'privasi' }
  | { halaman: 'syarat' }
  | { halaman: 'dibagikan'; slug: string }
  | { halaman: 'glosarium'; id?: string }
  | { halaman: 'rujukan'; kode?: string; kategori?: string; kitab?: string };

/** Posisi kasus di Hitung: id entri riwayat + layar (wizard membawa langkah). */
export interface PosisiKasus { id: string; layar: 'hasil' | 'cerita' | 'wizard'; langkah?: number }

/** Hash bisa diketik/ditempel siapa saja; `%` salah format (mis. `%E0`) jangan melempar, cukup dipakai apa adanya (tak akan cocok dengan apa pun). */
const dekodeSegmen = (segmen: string): string => {
  try { return decodeURIComponent(segmen); } catch { return segmen; }
};

/** `riwayat?bab=3` → bab 3 (di luar 1..JUMLAH_MODUL diabaikan). */
function babDariQuery(parameter: string): { bab?: number } {
  const bab = Number(new URLSearchParams(parameter.split('?')[1] ?? '').get('bab'));
  return Number.isInteger(bab) && bab >= 1 && bab <= JUMLAH_MODUL ? { bab } : {};
}

export function bacaRute(hash: string): Rute {
  const segmen = hash.replace(/^#\/?/, '').split('/').map(dekodeSegmen);
  const [halaman, parameter, bagian, langkah] = segmen;
  if (halaman === 'hitung') {
    if (!parameter) return { halaman: 'kalkulator' };
    if (bagian === 'cerita') return { halaman: 'kalkulator', kasus: { id: parameter, layar: 'cerita' } };
    if (bagian === 'langkah' && Number.isInteger(Number(langkah))) {
      return { halaman: 'kalkulator', kasus: { id: parameter, layar: 'wizard', langkah: Number(langkah) } };
    }
    return { halaman: 'kalkulator', kasus: { id: parameter, layar: 'hasil' } };
  }
  if (halaman === 'lab' && parameter === 'contoh' && bagian) {
    const indeks = /^\d+$/.test(langkah ?? '') ? Number(langkah) : -1;
    return { halaman: 'contoh', slug: bagian, indeks };
  }
  if (halaman === 'belajar') return parameter ? { halaman: 'materi', slug: parameter } : { halaman };
  if (halaman === 'latihan') {
    // Soal hitung punya alamat sendiri; ia dikerjakan di kalkulator, jadi rutenya tetap 'kalkulator'. Kode tak dikenal ditangani Aplikasi.
    if (parameter === 'soal' && bagian) return { halaman: 'kalkulator', soal: bagian };
    // `#/latihan/kuis` (daftar kuis lama) dialihkan ke Latihan; hanya sesi paket yang punya layar sendiri.
    if (parameter === 'kuis' && bagian === 'hasil' && langkah) return { halaman, layar: 'hasil-kuis', sesiId: langkah };
    if (parameter === 'kuis' && bagian) return { halaman, layar: 'kuis', paket: bagian, ...(langkah === 'lanjut' ? { lanjut: true } : {}) };
    if (parameter === 'ujian') return { halaman, layar: 'ujian' };
    if (parameter === 'riwayat' || parameter?.startsWith('riwayat?')) return { halaman, layar: 'riwayat', ...babDariQuery(parameter) };
    // USULAN spec 2026-12-13 §3: nomor bab di luar 1..JUMLAH_MODUL kembali ke Latihan.
    if (parameter === 'bab' && /^\d+$/.test(bagian ?? '') && Number(bagian) >= 1 && Number(bagian) <= JUMLAH_MODUL) return { halaman, layar: 'bab', bab: Number(bagian) };
    return { halaman, layar: 'utama' };
  }
  if (halaman?.startsWith('@') && halaman.length > 1) return { halaman: 'profil-publik', nama: halaman.slice(1) };
  if (halaman === 'k' && parameter) return { halaman: 'dibagikan', slug: parameter };
  if (halaman === 'riwayat' || halaman === 'peringkat' || halaman === 'profil' || halaman === 'pengaturan' || halaman === 'amin' || halaman === 'tentang' || halaman === 'privasi' || halaman === 'syarat') return { halaman };
  // Alamat halaman Cakupan lama (saran reviewer D-02): isinya kini bagian dari Tentang.
  if (halaman === 'cakupan') return { halaman: 'tentang' };
  if (halaman === 'faq') return parameter ? { halaman, id: parameter } : { halaman };
  if (halaman === 'tanya-jawab') return parameter ? { halaman, slug: parameter } : { halaman };
  if (halaman === 'glosarium') return parameter ? { halaman, id: parameter } : { halaman };
  if (halaman === 'rujukan') {
    if (!parameter) return { halaman };
    if (/^R\d{2}-\d+$/.test(parameter)) return { halaman, kode: parameter };
    const kitab = bagian;
    return kitab ? { halaman, kategori: parameter, kitab } : { halaman, kategori: parameter };
  }
  return { halaman: 'beranda' };
}

export const tautanBelajar = (slug?: string) => `#/belajar${slug ? `/${encodeURIComponent(slug)}` : ''}`;
/** Contoh jadi dari blok kasus materi: `#/lab/contoh/<slug pelajaran>/<indeks blok>`; kasusnya dibaca dari konten, bukan dari URL. */
export const tautanContoh = (slug: string, indeksBlok: number) => `#/lab/contoh/${encodeURIComponent(slug)}/${indeksBlok}`;
/** Tanpa paket = daftar Latihan (daftar kuis lama sudah dilebur ke sana); dengan paket = sesi kuis. */
export const tautanLatihan = (tab: 'hitung' | 'kuis' = 'hitung', paket?: string) =>
  (tab === 'kuis' && paket ? `#/latihan/kuis/${encodeURIComponent(paket)}` : '#/latihan');
/** Ujian soal hitung yang tersimpan di perangkat ini (satu pada satu waktu). */
export const tautanUjian = () => '#/latihan/ujian';
export const tautanBabLatihan = (bab: number) => `#/latihan/bab/${bab}`;
/** Hasil satu sesi kuis (skor dan pembahasan tiap soal), dibuka dari Riwayat. */
export const tautanHasilKuis = (idSesi: string) => `#/latihan/kuis/hasil/${encodeURIComponent(idSesi)}`;
export const tautanRiwayatLatihan = (bab?: number) => `#/latihan/riwayat${bab ? `?bab=${bab}` : ''}`;
/** Teruskan sesi kuis yang tertunda di paket ini. */
export const tautanLanjutKuis = (paket: string) => `#/latihan/kuis/${encodeURIComponent(paket)}/lanjut`;
/** Kasus yang dibagikan: `#/k/<slug>`; slug = huruf kecil, angka, strip (sama dengan check di tabel kasus_dibagikan). */
export const SLUG_BAGIKAN = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;
/** Akses "tautan" hanya dijaga slug, jadi wajib acak 16 karakter (sama dengan check slug_tautan_acak di tabel). */
export const SLUG_BAGIKAN_TAUTAN = /^[a-z0-9]{16}$/;
export const tautanBagikan = (slug: string) => `#/k/${encodeURIComponent(slug)}`;
export const alamatBagikan = (slug: string) => `${window.location.origin}${window.location.pathname}${tautanBagikan(slug)}`;
/** Soal hitung yang sedang dikerjakan: `#/latihan/soal/<kode>` (muat ulang membuka soal yang sama). */
export const tautanSoal = (kode: string) => `#/latihan/soal/${encodeURIComponent(kode)}`;
export const tautanRiwayat = () => '#/riwayat';
export const tautanPeringkat = () => '#/peringkat';
export const tautanProfil = () => '#/profil';
export const tautanPengaturan = () => '#/pengaturan';
/** Alamat `/@nama` hanya pintu masuk (rewrite ke index.html); aplikasi membaca hash, jadi dipindahkan sebelum render. */
export function alihkanAlamatProfil(lokasi: { pathname: string }, riwayat: { replaceState: (data: null, judul: string, alamat: string) => void }): void {
  const cocok = /^\/@([^/]+)\/?$/.exec(lokasi.pathname);
  if (cocok) riwayat.replaceState(null, '', `/#/@${cocok[1]}`);
}
/** Percakapan lama: tetap terbuka saat AMIN dimatikan, supaya pemiliknya bisa membaca dan menghapusnya. */
export const tautanAmin = () => '#/amin';
export const tautanTentang = () => '#/tentang';
export const tautanPrivasi = () => '#/privasi';
export const tautanSyarat = () => '#/syarat';
export const tautanFaq = (id?: string) => `#/faq${id ? `/${encodeURIComponent(id)}` : ''}`;
export const tautanTanyaJawab = (slug?: string) => `#/tanya-jawab${slug ? `/${encodeURIComponent(slug)}` : ''}`;
export const tautanGlosarium = (id?: string) => `#/glosarium${id ? `/${encodeURIComponent(id)}` : ''}`;
export const tautanRujukan = (kode?: string) => `#/rujukan${kode ? `/${encodeURIComponent(kode)}` : ''}`;
export const TAUTAN_BERANDA = '#/';
export const TAUTAN_KALKULATOR = '#/hitung';

/** Tautan posisi kasus; tanpa kasus atau di layar awal = `#/hitung`. */
export function tautanKasus(id: string, keadaan: { layar: string; langkah: number; ada: boolean }): string {
  if (!keadaan.ada || keadaan.layar === 'awal') return TAUTAN_KALKULATOR;
  const dasar = `${TAUTAN_KALKULATOR}/${encodeURIComponent(id)}`;
  if (keadaan.layar === 'wizard') return `${dasar}/langkah/${keadaan.langkah}`;
  return keadaan.layar === 'cerita' ? `${dasar}/cerita` : dasar;
}

/** Halaman induk untuk tombol Kembali: selalu naik satu tingkat, bukan ke halaman yang terakhir dibuka. */
export function tautanInduk(rute: Rute): string {
  switch (rute.halaman) {
    case 'contoh': return tautanBelajar(rute.slug);
    case 'materi': case 'faq': case 'glosarium': return tautanBelajar();
    case 'tanya-jawab': return rute.slug ? tautanTanyaJawab() : tautanBelajar();
    case 'riwayat': return TAUTAN_KALKULATOR;
    case 'pengaturan': return tautanProfil();
    case 'rujukan': return rute.kode || rute.kitab !== undefined ? tautanRujukan(rute.kitab !== undefined ? 'kitab' : undefined) : tautanBelajar();
    case 'latihan': return rute.layar === 'utama' ? tautanBelajar() : tautanLatihan();
    default: return TAUTAN_BERANDA;
  }
}

export function useRute(): Rute {
  const [rute, setRute] = useState(() => bacaRute(window.location.hash));
  useEffect(() => {
    // Pindah halaman mulai dari atas, seperti tautan biasa; Glosarium menggulir sendiri ke istilah yang dituju.
    const saatBerubah = () => {
      window.scrollTo(0, 0);
      const pindah = () => setRute(bacaRute(window.location.hash));
      // Berkas layar tujuan mungkin belum selesai dimuat: transisi menahan layar lama, bukan menampilkan layar kosong.
      if (semuaLayarSiap()) pindah(); else startTransition(pindah);
    };
    window.addEventListener('hashchange', saatBerubah);
    return () => window.removeEventListener('hashchange', saatBerubah);
  }, []);
  return rute;
}
