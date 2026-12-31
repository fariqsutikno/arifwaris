// Menilai satu soal hitung dari draf terakhir ujian (spec 2026-12-31): menerima soal dan draf tersimpan, memutuskan nilainya
// dengan penilai yang sama seperti latihan, menyerahkan hasil ringkas + kiriman 'kirim' untuk dicatat.

import { bacaKiriman, nilaiKiriman, type Kiriman, type Penilaian, type SoalDimuat, UKURAN_BADAN_MAKS_BAYT } from './penilai.js';
import { nilaiSemuaKolom, putusanUjian } from './tabel/nilai.js';
import type { IsianTabel } from './tabel/model.js';

export type DrafUjian = Pick<Kiriman, 'isian' | 'jangkar' | 'gharqa'>;
export interface HasilSoalUjian { benarSemua: boolean; benar: number; total: number }
export type IdentitasSoalUjian = Pick<Kiriman, 'idSesiSoal' | 'soalId' | 'revisiSoal' | 'dimulaiPada'>;

const ID_CONTOH = '00000000-0000-0000-0000-000000000000';
const ISIAN_KOSONG: IsianTabel = { kepala: {}, sel: {} };

/** `{isian, jangkar}` atau `{gharqa}`; diperiksa dengan pembaca kiriman latihan supaya aturannya satu. */
export function bacaDraf(mentah: unknown): DrafUjian | null {
  if (typeof mentah !== 'object' || mentah === null || Array.isArray(mentah)) return null;
  if (Object.keys(mentah).some(kunci => !['isian', 'jangkar', 'gharqa'].includes(kunci))) return null;
  const ukuran = new TextEncoder().encode(JSON.stringify(mentah)).length;
  if (ukuran > UKURAN_BADAN_MAKS_BAYT) return null;
  const baca = bacaKiriman({ ...mentah, id: ID_CONTOH, idSesiSoal: ID_CONTOH, soalId: 'draf', revisiSoal: ID_CONTOH, mode: 'ujian', aksi: 'kirim' }, ukuran);
  return baca.ok ? { isian: baca.kiriman.isian, jangkar: baca.kiriman.jangkar, gharqa: baca.kiriman.gharqa } : null;
}

export interface NilaiSoalUjian {
  hasil: HasilSoalUjian;
  /** Penilaian tanpa isian, untuk mencatat 'buka'. */
  buka: { kiriman: Kiriman; penilaian: Penilaian };
  /** null = gharqa tanpa keputusan, atau draf tidak sah: tidak ada jawaban yang dicatat. */
  kirim: { kiriman: Kiriman; penilaian: Penilaian } | null;
}

/** null = soalnya tidak bisa diujikan. `id` kiriman diisi pencatat. */
export function nilaiSoalUjian(identitas: IdentitasSoalUjian, soal: SoalDimuat, draf: DrafUjian | null, versiEngine: string): NilaiSoalUjian | null {
  const dasar: Kiriman = { ...identitas, id: '', mode: 'ujian', aksi: 'buka', isian: null, jangkar: null, gharqa: null, bantuan: null, detikAktif: null };
  const buka = nilaiKiriman(dasar, soal, versiEngine);
  if (!buka.ok) return null;
  const { daftarTabel, keputusanSoal } = buka.penilaian;
  const total = daftarTabel.reduce((jumlah, tabel) => jumlah + nilaiSemuaKolom(tabel, ISIAN_KOSONG, null).length, 0);
  // Soal bertabel tunggal tanpa draf tetap tercatat sebagai jawaban kosong.
  const jawaban = draf ?? (keputusanSoal === null ? { isian: ISIAN_KOSONG, jangkar: null, gharqa: null } : null);
  const kiriman: Kiriman | null = jawaban && { ...dasar, ...jawaban, aksi: 'kirim' };
  const nilai = kiriman && nilaiKiriman(kiriman, soal, versiEngine);
  const kirim = kiriman && nilai?.ok ? { kiriman, penilaian: nilai.penilaian } : null;
  return {
    hasil: { benarSemua: kirim?.penilaian.benarSemua ?? false, benar: putusanUjian(kirim?.penilaian.hasilKolom ?? []).benar, total },
    buka: { kiriman: dasar, penilaian: buka.penilaian },
    kirim,
  };
}
