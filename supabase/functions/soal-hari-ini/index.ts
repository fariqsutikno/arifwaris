// Edge Function soal-hari-ini (spec latihan per bab 4.3): GET, butuh login. Satu soal per pengguna per tanggal (zona profil), tetap sepanjang hari.
// Alur: tanggal (SQL, zona profil) → baris hari ini ada? pakai : rencana murni (penilai: rencana.js) → `cari_soal` berbenih hash(user, tanggal)
// → simpan `on conflict do nothing` lalu baca ulang (dua permintaan bersamaan tetap memberi soal yang sama).
// Parameter `bab` = bab yang sedang dipelajari (preferensi klien, 4.1); hanya memengaruhi rencana `lanjutan`. Tanpa XP, tanpa efek samping lain.
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY disediakan Supabase.
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { modulBerkuis } from '../_shared/modulBerkuis.ts';
import { alasanDariTersimpan, alasanTersimpan, hasilSoalDariBaris, JUMLAH_MODUL, MODUL_BERSOAL_HITUNG, MODUL_DARI_BAB_KB, rekapBabDariServer, rencanaSoalHariIni, tingkatBab } from './rencana.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const balas = (status: number, isi: unknown) =>
  new Response(JSON.stringify(isi), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const galat = (status: number, kode: string) => balas(status, { galat: kode });

const KANDIDAT_SOAL = 20;
// deno-lint-ignore no-explicit-any
type Servis = any;

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'GET') return galat(405, 'METODE_TIDAK_DIIZINKAN');
  const url = Deno.env.get('SUPABASE_URL')!;
  const klien = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }, auth: { persistSession: false },
  });
  const { data: { user } } = await klien.auth.getUser();
  if (!user) return galat(401, 'BELUM_MASUK');

  const bab = Number(new URL(req.url).searchParams.get('bab') ?? MODUL_BERSOAL_HITUNG[0]);
  if (!Number.isInteger(bab) || bab < 1 || bab > JUMLAH_MODUL) return galat(400, 'BENTUK_TIDAK_SAH');

  const servis = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  try {
    return balas(200, await soalHariIni(servis, user.id, bab));
  } catch (kesalahan) {
    console.error('soal-hari-ini', kesalahan);
    return kesalahan instanceof TidakAdaSoal ? galat(404, 'TIDAK_ADA_SOAL') : galat(500, 'GAGAL');
  }
});

class TidakAdaSoal extends Error {}
const periksa = <T>({ data, error }: { data: T; error: { message: string } | null }): T => { if (error) throw new Error(error.message); return data; };

async function soalHariIni(servis: Servis, userId: string, babSedang: number) {
  const tanggal: string = periksa(await servis.rpc('tanggal_hari_ini', { p_user: userId }));
  const hasil = (periksa(await servis.rpc('hasil_soal', { p_user: userId })) as Parameters<typeof hasilSoalDariBaris>[0][]).map(hasilSoalDariBaris);
  const bacaBaris = async () => periksa(await servis.from('soal_hari_ini').select('soal_id, alasan').eq('user_id', userId).eq('tanggal', tanggal).maybeSingle()) as { soal_id: string; alasan: string } | null;

  let baris = await bacaBaris();
  if (!baris) {
    const rencana = rencanaSoalHariIni(hasil, await babUntukRencana(servis, userId), babSedang, tanggal, await zonaPengguna(servis, userId));
    const soalId = await pilihSoal(servis, userId, tanggal, rencana, new Set(hasil.map(isi => isi.soalId)));
    periksa(await servis.from('soal_hari_ini').upsert({ user_id: userId, tanggal, soal_id: soalId, alasan: alasanTersimpan(rencana) }, { onConflict: 'user_id,tanggal', ignoreDuplicates: true }));
    baris = await bacaBaris();
    if (!baris) throw new Error('baris soal hari ini tidak terbaca');
  }

  const [pekan, info, urutan] = await Promise.all([
    servis.rpc('pekan_soal_hari_ini', { p_user: userId }).then(periksa) as Promise<Array<{ tanggal: string; ada: boolean; selesai: boolean }>>,
    servis.from('bank_soal').select('modul, tingkat').eq('kode', baris.soal_id).maybeSingle().then(periksa) as Promise<{ modul: number[]; tingkat: string } | null>,
    servis.rpc('nomor_untuk_soal', { p_soal_id: baris.soal_id }).then(periksa),
  ]);
  const alasan = alasanDariTersimpan(baris.alasan);
  return {
    tanggal, soalId: baris.soal_id, urutan: Number(urutan), alasan: alasan?.alasan ?? 'lanjutan', kemarin: alasan?.kemarin ?? false,
    modul: info?.modul[0] ?? babSedang, tingkat: info?.tingkat ?? 'dasar',
    selesai: pekan.find(hari => hari.tanggal === tanggal)?.selesai ?? false,
    // Hanya bermakna bila selesai: kalimat "Beres untuk hari ini" mengikuti predikat.
    predikat: hasil.find(isi => isi.soalId === baris.soal_id)?.predikat ?? null,
    pekan: pekan.map(hari => ({ tanggal: hari.tanggal, ada: hari.ada, selesai: hari.selesai })),
  };
}

