// Membaca docs/kb/*.md menjadi potongan siap-isi: potongan + kolom pencarian turunan (akar kata, pertanyaan contoh dari berkas JSON).
// Satu-satunya jalur dari KB ke kb_potongan: dipakai `pnpm amin:kb` dan generator pertanyaan contoh.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { akarTeks } from '../../supabase/functions/amin/logika.ts';
import type { PotonganSiapIsi } from './isi';
import { BERKAS_CONTOH, CATATAN_BERKAS, contohDipakai, type BerkasContoh } from './pertanyaan-contoh';
import { pilihBerkasKb, potongKb, type PotonganKb } from './potong';

const FOLDER_KB = join(import.meta.dirname, '../../docs/kb');

export function bacaPotonganKb(): { potongan: PotonganKb[]; jumlahBerkas: number } {
  const berkas = pilihBerkasKb(readdirSync(FOLDER_KB));
  return { potongan: berkas.flatMap(nama => potongKb(nama, readFileSync(join(FOLDER_KB, nama), 'utf8'))), jumlahBerkas: berkas.length };
}

export const bacaBerkasContoh = (): BerkasContoh =>
  existsSync(BERKAS_CONTOH) ? JSON.parse(readFileSync(BERKAS_CONTOH, 'utf8')) as BerkasContoh : { catatan: CATATAN_BERKAS, entri: {} };

export const siapkanUntukIsi = (potongan: readonly PotonganKb[], berkasContoh: BerkasContoh): PotonganSiapIsi[] =>
  potongan.map(p => ({ ...p, akar: akarTeks(`${p.judul} ${p.isi}`), pertanyaan_contoh: contohDipakai(p, berkasContoh).join('\n') }));
