// Bahan dasar kalimat penjelasan.
//   kalimat`...`  → template bertag yang menghasilkan Potongan[] (teks, orang, istilah).
//   buatBaris()   → satu baris penjelasan, huruf awal kalimat otomatis kapital.
//   gabungDan()   → "a", "a dan b", "a, b, dan c".

import type { IdOrang } from '@waris/engine';
import type { Pecahan } from '@waris/math';
import { rupiah } from './format.js';
import type { IdIstilah } from './terms.js';

/**
 * Satu baris penjelasan = potongan berjenis. UI menampilkan `istilah` bergaris bawah + tooltip glosarium,
 * `orangIni` sebagai sebutan orang (bisa di-hover); `teks` apa adanya.
 */
export type Potongan =
  | { jenis: 'teks'; teks: string }
  | { jenis: 'orang'; daftarIdOrang: IdOrang[]; teks: string }
  | { jenis: 'istilah'; istilah: IdIstilah; teks: string; contoh?: string };

/**
 * `subjek`: orang yang dibahas baris ini (bagiannya/haknya). Orang lain yang disebut = penyebab/pembanding.
 * `penekanan`: `subjudul` = kalimat pembuka kelompok baris sesudahnya; `perhatian` = hal yang perlu disikapi pembaca
 * (mis. selisih pembulatan), supaya UI bisa memisahkannya dari uraian biasa.
 */
export interface BarisPenjelasan { daftarPotongan: Potongan[]; refs: string[]; subjek?: IdOrang[]; penekanan?: 'subjudul' | 'perhatian'; jenis?: JenisLangkah; papan?: Potongan[]; hitungan?: Hitungan; /** Baris ini mengubah bingkai kotak 'aul/radd menjadi penyebut baru (gambar bergerak mulai di sini). */ kotakBaru?: true }

/** Baris hitungan berlabel di layar ("Aminah" | "24 × 1/8 = 24 ÷ 8 = 3"); `papan` tetap cadangan untuk tampilan tanpa label. */
export interface Hitungan { label: Potongan[]; isi: Potongan[] }

const keDaftarPotongan = (isi: string | Potongan | Potongan[]): Potongan[] =>
  (typeof isi === 'string' ? [{ jenis: 'teks', teks: isi }] : Array.isArray(isi) ? isi : [isi]);

/** Pasang label+isi hitungan pada sebuah baris; label diksi/sebutan orang, isi = angka dan operator. */
export const denganHitungan = (baris: BarisPenjelasan, label: string | Potongan | Potongan[], isi: string | Potongan | Potongan[]): BarisPenjelasan =>
  ({ ...baris, hitungan: { label: kapitalAwal(keDaftarPotongan(label)), isi: keDaftarPotongan(isi) } });

/** Peran sebuah kalimat dalam skrip belajar (docs/design/riset-narasi-pengajar-2026-11-19.md bagian 5). */
export type JenisLangkah = 'peta' | 'tanya' | 'dasar' | 'keluarga' | 'logika' | 'hitung' | 'jembatan' | 'ringkas';

export const tekankan = (baris: BarisPenjelasan, penekanan: NonNullable<BarisPenjelasan['penekanan']>): BarisPenjelasan => ({ ...baris, penekanan });

/** Huruf awal kalimat papan: papan dari kalimat bebas (bukan templat `.papan`) belum dikapitalkan seperti narasinya. */
export const kapitalAwal = (daftarPotongan: Potongan[]): Potongan[] => {
  const [awal, ...sisa] = daftarPotongan;
  return awal ? [{ ...awal, teks: awal.teks.charAt(0).toUpperCase() + awal.teks.slice(1) }, ...sisa] : daftarPotongan;
};

/** Papan = teks ringkas skrip; baris cerita (tanpa papan) tampil sama di narasi dan papan. */
export const papanDari = (baris: BarisPenjelasan): BarisPenjelasan => (baris.papan ? { daftarPotongan: kapitalAwal(baris.papan), refs: baris.refs } : baris);

