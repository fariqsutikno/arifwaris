// Edge Function amin: teman belajar waris (spec-amin). Hanya I/O: sesi pengguna, database (Supabase), penyedia AI. Seluruh keputusan
// ada di alur.ts/logika.ts (dibundel ke amin.js oleh `pnpm fungsi:bundel`); berkas ini merakit `Gerbang` dari klien Supabase.
// Secret: AMIN_PENYEDIA (larik JSON [{ url, kunci, model }], format OpenAI chat completions; Gemini gratis ditolak, lihat bacaPenyedia).
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY disediakan Supabase.
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { bacaPenyedia, jawab, mesin, panggilPenyedia } from './amin.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const BADAN_MAKS_KARAKTER = 32_768;
const PERCAKAPAN_RIWAYAT_MAKS = 6;
const POTONGAN_DARI_REFS_MAKS = 20;
const CACHE_JUDUL_SOAL_MS = 5 * 60_000;
const KOLOM_POTONGAN = 'id, bab, judul, isi, refs, madzhab';

const balas = (status: number, isi: unknown) =>
  new Response(JSON.stringify(isi), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const galat = (status: number, kode: string) => balas(status, { ok: false, galat: kode });

let cacheJudulSoal: { sampai: number; judul: string[] } | null = null;

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return galat(405, 'TIDAK_SAH');
  const penyedia = bacaPenyedia(Deno.env.get('AMIN_PENYEDIA'));
  if (!penyedia.ok) { console.error('amin:', penyedia.galat); return galat(503, 'GAGAL_AI'); }

  const url = Deno.env.get('SUPABASE_URL')!;
  const klien = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }, auth: { persistSession: false },
  });
  const { data: { user } } = await klien.auth.getUser();
  if (!user) return galat(401, 'BELUM_MASUK');

  const teks = await req.text();
  let json: unknown;
  if (teks.length > BADAN_MAKS_KARAKTER) return galat(400, 'TIDAK_SAH');
  try { json = JSON.parse(teks); } catch { return galat(400, 'TIDAK_SAH'); }

  const servis = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  try {
    const hasil = await jawab(json, rakitGerbang(klien, servis, user.id, penyedia.penyedia), mesin);
    return balas(hasil.status, hasil.badan);
  } catch (kesalahan) {
    console.error('amin: galat tak terduga', kesalahan instanceof Error ? kesalahan.message : 'galat');
    return galat(500, 'GAGAL_AI');
  }
});

// deno-lint-ignore no-explicit-any
type Klien = any;

