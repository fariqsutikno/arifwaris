// Waktu aktif mengerjakan soal (spec 2026-12-13 §2.5): detik berjalan hanya selama tab terlihat. Murni; jam dan keterlihatan
// disuntik dari pemanggil supaya bisa diuji dengan jam palsu.

import { useEffect, useRef, useState } from 'react';

const MS_PER_DETIK = 1000;
const DETIK_PER_MENIT = 60;
const TIK_MS = 500;
/** Sama dengan check `percobaan_soal.detik_aktif` dan penilai kiriman. */
export const DETIK_AKTIF_MAKS = 86_400;

export interface KeadaanWaktu { ms: number; terakhir: number }

export function majuWaktu(keadaan: KeadaanWaktu, sekarang: number, terlihat: boolean): KeadaanWaktu {
  return { ms: terlihat ? keadaan.ms + Math.max(0, sekarang - keadaan.terakhir) : keadaan.ms, terakhir: sekarang };
}

export const detikDari = (ms: number): number => Math.floor(ms / MS_PER_DETIK);

export function teksMenitDetik(detik: number): string {
  return `${Math.floor(detik / DETIK_PER_MENIT)}:${String(detik % DETIK_PER_MENIT).padStart(2, '0')}`;
}

/** Sisa detik sampai batas; negatif bila sudah lewat. */
export const sisaBatas = (detik: number, batasMenit: number): number => batasMenit * DETIK_PER_MENIT - detik;

interface Sumber { sekarang: () => number; terlihat: () => boolean }
const SUMBER_BROWSER: Sumber = { sekarang: Date.now, terlihat: () => !document.hidden };

/** Detik aktif sejak `awalDetik`; berhenti saat `berjalan` false. `ambilTerakhir` memberi detik terkini ke penyimpan/pengirim. */
export function useWaktuAktif(awalDetik: number, berjalan: boolean, sumber: Sumber = SUMBER_BROWSER) {
  const keadaan = useRef<KeadaanWaktu>({ ms: awalDetik * MS_PER_DETIK, terakhir: sumber.sekarang() });
  const [detik, setDetik] = useState(awalDetik);
  useEffect(() => {
    keadaan.current = { ...keadaan.current, terakhir: sumber.sekarang() };
    if (!berjalan) return;
    const id = setInterval(() => {
      keadaan.current = majuWaktu(keadaan.current, sumber.sekarang(), sumber.terlihat());
      setDetik(detikDari(keadaan.current.ms));
    }, TIK_MS);
    return () => clearInterval(id);
  }, [berjalan]); // eslint-disable-line react-hooks/exhaustive-deps
  const ambilTerakhir = () => {
    if (berjalan) keadaan.current = majuWaktu(keadaan.current, sumber.sekarang(), sumber.terlihat());
    return detikDari(keadaan.current.ms);
  };
  return { detik, ambilTerakhir };
}
