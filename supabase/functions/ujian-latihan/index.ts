// Edge Function ujian-latihan (spec 2026-12-31): satu-satunya pintu ujian latihan. Server memegang waktu, pelanggaran, dan
// penangguhan (fungsi SQL); fungsi ini memvalidasi masukan, memanggilnya, lalu menilai dan mencatat sesi yang sudah ditutup.
// Urutan: identitas (401) → bentuk (400) → [mulai: soal ada] → SQL → bereskan sesi tertutup → balas keadaan.
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY disediakan Supabase.
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { nilaiSoalUjian, VERSI_ENGINE } from '../catat-percobaan/penilai.js';
import { muatSoalHitung } from '../_shared/catat.ts';
import { catatHasil } from './catatHasil.ts';
import { KUIS_MATERI } from './kuisMateri.js';
import { bacaPermintaan, type Permintaan } from './logika.ts';
import { susunBalasan } from './rahasia.ts';

// deno-lint-ignore no-explicit-any
type KlienServis = any;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const balas = (status: number, isi: unknown) =>
  new Response(JSON.stringify(isi), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const galat = (status: number, kode: string) => balas(status, { galat: kode });

/** Cukup untuk antrean pencatatan yang tertinggal; sisanya dibereskan pada permintaan berikutnya. */
const SESI_DIBERESKAN_MAKS = 3;

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return galat(405, 'METODE_TIDAK_DIIZINKAN');
  const url = Deno.env.get('SUPABASE_URL')!;
  const klien = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }, auth: { persistSession: false },
  });
  const { data: { user } } = await klien.auth.getUser();
  if (!user) return galat(401, 'BELUM_MASUK');

  const teks = await req.text();
  let mentah: unknown;
  try { mentah = JSON.parse(teks); } catch { return galat(400, 'BENTUK_TIDAK_SAH'); }
  const permintaan = bacaPermintaan(mentah, new TextEncoder().encode(teks).length);
  if (!permintaan) return galat(400, 'BENTUK_TIDAK_SAH');

  const servis = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  try {
    if (permintaan.aksi === 'mulai') {
      const tolakan = await periksaSoal(servis, permintaan);
      if (tolakan) return galat(400, tolakan);
      // Sesi lama yang lewat waktu dinilai dulu, supaya tidak tertinggal di balik sesi baru.
      await bereskan(servis, user.id);
    }
    const tolakan = await jalankanAksi(servis, user.id, permintaan);
    if (tolakan) return tolakan;
    await bereskan(servis, user.id);
    const { data, error } = await servis.rpc('keadaan_sesi_ujian', { p_user: user.id, p_id: permintaan.aksi === 'keadaan' ? null : permintaan.id });
    return error ? galat(500, 'GAGAL_MENCATAT') : balas(200, await susunBalasan(servis, data));
  } catch (kesalahan) {
    console.error('ujian-latihan gagal', kesalahan);
    return galat(500, 'GAGAL_MENCATAT');
  }
});

/** Kode galat bila ada soal yang tidak boleh diujikan. */
async function periksaSoal(servis: KlienServis, { jenis, soal, modul }: Extract<Permintaan, { aksi: 'mulai' }>): Promise<string | null> {
  if (modul) return null; // soal rahasia dipilih mulai_sesi_ujian
  if (jenis === 'kuis') {
    const { data, error } = await servis.from('entri_konten').select('slug')
      .eq('jenis', 'soal_kuis').not('revisi_terbit_id', 'is', null).in('slug', soal.map(butir => butir.kode));
    if (error) throw new Error(error.message);
    const terbit = new Set((data as Array<{ slug: string }>).map(baris => baris.slug));
    return soal.every(butir => terbit.has(butir.kode) || Object.hasOwn(KUIS_MATERI, butir.kode)) ? null : 'SOAL_TIDAK_DIDUKUNG';
  }
  for (const { kode, idSesiSoal, revisiSoal } of soal) {
    if (revisiSoal === null) {
      const { data, error } = await servis.from('bank_soal').select('kode').eq('kode', kode).maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return 'SOAL_TIDAK_DIDUKUNG';
    }
    const muat = await muatSoalHitung(servis, kode, revisiSoal);
    if ('galat' in muat || !nilaiSoalUjian({ idSesiSoal, soalId: kode, revisiSoal, dimulaiPada: null }, muat.soal, null, VERSI_ENGINE)) return 'SOAL_TIDAK_DIDUKUNG';
  }
  return null;
}

function panggilan(userId: string, permintaan: Exclude<Permintaan, { aksi: 'keadaan' }>): [string, Record<string, unknown>] {
  const umum = { p_user: userId, p_id: permintaan.id };
  switch (permintaan.aksi) {
    case 'mulai': return ['mulai_sesi_ujian', { ...umum, p_sifat: permintaan.sifat, p_jenis: permintaan.jenis, p_soal: permintaan.soal,
      p_menit_per_soal: permintaan.menitPerSoal, p_kode_paket: permintaan.kodePaket, p_modul_terkunci: permintaan.modulTerkunci, p_modul: permintaan.modul, p_jumlah: permintaan.jumlah }];
    case 'simpan': return ['simpan_sesi_ujian', { ...umum, p_jawaban: permintaan.jawaban }];
    case 'kirim': return ['kirim_sesi_ujian', { ...umum, p_jawaban: permintaan.jawaban }];
    case 'tambah': return ['tambah_waktu_ujian', { ...umum, p_urutan: permintaan.urutan }];
    case 'langgar': return ['langgar_sesi_ujian', { ...umum, p_id_kejadian: permintaan.idKejadian, p_jenis: permintaan.jenis, p_detik: permintaan.detik }];
  }
}

/** Balasan galat, atau null bila berhasil. */
async function jalankanAksi(servis: KlienServis, userId: string, permintaan: Permintaan): Promise<Response | null> {
  if (permintaan.aksi === 'keadaan') {
    const { error } = await servis.rpc('tutup_sesi_lewat', { p_user: userId });
    if (error) throw new Error(error.message);
    return null;
  }
  const { error } = await servis.rpc(...panggilan(userId, permintaan));
  if (!error) return null;
  // PTxxx dari fungsi SQL: pesan = kode galat, status = tiga angka terakhir SQLSTATE.
  if (!/^PT\d{3}$/.test(error.code ?? '')) throw new Error(error.message);
  return balas(Number(error.code.slice(2)), { galat: error.message, ...(error.message === 'DITANGGUHKAN' ? { ditangguhkanSampai: error.details } : {}) });
}

// Gagal membereskan tidak menggagalkan permintaan: sesi tetap tertanda belum dicatat dan dicoba lagi nanti.
async function bereskan(servis: KlienServis, userId: string): Promise<void> {
  const { data, error } = await servis.from('sesi_ujian').select('*')
    .eq('user_id', userId).not('selesai_pada', 'is', null).is('dicatat_pada', null)
    .order('selesai_pada', { ascending: false }).limit(SESI_DIBERESKAN_MAKS);
  if (error) throw new Error(error.message);
  for (const sesi of data) {
    try { await catatHasil(servis, sesi); } catch (kesalahan) { console.error('catatHasil gagal', sesi.id, kesalahan); }
  }
}
