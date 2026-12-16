// Catatan satu bab (spec 2026-12-13 §7): tabel soal hitung per tingkat (dicoba, tanpa petunjuk, rekor, rata-rata) dan titik hasil
// "n soal terakhir". Tamu: dari baris riwayat perangkat. Akun: dari rekap server (hitungan lengkap, bukan hanya halaman riwayat
// yang termuat). Murni, tanpa I/O.

import type { Tingkat } from '@waris/content';
import type { RekapLatihanServer } from '@waris/data';
import { ringkasWaktu, type WaktuBab } from '@waris/latihan';
import type { BarisHitung, BarisRiwayat, HasilRiwayat } from './riwayat';

export const URUTAN_TINGKAT: readonly Tingkat[] = ['dasar', 'menengah', 'sulit'];
/** Mockup `SOAL_TERAKHIR_DILIHAT`. */
const SOAL_TERAKHIR_DILIHAT = 5;

export interface CatatanTingkat { tingkat: Tingkat; dicoba: number; mandiri: number; waktu: WaktuBab | null }

const hitungBab = (modul: number, baris: readonly BarisRiwayat[]): BarisHitung[] =>
  baris.filter((item): item is BarisHitung => item.jenis === 'hitung' && item.modul.includes(modul));

export function catatanBab(modul: number, baris: readonly BarisRiwayat[], server: RekapLatihanServer | null): { hitung: CatatanTingkat[] } {
  if (server) {
    const bab = server.perModul.find(isi => isi.modul === modul);
    return {
      hitung: URUTAN_TINGKAT.map(tingkat => {
        const rekor = server.rekor.find(isi => isi.modul === modul && isi.tingkat === tingkat);
        return { tingkat, dicoba: bab?.dicoba[tingkat] ?? 0, mandiri: bab?.mandiri[tingkat] ?? 0, waktu: rekor ? { rekor: rekor.rekor, rata: rekor.rata, dari: rekor.dari } : null };
      }),
    };
  }
  const bab = hitungBab(modul, baris);
  const berwaktu = bab.map(item => ({ modul: item.modul, tingkat: item.tingkat, predikat: item.hasil === 'belum' ? null : item.hasil, detikAktif: item.detik, selesaiPada: new Date(item.waktu).toISOString() }));
  return {
    hitung: URUTAN_TINGKAT.map(tingkat => ({
      tingkat,
      dicoba: bab.filter(item => item.tingkat === tingkat && item.hasil !== 'belum').length,
      mandiri: bab.filter(item => item.tingkat === tingkat && item.hasil === 'mandiri').length,
      waktu: ringkasWaktu(berwaktu, modul, tingkat),
    })),
  };
}

/** Hasil (lama → baru) dari paling banyak 5 soal selesai terakhir di bab ini. */
export function soalTerakhirBab(modul: number, baris: readonly BarisRiwayat[]): { hasil: Array<Exclude<HasilRiwayat, 'belum'>>; tanpaPetunjuk: number } {
  const hasil = hitungBab(modul, baris).filter(item => item.hasil !== 'belum').sort((a, b) => b.waktu - a.waktu)
    .slice(0, SOAL_TERAKHIR_DILIHAT).reverse().map(item => item.hasil as Exclude<HasilRiwayat, 'belum'>);
  return { hasil, tanpaPetunjuk: hasil.filter(isi => isi === 'mandiri').length };
}
