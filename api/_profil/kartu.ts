// Murni: dari jawaban `profil_publik` (atau null) → meta Open Graph + data kartu gambar. Null = profil pribadi atau nama tak ada;
// dua keadaan itu SENGAJA tak terbedakan (spec 9.5), jadi meta umum tidak memuat nama yang diminta dan tidak punya gambar.
import { JUMLAH_MODUL } from '@waris/content';
import { teks } from './teks';

const TINGKAT_MAHIR = 3; // tingkat bab Mahir ke atas (spec 2.4)

/** Hanya kolom profil_publik yang dipakai kartu; semuanya sudah boleh dilihat pengunjung (spec 9.5). */
export interface ProfilKartu {
  namaLengkap: string | null; namaPengguna: string; peran: string | null; institusi: string | null;
  rekap: { perModul: Array<{ selesai: number }>; capaianBab: Array<{ modul: number; tingkat: number }> };
}
export interface MetaProfil { judul: string; deskripsi: string; gambar: string | null; url: string }

export const adalahBotPratinjau = (userAgent: string): boolean => POLA_BOT.test(userAgent);
// Sama dengan `has` di vercel.json (diuji cocok).
export const POLA_BOT = /whatsapp|facebookexternalhit|facebot|twitterbot|telegrambot|slackbot|linkedinbot|discordbot/i;

export function ringkasKartu(profil: ProfilKartu) {
  const tingkatPerBab = Array.from({ length: JUMLAH_MODUL }, (_, i) =>
    Math.max(0, ...profil.rekap.capaianBab.filter(c => c.modul === i + 1).map(c => c.tingkat)));
  return {
    tingkatPerBab,
    babMahir: tingkatPerBab.filter(tingkat => tingkat >= TINGKAT_MAHIR).length,
    soalSelesai: profil.rekap.perModul.reduce((jumlah, m) => jumlah + m.selesai, 0),
  };
}

export const namaTampil = (profil: ProfilKartu): string => profil.namaLengkap?.trim() || `@${profil.namaPengguna}`;

export function metaProfil(profil: ProfilKartu | null, domain: string): MetaProfil {
  if (!profil) return { judul: teks('profil.og_umum_judul'), deskripsi: teks('profil.og_umum_deskripsi'), gambar: null, url: domain };
  const { babMahir, soalSelesai } = ringkasKartu(profil);
  return {
    judul: teks('profil.og_judul', { nama: namaTampil(profil) }),
    deskripsi: teks('profil.og_deskripsi', { mahir: babMahir, jumlah: JUMLAH_MODUL, soal: soalSelesai }),
    gambar: `${domain}/api/profil-kartu?nama=${encodeURIComponent(profil.namaPengguna)}`,
    url: `${domain}/@${profil.namaPengguna}`,
  };
}

const escape = (isi: string): string => isi.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Halaman kecil untuk bot: hanya meta; manusia tidak pernah sampai sini (rewrite hanya untuk user-agent bot). */
export function htmlMeta(meta: MetaProfil): string {
  const butir = [
    ['og:type', 'website'], ['og:title', meta.judul], ['og:description', meta.deskripsi], ['og:url', meta.url],
    ...(meta.gambar ? [['og:image', meta.gambar], ['og:image:width', '1200'], ['og:image:height', '630']] : []),
    ['twitter:card', meta.gambar ? 'summary_large_image' : 'summary'], ['twitter:title', meta.judul], ['twitter:description', meta.deskripsi],
    ...(meta.gambar ? [['twitter:image', meta.gambar]] : []),
  ] as const;
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${escape(meta.judul)}</title>`
    + `<meta name="description" content="${escape(meta.deskripsi)}"><meta name="robots" content="noindex">`
    + butir.map(([nama, isi]) => `<meta property="${nama}" name="${nama}" content="${escape(isi)}">`).join('')
    + `</head><body></body></html>`;
}
