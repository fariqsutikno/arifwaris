// Hitungan murni pengukur pencarian KB: apakah potongan harapan ada di lima teratas (recall@5) dan di urutan berapa (MRR).
// Menerima urutan id hasil `cari_kb` per soal; tidak tahu database. Pembacaan basis dan pencetakan ada di main.ts.
import type { JenisSoal, MadzhabUkur, SoalUkur } from './pertanyaan';

export const K_RECALL = 5;      // recall@5: mendekati SUMBER_POTONGAN_MAKS (6) yang dikirim ke AI; tetap 5 supaya angka antar tingkat sebanding
export const BATAS_PERINGKAT = 10;   // MRR dihitung sampai peringkat ini; lebih jauh = 0

export interface PotonganHasil { id: string; madzhab: string; skor?: number }
export interface HasilSoal { soal: SoalUkur; urutan: PotonganHasil[] }
export interface Ukuran { n: number; recall5: number; mrr: number }
export interface Ringkasan {
  semua: Ukuran;
  perJenis: Partial<Record<JenisSoal, Ukuran>>;
  /** Soal yang jawabannya memang tak ada di KB: berapa yang tetap mengembalikan potongan (bahan ambang cadangan tingkat C). */
  tanpaKb: { n: number; kosong: number; rataHasil: number };
}

// Awalan id: "04/4-4" mencakup "04/4-4-istri" tetapi bukan "04/4-40". Overlay hanya sah bila madzhab soal sama.
export const cocokHarapan = (potongan: PotonganHasil, soal: { harapan: readonly string[]; madzhab?: MadzhabUkur | undefined }): boolean =>
  (potongan.madzhab === 'SYF' || potongan.madzhab === (soal.madzhab ?? 'SYF'))
  && soal.harapan.some(h => potongan.id === h || potongan.id.startsWith(`${h}-`));

export const peringkatPertama = ({ soal, urutan }: HasilSoal): number | null => {
  const indeks = urutan.slice(0, BATAS_PERINGKAT).findIndex(p => cocokHarapan(p, soal));
  return indeks < 0 ? null : indeks + 1;
};

const ukuran = (hasil: readonly HasilSoal[]): Ukuran => {
  const peringkat = hasil.map(peringkatPertama);
  const n = hasil.length;
  return {
    n,
    recall5: n ? peringkat.filter(p => p !== null && p <= K_RECALL).length / n : 0,
    mrr: n ? peringkat.reduce<number>((jumlah, p) => jumlah + (p ? 1 / p : 0), 0) / n : 0,
  };
};

export function ringkas(hasil: readonly HasilSoal[]): Ringkasan {
  const berharapan = hasil.filter(h => h.soal.harapan.length > 0);
  const tanpa = hasil.filter(h => h.soal.harapan.length === 0);
  const perJenis: Ringkasan['perJenis'] = {};
  for (const jenis of new Set(berharapan.map(h => h.soal.jenis))) perJenis[jenis] = ukuran(berharapan.filter(h => h.soal.jenis === jenis));
  return {
    semua: ukuran(berharapan), perJenis,
    tanpaKb: { n: tanpa.length, kosong: tanpa.filter(h => h.urutan.length === 0).length, rataHasil: tanpa.length ? tanpa.reduce((j, h) => j + h.urutan.length, 0) / tanpa.length : 0 },
  };
}

/** Awalan harapan yang tidak cocok ke potongan KB mana pun = salah ketik atau KB berubah; pengukuran harus berhenti. */
export function harapanTakBertemu(soal: readonly SoalUkur[], kb: readonly PotonganHasil[]): string[] {
  return soal.flatMap(s => s.harapan
    .filter(h => !kb.some(p => cocokHarapan(p, { harapan: [h], madzhab: s.madzhab })))
    .map(h => `${s.id}: ${h}`));
}

export interface UkuranCadangan {
  /** Soal berharapan yang memicu cadangan kata kunci, dan berapa di antaranya yang tadinya LUPUT dari lima teratas (yang berpeluang tertolong). */
  berharapan: { n: number; terpicu: number; luput: number; luputTerpicu: number };
  /** Soal tanpa harapan di KB (aplikasi, luar topik): terpicu = satu panggilan murah yang percuma bila tak ada panduan yang menyaring. */
  tanpaKb: { n: number; terpicu: number };
}

/** Seberapa sering cadangan tingkat C terpicu dengan aturan `lemah` (pencarianLemah dari logika.ts); bahan menyetel KB_SKOR_RENDAH. */
export function ukurCadangan(hasil: readonly HasilSoal[], lemah: (h: { jumlah: number; skorTertinggi: number }) => boolean): UkuranCadangan {
  const terpicu = (h: HasilSoal) => lemah({ jumlah: h.urutan.length, skorTertinggi: h.urutan[0]?.skor ?? 0 });
  const berharapan = hasil.filter(h => h.soal.harapan.length > 0);
  const luput = berharapan.filter(h => (peringkatPertama(h) ?? Infinity) > K_RECALL);
  const tanpa = hasil.filter(h => h.soal.harapan.length === 0);
  return {
    berharapan: { n: berharapan.length, terpicu: berharapan.filter(terpicu).length, luput: luput.length, luputTerpicu: luput.filter(terpicu).length },
    tanpaKb: { n: tanpa.length, terpicu: tanpa.filter(terpicu).length },
  };
}
