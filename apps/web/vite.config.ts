import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { loadEnv, type Plugin } from 'vite';
import { identitasDariEnv, TANGGAL_BERLAKU_KEBIJAKAN, VERSI_KEBIJAKAN_PRIVASI } from './src/akun/identitasKebijakan';
import { halamanKebijakanStatis } from './src/kebijakanStatis';

// Versi engine bermakna (S6): commit terakhir yang mengubah engine atau math. Versi paket 0.0.1 tidak pernah naik.
function versiEngine(): string {
  try {
    return execSync('git log -1 --format=%h -- :/packages/engine :/packages/math', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || 'tak-diketahui';
  } catch {
    return 'tak-diketahui';
  }
}

// Versi aplikasi yang tampil di Beranda (W-06): commit + tanggal commit. Vercel menyediakan sha lewat env; lokal dari git.
function versiAplikasi(): string {
  try {
    const [sha, tanggal] = execSync('git log -1 --format=%h%n%cs', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n');
    return `${(process.env.VERCEL_GIT_COMMIT_SHA ?? sha).slice(0, 7)} · ${tanggal}`;
  } catch {
    return 'tak-diketahui';
  }
}

// SEC-036: /privasi.html statis dari diksi snapshot. Mode merek disamarkan (pra-peluncuran) tidak menerbitkannya.
function kebijakanStatis(): Plugin {
  let env: Record<string, string> = {};
  return {
    name: 'kebijakan-statis',
    apply: 'build',
    configResolved(config) { env = loadEnv(config.mode, config.envDir ?? process.cwd(), 'VITE_'); },
    generateBundle() {
      if (env.VITE_SAMARKAN_MEREK === '1') return;
      const snapshot = JSON.parse(readFileSync(new URL('./src/snapshot.json', import.meta.url), 'utf8'));
      const sisipan = { platform: 'LabWaris', ...identitasDariEnv(env), versi: VERSI_KEBIJAKAN_PRIVASI, tanggal: TANGGAL_BERLAKU_KEBIJAKAN };
      this.emitFile({ type: 'asset', fileName: 'privasi.html', source: halamanKebijakanStatis(snapshot.diksi, sisipan, './#/privasi') });
    },
  };
}

/** Teks (diksi dan materi/KB) di berkas sendiri: rilis yang hanya mengubah kode tidak membuat pengguna mengunduh ulang teks, dan sebaliknya. */
function pisahkanTeks(id: string): string | undefined {
  if (id.endsWith('/src/snapshot.json')) return 'teks-aplikasi';
  return /\.(md|json)\?raw$/.test(id) ? 'teks-materi' : undefined;
}

export default defineConfig({
  plugins: [react(), kebijakanStatis()],
  define: { __VERSI_ENGINE__: JSON.stringify(versiEngine()), __VERSI_APLIKASI__: JSON.stringify(versiAplikasi()) },
  json: { stringify: true },  // snapshot.json lewat JSON.parse: lebih cepat dibaca peramban daripada objek JS sebesar itu
  build: {
    target: 'es2022',  // top-level await di main.tsx
    rollupOptions: { output: { manualChunks: pisahkanTeks } },
  },
  // Supabase dikosongkan: tanpa ini .env.local membuat tes menghubungi database asli dan hasilnya ikut jaringan.
  test: { environment: 'jsdom', globals: true, env: { VITE_SAMARKAN_MEREK: '', VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: '' } },  // tes selalu mode merek normal; mode samaran diuji di merek.test.ts  // globals: Testing Library membersihkan DOM antar test
});
