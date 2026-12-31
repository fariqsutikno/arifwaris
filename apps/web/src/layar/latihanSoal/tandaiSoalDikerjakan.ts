// Soal hitung selesai (benar, dibuka jawabannya, atau dikirim di ujian): masuk progres Latihan dan jejak belajar terbaru.

import type { SoalHitung } from '@waris/content';
import { catatAktivitas } from '../../preferensi';
import { catatLatihan } from '../../progres';
import { judulSoalTampil } from '../belajar/judulSoal';

/** `benar` = tebakan tepat sebelum jawaban dibuka; hanya itu yang memberi XP soal hitung (spec tahap 5). */
export function tandaiSoalDikerjakan(soal: SoalHitung, benar: boolean): void {
  catatLatihan('hitung', soal.kode, benar, null);
  catatAktivitas({ jenis: 'soal', kode: soal.kode, judul: judulSoalTampil(soal, true), waktu: Date.now() });
}
