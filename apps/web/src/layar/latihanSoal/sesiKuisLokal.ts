// Sesi kuis di perangkat (spec 2026-12-13 §10.3): yang sudah selesai (untuk Riwayat dan layar hasil yang bisa dibuka lagi,
// tamu memakainya sepenuhnya; akun juga, sampai jawabannya terbaca dari server) dan yang tertunda (kartu Lanjutkan).

import type { SoalTampil } from '@waris/data';
import { kodeJawaban } from '../../jawabanKuis';
import { bacaMentah, simpanMentah } from '../../penyimpanan';

const KUNCI_SELESAI = 'arif-waris:sesi-kuis-selesai';
const KUNCI_TERTUNDA = 'arif-waris:sesi-kuis-tertunda';
/** Cukup untuk Riwayat sebulan lebih; yang lama dibuang supaya penyimpanan tidak membengkak. */
const SESI_SELESAI_MAKS = 50;

export type ModeKuisLokal = 'langsung' | 'akhir';
/** `pilihan` = kode pilihan (lihat jawabanKuis.ts). */
export interface JawabanKuisLokal { kode: string; pilihan: string | null }

export interface SesiKuisSelesai {
  id: string;
  paket: string;
  /** Tepat satu modul terkunci = kuis bab (dihitung tingkat); selain itu null. */
  modulTerkunci: number | null;
  mode: ModeKuisLokal;
  jumlah: number;
  benar: number;
  selesai: number;
  jawaban: JawabanKuisLokal[];
  /** Ujian rahasia: tanpa jawaban per soal, hanya pelajaran yang perlu diulang. */
  pelajaranUlang?: string[];
}

export interface SesiKuisTertunda {
  /** Id sesi di server; Lanjutkan meneruskan sesi yang sama. */
  idSesi: string;
  paket: string;
  modulTerkunci: number | null;
  mode: ModeKuisLokal;
  /** Urutan soal sesi ini, supaya Lanjutkan memuat soal yang sama. */
  kodeSoal: string[];
  /** Ujian rahasia: soalnya tidak ada di aplikasi, jadi disimpan apa adanya dari server (tanpa kunci). */
  soalTampil?: SoalTampil[];
  /** Kode pilihan tiap soal, sejajar dengan kodeSoal. */
  pilihan: Array<string | null>;
  posisi: number;
  diubahPada: number;
  /** Mode ujian: tenggat (epoch ms), supaya waktu tidak mulai lagi saat dilanjutkan atau dimuat ulang. */
  batasPada?: number;
  kaliTambah?: number;
  /** Mode 'akhir': tanpa isian = tryout. */
  sifat?: 'tryout' | 'ujian';
  /** Sesi yang dijaga server; kode soal yang drafnya belum sampai; pelanggaran yang sudah tercatat. */
  akun?: boolean;
  belumTerkirim?: string[];
  pelanggaran?: number;
}

function bacaDaftar<T>(kunci: string): T[] {
  try {
    const nilai: unknown = JSON.parse(bacaMentah(kunci) ?? '[]');
    return Array.isArray(nilai) ? nilai as T[] : [];
  } catch {
    return [];
  }
}

/** Terbaru dulu. */
export const bacaSesiKuisSelesai = (): SesiKuisSelesai[] => bacaDaftar<SesiKuisSelesai>(KUNCI_SELESAI);

export function catatSesiKuisSelesai(sesi: SesiKuisSelesai): void {
  simpanMentah(KUNCI_SELESAI, JSON.stringify([sesi, ...bacaSesiKuisSelesai().filter(lama => lama.id !== sesi.id)].slice(0, SESI_SELESAI_MAKS)));
}

/** Sesi berwaktu lama yang hanya ada di perangkat tak punya pasangan di server: diabaikan. */
export const bacaSesiKuisTertunda = (): SesiKuisTertunda[] => bacaDaftar<SesiKuisTertunda>(KUNCI_TERTUNDA).filter(sesi => sesi.mode !== 'akhir' || sesi.akun);

/** Satu paket satu sesi tertunda: yang baru menggantikan yang lama. */
export function simpanSesiKuisTertunda(sesi: SesiKuisTertunda): void {
  simpanMentah(KUNCI_TERTUNDA, JSON.stringify([sesi, ...bacaSesiKuisTertunda().filter(lama => lama.paket !== sesi.paket)]));
}

export function hapusSesiKuisTertunda(paket: string): void {
  simpanMentah(KUNCI_TERTUNDA, JSON.stringify(bacaSesiKuisTertunda().filter(sesi => sesi.paket !== paket)));
}

/** Sekali jalan saat muat (main.tsx): nomor pilihan dari versi lama diganti kode. */
export function migrasiJawabanSesiKuis(): void {
  const selesai = bacaSesiKuisSelesai();
  if (selesai.length) simpanMentah(KUNCI_SELESAI, JSON.stringify(selesai.map(sesi => ({
    ...sesi, jawaban: sesi.jawaban.map(isi => ({ kode: isi.kode, pilihan: kodeJawaban(isi.kode, isi.pilihan) })),
  }))));
  const tertunda = bacaSesiKuisTertunda();
  if (tertunda.length) simpanMentah(KUNCI_TERTUNDA, JSON.stringify(tertunda.map(sesi => ({
    ...sesi, pilihan: sesi.pilihan.map((isi, urutan) => kodeJawaban(sesi.kodeSoal[urutan]!, isi)),
  }))));
}
