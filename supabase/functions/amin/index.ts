// Edge Function amin: teman belajar waris (spec-amin). Hanya I/O: sesi pengguna, database (Supabase), penyedia AI. Seluruh keputusan
// ada di alur.ts/logika.ts (dibundel ke amin.js oleh `pnpm fungsi:bundel`); berkas ini merakit `Gerbang` dari klien Supabase.
// Secret: AMIN_PENYEDIA (larik JSON [{ url, kunci, model }], format OpenAI chat completions; Gemini gratis ditolak, lihat bacaPenyedia);
// AMIN_ORIGIN (asal web yang boleh memanggil, mis. https://waris.example; bila kosong '*' hanya untuk pengembangan lokal).
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY disediakan Supabase.
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { awalHariWib, bacaPenyedia, buatPemanggil, jawab, mesin } from './amin.js';

const CORS = {
  'Access-Control-Allow-Origin': Deno.env.get('AMIN_ORIGIN') ?? '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  Vary: 'Origin',
};
const BADAN_MAKS_BYTE = 32_768;
const POTONGAN_DARI_REFS_MAKS = 20;
const CACHE_KONTEN_MS = 5 * 60_000;
const SLUG_LABEL_PERAN = 'ahli_waris.';
const KOLOM_POTONGAN = 'id, bab, judul, isi, refs, madzhab';

const balas = (status: number, isi: unknown) =>
  new Response(JSON.stringify(isi), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const galat = (status: number, kode: string) => balas(status, { ok: false, galat: kode });

// Cache per instans (konten terbit jarang berubah): judul soal hitung dan label sebutan ahli waris.
const cache = new Map<string, { sampai: number; nilai: unknown }>();
async function dariCache<T>(kunci: string, isi: () => Promise<T>): Promise<T> {
  const ada = cache.get(kunci);
  if (ada && ada.sampai > Date.now()) return ada.nilai as T;
  const nilai = await isi();
  cache.set(kunci, { sampai: Date.now() + CACHE_KONTEN_MS, nilai });
  return nilai;
}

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

  // Panjang diperiksa dua kali: header (menolak sebelum membaca badan) dan teks (permintaan tanpa content-length).
  if (Number(req.headers.get('content-length') ?? 0) > BADAN_MAKS_BYTE) return galat(400, 'TIDAK_SAH');
  const teks = await bacaBadanTerbatas(req);
  if (teks === null) return galat(400, 'TIDAK_SAH');
  let json: unknown;
  try { json = JSON.parse(teks); } catch { return galat(400, 'TIDAK_SAH'); }

  const servis = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  try {
    const hasil = await jawab(json, rakitGerbang(klien, servis, user.id, buatPemanggil(penyedia.penyedia)), mesin);
    return balas(hasil.status, hasil.badan);
  } catch (kesalahan) {
    console.error('amin: galat tak terduga', kesalahan instanceof Error ? kesalahan.message : 'galat');
    return galat(500, 'GAGAL_AI');
  }
});

// Badan dibaca bertahap dan dihentikan begitu melewati batas (permintaan chunked tak membawa content-length); null = terlalu besar.
async function bacaBadanTerbatas(req: Request): Promise<string | null> {
  const pembaca = req.body?.getReader();
  if (!pembaca) return '';
  const pecahan: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await pembaca.read();
    if (done) break;
    total += value.byteLength;
    if (total > BADAN_MAKS_BYTE) { await pembaca.cancel(); return null; }
    pecahan.push(value);
  }
  const gabungan = new Uint8Array(total);
  let posisi = 0;
  for (const p of pecahan) { gabungan.set(p, posisi); posisi += p.byteLength; }
  return new TextDecoder().decode(gabungan);
}

// deno-lint-ignore no-explicit-any
type Klien = any;

