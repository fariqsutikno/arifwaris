// Pembaruan capaian pengguna sesudah soal selesai atau sesi kuis ditutup (spec latihan per bab 10.1 butir 13).
// Urutan: rekap server (rekap_latihan) → tingkat bab per modul (capaianBaru) → tulis `capaian_bab` (tidak pernah turun)
// → bahan_kecakapan → profilKecakapan → tulis `kecakapan_pengguna` → bahan_lencana → evaluasiLencana → tulis `lencana_didapat` + `kemajuan_lencana`.
// Gagal di sini tidak menggagalkan pencatatan percobaan: pemanggil mencatat ke log, dicoba lagi pada penyelesaian berikutnya.
import { capaianBaru, evaluasiLencana, MODUL_BERSOAL_HITUNG, MODUL_DARI_BAB_KB, profilKecakapan, rekapLencanaDariBahan, soalKecakapanDariBahan, tulisanLencana } from './penilai.js';

// Klien service role; tipe longgar karena fungsi edge tidak memuat tipe supabase-js (lihat hasil-spike-edge.md).
// deno-lint-ignore no-explicit-any
type KlienServis = any;

/** Modul yang punya kuis terbit: dibaca dari ketersediaan (P1), bukan daftar bab tertulis. */
async function modulBerkuis(servis: KlienServis): Promise<Set<number>> {
  const { data, error } = await servis.from('entri_konten')
    .select('revisi_terbit:revisi!entri_konten_revisi_terbit_id_fkey(isi)').eq('jenis', 'soal_kuis').not('revisi_terbit_id', 'is', null);
  if (error) throw new Error(error.message);
  const modul = new Set<number>();
  for (const baris of data as Array<{ revisi_terbit: { isi: { bab?: number } } | null }>) {
    const bab = baris.revisi_terbit?.isi?.bab;
    const asal = typeof bab === 'number' ? MODUL_DARI_BAB_KB[bab] : undefined;
    if (asal !== undefined) modul.add(asal);
  }
  return modul;
}

export async function perbaruiCapaianPengguna(servis: KlienServis, userId: string): Promise<void> {
  const [rekap, tersimpan, berkuis] = await Promise.all([
    servis.rpc('rekap_latihan', { p_user: userId }),
    servis.from('capaian_bab').select('modul, tingkat').eq('user_id', userId),
    modulBerkuis(servis),
  ]);
  if (rekap.error) throw new Error(rekap.error.message);
  if (tersimpan.error) throw new Error(tersimpan.error.message);
  const perModul = (rekap.data.per_modul as Array<{ modul: number; selesai: number; mandiri: { dasar: number; menengah: number; sulit: number }; kuis_jumlah: number; kuis_terbaik: number | null }>)
    .map(baris => ({ modul: baris.modul, selesai: baris.selesai, mandiri: baris.mandiri, kuisJumlah: baris.kuis_jumlah, kuisTerbaik: baris.kuis_terbaik }));
  const baru = capaianBaru(perModul, modul => ({ adaSoalHitung: MODUL_BERSOAL_HITUNG.includes(modul), adaKuis: berkuis.has(modul) }), tersimpan.data);
  if (baru.length > 0) {
    const { error } = await servis.from('capaian_bab').upsert(baru.map(naik => ({ user_id: userId, ...naik })), { onConflict: 'user_id,modul,tingkat', ignoreDuplicates: true });
    if (error) throw new Error(error.message);
  }
  await perbaruiKecakapan(servis, userId);
  await perbaruiLencana(servis, userId);
}

// Kecakapan memakai 30 hari sebelum penyelesaian terakhir (P10), jadi pengguna yang berhenti berlatih tetap melihat status terakhirnya.
async function perbaruiKecakapan(servis: KlienServis, userId: string): Promise<void> {
  const { data, error } = await servis.rpc('bahan_kecakapan', { p_user: userId });
  if (error) throw new Error(error.message);
  const profil = profilKecakapan(soalKecakapanDariBahan(data));
  const baris = Object.entries(profil).map(([dimensi, { status, jumlahSoal }]) =>
    ({ user_id: userId, dimensi, status, jumlah_soal: jumlahSoal, dihitung_pada: new Date().toISOString() }));
  const { error: galatTulis } = await servis.from('kecakapan_pengguna').upsert(baris, { onConflict: 'user_id,dimensi' });
  if (galatTulis) throw new Error(galatTulis.message);
}


// Lencana tidak pernah dicabut: baris baru ditulis `on conflict do nothing`, kemajuan ditimpa. `didapat_pada` = saat evaluasi, yaitu sesaat sesudah kejadian pemicu.
// Dibaca sesudah `capaian_bab` ditulis di atas, supaya Pengembara dan Penguasa Bab memakai capaian terbaru.
async function perbaruiLencana(servis: KlienServis, userId: string): Promise<void> {
  const { data, error } = await servis.rpc('bahan_lencana', { p_user: userId });
  if (error) throw new Error(error.message);
  const { didapat, kemajuan } = tulisanLencana(evaluasiLencana(rekapLencanaDariBahan(data)));
  if (didapat.length > 0) {
    const { error: galat } = await servis.from('lencana_didapat').upsert(didapat.map(baris => ({ user_id: userId, ...baris })), { onConflict: 'user_id,kunci,tingkat', ignoreDuplicates: true });
    if (galat) throw new Error(galat.message);
  }
  if (kemajuan.length > 0) {
    const sekarang = new Date().toISOString();
    const { error: galat } = await servis.from('kemajuan_lencana').upsert(kemajuan.map(baris => ({ user_id: userId, ...baris, diperbarui: sekarang })), { onConflict: 'user_id,kunci' });
    if (galat) throw new Error(galat.message);
  }
}
