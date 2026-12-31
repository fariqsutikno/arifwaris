// Pencatatan yang dipakai catat-percobaan (latihan) dan ujian-latihan (ujian): memuat soal hitung, menulis percobaan_soal,
// dan menulis jawaban kuis. Semua memakai klien service role; pemanggil yang menerjemahkan galat jadi balasan HTTP.
import { bacaIsi, MODUL_DARI_BAB_KB, muatSoalBank, tabelKanonik, VERSI_ENGINE } from '../catat-percobaan/penilai.js';

// deno-lint-ignore no-explicit-any
type KlienServis = any;

const PANJANG_KUNCI_TABEL = 16;

/** Soal bank (revisi null) diurai dari kodenya; keberadaannya di bank_soal dijaga catat_percobaan. */
export async function muatSoalHitung(servis: KlienServis, soalId: string, revisiSoal: string | null): Promise<{ soal: { kasus: unknown; revisiId: string } } | { galat: string }> {
  if (revisiSoal === null) {
    const soalBank = muatSoalBank(soalId);
    return soalBank ? { soal: soalBank } : { galat: 'SOAL_TIDAK_DIDUKUNG' };
  }
  const { data: revisi, error } = await servis.from('revisi').select('isi, status, entri_id').eq('id', revisiSoal).maybeSingle();
  if (error) throw new Error(error.message);
  // 'disetujui' = pernah terbit; draf dan revisi soal lain tidak boleh dinilai.
  if (!revisi || revisi.status !== 'disetujui') return { galat: 'REVISI_TIDAK_TERBIT' };
  const { data: entri, error: galatEntri } = await servis.from('entri_konten').select('jenis').eq('id', revisi.entri_id).maybeSingle();
  if (galatEntri) throw new Error(galatEntri.message);
  const isi = entri?.jenis === 'soal_hitung' ? bacaIsi('soal_hitung', revisi.isi) : null;
  if (!isi?.ok || isi.isi.kode !== soalId) return { galat: 'REVISI_BUKAN_SOAL_INI' };
  return { soal: { kasus: isi.isi.kasus, revisiId: revisiSoal } };
}

async function ringkasKunci(tabel: unknown): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tabelKanonik(tabel)));
  return [...new Uint8Array(hash)].map(bita => bita.toString(16).padStart(2, '0')).join('').slice(0, PANJANG_KUNCI_TABEL);
}

// Soal biasa: hash satu tabel. Gharqa: keputusan benar + hash tiap tabel harta, dipisah '|' (sama dengan yang disusun klien).
async function kunciVersi(penilaian: { keputusanSoal: string | null; daftarTabel: unknown[] }): Promise<string> {
  const hash = await Promise.all(penilaian.daftarTabel.map(ringkasKunci));
  return [...(penilaian.keputusanSoal ? [penilaian.keputusanSoal] : []), ...hash].join('|');
}

const keUlarKecil = (teks: string) => teks.replace(/[A-Z]/g, huruf => `_${huruf.toLowerCase()}`);

// deno-lint-ignore no-explicit-any
export async function catatPercobaan(servis: KlienServis, userId: string, kiriman: any, penilaian: any) {
  return await servis.rpc('catat_percobaan', {
    p_user: userId, p_id: kiriman.id, p_id_sesi_soal: kiriman.idSesiSoal, p_soal_id: kiriman.soalId, p_revisi_soal: kiriman.revisiSoal,
    p_jenis_soal: keUlarKecil(penilaian.jenisSoal), p_mode: kiriman.mode,
    p_aksi: keUlarKecil(kiriman.aksi), p_isian: kiriman.isian ?? kiriman.gharqa, p_jangkar: kiriman.jangkar,
    p_hasil_kolom: penilaian.hasilKolom, p_benar_semua: penilaian.hasilKolom ? penilaian.benarSemua : null,
    p_dimulai_pada: kiriman.dimulaiPada, p_bantuan: kiriman.bantuan, p_detik_aktif: kiriman.detikAktif,
    p_versi: { engine: VERSI_ENGINE, ruleset: penilaian.ruleset, madzhab: 'bawaan', kunci: await kunciVersi(penilaian) },
  });
}

export interface SesiKuisDicatat { id: string; kodePaket: string; modulTerkunci: number | null; jumlahSoal: number; mode: 'langsung' | 'akhir' }
export interface JawabanKuisDicatat { kode: string; babKb: number | null; benar: boolean; indeksPilihan: number; kodePilihan: string }

// Jawaban kuis dalam satu sesi (spec 10.3): sesi dibuat bila belum ada; jawaban yang diganti memperbarui baris yang sama.
// Sesi milik pengguna lain ditolak. Mengembalikan kode galat, atau null bila tercatat.
export async function catatJawabanSesi(servis: KlienServis, userId: string, sesi: SesiKuisDicatat, jawaban: JawabanKuisDicatat | null): Promise<'GAGAL_MENCATAT' | 'SESI_TIDAK_SAH' | null> {
  const { error: galatSesi } = await servis.from('sesi_kuis').upsert(
    { id: sesi.id, user_id: userId, kode_paket: sesi.kodePaket, modul_terkunci: sesi.modulTerkunci, jumlah_soal: sesi.jumlahSoal, mode: sesi.mode },
    { onConflict: 'id', ignoreDuplicates: true });
  if (galatSesi) return 'GAGAL_MENCATAT';
  const { data: milik } = await servis.from('sesi_kuis').select('id').eq('id', sesi.id).eq('user_id', userId).maybeSingle();
  if (!milik) return 'SESI_TIDAK_SAH';
  if (!jawaban) return null;
  const modulSoal = jawaban.babKb !== null && MODUL_DARI_BAB_KB[jawaban.babKb] !== undefined ? [MODUL_DARI_BAB_KB[jawaban.babKb]] : [];
  const { error } = await servis.from('jawaban_kuis').upsert(
    { id: crypto.randomUUID(), user_id: userId, id_sesi: sesi.id, soal_kode: jawaban.kode, modul: modulSoal, benar: jawaban.benar, indeks_pilihan: jawaban.indeksPilihan, kode_pilihan: jawaban.kodePilihan, mode: sesi.mode },
    { onConflict: 'id_sesi,soal_kode' });
  return error ? 'GAGAL_MENCATAT' : null;
}

export async function tutupSesiKuis(servis: KlienServis, userId: string, idSesi: string, selesaiPada: string): Promise<boolean> {
  const { error } = await servis.from('sesi_kuis').update({ selesai: selesaiPada }).eq('id', idSesi).eq('user_id', userId).is('selesai', null);
  return !error;
}

/** Kiriman ulang dengan id sama diabaikan (idempoten); waktu terjadi_pada dari server. */
export async function catatLogKegiatan(servis: KlienServis, userId: string, kegiatan: { id: string; jenis: 'kuis' | 'pelajaran'; slug: string; benar: boolean | null }): Promise<boolean> {
  const { error } = await servis.from('log_kegiatan').upsert({ user_id: userId, ...kegiatan }, { onConflict: 'id', ignoreDuplicates: true });
  return !error;
}
