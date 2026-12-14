// Logika murni impor terjemahan Arab diksi: validasi lalu isi kolom `ar` kunci yang sudah ada di snapshot.
// Dipakai diksi-ar-impor.ts (CLI) dan diksi-ar-paket.ts (daftar kunci yang belum berbahasa Arab).
export type ButirDiksi = { kunci: string; id: string; ar: string | null; [lain: string]: unknown };
export type Terjemahan = { kunci: string; ar: string };

const HURUF_ARAB = /[؀-ۿ]/;
const penampung = (teks: string) => (teks.match(/\{[a-z0-9_]+\}/g) ?? []).sort().join(',');

export function daftarBelumArab(diksi: ButirDiksi[]): ButirDiksi[] {
  return diksi.filter(butir => !butir.ar);
}

// Mengembalikan galat per baris (kosong = layak). Kunci harus sudah ada, sudah belum berbahasa Arab tidak wajib:
// menimpa terjemahan lama sengaja dibolehkan agar koreksi bisa diimpor ulang.
export function periksaTerjemahan(diksi: ButirDiksi[], masukan: Terjemahan[]): string[] {
  const peta = new Map(diksi.map(butir => [butir.kunci, butir]));
  const galat: string[] = [];
  for (const { kunci, ar } of masukan) {
    const butir = peta.get(kunci);
    if (!butir) { galat.push(`${kunci}: kunci tidak ada di snapshot`); continue; }
    if (!HURUF_ARAB.test(ar ?? '')) galat.push(`${kunci}: bukan teks Arab`);
    else if (penampung(ar) !== penampung(butir.id)) galat.push(`${kunci}: penampung {…} tidak sama dengan teks Indonesia`);
  }
  return galat;
}

export function terapkanTerjemahan(diksi: ButirDiksi[], masukan: Terjemahan[]): void {
  const galat = periksaTerjemahan(diksi, masukan);
  if (galat.length) throw new Error(galat.join('\n'));
  const peta = new Map(masukan.map(({ kunci, ar }) => [kunci, ar]));
  for (const butir of diksi) if (peta.has(butir.kunci)) butir.ar = peta.get(butir.kunci)!;
}
