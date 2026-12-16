// Jembatan server ↔ murni: `bahan_lencana` (snake_case jsonb) → `RekapLencana`, dan hasil evaluasi → baris yang ditulis ke tabel.
// `adaPeriksaSalah` tidak dibaca pengukur lencana mana pun, jadi tidak dikirim server.

import type { Tingkat } from '@waris/content';
import type { PredikatSoal } from '../penguasaan/tipe.js';
import type { HasilLencana } from './evaluasiLencana.js';
import type { RekapLencana } from './pengukur.js';

export interface BahanLencana {
  zona: string;
  kuis_penuh: number;
  streak_terpanjang: number;
  hari_aktif: string[];
  capaian: Array<{ modul: number; tingkat: number }>;
  hasil: Array<{ soal_id: string; modul: number[]; tingkat: Tingkat; label: string[]; predikat: PredikatSoal | null; detik_aktif: number | null;
    selesai_pada: string | null; periksa_pertama_benar: boolean; terakhir_disentuh: string }>;
}

export const rekapLencanaDariBahan = (bahan: BahanLencana): RekapLencana => ({
  zonaWaktu: bahan.zona, kuisPenuh: bahan.kuis_penuh, streakTerpanjang: bahan.streak_terpanjang, hariAktif: bahan.hari_aktif, capaian: bahan.capaian,
  hasil: bahan.hasil.map(baris => ({ soalId: baris.soal_id, modul: baris.modul, tingkat: baris.tingkat, label: baris.label, predikat: baris.predikat,
    detikAktif: baris.detik_aktif, selesaiPada: baris.selesai_pada, terakhirDisentuh: baris.terakhir_disentuh, periksaPertamaBenar: baris.periksa_pertama_benar, adaPeriksaSalah: false })),
});

/** Lencana tidak pernah diturunkan: tiap tingkat 1..n ditulis `on conflict do nothing`; kemajuan hanya untuk lencana yang sudah mulai (nilai > 0). */
export function tulisanLencana(hasil: readonly HasilLencana[]) {
  return {
    didapat: hasil.flatMap(isi => Array.from({ length: isi.tingkat }, (_, urut) => ({ kunci: isi.kunci, tingkat: urut + 1 }))),
    kemajuan: hasil.filter(isi => isi.nilai > 0).map(isi => ({ kunci: isi.kunci, nilai: isi.nilai })),
  };
}
