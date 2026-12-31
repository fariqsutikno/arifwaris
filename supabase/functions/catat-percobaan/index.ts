// Edge Function catat-percobaan: SATU-SATUNYA pintu tulis `percobaan_soal` (spec 2.6, G3). Klien hanya mengirim isian dan klik;
// benar/salah, jenis soal, versi, dan waktu ditentukan di sini. Urutan pemeriksaan (berhenti di yang pertama gagal):
//   identitas (401) → bentuk (400) → bukan ujian (400 UJIAN_LEWAT_SESI; ujian dicatat ujian-latihan) → soal dan revisi (400; soal bank tanpa revisi, diurai dari kodenya) → isian terhadap tabel (400) → catat_percobaan di SQL (laju 429,
//   urutan/idempoten 409). Penilaian murni ada di penilai.js (bundel `pnpm fungsi:bundel`); aturan urutan dan laju di SQL.
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY disediakan Supabase.
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { bacaIsi, bacaKiriman, bacaKirimanKegiatan, nilaiKiriman, nilaiKuis, VERSI_ENGINE } from './penilai.js';
import { catatJawabanSesi, catatLogKegiatan, catatPercobaan, muatSoalHitung, tutupSesiKuis } from '../_shared/catat.ts';
import { perbaruiCapaianPengguna } from './capaian.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const balas = (status: number, isi: unknown) =>
  new Response(JSON.stringify(isi), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const galat = (status: number, kode: string) => balas(status, { galat: kode });

const POLA_SOAL_POLA = /@\d+#\d+$/;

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
  const ukuranBadan = new TextEncoder().encode(teks).length;
  const kegiatan = bacaKirimanKegiatan(mentah, ukuranBadan);
  if (kegiatan) {
    if (!kegiatan.ok) return galat(kegiatan.status, kegiatan.kode);
    if (kegiatan.kegiatan.jenis === 'kuis' && kegiatan.kegiatan.sesi?.mode === 'akhir') return galat(400, 'UJIAN_LEWAT_SESI');
    return await catatKegiatan(url, user.id, kegiatan.kegiatan);
  }
  const baca = bacaKiriman(mentah, ukuranBadan);
  if (!baca.ok) return galat(baca.status, baca.kode);
  const { kiriman } = baca;
  if (kiriman.mode === 'ujian') return galat(400, 'UJIAN_LEWAT_SESI');
  // Soal bangkitan menunggu katalog `soal_bangkitan` (G4); sebelum itu tidak ada soalId pola yang sah.
  if (POLA_SOAL_POLA.test(kiriman.soalId)) return galat(400, 'SOAL_BANGKITAN_BELUM_ADA');

  const servis = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const muat = await muatSoalHitung(servis, kiriman.soalId, kiriman.revisiSoal);
  if ('galat' in muat) return galat(400, muat.galat);

  const nilai = nilaiKiriman(kiriman, muat.soal, VERSI_ENGINE);
  if (!nilai.ok) return galat(nilai.status, nilai.kode);
  const { penilaian } = nilai;

  const { data, error } = await catatPercobaan(servis, user.id, kiriman, penilaian);
  if (error) {
    // PT400/PT409/PT429 dari catat_percobaan: pesan = kode galat, status = tiga angka terakhir SQLSTATE.
    const status = /^PT\d{3}$/.test(error.code ?? '') ? Number(error.code!.slice(2)) : 500;
    return status === 500 ? galat(500, 'GAGAL_MENCATAT') : galat(status, error.message);
  }
  // Soal selesai: perbarui capaian bab. Gagal tidak menggagalkan pencatatan; dicoba lagi pada penyelesaian berikutnya.
  if (data.benar_semua === true) await perbaruiCapaianAman(servis, user.id);
  return balas(200, { duplikat: data.duplikat, diterimaPada: data.diterima_pada, hasilKolom: data.hasil_kolom, benarSemua: data.benar_semua });
});

async function perbaruiCapaianAman(servis: Parameters<typeof perbaruiCapaianPengguna>[0], userId: string) {
  try { await perbaruiCapaianPengguna(servis, userId); } catch (galat) { console.error('perbaruiCapaianPengguna gagal', galat); }
}

// Kuis konsep dan pelajaran: benar/salah kuis dari revisi terbit di server; XP tetap dihitung SQL dari log_kegiatan (sekali per slug).
type SesiKuis = { id: string; kodePaket: string; modulTerkunci: number | null; jumlahSoal: number; mode: 'langsung' | 'akhir'; tutup: boolean };
async function catatKegiatan(url: string, userId: string, kegiatan: { jenis: 'kuis' | 'pelajaran'; id: string; slug: string; pilihan?: string | number; sesi?: SesiKuis }) {
  const servis = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const jenisKonten = kegiatan.jenis === 'kuis' ? 'soal_kuis' : 'materi';
  const { data: entri } = await servis.from('entri_konten').select('revisi_terbit_id').eq('jenis', jenisKonten).eq('slug', kegiatan.slug).maybeSingle();
  if (!entri?.revisi_terbit_id) return galat(400, 'KONTEN_TIDAK_TERBIT');
  let benar: boolean | null = null;
  let babKb: number | null = null;
  let jawaban: { indeksPilihan: number; kodePilihan: string } | null = null;
  if (kegiatan.jenis === 'kuis') {
    const { data: revisi } = await servis.from('revisi').select('isi').eq('id', entri.revisi_terbit_id).single();
    const isi = bacaIsi('soal_kuis', revisi?.isi);
    const nilai = isi.ok ? nilaiKuis(isi.isi, kegiatan.pilihan!) : null;
    if (!nilai) return galat(400, 'PILIHAN_TIDAK_SAH');
    benar = nilai.benar;
    jawaban = nilai;
    babKb = isi.ok ? isi.isi.bab : null;
  }
  if (kegiatan.jenis === 'kuis' && kegiatan.sesi) {
    const { tutup, ...sesi } = kegiatan.sesi;
    const gagal = await catatJawabanSesi(servis, userId, sesi, { kode: kegiatan.slug, babKb, benar: benar!, indeksPilihan: jawaban!.indeksPilihan, kodePilihan: jawaban!.kodePilihan });
    if (gagal) return galat(gagal === 'SESI_TIDAK_SAH' ? 400 : 500, gagal);
    // Menutup sesi memperbarui capaian bab.
    if (tutup) {
      await tutupSesiKuis(servis, userId, sesi.id, new Date().toISOString());
      await perbaruiCapaianAman(servis, userId);
    }
  }
  const tercatat = await catatLogKegiatan(servis, userId, { id: kegiatan.id, jenis: kegiatan.jenis, slug: kegiatan.slug, benar });
  return tercatat ? balas(200, { benar }) : galat(500, 'GAGAL_MENCATAT');
}
