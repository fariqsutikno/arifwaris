// Membaca teks isian uang (ketik atau tempel) menjadi rupiah bulat. Menyerahkan nilai, atau `null` bila teks harus ditolak
// karena membacanya diam-diam akan mengubah angka (desimal, minus, huruf lain, terlalu panjang) [LAB-003].

/** Batas digit isian uang: cukup untuk kuadriliun rupiah, dan menjaga ringkasan tidak melebar. */
export const MAKS_DIGIT_UANG = 15;

export function bacaRupiah(teks: string): bigint | null {
  const tanpaRp = teks.trim().replace(/^rp\.?\s*/i, '');
  if (/[^\d.,\s]/.test(tanpaRp)) return null;
  // Titik = pemisah ribuan id-ID (menghapus satu digit dari "15.000" memberi "15.00" = 1.500, bukan sen) [T271].
  // ",00" di ujung = sen nol: aman dibuang. Sen bukan nol tidak dibulatkan diam-diam.
  const sen = /,(\d{0,2})$/.exec(tanpaRp);
  if (sen && /[1-9]/.test(sen[1]!)) return null;
  if (sen && sen[1] === '' ) return null;
  const digit = (sen ? tanpaRp.slice(0, sen.index) : tanpaRp).replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  if (digit.length > MAKS_DIGIT_UANG) return null;
  return digit ? BigInt(digit) : 0n;
}

/** Tempelan gaya Inggris ("1000.00"): titik + 1-2 digit di ujung tak mungkin pemisah ribuan, jadi dibaca sebagai sen. */
export function bacaRupiahTempelan(teks: string): bigint | null {
  return bacaRupiah(teks.replace(/^([^,]*)\.(\d{1,2})$/, '$1,$2'));
}
