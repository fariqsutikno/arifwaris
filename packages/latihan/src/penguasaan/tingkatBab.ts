// Tingkat penguasaan per bab (spec 2026-12-13 §2.4): 0 Belum mulai · 1 Dicoba · 2 Paham · 3 Mahir · 4 Dikuasai.
// Menerima: rekap satu bab (jumlah soal hitung mandiri per tingkat, nilai kuis bab terbaik), dari server atau perangkat.
// Memutuskan: tingkat bab, syarat naik berikutnya, dan tingkat soal yang disarankan. Murni, tanpa I/O.
// Tingkat yang sudah dicapai tidak turun (P9): penyimpanannya (`capaian_bab`) urusan pemanggil, bukan fungsi ini.

import { TINGKAT_SOAL_HITUNG, type Tingkat } from '@waris/content';
import type { HasilSoal } from './tipe.js';

export type TingkatBab = 0 | 1 | 2 | 3 | 4;
export type NaikKe = 1 | 2 | 3 | 4;
const TINGKAT_TERTINGGI: TingkatBab = 4;

/** Angka syarat dari mockup v2 (spec 2.4); satu tempat. Kuis dalam persen nilai terbaik sesi kuis bab. */
export const ATURAN_TINGKAT_BAB = {
  mandiriDasarUntukPaham: 3,
  mandiriMenengahUntukMahir: 3,
  mandiriSulitUntukDikuasai: 2,
  kuisUntukPaham: 50,
  kuisUntukMahir: 70,
  kuisUntukDikuasai: 90,
} as const;
export type AturanTingkatBab = typeof ATURAN_TINGKAT_BAB;

export interface RekapBab {
  adaSoalHitung: boolean;
  /** Tingkat soal hitung yang benar-benar ada di bab ini, dari yang termudah; kosong bila tanpa soal hitung. */
  tingkatSoal: readonly Tingkat[];
  /** Dibaca dari ketersediaan kuis, bukan daftar bab tertulis (P1): kuis bab menyusul otomatis ikut berlaku. */
  adaKuis: boolean;
  /** Soal hitung selesai, apa pun predikatnya. */
  soalSelesai: number;
  mandiri: Readonly<Record<Tingkat, number>>;
  /** Sesi kuis dengan tepat satu bab terkunci (spec 2.4); kuis campuran tidak dihitung. */
  kuisDikerjakan: number;
  kuisTerbaik: number | null;
}

export type JenisSyarat = 'apaSaja' | 'kuisSekali' | 'soal' | 'nilaiKuis';
export interface Syarat { jenis: JenisSyarat; nilai: number; target: number; aksi: Tingkat | 'kuis' }
export const syaratTerpenuhi = (syarat: Syarat): boolean => syarat.nilai >= syarat.target;

export type KetersediaanBab = Pick<RekapBab, 'adaSoalHitung' | 'tingkatSoal' | 'adaKuis'>;
export const ketersediaanBab = (modul: number, adaKuis: boolean): KetersediaanBab => {
  const tingkatSoal = TINGKAT_SOAL_HITUNG[modul] ?? [];
  return { adaSoalHitung: tingkatSoal.length > 0, tingkatSoal, adaKuis };
};

const URUTAN_TINGKAT: readonly Tingkat[] = ['dasar', 'menengah', 'sulit'];
/** Tingkat yang diminta, atau penggantinya bila bab tidak memilikinya: yang lebih sulit dulu, lalu yang tersulit yang ada.
 *  Tanpa ini bab seperti munasakhat (tanpa Dasar) menyuruh mengerjakan soal yang tidak ada dan macet di Dicoba. */
export function tingkatSoalTerdekat(rekap: Pick<RekapBab, 'tingkatSoal'>, diminta: Tingkat): Tingkat {
  const lebihSulit = URUTAN_TINGKAT.slice(URUTAN_TINGKAT.indexOf(diminta)).find(tingkat => rekap.tingkatSoal.includes(tingkat));
  return lebihSulit ?? rekap.tingkatSoal.at(-1) ?? diminta;
}

const punyaLatihan = (rekap: RekapBab) => rekap.adaSoalHitung || rekap.adaKuis;

