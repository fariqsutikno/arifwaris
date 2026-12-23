// Sekali jalan saat muat: semua jawaban kuis di perangkat (progres, sesi, antrean luring) berpindah dari nomor pilihan ke kode.
// Aman diulang: kode tidak diubah lagi. Data dari akun yang masih bernomor dikonversi saat dibaca (jawabanKuis.ts).

import { migrasiJawabanAntrean } from './akun/antrean';
import { migrasiJawabanSesiKuis } from './layar/latihanSoal/sesiKuisLokal';
import { migrasiJawabanLatihan } from './progres';

export function migrasiJawabanKuis(): void {
  migrasiJawabanLatihan();
  migrasiJawabanSesiKuis();
  migrasiJawabanAntrean();
}
