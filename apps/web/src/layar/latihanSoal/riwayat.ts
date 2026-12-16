// Riwayat soal hitung + kuis (spec 2026-12-13 §8). Menerima: jejak perangkat (progres, predikat, isian, sesi kuis selesai).
// Memutuskan: satu daftar bercampur terbaru dulu, hasil tiap soal, penanda rekor, dan saringan jenis/hasil/bab. Murni, tanpa I/O.
// Akun memasok baris dari server dengan bentuk yang sama (`BarisRiwayat`).

import type { Tingkat } from '@waris/content';
import { ringkasWaktu, type PredikatSoal } from '@waris/latihan';

/** `belum` = ada isian, belum benar dan belum dibuka. */
export type HasilRiwayat = PredikatSoal | 'belum';

export interface BarisHitung {
  jenis: 'hitung';
  kode: string;
  modul: readonly number[];
  tingkat: Tingkat;
  hasil: HasilRiwayat;
  /** Detik aktif; soal belum selesai = waktu berjalan sejauh ini. */
  detik: number | null;
  waktu: number;
  rekor: boolean;
}
export interface BarisKuis { jenis: 'kuis'; id: string; paket: string; modul: number | null; jumlah: number; persen: number; waktu: number }
export type BarisRiwayat = BarisHitung | BarisKuis;

export interface MasukanRiwayat {
  progres: Record<string, { benar: boolean; diubahPada: string }>;
  predikat: Record<string, PredikatSoal | undefined>;
  isian: Record<string, { diubahPada: number; terisi: number; detikAktif?: number }>;
  sesiKuis: ReadonlyArray<{ id: string; paket: string; modulTerkunci: number | null; jumlah: number; benar: number; selesai: number }>;
  infoSoal: (kode: string) => { modul: readonly number[]; tingkat: Tingkat } | null;
  /** Detik aktif soal yang selesai, bila diketahui. */
  detik: Record<string, number | undefined>;
}

export function susunRiwayat(masukan: MasukanRiwayat): BarisRiwayat[] {
  const hitung: BarisHitung[] = [];
  for (const [kode, progres] of Object.entries(masukan.progres)) {
    const info = masukan.infoSoal(kode);
    // USULAN spec 2026-12-13 §2.4: catatan lama tanpa predikat dianggap `dibuka`.
    if (info) hitung.push({ jenis: 'hitung', kode, ...info, hasil: masukan.predikat[kode] ?? 'dibuka', detik: masukan.detik[kode] ?? null, waktu: Date.parse(progres.diubahPada) || 0, rekor: false });
  }
  for (const [kode, isian] of Object.entries(masukan.isian)) {
    const info = masukan.infoSoal(kode);
    if (info && !masukan.progres[kode] && isian.terisi > 0) hitung.push({ jenis: 'hitung', kode, ...info, hasil: 'belum', detik: isian.detikAktif ?? null, waktu: isian.diubahPada, rekor: false });
  }
  const berwaktu = hitung.filter(baris => baris.hasil === 'mandiri').map(baris => ({ modul: baris.modul, tingkat: baris.tingkat, predikat: 'mandiri' as const, detikAktif: baris.detik, selesaiPada: new Date(baris.waktu).toISOString() }));
  for (const baris of hitung) {
    baris.rekor = baris.hasil === 'mandiri' && baris.detik !== null
      && baris.modul.some(modul => ringkasWaktu(berwaktu, modul, baris.tingkat)?.rekor === baris.detik);
  }
  const kuis: BarisKuis[] = masukan.sesiKuis.map(sesi => ({
    jenis: 'kuis', id: sesi.id, paket: sesi.paket, modul: sesi.modulTerkunci, jumlah: sesi.jumlah,
    persen: sesi.jumlah > 0 ? Math.floor((sesi.benar * 100) / sesi.jumlah) : 0, waktu: sesi.selesai,
  }));
  return [...hitung, ...kuis].sort((a, b) => b.waktu - a.waktu);
}

export interface SaringanRiwayat { jenis: 'semua' | 'hitung' | 'kuis'; hasil: 'semua' | 'jawaban' | 'petunjuk' | 'belum'; bab: number | null }
export const SARINGAN_AWAL: SaringanRiwayat = { jenis: 'semua', hasil: 'semua', bab: null };

const HASIL_DARI_SARINGAN: Record<Exclude<SaringanRiwayat['hasil'], 'semua'>, HasilRiwayat> = { jawaban: 'dibuka', petunjuk: 'petunjuk', belum: 'belum' };

/** Memilih hasil memaksa jenis = hitung (kuis tak punya predikat soal hitung). */
export function saringRiwayat(baris: readonly BarisRiwayat[], saringan: SaringanRiwayat): BarisRiwayat[] {
  return baris.filter(item => {
    if (saringan.jenis !== 'semua' && item.jenis !== saringan.jenis) return false;
    if (saringan.hasil !== 'semua' && (item.jenis !== 'hitung' || item.hasil !== HASIL_DARI_SARINGAN[saringan.hasil])) return false;
    if (saringan.bab !== null && !(item.jenis === 'hitung' ? item.modul.includes(saringan.bab) : item.modul === saringan.bab)) return false;
    return true;
  });
}
