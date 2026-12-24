// Menghasilkan daftar kunci diksi yang belum berbahasa Arab untuk paket instruksi GPT (docs/diksi-ar-kit).
// pakai: pnpm --filter @waris/skrip diksi-ar:paket   -> docs/diksi-ar-kit/belum-arab.json (+ ringkasan per halaman)
import { readFileSync, writeFileSync } from 'node:fs';
import { daftarBelumArab, type ButirDiksi } from './diksi-ar-tulis';

const snapshot: { diksi: ButirDiksi[] } = JSON.parse(readFileSync(new URL('../apps/web/src/snapshot.json', import.meta.url), 'utf8'));
const belum = daftarBelumArab(snapshot.diksi);
const keluaran = new URL('../docs/diksi-ar-kit/belum-arab.json', import.meta.url);
writeFileSync(keluaran, `${JSON.stringify(belum.map(({ kunci, id }) => ({ kunci, id, ar: '' })), null, 1)}\n`);
const perHalaman: Record<string, number> = {};
for (const { kunci } of belum) { const halaman = kunci.split('.')[0] ?? kunci; perHalaman[halaman] = (perHalaman[halaman] ?? 0) + 1; }
console.log(`${belum.length} dari ${snapshot.diksi.length} kunci belum berbahasa Arab`, perHalaman);