function rakitGerbang(klien: Klien, servis: Klien, userId: string, tanyaAi: unknown) {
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
    aminHidup: async () => (await baca<{ aktif: boolean } | null>(servis.from('pengaturan_fitur').select('aktif').eq('kunci', 'amin').maybeSingle(), 'pengaturan_fitur'))?.aktif === true,
    izinKonteks: async () => (await baca<{ jenis: string; setuju: boolean }[]>(klien.rpc('persetujuan_saya'), 'persetujuan')).some(p => p.jenis === 'ai_konteks' && p.setuju),
    labelPeran: () => dariCache('label-peran', async () => new Set<string>([
      'Kerabat',   // label bawaan klien untuk kerabat tanpa peran waris
      ...(await isiKonten('teks_edukasi')).filter(({ slug }) => slug.startsWith(SLUG_LABEL_PERAN)).flatMap(({ isi }) => [isi.id, isi.ar].filter((t): t is string => typeof t === 'string')),
    ])),
    permintaanHariIni: async () => {
      // Satu baris 'amin' = satu permintaan ('amin_contoh' = panggilan ke-2 dari permintaan yang sama, tak dihitung).
      const sejak = awalHariWib(new Date()).toISOString();
      const hitung = async (gratis: boolean) => {
        const dasar = servis.from('pemakaian_ai').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('fitur', 'amin').gte('pada', sejak);
        const { count, error } = await (gratis ? dasar.eq('gratis', true) : dasar);
        if (error) throw new Error(`pemakaian_ai: ${error.message}`);
        return count ?? 0;
      };
      const [semua, gratisBerAi] = await Promise.all([hitung(false), hitung(true)]);
      return { semua, gratisBerAi };
    },
    kembalikanKoin: async (jumlah: number) => await baca<number>(servis.rpc('kembalikan_koin', { p_user: userId, p_jumlah: jumlah }), 'kembalikan_koin'),
    isiJatah: async (jatah: number) => await baca<number>(servis.rpc('isi_jatah', { p_user: userId, p_jatah: jatah }), 'isi_jatah'),
    pakaiKoin: async (jumlah: number, pemakaianId: number | null) => {
      const [baris] = await baca<{ dibayar: number; saldo: number }[]>(servis.rpc('pakai_koin', { p_user: userId, p_jumlah: jumlah, p_pemakaian_id: pemakaianId }), 'pakai_koin');
      return baris ?? { dibayar: 0, saldo: 0 };
    },
    catatPemakaian: async (p: { fitur: string; berhasil: boolean; masuk: number | null; keluar: number | null; gratis: boolean }) => {
      const { data, error } = await servis.from('pemakaian_ai').insert({ user_id: userId, fitur: p.fitur, berhasil: p.berhasil, token_masuk: p.masuk, token_keluar: p.keluar, gratis: p.gratis }).select('id').single();
      if (error) { console.error('amin: catat pemakaian gagal', error.message); return null; }
      return data.id as number;
    },
    kemiripanKuis: async (teks: string) => (await baca<{ kemiripan: number }[]>(servis.rpc('mirip_soal', { p_teks: teks }), 'mirip_soal'))[0]?.kemiripan ?? 0,
    judulSoalHitung: () => dariCache('judul-soal-hitung', async () =>
      (await isiKonten('soal_hitung')).flatMap(({ isi }) => typeof isi.judul === 'string' ? [isi.judul] : [])),
    potonganMenurutRefs: async (refs: readonly string[], madzhab: string) => {
      const baris = await baca<{ id: string; refs: string[] }[]>(
        servis.from('kb_potongan').select(KOLOM_POTONGAN).overlaps('refs', [...refs]).in('madzhab', ['SYF', madzhab]), 'kb_potongan');
      // Urut menurut banyaknya irisan refs di sini (bukan di SQL) lalu dipotong: limit sebelum urut membuang potongan terbaik.
      const irisan = (b: { refs: string[] }) => b.refs.filter(r => refs.includes(r)).length;
      return baris.sort((a, b) => irisan(b) - irisan(a) || a.id.localeCompare(b.id)).slice(0, POTONGAN_DARI_REFS_MAKS);
    },
    cariKb: async (kueri: string, batas: number, madzhab: string) => {
      const baris = await baca<Record<string, unknown>[]>(servis.rpc('cari_kb', { q: kueri, batas, p_madzhab: madzhab }), 'cari_kb');
      // Hasil berurut skor menurun: baris pertama = skor tertinggi.
      return { potongan: baris.map(({ peringkat: _peringkat, ...potongan }) => potongan), skorTertinggi: Number(baris[0]?.peringkat ?? 0) };
    },
    panduanFitur: async () => (await isiKonten('panduan_fitur')).map(({ isi }) => isi),   // bentuk dibaca bacaPanduan (alur)
    paramDinamis: async () => {
      const entri = await baca<{ jenis: string; slug: string }[]>(
        servis.from('entri_konten').select('jenis, slug').in('jenis', ['materi', 'faq', 'tanya_jawab']).is('dibuang_pada', null).not('revisi_terbit_id', 'is', null), 'param tujuan');
      const per = (jenis: string) => new Set(entri.filter(e => e.jenis === jenis).map(e => e.slug));
      return { materi: per('materi'), faq: per('faq'), tanyaJawab: per('tanya_jawab') };
    },
    riwayat: async (idPercakapan: string, batas: number) => {
      const milik = await baca<{ id: string } | null>(servis.from('percakapan_amin').select('id').eq('id', idPercakapan).eq('user_id', userId).maybeSingle(), 'percakapan');
      if (!milik) return null;
      const baris = await baca<{ peran: string; isi: Record<string, unknown> }[]>(
        // Terbaru dulu; pada sama (jaring pengaman) → 'amin' dianggap lebih baru dari 'pengguna'. Dibalik jadi urutan percakapan.
        servis.from('pesan_amin').select('peran, isi').eq('percakapan_id', idPercakapan).order('pada', { ascending: false }).order('peran', { ascending: true }).limit(batas), 'pesan_amin');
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
    tanyaAi,
  };
}