export const keTeksBiasa = (baris: BarisPenjelasan): string => baris.daftarPotongan.map(potonganIni => potonganIni.teks).join('');

export type Sisipan = string | number | bigint | Pecahan | Potongan | Potongan[];

const adalahPecahan = (porsi: object): porsi is Pecahan => 'n' in porsi && 'd' in porsi;

/** Template bertag: `kalimat\`${orangIni} mendapat ${fraction}\`` → Potongan[]; teks berdampingan digabung. */
export function kalimat(teksTetap: TemplateStringsArray, ...sisipan: Sisipan[]): Potongan[] {
  const hasilPotongan: Potongan[] = [];
  const tambahTeks = (teks: string) => {
    if (teks === '') return;
    const terakhir = hasilPotongan[hasilPotongan.length - 1];
    if (terakhir?.jenis === 'teks') hasilPotongan[hasilPotongan.length - 1] = { jenis: 'teks', teks: terakhir.teks + teks };
    else hasilPotongan.push({ jenis: 'teks', teks });
  };
  teksTetap.forEach((teksIni, i) => {
    tambahTeks(teksIni);
    if (i >= sisipan.length) return;
    const porsi = sisipan[i]!;
    if (typeof porsi !== 'object') tambahTeks(String(porsi));
    else if (Array.isArray(porsi)) porsi.forEach(potonganIni => (potonganIni.jenis === 'teks' ? tambahTeks(potonganIni.teks) : hasilPotongan.push(potonganIni)));
    else if ('jenis' in porsi) (porsi.jenis === 'teks' ? tambahTeks(porsi.teks) : hasilPotongan.push(porsi));
    else if (adalahPecahan(porsi)) tambahTeks(`${porsi.n}/${porsi.d}`);
  });
  return hasilPotongan;
}

export type Bahasa = 'id' | 'ar';
/** Pembaca diksi terbit; web membangunnya dari snapshot, tes dari snapshot.json. Explain tidak tahu asal datanya. */
export type Kamus = (kunci: string) => { id: string; ar?: string | null } | undefined;
export interface Penyusun { kamus: Kamus; bahasa: Bahasa }

const POLA_SISIPAN = /\{(\w+)\}/g;

/** Templat diksi → Potongan[]. Kunci/sisipan yang tidak cocok dilempar supaya tidak tampil kalimat rusak diam-diam. */
export function susun(penyusun: Penyusun, kunci: string, sisipan: Record<string, Sisipan> = {}): Potongan[] {
  const templat = pilihTeks(penyusun, kunci);
  const dipakai = new Set([...templat.matchAll(POLA_SISIPAN)].map(cocok => cocok[1]!));
  for (const nama of dipakai) if (!(nama in sisipan)) throw new Error(`sisipan {${nama}} tidak disediakan untuk ${kunci}`);
  const lebih = Object.keys(sisipan).filter(nama => !dipakai.has(nama));
  if (lebih.length) throw new Error(`sisipan tidak dipakai templat ${kunci}: ${lebih.join(', ')}`);
  // split dengan grup tangkap: [teks, nama, teks, nama, teks, …] → bentuk argumen template bertag.
  const bagian = templat.split(POLA_SISIPAN);
  const daftarTeks = bagian.filter((_, i) => i % 2 === 0);
  const daftarSisipan = bagian.filter((_, i) => i % 2 === 1).map(nama => sisipan[nama]!);
  return kalimat(Object.assign([...daftarTeks], { raw: daftarTeks }) as TemplateStringsArray, ...daftarSisipan);
}

/** Satuan 1 = pembulatan ke rupiah: "(per Rp1)" tak bermakna bagi awam (HSL-122), jadi dibuang. */
export function kalimatSelisihPembulatan(penyusun: Penyusun, pembulatan: { sisaPembulatan: bigint; satuan: bigint }): Potongan[] {
  const selisih = rupiah(pembulatan.sisaPembulatan);
  return pembulatan.satuan > 1n
    ? susun(penyusun, 'narasi.umum.selisih_pembulatan', { selisih, satuan: rupiah(pembulatan.satuan) })
    : susun(penyusun, 'narasi.umum.selisih_pembulatan_rupiah', { selisih });
}

