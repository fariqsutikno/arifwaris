// Orkestrasi dua titik masuk (`/api/profil`, `/api/profil-kartu`): baca env, ambil profil, bentuk Response. Dipisah dari berkas
// api/*.ts supaya bisa diuji tanpa Vercel. Pribadi dan tak-ada dijawab sama persis (spec 9.5).
import { ambilProfilKartu } from './ambil';
import { htmlMeta, metaProfil, namaTampil, ringkasKartu, type ProfilKartu } from './kartu';

export interface Lingkungan { SUPABASE_URL?: string; SUPABASE_ANON_KEY?: string; VITE_DOMAIN_PUBLIK?: string; VITE_SUPABASE_URL?: string; VITE_SUPABASE_ANON_KEY?: string }
const CACHE_PRATINJAU = 'public, s-maxage=300, stale-while-revalidate=3600';
const CACHE_GALAT = 'public, s-maxage=30';

const bacaLingkungan = (env: Lingkungan, request: Request) => ({
  urlSupabase: env.SUPABASE_URL ?? env.VITE_SUPABASE_URL ?? '',
  kunciAnon: env.SUPABASE_ANON_KEY ?? env.VITE_SUPABASE_ANON_KEY ?? '',
  // Domain sama dengan tautan di aplikasi (P8): VITE_DOMAIN_PUBLIK; cadangan = alamat permintaan ini.
  domain: (env.VITE_DOMAIN_PUBLIK?.trim().replace(/\/+$/, '')) || new URL(request.url).origin,
});

const namaDari = (request: Request): string => new URL(request.url).searchParams.get('nama') ?? '';

async function profilAtauNull(request: Request, env: Lingkungan): Promise<{ profil: ProfilKartu | null; domain: string; galat: boolean }> {
  const { urlSupabase, kunciAnon, domain } = bacaLingkungan(env, request);
  try { return { profil: await ambilProfilKartu(namaDari(request), { urlSupabase, kunciAnon }), domain, galat: false }; }
  catch (kesalahan) { console.error('profil_publik gagal', kesalahan); return { profil: null, domain, galat: true }; }
}

export async function tanggapiMeta(request: Request, env: Lingkungan): Promise<Response> {
  const { profil, domain, galat } = await profilAtauNull(request, env);
  return new Response(htmlMeta(metaProfil(profil, domain)), {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': galat ? CACHE_GALAT : CACHE_PRATINJAU },
  });
}

/** Data kartu gambar; null = jawab 404 (pribadi dan tak ada sama). */
export async function dataKartu(request: Request, env: Lingkungan) {
  const { profil } = await profilAtauNull(request, env);
  return profil && { nama: namaTampil(profil), peran: [profil.peran, profil.institusi].filter(Boolean).join(' · '), ...ringkasKartu(profil) };
}
export const HEADER_KARTU = { 'cache-control': CACHE_PRATINJAU };
