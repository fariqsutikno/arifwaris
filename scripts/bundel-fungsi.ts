// Membangun bundel edge function `catat-percobaan` (penilai.js), `amin` (amin.js), dan `soal-hari-ini` (rencana.js): `pnpm fungsi:bundel`, jalankan sebelum `supabase functions deploy`.
// Versi engine = commit terakhir yang mengubah engine/math (sama dengan build web), ditanam sebagai VERSI_ENGINE.
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { kodePilihan } from '../packages/content/src/soal.ts';
import { bacaPelajaran } from '../packages/content/src/materi.ts';

const versiEngine = (() => {
  try {
    return execSync('git log -1 --format=%h -- :/packages/engine :/packages/math', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || 'tak-diketahui';
  } catch { return 'tak-diketahui'; }
})();

// Paket konten membaca KB dengan impor Vite `?raw`; di sini dijadikan teks mentah.
const teksMentah = {
  name: 'teks-mentah',
  setup(pembangun: import('esbuild').PluginBuild) {
    pembangun.onResolve({ filter: /\?raw$/ }, ({ path, resolveDir }) => ({ path: resolve(resolveDir, path.replace(/\?raw$/, '')), namespace: 'teks-mentah' }));
    pembangun.onLoad({ filter: /.*/, namespace: 'teks-mentah' }, ({ path }) => ({ contents: readFileSync(path, 'utf8'), loader: 'text' }));
  },
};

for (const { fungsi, keluaran } of [{ fungsi: 'catat-percobaan', keluaran: 'penilai.js' }, { fungsi: 'amin', keluaran: 'amin.js' }, { fungsi: 'soal-hari-ini', keluaran: 'rencana.js' }]) {
  await build({
    entryPoints: [`supabase/functions/${fungsi}/masuk.ts`],
    outfile: `supabase/functions/${fungsi}/${keluaran}`,
    bundle: true, format: 'esm', platform: 'neutral', target: 'es2022', minify: true, plugins: [teksMentah],
    // Hanya penilai yang mencatat versi engine pada percobaan; amin tidak memakainya.
    ...(fungsi === 'catat-percobaan' ? { banner: { js: `export const VERSI_ENGINE=${JSON.stringify(versiEngine)};` } } : {}),
  });
  console.log(`${fungsi}/${keluaran} dibangun (engine ${versiEngine})`);
}

// Kode pilihan benar tiap soal pelajaran yang dipakai sebagai kuis bab sementara (lihat apps/web/src/konten/materiSementara.ts): belum ada di
// basis data, jadi ujian-latihan menilainya dari daftar ini. Jalankan ulang tiap soal di konten/materi berubah.
const kuisMateri = Object.fromEntries(readdirSync('konten/materi', { recursive: true, encoding: 'utf8' })
  .filter(nama => /^modul-[^/]+\/[^/]*-[^/]*\.md$/.test(nama)).sort()
  .flatMap(nama => bacaPelajaran(readFileSync(`konten/materi/${nama}`, 'utf8'), nama).blok)
  .flatMap(blok => (blok.jenis === 'soal' ? [[blok.soal.kode, kodePilihan(blok.soal.pilihan[blok.soal.indeksBenar]!)]] : [])));
writeFileSync('supabase/functions/ujian-latihan/kuisMateri.js', `export const KUIS_MATERI=${JSON.stringify(kuisMateri)};\n`);
console.log(`ujian-latihan/kuisMateri.js dibangun (${Object.keys(kuisMateri).length} soal)`);
