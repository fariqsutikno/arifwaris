// Isian yang belum beres (bertanda data-tahan: tahun setengah jadi, ketikan rupiah yang ditolak) tidak boleh ditinggal
// diam-diam. Lanjut/Selesai ditahan SEKALI dengan fokus ke kotaknya (pesannya sudah tampil di situ); ketukan kedua jalan.

import { gulirKe } from '../layar/keluarga/gulir';

export function tahanIsianBermasalah(): boolean {
  const belumDitegur = [...document.querySelectorAll<HTMLInputElement>('input[data-tahan]')].filter(kotak => !kotak.dataset['ditegur']);
  for (const kotak of belumDitegur) kotak.dataset['ditegur'] = 'ya';
  belumDitegur[0]?.focus();
  gulirKe(belumDitegur[0]);
  return belumDitegur.length > 0;
}

/** Dipanggil saat isinya diubah: isi yang baru boleh ditegur lagi. */
export const lupakanTeguran = (kotak: HTMLInputElement): void => { delete kotak.dataset['ditegur']; };
