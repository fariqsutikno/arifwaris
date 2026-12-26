// Urutan wafat lewat pertanyaan berpasangan "Siapa yang wafat lebih dulu: A atau B?" (riset 7.3 L4).
// Orang baru hanya dibanding dengan yang wafat sesudah almarhum babaknya; pencarian biner, jadi n orang ≈ log₂(n+1) pertanyaan.

import { orangDalamKejadian, type IdOrang, type KejadianWafat } from '@waris/engine';
import type { Kasus } from './kasus';

/** Posisi kejadian yang memuat orang itu di urutan wafat; -1 = tidak ada (termasuk almarhum pertama). */
export const posisiWafat = (urutanWafat: KejadianWafat[], id: IdOrang): number =>
  urutanWafat.findIndex(kejadian => orangDalamKejadian([kejadian]).includes(id));

/** Satu orang yang mewakili kejadian saat dibandingkan: semua anggota kelompok wafat pada waktu yang sama. */
export const wakilKejadian = (kejadian: KejadianWafat): IdOrang => orangDalamKejadian([kejadian])[0]!;

/** `awal`, `bawah`, `atas` = posisi kejadian di urutan wafat; `calon` = wakil tiap kejadian. */
export interface Sisipan { calon: IdOrang[]; awal: number; bawah: number; atas: number }

export function mulaiSisip(kasus: Kasus, idMayitBabak: IdOrang): Sisipan {
  const awal = posisiWafat(kasus.urutanWafat, idMayitBabak) + 1;
  const calon = kasus.urutanWafat.slice(awal).map(wakilKejadian);
  return { calon, awal, bawah: 0, atas: calon.length };
}

export const pembanding = (sisipan: Sisipan): IdOrang | null =>
  sisipan.bawah >= sisipan.atas ? null : sisipan.calon[Math.floor((sisipan.bawah + sisipan.atas) / 2)]!;

export function jawabSisip(sisipan: Sisipan, orangBaruLebihDulu: boolean): Sisipan {
  const tengah = Math.floor((sisipan.bawah + sisipan.atas) / 2);
  return orangBaruLebihDulu ? { ...sisipan, atas: tengah } : { ...sisipan, bawah: tengah + 1 };
}

export const posisiAkhir = (sisipan: Sisipan): number => sisipan.awal + sisipan.bawah;
