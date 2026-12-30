// Materi publik sementara dari repo; hapus penggabungan ini setelah materi diterbitkan lewat portal.
import { bacaPelajaran, type Modul, type Pelajaran, type Potongan, type SoalKuis } from '@waris/content';
import { bacaBerkasKasus, type Kasus } from '@waris/latihan';

import kerangka from '../../../../docs/materi-kit/kerangka-kurikulum.md?raw';

const berkasPelajaran = import.meta.glob('../../../../konten/materi/modul-*/*-*.md', { query: '?raw', import: 'default', eager: true });
const pelajaranSementara = Object.entries(berkasPelajaran).map(([nama, teks]) => ({
  ...bacaPelajaran(teks as string, nama), perluCek: true,
}));
const berkasKasus = import.meta.glob('../../../../konten/materi/kasus/*.waris.json', { query: '?raw', import: 'default', eager: true });

/** `dipertahankan` = slug yang sedang dipratinjau di portal admin: isinya tidak boleh ditimpa berkas repo. */
export function gabungMateriSementara(terbit: Pelajaran[], dipertahankan: ReadonlySet<string> = new Set()): Pelajaran[] {
  const menurutSlug = new Map(terbit.map(pelajaran => [pelajaran.slug, pelajaran]));
  for (const pelajaran of pelajaranSementara.filter(p => !dipertahankan.has(p.slug))) menurutSlug.set(pelajaran.slug, pelajaran);
  return [...menurutSlug.values()].sort((kiri, kanan) => kiri.modul - kanan.modul || kiri.urutan - kanan.urutan);
}

/** Soal kuis beserta bab kurikulumnya. Bab KB saja tidak cukup: modul 14 dan 15 tidak punya bab KB sendiri. */
export type SoalKuisBermodul = SoalKuis & { modul: number };

/** Soal pelajaran yang hanya masuk akal setelah membaca contoh di halamannya, jadi tidak dipakai di kuis bab. */
export const KODE_BERGANTUNG_CONTOH: ReadonlySet<string> = new Set([
  'K-1.3-1', 'K-1.3-4', 'K-1.3-5', 'K-2.3-4', 'K-2.4-4', 'K-2.4-5', 'K-3.2-4', 'K-7.1-2', 'K-8.2-3', 'K-8.3-1', 'K-10.2-1',
  'K-11.2-2', 'K-11.3-1', 'K-11.3-2', 'K-11.3-3', 'K-11.5-2', 'K-12.3-3', 'K-13.4-1', 'K-13.4-2', 'K-13.4-3',
  'K-14.2-1', 'K-14.2-3', 'K-14.4-2', 'K-14.4-3', 'K-14.4-4', 'K-14.6-2',
]);

/** Di luar halamannya, tautan ke bagian pelajaran tidak punya tujuan; diarahkan ke pelajarannya. */
const tautkanKePelajaran = (slug: string) => (potongan: Potongan): Potongan =>
  potongan.jenis === 'tautanBagian' ? { jenis: 'tautanPelajaran', slug } : potongan;

/** Soal di dalam pelajaran dipakai juga sebagai kuis bab, sampai tim menerbitkan soal kuis tersendiri. */
export const soalKuisSementara: SoalKuisBermodul[] = pelajaranSementara
  .sort((kiri, kanan) => kiri.modul - kanan.modul || kiri.urutan - kanan.urutan)
  .flatMap(({ blok, modul, slug }) => blok.flatMap(isi => (isi.jenis !== 'soal' || KODE_BERGANTUNG_CONTOH.has(isi.soal.kode) ? [] : [{
    ...isi.soal, modul, sumber: `materi:${slug}`,
    pembahasan: isi.soal.pembahasan.map(tautkanKePelajaran(slug)),
    alasanPilihan: isi.soal.alasanPilihan.map(alasan => alasan.map(tautkanKePelajaran(slug))),
  }])));

export function bacaKasusMateri(nama: string): Kasus | undefined {
  const teks = berkasKasus[`../../../../konten/materi/kasus/${nama}`];
  if (typeof teks !== 'string') return undefined;
  const bacaan = bacaBerkasKasus(teks);
  if (!bacaan.berhasil) throw bacaan.galat;
  return bacaan.kasus;
}

export function gabungModulSementara(terbit: Modul[]): Modul[] {
  const menurutNomor = new Map(terbit.map(modul => [modul.nomor, modul]));
  for (const cocok of kerangka.matchAll(/^### Modul (\d+) · (.+)$/gm)) {
    const nomor = Number(cocok[1]);
    menurutNomor.set(nomor, {
      nomor, judul: cocok[2]!,
      ringkas: pelajaranSementara.filter(pelajaran => pelajaran.modul === nomor).map(pelajaran => pelajaran.judul).join(' · '),
    });
  }
  return [...menurutNomor.values()].sort((kiri, kanan) => kiri.nomor - kanan.nomor);
}
