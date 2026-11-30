// `pnpm amin:kb [--keluar <berkas.json>] [--upsert [--ya]]`: membaca docs/kb/*.md, memotong per sub-bab, lalu
//   --keluar  menulis JSON [{ id, bab, judul, isi, refs, madzhab, akar }];
//   --upsert  mengisi kb_potongan (service role dari SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY di shell atau scripts/.env)
//             dan menghapus baris yang tak ada lagi di KB. Tujuan jarak jauh hanya jalan dengan --ya (seperti bank:bangun).
// Tanpa keduanya: ringkasan saja.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { akarTeks } from '../../supabase/functions/amin/logika.ts';
import { pilihBerkasKb, potongKb } from './potong';

const FOLDER_KB = join(import.meta.dirname, '../../docs/kb');
const HOST_LOKAL = ['localhost', '127.0.0.1', '[::1]'];

const berkas = pilihBerkasKb(readdirSync(FOLDER_KB));
const potongan = berkas.flatMap(nama => potongKb(nama, readFileSync(join(FOLDER_KB, nama), 'utf8')))
  .map(p => ({ ...p, akar: akarTeks(`${p.judul} ${p.isi}`) }));   // kolom pencarian, bukan isi KB (lihat logika.ts bagian 3)
const argumen = process.argv.slice(2);
console.log(`${potongan.length} potongan dari ${berkas.length} berkas`);

const urutKeluar = argumen.indexOf('--keluar');
if (urutKeluar >= 0) {
  const tujuan = argumen[urutKeluar + 1];
  if (!tujuan) throw new Error('--keluar butuh nama berkas');
  writeFileSync(tujuan, JSON.stringify(potongan, null, 2) + '\n');
  console.log(`ditulis ke ${tujuan}`);
}

if (argumen.includes('--upsert')) {
  await import('../env');   // memuat scripts/.env hanya untuk --upsert
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: kunciServis } = process.env;
  if (!url || !kunciServis) throw new Error('SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi (di shell, atau scripts/.env)');
  const host = new URL(url).hostname;
  if (!HOST_LOKAL.includes(host) && !argumen.includes('--ya')) throw new Error(`tujuan jarak jauh (${host}): ulangi dengan --ya bila memang sengaja`);
  const { isiKbPotongan } = await import('./isi');
  const { diisi, dihapus } = await isiKbPotongan(url, kunciServis, potongan);
  console.log(`kb_potongan di ${host}: ${diisi} baris diisi, ${dihapus} baris usang dihapus`);
}
