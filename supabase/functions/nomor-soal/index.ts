// Edge Function nomor-soal: memberi urutan nomor soal pendek (spec 2026-12-13 §2.6). `nomor_untuk_soal` hanya untuk service_role,
// jadi pintunya di sini, dengan batas 60 permintaan per menit per pengirim (pengguna masuk = user id, tamu = IP).
// Tamu boleh memanggil (anon key); teks nomornya dibuat klien dari urutan (`nomorDariUrutan`).
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY disediakan Supabase.
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { buatBatasLaju } from './batasLaju.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const balas = (status: number, isi: unknown) =>
  new Response(JSON.stringify(isi), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const galat = (status: number, kode: string) => balas(status, { galat: kode });

const PANJANG_SOAL_ID_MAKS = 200;
const izinkan = buatBatasLaju();

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return galat(405, 'METODE_TIDAK_DIIZINKAN');
  const url = Deno.env.get('SUPABASE_URL')!;
  const klien = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }, auth: { persistSession: false },
  });
  const { data: { user } } = await klien.auth.getUser();
  const pengirim = user?.id ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'tak-dikenal';
  if (!izinkan(pengirim, Date.now())) return galat(429, 'TERLALU_SERING');

  let soalId: unknown;
  try { ({ soalId } = await req.json()); } catch { return galat(400, 'BENTUK_TIDAK_SAH'); }
  if (typeof soalId !== 'string' || soalId.length < 1 || soalId.length > PANJANG_SOAL_ID_MAKS) return galat(400, 'BENTUK_TIDAK_SAH');

  const servis = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data, error } = await servis.rpc('nomor_untuk_soal', { p_soal_id: soalId });
  if (error) return error.code === 'PT404' ? galat(404, 'SOAL_TIDAK_ADA') : galat(500, 'GAGAL');
  return balas(200, { urutan: Number(data) });
});
