// Pembatas laju jendela geser untuk edge function nomor-soal (USULAN spec 2026-12-13 §10.1 butir 3: maks 60 nomor per menit
// per pengirim, supaya skrip tidak mengisi tabel nomor_soal). Murni: waktu disuntik supaya bisa diuji.
// ponytail: penghitung di memori satu isolat; antar isolat batasnya longgar. Pindah ke tabel bila penyalahgunaan terbukti.

export const BATAS_PER_MENIT = 60;
export const JENDELA_MS = 60_000;

export function buatBatasLaju(batas = BATAS_PER_MENIT, jendelaMs = JENDELA_MS) {
  const catatan = new Map<string, number[]>();
  return (pengirim: string, sekarang: number): boolean => {
    const terbaru = (catatan.get(pengirim) ?? []).filter(waktu => sekarang - waktu < jendelaMs);
    if (terbaru.length >= batas) { catatan.set(pengirim, terbaru); return false; }
    catatan.set(pengirim, [...terbaru, sekarang]);
    return true;
  };
}
