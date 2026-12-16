// Lencana di layar (spec 2026-12-13 §9.2): menyusun katalog tetap + lencana didapat + porsi pelajar menjadi daftar siap tampil.
// Murni. Aturan kapan lencana didapat ada di server (`evaluasiLencana`); di sini hanya cara menampilkannya.

import type { LencanaServer, PorsiLencanaServer } from '@waris/data';
import { KATALOG_LENCANA, type DefinisiLencana } from '@waris/latihan';

export const AMBANG_LANGKA_PERSEN = 5;
// USULAN spec 2026-12-13 §9.2: angka dari sedikit pelajar menyesatkan, jadi baris porsi dan label Langka menunggu cukup pelajar.
export const MINIMAL_PELAJAR_PORSI = 50;
export const LENCANA_DI_RAK = 8;
/** Kunci yang sudah punya berkas di `public/lencana/<kunci>.webp` (P14: sisanya memakai ikon garis). */
export const LENCANA_BERILUSTRASI: ReadonlySet<string> = new Set(['pembuka', 'tak-putus', 'pengembara']);

export interface TampilanLencana {
  def: DefinisiLencana;
  /** 0 = belum didapat; bertingkat 1..3; sekali dapat = 1. */
  tingkat: number;
  nilai: number;
  /** Waktu didapat per tingkat (indeks 0 = tingkat 1). */
  tanggal: readonly string[];
  /** null = tidak ditampilkan (pelajar masih sedikit). */
  persen: number | null;
  langka: boolean;
}

export function susunLencana(lencana: LencanaServer, porsi: PorsiLencanaServer | null): TampilanLencana[] {
  const tampilPorsi = porsi !== null && porsi.pelajar >= MINIMAL_PELAJAR_PORSI;
  return KATALOG_LENCANA.map(def => {
    const milik = lencana.didapat.filter(isi => isi.kunci === def.kunci).sort((a, b) => a.tingkat - b.tingkat);
    const tingkat = milik.reduce((tertinggi, isi) => Math.max(tertinggi, isi.tingkat), 0);
    const nilai = Math.max(lencana.kemajuan.find(isi => isi.kunci === def.kunci)?.nilai ?? 0, tingkat > 0 ? def.batas[tingkat - 1]! : 0);
    const persen = tampilPorsi ? porsi.porsi.find(isi => isi.kunci === def.kunci && isi.tingkat === 1)?.persen ?? 0 : null;
    return { def, tingkat, nilai, tanggal: milik.map(isi => isi.didapatPada), persen, langka: persen !== null && persen < AMBANG_LANGKA_PERSEN };
  });
}

const waktuTerbaru = (isi: TampilanLencana) => Math.max(...isi.tanggal.map(Date.parse));
export const urutRak = (daftar: readonly TampilanLencana[]): TampilanLencana[] =>
  daftar.filter(isi => isi.tingkat > 0).sort((a, b) => b.tingkat - a.tingkat || waktuTerbaru(b) - waktuTerbaru(a)).slice(0, LENCANA_DI_RAK);

export const bertingkat = (isi: TampilanLencana) => isi.def.batas.length > 1;