async function zonaPengguna(servis: Servis, userId: string): Promise<string> {
  const profil = periksa(await servis.from('profil').select('zona_waktu').eq('user_id', userId).maybeSingle()) as { zona_waktu: string } | null;
  return profil?.zona_waktu ?? 'Asia/Jakarta';
}

// Tingkat bab = tertinggi dari yang terhitung sekarang dan `capaian_bab` tersimpan (tidak turun, P9), sama dengan layar.
async function babUntukRencana(servis: Servis, userId: string) {
  const [rekap, berkuis] = await Promise.all([servis.rpc('rekap_latihan', { p_user: userId }).then(periksa), modulBerkuis(servis, MODUL_DARI_BAB_KB)]);
  const perModul = (rekap.per_modul as Array<{ modul: number; selesai: number; mandiri: { dasar: number; menengah: number; sulit: number }; kuis_jumlah: number; kuis_terbaik: number | null }>)
    .map(baris => ({ modul: baris.modul, selesai: baris.selesai, mandiri: baris.mandiri, kuisJumlah: baris.kuis_jumlah, kuisTerbaik: baris.kuis_terbaik }));
  const tersimpan = new Map((rekap.capaian_bab as Array<{ modul: number; tingkat: number }>).map(isi => [isi.modul, isi.tingkat]));
  return Array.from({ length: JUMLAH_MODUL }, (_, indeks) => {
    const modul = indeks + 1;
    const rekapBab = rekapBabDariServer(perModul.find(baris => baris.modul === modul), { adaSoalHitung: MODUL_BERSOAL_HITUNG.includes(modul), adaKuis: berkuis.has(modul) });
    return { modul, rekap: rekapBab, tingkat: Math.max(tingkatBab(rekapBab), tersimpan.get(modul) ?? 0) };
  });
}

// Utamakan soal yang belum pernah disentuh; label utama dilepas bila tak ada soal berlabel itu.
async function pilihSoal(servis: Servis, userId: string, tanggal: string, rencana: { modul: number; tingkat: string; labelUtama?: string }, sudah: Set<string>): Promise<string> {
  const cari = async (label: string[] | null) => periksa(await servis.rpc('cari_soal', {
    p_jumlah: KANDIDAT_SOAL, p_benih: `${userId}:${tanggal}`, p_tingkat: rencana.tingkat, p_modul: rencana.modul, p_label_semua: label,
  })) as string[];
  let kandidat = rencana.labelUtama ? await cari([rencana.labelUtama]) : [];
  if (kandidat.length === 0) kandidat = await cari(null);
  const soalId = kandidat.find(kode => !sudah.has(kode)) ?? kandidat[0];
  if (!soalId) throw new TidakAdaSoal();
  return soalId;
}
