// Pohon elemen 1200x630 untuk @vercel/og (objek biasa, tanpa JSX). Meniru kartu Bagikan (spec 9.4): nama, peran, peta 15 bab berwarna,
// bab Mahir ke atas, soal hitung selesai. XP tidak ada: profil_publik tidak mengirimnya (9.5). Tak ada foto: URL luar belum tentu terambil bot.
import { JUMLAH_MODUL } from '@waris/content';
import { teks } from './teks';

// Salinan WARNA_TINGKAT (apps/web/src/layar/profil/BagianPenguasaan.tsx); berkas itu bergantung React sehingga tak diimpor.
const WARNA_TINGKAT = ['#c8d2c6', '#e0b25c', '#a7d5b9', '#4fa877', '#1b5e3d'] as const;
const LATAR = '#f6f4ec'; const TEKS = '#1c2b22'; const TEKS_REDUP = '#5b6b60';
export const UKURAN_KARTU = { width: 1200, height: 630 } as const;

export interface IsiKartu { nama: string; peran: string; tingkatPerBab: number[]; babMahir: number; soalSelesai: number }
type Elemen = { type: string; props: { style?: Record<string, string | number>; children?: unknown } };
const el = (type: string, style: Record<string, string | number>, children?: unknown): Elemen => ({ type, props: { style: { display: 'flex', ...style }, children } });

const angka = (nilai: number, label: string): Elemen =>
  el('div', { flexDirection: 'column', marginRight: 64 }, [el('div', { fontSize: 72, fontWeight: 700, color: TEKS }, String(nilai)), el('div', { fontSize: 28, color: TEKS_REDUP }, label)]);

export function pohonKartu(isi: IsiKartu): Elemen {
  return el('div', { width: '100%', height: '100%', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: LATAR, color: TEKS }, [
    el('div', { flexDirection: 'column' }, [
      el('div', { fontSize: 76, fontWeight: 700 }, isi.nama),
      ...(isi.peran ? [el('div', { fontSize: 34, color: TEKS_REDUP, marginTop: 8 }, isi.peran)] : []),
    ]),
    el('div', { flexWrap: 'wrap' }, isi.tingkatPerBab.slice(0, JUMLAH_MODUL).map(tingkat =>
      el('div', { width: 64, height: 64, borderRadius: 12, marginRight: 14, marginBottom: 14, background: WARNA_TINGKAT[tingkat] ?? WARNA_TINGKAT[0] }))),
    el('div', { justifyContent: 'space-between', alignItems: 'flex-end' }, [
      el('div', {}, [angka(isi.babMahir, teks('profil.og_kartu_mahir')), angka(isi.soalSelesai, teks('profil.og_kartu_soal'))]),
      el('div', { fontSize: 36, fontWeight: 700, color: WARNA_TINGKAT[4] }, teks('profil.og_umum_judul')),
    ]),
  ]);
}
