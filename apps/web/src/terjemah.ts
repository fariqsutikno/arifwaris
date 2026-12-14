// Terjemahan UI. `t(kunci)` (kunci = "halaman.id") membaca diksi terbit (portal → DB → snapshot/cache); bahasa 'ar' memakai teks Arab
// bila ada, selain itu Indonesia. `{nama}` = sisipan. Kunci yang tidak dikenal tampil apa adanya dan ditangkap tes diksi.
// Ganti bahasa memuat ulang halaman (Kepala.tsx), jadi `t` boleh dipakai di konstanta modul.

import { angkaArab } from '@waris/explain';
import { cariDiksi, teksEdukasiMentah } from './konten/sumber';
import { bacaBahasa } from './preferensi';

export const bahasaArab = (): boolean => bacaBahasa() === 'ar';

/** Angka Arab (٠١٢) bila bahasa Arab (keputusan 2026-09-26). */
export const angka = (teks: string): string => (bahasaArab() ? angkaArab(teks) : teks);

/** Isian dari keyboard Arab (٠١٢ atau ۰۱۲ Persia) → angka Latin, supaya parser angka tetap satu jalur (sumber di @waris/latihan). */
export { angkaLatin } from '@waris/latihan';

/** Panah "maju": di tampilan kanan-ke-kiri arahnya berbalik. */
export const panah = (): string => (bahasaArab() ? '←' : '→');
export const panahMundur = (): string => (bahasaArab() ? '→' : '←');

/** Nama produk = LabWaris (keputusan pemilik 2026-12-14, saran-web W-01); diksi lama masih memuat "Arif Waris"/"ArifLab"/"ARIF".
 *  Mode rahasia pra-peluncuran: env VITE_SAMARKAN_MEREK=1 → nama netral. */
export const merekDisamarkan = import.meta.env.VITE_SAMARKAN_MEREK === '1';
export const NAMA_APLIKASI = merekDisamarkan ? 'Kalkulator Waris' : 'LabWaris';
export const NAMA_LAB = 'Lab Hitung';

/** Penyaring semua teks tampil; case-sensitive supaya nama orang ("Arif Husnul Khuluq") tidak ikut terganti. */
export const samarkanMerek = (teks: string): string =>
  teks.replace(/Arif Waris/g, NAMA_APLIKASI).replace(/ArifLab/g, NAMA_LAB).replace(/\bARIF\b/g, NAMA_APLIKASI);

export function t(kunci: string, sisipan: Record<string, string | number | bigint> = {}): string {
  const diksi = cariDiksi(kunci);
  const arab = bahasaArab() ? diksi?.ar ?? undefined : undefined;
  const hasil = samarkanMerek(sisipkan(arab ?? diksi?.id ?? kunci, sisipan));
  return arab ? angkaArab(hasil) : hasil;
}

/** 'Almarhum(ah)' sebagai nama pengganti ditulis kapital di awal kalimat dan label, huruf kecil di tengah kalimat (kaidah baku: kata biasa, bukan nama diri). */
// Tanpa lookbehind: Safari iOS < 16.4 gagal mem-parse seluruh modul bila ada (KIN-001); karakter sebelumnya ditangkap lalu dipasang kembali.
const ALMARHUM_TENGAH_KALIMAT = /([\p{L}\p{N},)] )Almarhum(ah)?\b/gu;

export const sisipkan = (teks: string, sisipan: Record<string, string | number | bigint>): string =>
  teks.replace(/\{(\w+)\}/g, (utuh: string, nama: string) => (nama in sisipan ? String(sisipan[nama]) : utuh))
    .replace(ALMARHUM_TENGAH_KALIMAT, (kata: string, awal: string) => awal + kata.slice(awal.length).toLowerCase());

/** Teks edukasi (label ahli waris, wizard, tur, harta) dari konten teks_edukasi; aturan bahasanya sama dengan t(). */
export function teksEdukasi(slug: string): string {
  const isi = teksEdukasiMentah(slug);
  const arab = bahasaArab() ? isi?.ar : undefined;
  return samarkanMerek(arab ? angkaArab(arab) : isi?.id ?? slug);
}

