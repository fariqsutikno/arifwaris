// Nomor soal pendek yang bisa diketik (spec 2026-12-13 §2.6): 5 simbol Crockford Base32 + 1 simbol cek (mod 37), `XXX-XXX`.
// Menerima: nomor urut dari tabel `nomor_soal`. Menyerahkan: teks nomor, dan sebaliknya (dengan pemeriksaan salah ketik).
// Urutan diacak dengan perkalian ganjil mod 2^25 (bijektif) supaya nomor berdekatan tidak tampak berurutan.
// SQL `soal_dari_nomor` memakai algoritme yang sama; kedua sisi diuji dengan vektor emas yang sama.

const BIT_URUTAN = 25;
export const KAPASITAS_NOMOR = 2 ** BIT_URUTAN;
const MASKER_URUTAN = KAPASITAS_NOMOR - 1;
const PENGALI_ACAK = 2654435761; // ganjil, jadi punya invers mod 2^25
const JUMLAH_SIMBOL_ISI = 5;
const PANJANG_NOMOR = JUMLAH_SIMBOL_ISI + 1;
const PEMBAGI_CEK = 37; // prima > 32: menangkap salah satu simbol dan dua simbol bertukar
const SIMBOL_ISI = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const SIMBOL_CEK = `${SIMBOL_ISI}*~$=U`; // 32 + 5 = 37 simbol

export type GalatNomor = 'kosong' | 'panjang' | 'simbol' | 'cek';

const INVERS_PENGALI = (() => {
  const modulus = BigInt(KAPASITAS_NOMOR), pengali = BigInt(PENGALI_ACAK);
  let invers = 1n;
  for (let putaran = 0; putaran < 5; putaran++) invers = (((invers * (2n - pengali * invers)) % modulus) + modulus) % modulus; // Newton: bit benar berlipat tiap putaran
  return Number(invers);
})();

// Math.imul menjaga 32 bit rendah hasil kali secara eksak (hasil kali biasa melewati 2^53), cukup untuk mod 2^25.
export const acakUrutan = (urutan: number): number => Math.imul(urutan, PENGALI_ACAK) & MASKER_URUTAN;
export const bukaAcakan = (acak: number): number => Math.imul(acak, INVERS_PENGALI) & MASKER_URUTAN;

export function nomorDariUrutan(urutan: number): string {
  if (!Number.isInteger(urutan) || urutan < 0 || urutan >= KAPASITAS_NOMOR) throw new RangeError(`urutan nomor soal di luar 0..${KAPASITAS_NOMOR - 1}: ${urutan}`);
  const nilai = acakUrutan(urutan);
  let isi = '';
  for (let sisa = nilai, posisi = 0; posisi < JUMLAH_SIMBOL_ISI; posisi++, sisa = Math.floor(sisa / 32)) isi = SIMBOL_ISI[sisa % 32]! + isi;
  return `${isi.slice(0, 3)}-${isi.slice(3)}${SIMBOL_CEK[nilai % PEMBAGI_CEK]}`;
}

/** Huruf besar, tanda hubung dan spasi dibuang; O dibaca 0, I dan L dibaca 1. */
const bakukan = (teks: string) => teks.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
const nilaiIsi = (isi: string) => [...isi].reduce((jumlah, simbol) => jumlah * 32 + SIMBOL_ISI.indexOf(simbol), 0);

/** null = nomor sah; selain itu alasan penolakan (kalimat layar lewat diksi). */
export function periksaNomor(teks: string): GalatNomor | null {
  const baku = bakukan(teks);
  if (baku === '') return 'kosong';
  if (baku.length !== PANJANG_NOMOR) return 'panjang';
  const isi = baku.slice(0, JUMLAH_SIMBOL_ISI);
  if ([...isi].some(simbol => !SIMBOL_ISI.includes(simbol))) return 'simbol';
  return SIMBOL_CEK[nilaiIsi(isi) % PEMBAGI_CEK] === baku[JUMLAH_SIMBOL_ISI] ? null : 'cek';
}

/** Urutan di tabel `nomor_soal`, atau null bila nomor tidak sah. */
export function urutanDariNomor(teks: string): number | null {
  if (periksaNomor(teks) !== null) return null;
  return bukaAcakan(nilaiIsi(bakukan(teks).slice(0, JUMLAH_SIMBOL_ISI)));
}

/** Untuk kotak isian: huruf besar, O→0, I/L→1, simbol asing dibuang, tanda hubung muncul sendiri setelah 3 simbol. */
export function maskerNomor(teks: string): string {
  const baku = teks.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z*~$=]/g, '');
  const depan = [...baku.slice(0, JUMLAH_SIMBOL_ISI)].filter(simbol => SIMBOL_ISI.includes(simbol)).join('');
  const cek = depan.length === JUMLAH_SIMBOL_ISI ? baku.slice(JUMLAH_SIMBOL_ISI, PANJANG_NOMOR) : '';
  const isi = (depan + cek).slice(0, PANJANG_NOMOR);
  return isi.length > 3 ? `${isi.slice(0, 3)}-${isi.slice(3)}` : isi;
}
