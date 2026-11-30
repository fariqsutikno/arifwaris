// `pnpm amin:kb [--keluar <berkas.json>]`: membaca docs/kb/*.md, memotong per sub-bab, dan menulis JSON
// [{ id, bab, judul, isi, refs }] siap di-upsert ke kb_potongan. Tidak menyentuh database; pengisi tabel (service role)
// memakai keluaran ini. Tanpa --keluar: ringkasan saja.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { potongKb } from './potong';

const FOLDER_KB = join(import.meta.dirname, '../../docs/kb');
// Bab berisi hukum (00–19); PROJECT_SYSTEM_INSTRUCTION.md dan SYSTEM_PROMPT.md bukan bab. 17 = daftar rujukan, masuk lewat entri rujukan.
const POLA_BAB = /^\d{2}[a-z]?_.*\.md$/;
const BAB_DILEWATI = /^17_/;

const berkas = readdirSync(FOLDER_KB).filter(n => POLA_BAB.test(n) && !BAB_DILEWATI.test(n)).sort();
const potongan = berkas.flatMap(nama => potongKb(nama, readFileSync(join(FOLDER_KB, nama), 'utf8')));

const argumenKeluar = process.argv.indexOf('--keluar');
if (argumenKeluar >= 0) {
  const tujuan = process.argv[argumenKeluar + 1];
  if (!tujuan) throw new Error('--keluar butuh nama berkas');
  writeFileSync(tujuan, JSON.stringify(potongan, null, 2) + '\n');
}
console.log(`${potongan.length} potongan dari ${berkas.length} berkas${argumenKeluar >= 0 ? ` → ${process.argv[argumenKeluar + 1]}` : ''}`);
