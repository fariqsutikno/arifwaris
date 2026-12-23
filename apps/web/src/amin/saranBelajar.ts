// Saran belajar (spec AMIN 6.4): AI tidak memilih pelajaran. Untuk jawaban cakupan "belajar" yang tidak membawa tujuan,
// klien menambahkan tujuan "pelajaran berikutnya" dari progres. Murni: slug berikutnya dihitung pemanggil.

import type { JawabanAmin } from '@waris/data';

/** Slug pelajaran pertama yang belum selesai, menurut urutan daftar; undefined bila semua selesai. */
export const pelajaranBerikutnya = (urutanSlug: readonly string[], selesai: ReadonlySet<string>): string | undefined =>
  urutanSlug.find(slug => !selesai.has(slug));

export function denganSaranBelajar(jawaban: JawabanAmin, slugBerikutnya: string | undefined): JawabanAmin {
  return jawaban.cakupan === 'belajar' && !jawaban.tujuan && slugBerikutnya
    ? { ...jawaban, tujuan: { id: 'materi', param: slugBerikutnya } } : jawaban;
}
