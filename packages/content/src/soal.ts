// Tipe bank soal (isinya konten jenis soal_hitung & soal_kuis di database). Kunci soal hitung (`harapan`) hanya untuk
// test, dicocokkan dengan engine.
import type { ContohKasus, Potongan } from './materi.js';

export type Tingkat = 'dasar' | 'menengah' | 'sulit';

/** Isi berkas "Simpan ke berkas" kalkulator (versi ≥ 4): graf, urutan wafat, gharqa, status hidup, khuntsa, madzhab.
 *  Isinya divalidasi `bacaBerkasKasus` (@waris/latihan) di uji konten dan portal; di sini hanya bentuk luarnya. */
export type BerkasKasus = Record<string, unknown>;

/** Kasus sebuah soal hitung. Tanpa penanda `bentuk` = bentuk lama (pewaris + kunci ahli waris + harta), jadi soal lama
 *  tetap terbaca tanpa migrasi; jenis soal lain (munasakhat, mafqud, khuntsa, haml, gharqa, ...) memakai berkas. */
export type KasusSoal = ContohKasus | { bentuk: 'berkas'; berkas: BerkasKasus };
export const adalahKasusLama = (kasus: KasusSoal): kasus is ContohKasus => !('bentuk' in kasus);

export interface SoalHitung {
  kode: string;
  bab: number;
  tingkat: Tingkat;
  judul: string;
  kasus: KasusSoal;
  /** Konsep yang diuji; baru ditampilkan setelah soal dikerjakan. */
  topik: string;
  sumber: string;
  /** Poin XP yang didapat sekali per soal (1–200); kosong = mengikuti tingkat (10/20/30). Dibaca dari revisi yang dikerjakan. */
  bobotXp?: number;
}

export interface SoalKuis {
  kode: string;
  bab: number;
  /** Menentukan XP (spec tahap 5); kosong = dasar. */
  tingkat?: Tingkat;
  pertanyaan: Potongan[];
  pilihan: Potongan[][];
  indeksBenar: number;
  /** Kenapa jawaban benar itu benar (wajib, dengan dalil). */
  pembahasan: Potongan[];
  /** Draf dibuat dengan AI (portal): wajib lewat review sebelum pertama kali tayang. */
  dibantuAi?: boolean;
  /** Penjelasan per pilihan, sejajar dengan `pilihan`; opsional, tapi bila ada tiap pilihan wajib berpenjelasan. */
  alasanPilihan?: Potongan[][];
  /** Catatan tambahan setelah pembahasan; opsional. */
  catatan?: Potongan[];
  /** `materi:<slug>` bila soal ini ditulis di pelajaran (sumber kebenarannya berkas materi, bukan portal). */
  sumber?: string;
}

/**
 * Kode stabil sebuah pilihan kuis (FNV-1a 32-bit atas isinya): jawaban disimpan dengan kode ini, bukan nomor urut, sehingga
 * urutan pilihan boleh berubah. Teks pilihan diubah = dianggap pilihan lain. Dibaca per bidang karena jsonb mengacak urutan kunci.
 */
export function kodePilihan(pilihan: readonly Potongan[]): string {
  const isi = pilihan.map(potongan => {
    const bidang = potongan as { jenis: string; teks?: string; kode?: string; slug?: string; bagian?: string; id?: string };
    return [bidang.jenis, bidang.teks, bidang.kode, bidang.slug, bidang.bagian, bidang.id].join('\u0001');
  // Ejaan baku "mazhab" menggantikan "madzhab"; kodenya tetap dihitung dari ejaan lama supaya jawaban yang tersimpan masih dikenali.
  }).join('\u0002').replace(/([Mm])azhab/g, '$1adzhab');
  let hash = 0x811c9dc5;
  for (let indeks = 0; indeks < isi.length; indeks++) hash = Math.imul(hash ^ isi.charCodeAt(indeks), 0x01000193) >>> 0;
  return `p${hash.toString(16).padStart(8, '0')}`;
}

/** Nomor urut pilihan berkode ini di soal; undefined bila tak ada (belum dijawab, atau teks pilihannya sudah diubah). */
export function indeksPilihanBerkode(soal: { pilihan: readonly (readonly Potongan[])[] }, kode: string | null | undefined): number | undefined {
  const indeks = soal.pilihan.findIndex(pilihan => kodePilihan(pilihan) === kode);
  return indeks < 0 ? undefined : indeks;
}