/** Syarat naik ke tingkat `ke`. Bab tanpa soal hitung dan tanpa kuis: kosong ("Belum ada latihan"). */
export function syaratNaik(rekap: RekapBab, ke: NaikKe, aturan: AturanTingkatBab = ATURAN_TINGKAT_BAB): Syarat[] {
  if (!punyaLatihan(rekap)) return [];
  const targetMandiri: Record<Tingkat, number> = {
    dasar: aturan.mandiriDasarUntukPaham, menengah: aturan.mandiriMenengahUntukMahir, sulit: aturan.mandiriSulitUntukDikuasai,
  };
  const nilaiKuis = rekap.kuisTerbaik ?? 0;
  const kuisNaik = (target: number): Syarat[] => (rekap.adaKuis ? [{ jenis: 'nilaiKuis', nilai: nilaiKuis, target, aksi: 'kuis' }] : []);
  // Bab yang tidak punya semua tingkat memakai tingkat yang sama untuk beberapa langkah; targetnya ditumpuk supaya soal yang sama
  // tidak meluluskan dua langkah sekaligus (jumlah totalnya tetap sama dengan bab lengkap).
  const soalNaik = (diminta: Tingkat): Syarat => {
    const tingkat = tingkatSoalTerdekat(rekap, diminta);
    const target = URUTAN_TINGKAT.slice(0, URUTAN_TINGKAT.indexOf(diminta) + 1)
      .filter(langkah => tingkatSoalTerdekat(rekap, langkah) === tingkat).reduce((jumlah, langkah) => jumlah + targetMandiri[langkah], 0);
    return { jenis: 'soal', nilai: rekap.mandiri[tingkat], target, aksi: tingkat };
  };
  if (!rekap.adaSoalHitung) {
    if (ke === 1) return [{ jenis: 'kuisSekali', nilai: rekap.kuisDikerjakan > 0 ? 1 : 0, target: 1, aksi: 'kuis' }];
    return kuisNaik([0, 0, aturan.kuisUntukPaham, aturan.kuisUntukMahir, aturan.kuisUntukDikuasai][ke]!);
  }
  if (ke === 1) return [{ jenis: 'apaSaja', nilai: rekap.soalSelesai > 0 || rekap.kuisDikerjakan > 0 ? 1 : 0, target: 1, aksi: tingkatSoalTerdekat(rekap, 'dasar') }];
  if (ke === 2) return [soalNaik('dasar')];
  if (ke === 3) return [soalNaik('menengah'), ...kuisNaik(aturan.kuisUntukMahir)];
  return [soalNaik('sulit'), ...kuisNaik(aturan.kuisUntukDikuasai)];
}

/** Naik bertingkat: tingkat k hanya tercapai bila semua syarat 1..k terpenuhi. */
export function tingkatBab(rekap: RekapBab, aturan: AturanTingkatBab = ATURAN_TINGKAT_BAB): TingkatBab {
  let tingkat: TingkatBab = 0;
  if (!punyaLatihan(rekap)) return tingkat;
  for (const ke of [1, 2, 3, 4] as const) {
    if (!syaratNaik(rekap, ke, aturan).every(syaratTerpenuhi)) break;
    tingkat = ke;
  }
  return tingkat;
}

/** Aksi pada syarat pertama yang belum terpenuhi; null bila bab tanpa latihan. Dikuasai tetap menyarankan Sulit. */
export function aksiDisarankan(rekap: RekapBab, aturan: AturanTingkatBab = ATURAN_TINGKAT_BAB): Tingkat | 'kuis' | null {
  if (!punyaLatihan(rekap)) return null;
  const tingkat = tingkatBab(rekap, aturan);
  if (tingkat === TINGKAT_TERTINGGI) return tingkatSoalTerdekat(rekap, 'sulit');
  return syaratNaik(rekap, (tingkat + 1) as NaikKe, aturan).find(syarat => !syaratTerpenuhi(syarat))?.aksi ?? null;
}

/** Tingkat soal hitung berikutnya (pilihan Otomatis). Syarat kuis: tingkat soal mengikuti tingkat bab. Null bila bab tanpa soal hitung. */
export function tingkatOtomatis(rekap: RekapBab, aturan: AturanTingkatBab = ATURAN_TINGKAT_BAB): Tingkat | null {
  if (!rekap.adaSoalHitung) return null;
  const aksi = aksiDisarankan(rekap, aturan);
  if (aksi === null) return null;
  if (aksi !== 'kuis') return aksi;
  const tingkat = tingkatBab(rekap, aturan);
  return tingkatSoalTerdekat(rekap, tingkat >= 3 ? 'sulit' : tingkat >= 2 ? 'menengah' : 'dasar');
}

export type HasilSoalRingkas = Pick<HasilSoal, 'modul' | 'tingkat' | 'predikat'>;
export interface HasilKuisSesi { modulTerkunci: number | null; persen: number }

/** Rekap satu modul dari daftar hasil soal dan sesi kuis (tamu: dari perangkat; server membuat padanannya di SQL `rekap_latihan`). */
export function rekapBabDari(
  modul: number, hasil: readonly HasilSoalRingkas[], kuis: readonly HasilKuisSesi[], ketersediaan: KetersediaanBab,
): RekapBab {
  const selesai = hasil.filter(soal => soal.predikat !== null && soal.modul.includes(modul));
  const kuisBab = kuis.filter(sesi => sesi.modulTerkunci === modul);
  const mandiriDi = (tingkat: Tingkat) => selesai.filter(soal => soal.predikat === 'mandiri' && soal.tingkat === tingkat).length;
  return {
    adaSoalHitung: ketersediaan.adaSoalHitung,
    tingkatSoal: ketersediaan.tingkatSoal,
    adaKuis: ketersediaan.adaKuis,
    soalSelesai: selesai.length,
    mandiri: { dasar: mandiriDi('dasar'), menengah: mandiriDi('menengah'), sulit: mandiriDi('sulit') },
    kuisDikerjakan: kuisBab.length,
    kuisTerbaik: kuisBab.length ? Math.max(...kuisBab.map(sesi => sesi.persen)) : null,
  };
}
