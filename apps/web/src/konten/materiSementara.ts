// Materi publik sementara dari repo; hapus penggabungan ini setelah materi diterbitkan lewat portal.
import { bacaPelajaran, type Modul, type Pelajaran } from '@waris/content';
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
