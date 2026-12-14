// Suara dan waktu baca untuk tampilan Sinema: narasi dibacakan lewat speechSynthesis (id-ID). Tanpa suara Indonesia di
// perangkat, adegan berjalan memakai lama baca teks, jadi sinema tetap utuh dengan takarir saja.

import { useEffect, useState } from 'react';

const BAHASA_SUARA = 'id-ID';
const MS_PER_HURUF = 55;
const MIN_BACA_MS = 2200;
/** Batas cadangan: mesin suara yang macet tanpa `onend` tak boleh mengunci putar otomatis (HSL-054). */
const BATAS_UCAPAN_KALI_BACA = 3;

export const lamaBacaMs = (teks: string, kecepatan: number): number => Math.max(MIN_BACA_MS, teks.length * MS_PER_HURUF) / kecepatan;

/** Rupiah dan pecahan diucapkan sebagai kata ("Rp37.500.000" → "37.500.000 rupiah", "9/72" → "9 per 72"). */
export const teksUcapan = (teks: string): string =>
  teks.replace(/Rp\s?(\d(?:[\d.]*\d)?)/g, '$1 rupiah').replace(/(\d+)\/(\d+)/g, '$1 per $2');

const mesin = (): SpeechSynthesis | undefined => (typeof window === 'undefined' ? undefined : window.speechSynthesis);
const suaraIndonesia = (): SpeechSynthesisVoice | undefined => mesin()?.getVoices().find(suara => suara.lang.toLowerCase().startsWith('id'));

/** `saatSelesai` dipanggil sekali: saat ucapan tuntas, saat mesin suara melapor galat (menunggu selama lama baca), atau saat batas cadangan habis. Dibatalkan = tak dipanggil. Mengembalikan pembatal. */
export function ucapkan(teks: string, kecepatan: number, saatSelesai: () => void): () => void {
  const suara = suaraIndonesia();
  const ucapan = new SpeechSynthesisUtterance(teksUcapan(teks));
  ucapan.lang = BAHASA_SUARA;
  ucapan.rate = kecepatan;
  if (suara) ucapan.voice = suara;
  let batal = false;
  let waktu = 0;
  const selesai = () => { window.clearTimeout(waktu); if (!batal) { batal = true; saatSelesai(); } };
  const bacaMs = lamaBacaMs(teks, kecepatan);
  ucapan.onend = selesai;
  ucapan.onerror = () => { if (!batal) { window.clearTimeout(waktu); waktu = window.setTimeout(selesai, bacaMs); } };
  waktu = window.setTimeout(selesai, bacaMs * BATAS_UCAPAN_KALI_BACA);
  mesin()!.cancel();
  mesin()!.speak(ucapan);
  return () => { batal = true; window.clearTimeout(waktu); mesin()?.cancel(); };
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
