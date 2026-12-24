// "Standar konten yang baik" per jenis, ditampilkan di atas form. Sumber tunggalnya bagian 17 docs/panduan-tim-keilmuan.md:
// berkas itu dibaca saat build, jadi mengubah panduan tidak perlu menyalin ke sini.
import type { JenisKonten } from '@waris/content';
import panduanMd from '../../../../docs/panduan-tim-keilmuan.md?raw';

const KUNCI_UMUM = 'umum';

/** Butir "- ..." di bawah tiap judul "### kunci" pada bagian 17. */
export function bacaRingkasanPortal(md: string): Record<string, readonly string[]> {
  const bagian17 = md.split(/^## 17\. /m)[1] ?? '';
  const hasil: Record<string, string[]> = {};
  let kunci: string | null = null;
  for (const baris of bagian17.split('\n')) {
    const judul = /^### (\S+)\s*$/.exec(baris);
    if (judul) { kunci = judul[1]!; hasil[kunci] = []; }
    else if (kunci && baris.startsWith('- ')) hasil[kunci]!.push(baris.slice(2).trim());
  }
  return hasil;
}

const RINGKASAN = bacaRingkasanPortal(panduanMd);

export const PANDUAN_UMUM: readonly string[] = RINGKASAN[KUNCI_UMUM] ?? [];

export const PANDUAN_JENIS: Partial<Record<JenisKonten, readonly string[]>> = Object.fromEntries(
  Object.entries(RINGKASAN).filter(([kunci]) => kunci !== KUNCI_UMUM),
);
