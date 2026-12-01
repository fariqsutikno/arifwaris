// Materi publik sementara dari repo; hapus penggabungan ini setelah materi diterbitkan lewat portal.
import { bacaPelajaran, type Pelajaran } from '@waris/content';
import { bacaBerkasKasus, type Kasus } from '@waris/latihan';

const berkasPelajaran = import.meta.glob('../../../../konten/materi/modul-*/*-*.md', { query: '?raw', import: 'default', eager: true });
const pelajaranSementara = Object.entries(berkasPelajaran).map(([nama, teks]) => ({
  ...bacaPelajaran(teks as string, nama), perluCek: true,
}));
const berkasKasus = import.meta.glob('../../../../konten/materi/kasus/*.waris.json', { query: '?raw', import: 'default', eager: true });

export function gabungMateriSementara(terbit: Pelajaran[]): Pelajaran[] {
  const menurutSlug = new Map(terbit.map(pelajaran => [pelajaran.slug, pelajaran]));
  for (const pelajaran of pelajaranSementara) menurutSlug.set(pelajaran.slug, pelajaran);
  return [...menurutSlug.values()].sort((kiri, kanan) => kiri.modul - kanan.modul || kiri.urutan - kanan.urutan);
}

export function bacaKasusMateri(nama: string): Kasus | undefined {
  const teks = berkasKasus[`../../../../konten/materi/kasus/${nama}`];
  if (typeof teks !== 'string') return undefined;
  const bacaan = bacaBerkasKasus(teks);
  if (!bacaan.berhasil) throw bacaan.galat;
  return bacaan.kasus;
}
