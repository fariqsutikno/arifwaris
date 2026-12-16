// Membangun bundel edge function `catat-percobaan` (penilai.js), `amin` (amin.js), dan `soal-hari-ini` (rencana.js): `pnpm fungsi:bundel`, jalankan sebelum `supabase functions deploy`.
// Versi engine = commit terakhir yang mengubah engine/math (sama dengan build web), ditanam sebagai VERSI_ENGINE.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'esbuild';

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
