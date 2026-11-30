// scripts/panduan-impor/tulis.ts
// Menerima konten/panduan-fitur.json, memeriksanya dengan skema yang sama dengan portal, lalu menulisnya sebagai REVISI DRAF
// (tidak terbit; pemilik meninjau dan menerbitkan lewat portal). Isi yang sama dengan revisi terakhir dilewati.
import { bacaIsi, type IsiPanduanFitur } from '@waris/content';
import type { RepositoriEditorial, RepositoriKonten } from '@waris/data';

export interface RepoImpor { konten: RepositoriKonten; editorial: RepositoriEditorial }
export interface EntriPanduan extends IsiPanduanFitur { slug: string }
export interface HasilImpor { ditulis: string[]; dilewati: string[] }

/** Daftar entri dari berkas JSON; melempar bila ada yang tak lolos skema atau slug kembar. */
export function bacaBerkasPanduan(berkas: unknown): EntriPanduan[] {
  const entri = (berkas as { entri?: Array<IsiPanduanFitur & { slug: string }> }).entri;
  if (!Array.isArray(entri)) throw new Error('berkas panduan: kunci "entri" harus berupa daftar');
  const sudahAda = new Set<string>();
  return entri.map(({ slug, ...isi }) => {
    const hasil = bacaIsi('panduan_fitur', isi);
    if (!hasil.ok) throw new Error(`panduan ${slug}: ${hasil.galat}`);
    if (!slug || sudahAda.has(slug)) throw new Error(`panduan: slug kosong atau kembar (${slug})`);
    sudahAda.add(slug);
    return { slug, ...hasil.isi };
  });
}

export async function imporPanduan(repo: RepoImpor, daftar: EntriPanduan[], kering: boolean): Promise<HasilImpor> {
  const entriAda = new Map((await repo.konten.daftarEntri('panduan_fitur')).map(entri => [entri.slug, entri]));
  const hasil: HasilImpor = { ditulis: [], dilewati: [] };
  for (const [urutan, { slug, ...isi }] of daftar.entries()) {
    const entri = entriAda.get(slug);
    if (entri?.revisiTerakhir && !entri.revisiTerakhir.diabaikan && stabil(entri.revisiTerakhir.isi) === stabil(isi)) { hasil.dilewati.push(slug); continue; }
    hasil.ditulis.push(slug);
    if (kering) continue;
    const entriId = entri?.entriId ?? await repo.editorial.buatEntri('panduan_fitur', slug, urutan);
    await repo.editorial.buatDraf(entriId, 'panduan_fitur', isi, []);
  }
  return hasil;
}

/** JSON dengan kunci terurut: jsonb di Postgres tidak menjaga urutan kunci. */
function stabil(nilai: unknown): string {
  return JSON.stringify(nilai, (_kunci, isi) => (isi && typeof isi === 'object' && !Array.isArray(isi)
    ? Object.fromEntries(Object.entries(isi).sort(([a], [b]) => a.localeCompare(b))) : isi));
}
