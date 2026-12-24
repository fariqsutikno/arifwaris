// Suara dan waktu baca untuk tampilan Sinema: narasi dibacakan lewat speechSynthesis (id-ID). Tanpa suara Indonesia di
// perangkat, adegan berjalan memakai lama baca teks, jadi sinema tetap utuh dengan takarir saja.

import { useEffect, useState } from 'react';

const BAHASA_SUARA = 'id-ID';
const MS_PER_HURUF = 55;
const MIN_BACA_MS = 2200;
/** Batas cadangan: mesin suara yang macet tanpa `onend` tak boleh mengunci putar otomatis (HSL-054). */
const BATAS_UCAPAN_KALI_BACA = 3;

/** Batas atas: kalimat yang amat panjang tak boleh menahan layar berpuluh detik (HSL-114). */
const MAKS_BACA_MS = 20_000;

export const lamaBacaMs = (teks: string, kecepatan: number): number => Math.min(MAKS_BACA_MS, Math.max(MIN_BACA_MS, teks.length * MS_PER_HURUF)) / kecepatan;

/** Pecahan satuan yang lazim diucapkan satu kata ("1/6" → "seperenam"); selainnya "a per b". */
const PECAHAN_SATUAN: Record<string, string> = { 2: 'setengah', 3: 'sepertiga', 4: 'seperempat', 6: 'seperenam', 8: 'seperdelapan', 12: 'seperduabelas' };
const SATUAN_RINGKAS = { jt: 'juta', M: 'miliar', T: 'triliun', juta: 'juta', miliar: 'miliar', triliun: 'triliun' } as const;
const LAFAL_OPERATOR: Array<[RegExp, string]> = [[/ × /g, ' kali '], [/ ÷ /g, ' dibagi '], [/ = /g, ' sama dengan '], [/ − /g, ' dikurangi '], [/ \+ /g, ' ditambah '], [/ ≈ /g, ' sekitar ']];

/** Rupiah, pecahan, dan operator diucapkan sebagai kata ("Rp 37.500.000" → "37.500.000 rupiah", "1/6" → "seperenam", "2 × 3" → "2 kali 3"). Tanggal "12/12/2026" tak disentuh. */
export const teksUcapan = (teks: string): string =>
  LAFAL_OPERATOR.reduce((hasil, [pola, kata]) => hasil.replace(pola, kata),
    teks.replace(/Rp\s?(\d+(?:,\d+)?) (jt|M|T|juta|miliar|triliun)\b/g, (_, nilai: string, singkatan: keyof typeof SATUAN_RINGKAS) => `${nilai} ${SATUAN_RINGKAS[singkatan]} rupiah`) // HSL-190: "Rp 10,37 M" bukan "10 rupiah,37 M"
      .replace(/Rp\s?(\d(?:[\d.]*\d)?)/g, '$1 rupiah')
      .replace(/(?<![\d/])(\d+)\/(\d+)(?![\d/])/g, (_, atas: string, bawah: string) => (atas === '1' && PECAHAN_SATUAN[bawah]) || `${atas} per ${bawah}`));

const mesin = (): SpeechSynthesis | undefined => (typeof window === 'undefined' ? undefined : window.speechSynthesis);
const suaraIndonesia = (): SpeechSynthesisVoice | undefined => mesin()?.getVoices().find(suara => suara.lang.toLowerCase().startsWith('id'));

export type Ucapan = (() => void) & { jeda: () => void; lanjut: () => void; masihBerjalan: () => boolean };

/** `saatSelesai` dipanggil sekali: saat ucapan tuntas, saat mesin suara melapor galat (menunggu selama lama baca), atau saat batas cadangan habis. Dibatalkan = tak dipanggil. Mengembalikan pembatal yang juga bisa `jeda()` / `lanjut()` (HSL-077: sisa ucapan dipertahankan). */
export function ucapkan(teks: string, kecepatan: number, saatSelesai: () => void): Ucapan {
  const suara = suaraIndonesia();
  // HSL-114: suara jaringan Chrome berhenti sekitar 15 detik tanpa `onend`, jadi teks panjang diucapkan per kalimat, masing-masing dengan batas cadangan sendiri.
  const kalimat = teksUcapan(teks).split(/(?<=[.!?])\s+/).filter(Boolean);
  let batal = false;
  let waktu = 0;
  let batasCadanganMs = 0;
  let berikutKini: () => void = () => undefined;
  const selesai = () => { window.clearTimeout(waktu); if (!batal) { batal = true; saatSelesai(); } };
  const ucapkanKe = (urut: number) => {
    if (urut >= kalimat.length) { selesai(); return; }
    const bacaMs = lamaBacaMs(kalimat[urut]!, kecepatan);
    const berikut = () => { window.clearTimeout(waktu); if (!batal) ucapkanKe(urut + 1); };
    berikutKini = berikut;
    batasCadanganMs = bacaMs * BATAS_UCAPAN_KALI_BACA;
    // HSL-071: galat mesin suara tak boleh menjatuhkan layar; turun ke menunggu lama baca.
    try {
      const ucapan = new SpeechSynthesisUtterance(kalimat[urut]);
      ucapan.lang = BAHASA_SUARA;
      ucapan.rate = kecepatan;
      if (suara) ucapan.voice = suara;
      ucapan.onend = berikut;
      ucapan.onerror = () => { if (!batal) { window.clearTimeout(waktu); waktu = window.setTimeout(berikut, bacaMs); } };
      waktu = window.setTimeout(berikut, batasCadanganMs);
      mesin()!.speak(ucapan);
    } catch {
      window.clearTimeout(waktu);
      waktu = window.setTimeout(berikut, bacaMs);
    }
  };
  try { mesin()!.cancel(); mesin()!.resume(); /* pause() sebelumnya bisa membuat antrean baru ikut tertahan */ } catch { /* lanjut: ucapkanKe turun ke lama baca */ }
  ucapkanKe(0);
  const batalkan = () => { batal = true; window.clearTimeout(waktu); try { mesin()?.cancel(); } catch { /* sudah dibatalkan */ } };
  // Jeda menahan mesin dan batas cadangan; lanjut menyalakan keduanya lagi (kalimat yang sedang diucapkan diteruskan dari titik berhenti).
  const jeda = () => { window.clearTimeout(waktu); try { mesin()?.pause(); } catch { /* tanpa jeda: lanjut mengulang */ } };
  const lanjut = () => {
    if (batal) return;
    try { mesin()?.resume(); } catch { /* abaikan */ }
    window.clearTimeout(waktu);
    waktu = window.setTimeout(berikutKini, batasCadanganMs);
  };
  return Object.assign(batalkan, { jeda, lanjut, masihBerjalan: () => !batal });
}

export function useAdaSuaraIndonesia(): boolean {
  const [ada, setAda] = useState(() => !!suaraIndonesia());
  useEffect(() => {
    // Daftar suara dimuat tidak serentak di sebagian peramban.
    const perbarui = () => setAda(!!suaraIndonesia());
    mesin()?.addEventListener?.('voiceschanged', perbarui);
    return () => mesin()?.removeEventListener?.('voiceschanged', perbarui);
  }, []);
  return ada;
}
