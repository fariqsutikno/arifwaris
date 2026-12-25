// Membaca teks isian uang (ketik atau tempel) menjadi rupiah bulat. Menyerahkan nilai, atau `null` bila teks harus ditolak
// karena membacanya diam-diam akan mengubah angka (desimal, minus, huruf lain, terlalu panjang) [LAB-003].

/** Batas digit isian uang: cukup untuk kuadriliun rupiah, dan menjaga ringkasan tidak melebar. */
export const MAKS_DIGIT_UANG = 15;

/** Sebab teks ditolak; tiap sebab punya pesannya sendiri di isian. */
/** 'sen' hanya lahir dari pemisahTitik: ditegur sesudah selesai diketik, bukan per tombol. */
export type SebabTolak = 'koma' | 'huruf' | 'minus' | 'panjang' | 'sen';

export function uraiRupiah(teks: string): bigint | SebabTolak {
  if (/^\s*(rp\.?\s*)?[-−–]/i.test(teks)) return 'minus';
  const badan = badanRupiah(teks);
  if (/[^\d.,\s]/.test(badan)) return 'huruf';
  // Titik = pemisah ribuan id-ID (menghapus satu digit dari "15.000" memberi "15.00" = 1.500, bukan sen) [T271].
  // Koma hanya sah sebagai sen nol di ujung (",0"/",00") atau ribuan gaya Inggris dua koma ke atas; "1,500" bermakna ganda.
  let angka = badan;
  if (badan.includes(',') && !/^\d{1,3}(,\d{3}){2,}$/.test(badan)) {
    const senNol = /^([^,]+),0{1,2}$/.exec(badan);
    if (!senNol) return 'koma';
    angka = senNol[1]!;
  }
  const digit = angka.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  if (digit.length > MAKS_DIGIT_UANG) return 'panjang';
  return digit ? BigInt(digit) : 0n;
}

/** Teks tanpa awalan "Rp" dan akhiran ",-" / ".-" (penulisan lazim "tanpa sen"; tidak ditumpuk di atas sen ",00"). */
const badanRupiah = (teks: string): string => teks.trim().replace(/^rp\.?\s*/i, '').replace(/(?<!,\d{1,2})(?<=\d)[.,]\s*[-–—]$/, '');

/**
 * Untuk titik yang diketik sendiri: di papan angka HP titik sering dipakai sebagai desimal. `sah` = tiap kelompok sesudah
 * titik tepat 3 angka; bila tidak, `nilai` berhenti di kelompok sah terakhir, jadi tidak pernah membesar.
 * Hanya untuk teks yang sudah lolos uraiRupiah.
 */
export function pisahTitik(teks: string): { nilai: bigint; sah: boolean } {
  const [awal = '', ...sisanya] = badanRupiah(teks).split(',')[0]!.replace(/\s/g, '').split('.');
  let utuh = 0;
  // ".500" bisa berarti setengah, jadi kelompok pertama yang kosong tidak boleh disambung.
  if (awal) while (utuh < sisanya.length && /^\d{3}$/.test(sisanya[utuh]!)) utuh++;
  return { nilai: BigInt(awal + sisanya.slice(0, utuh).join('') || '0'), sah: !!awal && utuh === sisanya.length };
}

/** Tempelan gaya Inggris ("1000.00"): titik + 1-2 digit di ujung tak mungkin pemisah ribuan, jadi dibaca sebagai sen. */
export const normalkanTempelan = (teks: string): string => teks.replace(/^([^,]*)\.(\d{1,2})$/, '$1,$2');

export function bacaRupiah(teks: string): bigint | null {
  const hasil = uraiRupiah(teks);
  return typeof hasil === 'bigint' ? hasil : null;
}

export const bacaRupiahTempelan = (teks: string): bigint | null => bacaRupiah(normalkanTempelan(teks));
