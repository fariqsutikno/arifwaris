// scripts/panduan-impor/main.ts — `pnpm panduan:impor [--kering]`
// Menulis konten/panduan-fitur.json ke database sebagai revisi draf lewat akun impor. `--kering`: hanya mencetak rencana.
import { readFileSync } from 'node:fs';
import { bacaBerkasPanduan, imporPanduan, type RepoImpor } from './tulis';

const kering = process.argv.includes('--kering');
const daftar = bacaBerkasPanduan(JSON.parse(readFileSync(new URL('../../konten/panduan-fitur.json', import.meta.url), 'utf8')));

let repo: RepoImpor;
let tujuan = 'kering';
if (kering) {
  const { buatMemori } = await import('@waris/data');
  repo = buatMemori({ sesi: { userId: 'kering', email: 'kering@lokal' }, peran: { kering: 'admin' } });
} else {
  const { masukSebagaiImpor } = await import('../pulihkan/masuk');
  ({ repo, url: tujuan } = await masukSebagaiImpor());
}
const hasil = await imporPanduan(repo, daftar, kering);
for (const slug of hasil.ditulis) console.log(`${kering ? 'akan ditulis' : 'draf'}: panduan_fitur/${slug}`);
for (const slug of hasil.dilewati) console.log(`dilewati (isi sama): panduan_fitur/${slug}`);
console.log(`\n${tujuan}: ${hasil.ditulis.length} entri${kering ? ' akan ditulis (kering)' : ' ditulis sebagai draf'}; ${hasil.dilewati.length} dilewati`);