/** Teks polos dari kamus (judul bab, label, penggalan yang dipilih kode). */
export function teksKamus(penyusun: Penyusun, kunci: string, sisipan: Record<string, string> = {}): string {
  return susun(penyusun, kunci, sisipan).map(potonganIni => potonganIni.teks).join('');
}

function pilihTeks({ kamus, bahasa }: Penyusun, kunci: string): string {
  const butir = kamus(kunci);
  if (!butir) throw new Error(`kunci narasi tidak ada: ${kunci}`);
  return (bahasa === 'ar' ? butir.ar : undefined) ?? butir.id;
}

/** Label baris hitungan ("Harta", "Jumlah"): kata dari diksi `narasi.langkah.label.*`. */
export const labelHitung = (penyusun: Penyusun, nama: string): string => teksKamus(penyusun, `narasi.langkah.label.${nama}`);

/** Baris kalimat: potongan yang membuka kalimat (awal baris atau setelah ". ") diberi huruf kapital. */
export function buatBaris(daftarPotongan: Potongan[], refs: string[] = [], subjek?: IdOrang[]): BarisPenjelasan {
  const kapitalAwal = (potonganIni: Potongan): Potongan => ({ ...potonganIni, teks: potonganIni.teks.charAt(0).toUpperCase() + potonganIni.teks.slice(1) });
  const gabungan = kalimat`${daftarPotongan}`;   // satukan teks bersebelahan dari beberapa template
  const hasilPotongan = gabungan.map((potonganIni, i) => {
    const sebelumnya = gabungan[i - 1];
    const membukaKalimat = i === 0 || (sebelumnya?.jenis === 'teks' && /[.!?]\s$/.test(sebelumnya.teks));
    return membukaKalimat ? kapitalAwal(potonganIni) : potonganIni;
  });
  return { daftarPotongan: hasilPotongan, refs, ...(subjek ? { subjek } : {}) };
}

/** "a", "a dan b", "a, b, dan c" — untuk daftar Potongan[]; penghubung dari diksi `narasi.umum.penghubung.*`. */
export function gabungDan(penyusun: Penyusun, daftar: Potongan[][]): Potongan[] {
  const penghubungAkhir = daftar.length > 2 ? teksKamus(penyusun, 'narasi.umum.penghubung.dan_terakhir') : teksKamus(penyusun, 'narasi.umum.penghubung.dan');
  return daftar.flatMap((unsur, i) => {
    if (i === 0) return unsur;
    const pemisah = i === daftar.length - 1 ? penghubungAkhir : ', ';
    return [{ jenis: 'teks' as const, teks: pemisah }, ...unsur];
  });
}

/** Satu langkah skrip: templat `narasi.langkah.<kunci>.narasi` (dibacakan) dan `.papan` (ringkas di layar); sisipan dua teks itu boleh berbeda. Dua kunci terpisah bila papan dipakai bersama beberapa narasi. */
export function barisSkrip(
  penyusun: Penyusun, jenis: JenisLangkah, kunci: string | [narasi: string, papan: string], sisipanNarasi: Record<string, Sisipan>, sisipanPapan: Record<string, Sisipan>,
  refs: string[] = [], subjek?: IdOrang[],
): BarisPenjelasan {
  const [kunciNarasi, kunciPapan] = typeof kunci === 'string' ? [`${kunci}.narasi`, `${kunci}.papan`] : kunci;
  const baris = buatBaris(susun(penyusun, `narasi.langkah.${kunciNarasi}`, sisipanNarasi), refs, subjek);
  return { ...baris, jenis, papan: kapitalAwal(susun(penyusun, `narasi.langkah.${kunciPapan}`, sisipanPapan)) };
}
