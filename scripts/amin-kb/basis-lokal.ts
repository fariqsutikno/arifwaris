// Jembatan ke basis Supabase LOKAL untuk skrip pengukur/uji pencarian KB: menyiapkan JSON potongan dari `pnpm amin:kb`, memuatnya
// dalam SATU transaksi yang selalu di-rollback (kb_potongan tidak berubah), dan menjalankan SQL lewat psql.
// Dipakai `pnpm db:tes:kb` dan `pnpm amin:ukur-kb`; tak menyentuh basis jarak jauh (alamat dari `supabase status`).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const UKURAN_KELUARAN_MAKS_BYTE = 64 * 1024 * 1024;

export const literalSql = (teks: string) => `'${teks.replace(/'/g, "''")}'`;

export function bacaKbSebagaiJson(): string {
  const berkas = join(mkdtempSync(join(tmpdir(), 'kb-')), 'kb.json');
  execFileSync('pnpm', ['amin:kb', '--keluar', berkas], { stdio: 'ignore' });
  const json = readFileSync(berkas, 'utf8');
  if (json.includes('$kb$')) throw new Error('penanda kutip dolar muncul di KB');
  return json;
}

/** Awal transaksi: muat semua potongan. Pemanggil menambah kueri lalu `rollback;`. */
export const sqlMuatKb = (json: string) => `begin;
insert into kb_potongan (id, bab, judul, isi, refs, madzhab, akar, pertanyaan_contoh)
  select id, bab, judul, isi, array(select jsonb_array_elements_text(refs)), madzhab, akar, pertanyaan_contoh
  from jsonb_to_recordset($kb$${json}$kb$::jsonb) as x(id text, bab text, judul text, isi text, refs jsonb, madzhab text, akar text, pertanyaan_contoh text)
  on conflict (id) do update set isi = excluded.isi, madzhab = excluded.madzhab, judul = excluded.judul, refs = excluded.refs, akar = excluded.akar, pertanyaan_contoh = excluded.pertanyaan_contoh;`;

/** Satu baris keluaran "label|madzhab|id~madzhab~skor,id~madzhab~skor,..." menurut URUTAN ASLI cari_kb (WITH ORDINALITY, bukan urut ulang). */
export const sqlCariKb = (label: string, kueri: string, batas: number, madzhab: string) =>
  `select ${literalSql(label)} || '|${madzhab}|' || coalesce(string_agg(r.id || '~' || r.madzhab || '~' || r.peringkat, ',' order by r.n), '') from cari_kb(${literalSql(kueri)}, ${batas}, '${madzhab}') with ordinality as r(id, bab, judul, isi, refs, madzhab, peringkat, n);`;

export function jalankanSql(sql: string): string[] {
  const env = Object.fromEntries(execFileSync('supabase', ['status', '-o', 'env'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    .trim().split('\n').map(baris => { const [k, ...v] = baris.split('='); return [k, v.join('=').replace(/^"|"$/g, '')]; }));
  return execFileSync('psql', [env.DB_URL!, '-v', 'ON_ERROR_STOP=1', '-qtA'], { input: sql, encoding: 'utf8', maxBuffer: UKURAN_KELUARAN_MAKS_BYTE }).trim().split('\n');
}
