// Mengisi kolom `ar` kunci yang sudah ada di apps/web/src/snapshot.json dari berkas JSON [{ kunci, ar }] hasil GPT.
// Semua-atau-tidak-sama-sekali: satu baris cacat menggagalkan seluruh impor. Sesudahnya: konten:pulihkan / perbarui-diksi.
// pakai: pnpm diksi:ar-impor <file.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { terapkanTerjemahan, type Terjemahan } from './diksi-ar-tulis';

const [jalurMasukan] = process.argv.slice(2);
if (!jalurMasukan) throw new Error('pakai: pnpm diksi:ar-impor <file.json>');
const jalurSnapshot = new URL('../apps/web/src/snapshot.json', import.meta.url);
const snapshot = JSON.parse(readFileSync(jalurSnapshot, 'utf8'));
const masukan: Terjemahan[] = JSON.parse(readFileSync(resolve(process.env.INIT_CWD ?? '.', jalurMasukan), 'utf8')).filter((baris: Terjemahan) => baris.ar);
terapkanTerjemahan(snapshot.diksi, masukan);
writeFileSync(jalurSnapshot, `${JSON.stringify(snapshot, null, 1)}\n`);
console.log(`${masukan.length} terjemahan Arab diimpor`);