function rakitGerbang(klien: Klien, servis: Klien, userId: string, penyedia: unknown[]) {
  const baca = async <T>(janji: PromiseLike<{ data: T | null; error: { message: string } | null }>, nama: string): Promise<T> => {
    const { data, error } = await janji;
    if (error) throw new Error(`${nama}: ${error.message}`);
    return data as T;
  };
  const isiKonten = async (jenis: string): Promise<{ slug: string; isi: Record<string, unknown> }[]> => {
    const entri = await baca<{ slug: string; revisi_terbit_id: string }[]>(
      servis.from('entri_konten').select('slug, revisi_terbit_id').eq('jenis', jenis).is('dibuang_pada', null).not('revisi_terbit_id', 'is', null), `entri ${jenis}`);
    if (entri.length === 0) return [];
    const revisi = await baca<{ id: string; isi: Record<string, unknown> }[]>(
      servis.from('revisi').select('id, isi').in('id', entri.map(e => e.revisi_terbit_id)), `revisi ${jenis}`);
    const menurutId = new Map(revisi.map(r => [r.id, r.isi]));
    return entri.flatMap(e => menurutId.has(e.revisi_terbit_id) ? [{ slug: e.slug, isi: menurutId.get(e.revisi_terbit_id)! }] : []);
  };

  return {
    sekarang: () => new Date(),
    izinKonteks: async () => (await baca<{ jenis: string; setuju: boolean }[]>(klien.rpc('persetujuan_saya'), 'persetujuan')).some(p => p.jenis === 'ai_konteks' && p.setuju),
    isiJatah: async (jatah: number) => await baca<number>(servis.rpc('isi_jatah', { p_user: userId, p_jatah: jatah }), 'isi_jatah'),
    pakaiKoin: async (jumlah: number, pemakaianId: number | null) => {
      const [baris] = await baca<{ dibayar: number; saldo: number }[]>(servis.rpc('pakai_koin', { p_user: userId, p_jumlah: jumlah, p_pemakaian_id: pemakaianId }), 'pakai_koin');
      return baris ?? { dibayar: 0, saldo: 0 };
    },
    catatPemakaian: async (p: { fitur: string; berhasil: boolean; masuk: number | null; keluar: number | null }) => {
      const { data, error } = await servis.from('pemakaian_ai').insert({ user_id: userId, fitur: p.fitur, berhasil: p.berhasil, token_masuk: p.masuk, token_keluar: p.keluar }).select('id').single();
      if (error) { console.error('amin: catat pemakaian gagal', error.message); return null; }
      return data.id as number;
    },
    kemiripanKuis: async (teks: string) => (await baca<{ kemiripan: number }[]>(servis.rpc('mirip_soal', { p_teks: teks }), 'mirip_soal'))[0]?.kemiripan ?? 0,
    judulSoalHitung: async () => {
      if (cacheJudulSoal && cacheJudulSoal.sampai > Date.now()) return cacheJudulSoal.judul;
      const judul = (await isiKonten('soal_hitung')).flatMap(({ isi }) => typeof isi.judul === 'string' ? [isi.judul] : []);
      cacheJudulSoal = { sampai: Date.now() + CACHE_JUDUL_SOAL_MS, judul };
      return judul;
    },
    potonganMenurutRefs: async (refs: readonly string[], madzhab: string) => {
      const baris = await baca<{ id: string; refs: string[] }[]>(
        servis.from('kb_potongan').select(KOLOM_POTONGAN).overlaps('refs', [...refs]).in('madzhab', ['SYF', madzhab]).limit(POTONGAN_DARI_REFS_MAKS), 'kb_potongan');
      const irisan = (b: { refs: string[] }) => b.refs.filter(r => refs.includes(r)).length;
      return baris.sort((a, b) => irisan(b) - irisan(a) || a.id.localeCompare(b.id));
    },
    cariKb: async (kueri: string, batas: number, madzhab: string) =>
      (await baca<Record<string, unknown>[]>(servis.rpc('cari_kb', { q: kueri, batas, p_madzhab: madzhab }), 'cari_kb')).map(({ peringkat: _peringkat, ...potongan }) => potongan),
    panduanFitur: async () => (await isiKonten('panduan_fitur')).flatMap(({ isi }) => typeof isi.judul === 'string' && typeof isi.isi === 'string'
      ? [{ judul: isi.judul, isi: isi.isi, ...(isi.tujuan ? { tujuan: isi.tujuan } : {}) }] : []),
    paramDinamis: async () => {
      const entri = await baca<{ jenis: string; slug: string }[]>(
        servis.from('entri_konten').select('jenis, slug').in('jenis', ['materi', 'faq', 'tanya_jawab']).is('dibuang_pada', null).not('revisi_terbit_id', 'is', null), 'param tujuan');
      const per = (jenis: string) => new Set(entri.filter(e => e.jenis === jenis).map(e => e.slug));
      return { materi: per('materi'), faq: per('faq'), tanyaJawab: per('tanya_jawab') };
    },
    riwayat: async (idPercakapan: string) => {
      const milik = await baca<{ id: string } | null>(servis.from('percakapan_amin').select('id').eq('id', idPercakapan).eq('user_id', userId).maybeSingle(), 'percakapan');
      if (!milik) return null;
      const baris = await baca<{ peran: string; isi: Record<string, unknown> }[]>(
        servis.from('pesan_amin').select('peran, isi').eq('percakapan_id', idPercakapan).order('pada', { ascending: false }).limit(PERCAKAPAN_RIWAYAT_MAKS), 'pesan_amin');
      return baris.reverse();
    },
    simpan: async (m: { idPercakapan?: string; halaman: string; judul: string; pengguna: unknown; amin: unknown; biaya: number }) => {
      const idPercakapan = m.idPercakapan ?? (await baca<{ id: string }>(
        servis.from('percakapan_amin').insert({ user_id: userId, halaman: m.halaman, judul_halaman: m.judul }).select('id').single(), 'percakapan baru')).id;
      const pesan = await baca<{ id: string; peran: string }[]>(
        servis.from('pesan_amin').insert([
          { percakapan_id: idPercakapan, peran: 'pengguna', isi: m.pengguna },
          { percakapan_id: idPercakapan, peran: 'amin', isi: m.amin, biaya: m.biaya },
        ]).select('id, peran'), 'pesan baru');
      return { idPercakapan, idPesan: pesan.find(p => p.peran === 'amin')!.id };
    },
    tanyaAi: (pesan: unknown[], suhu: number) => panggilPenyedia(penyedia as never, pesan as never, suhu),
  };
}
