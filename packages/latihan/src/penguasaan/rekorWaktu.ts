// Rekor dan rata-rata waktu soal hitung per bab × tingkat (spec 2026-12-13 §2.5).
// Hanya soal `mandiri` yang masuk; waktu aktif (`detikAktif`) dikirim perangkat dan tidak dipercaya untuk XP.

import type { Tingkat } from '@waris/content';
import type { HasilSoal } from './tipe.js';

/** Rata-rata dari 5 soal terakhir (mockup v2, seperti Ao5). */
export const RATA_RATA_DARI = 5;

export type HasilBerwaktu = Pick<HasilSoal, 'modul' | 'tingkat' | 'predikat' | 'detikAktif' | 'selesaiPada'>;
export interface WaktuBab { rekor: number; rata: number; dari: number }

/** Soal berlabel beberapa bab masuk rekor tiap babnya. Null bila belum ada soal mandiri bertanda waktu. */
export function ringkasWaktu(hasil: readonly HasilBerwaktu[], modul: number, tingkat: Tingkat): WaktuBab | null {
  const mandiri = hasil
    .filter((soal): soal is HasilBerwaktu & { detikAktif: number; selesaiPada: string } =>
      soal.predikat === 'mandiri' && soal.tingkat === tingkat && soal.modul.includes(modul) && soal.detikAktif !== null && soal.selesaiPada !== null)
    .sort((a, b) => Date.parse(b.selesaiPada) - Date.parse(a.selesaiPada));
  if (mandiri.length === 0) return null;
  const terbaru = mandiri.slice(0, RATA_RATA_DARI);
  return {
    rekor: Math.min(...mandiri.map(soal => soal.detikAktif)),
    rata: Math.round(terbaru.reduce((jumlah, soal) => jumlah + soal.detikAktif, 0) / terbaru.length),
    dari: terbaru.length,
  };
}
