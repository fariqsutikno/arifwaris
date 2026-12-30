// Dari rekap server ke tingkat bab dan ke baris `capaian_bab` yang perlu ditulis (spec 2026-12-13 §2.4 P9, §10.1 butir 8 dan 13).
// Menerima: baris per modul dari `rekap_latihan` (server) dan capaian yang sudah tersimpan.
// Memutuskan: tingkat bab (fungsi `tingkatBab` yang sama dengan layar tamu) dan tingkat baru yang belum tercatat.
// Tidak pernah memutuskan penurunan: capaian lama tak disentuh. Murni, tanpa I/O.

import type { Tingkat } from '@waris/content';
import { tingkatBab, type KetersediaanBab, type RekapBab, type TingkatBab } from './tingkatBab.js';

/** Satu elemen `per_modul` dari `rekap_latihan`, setelah dipetakan ke camelCase. */
export interface RekapModulServer {
  modul: number;
  selesai: number;
  mandiri: Readonly<Record<Tingkat, number>>;
  kuisJumlah: number;
  kuisTerbaik: number | null;
}

export function rekapBabDariServer(baris: RekapModulServer | undefined, ketersediaan: KetersediaanBab): RekapBab {
  return {
    adaSoalHitung: ketersediaan.adaSoalHitung,
    tingkatSoal: ketersediaan.tingkatSoal,
    adaKuis: ketersediaan.adaKuis,
    soalSelesai: baris?.selesai ?? 0,
    mandiri: baris?.mandiri ?? { dasar: 0, menengah: 0, sulit: 0 },
    kuisDikerjakan: baris?.kuisJumlah ?? 0,
    kuisTerbaik: baris?.kuisTerbaik ?? null,
  };
}

export const tingkatDariServer = (baris: RekapModulServer | undefined, ketersediaan: KetersediaanBab): TingkatBab =>
  tingkatBab(rekapBabDariServer(baris, ketersediaan));

const JUMLAH_MODUL_KURIKULUM = 15;

/** Baris `capaian_bab` baru: tiap tingkat 1..k yang tercapai sekarang tetapi belum tercatat. */
export function capaianBaru(
  rekap: readonly RekapModulServer[], ketersediaan: (modul: number) => KetersediaanBab, sudah: ReadonlyArray<{ modul: number; tingkat: number }>,
): Array<{ modul: number; tingkat: 1 | 2 | 3 | 4 }> {
  const hasil: Array<{ modul: number; tingkat: 1 | 2 | 3 | 4 }> = [];
  for (let modul = 1; modul <= JUMLAH_MODUL_KURIKULUM; modul++) {
    const tingkat = tingkatDariServer(rekap.find(baris => baris.modul === modul), ketersediaan(modul));
    for (let naik = 1; naik <= tingkat; naik++) {
      if (!sudah.some(ada => ada.modul === modul && ada.tingkat === naik)) hasil.push({ modul, tingkat: naik as 1 | 2 | 3 | 4 });
    }
  }
  return hasil;
}
