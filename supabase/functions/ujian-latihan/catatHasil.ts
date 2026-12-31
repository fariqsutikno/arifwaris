// Menilai dan mencatat sesi yang sudah ditutup SQL. Penutupan sudah permanen sebelum ini dipanggil, jadi kegagalan di sini
// tidak menghilangkan apa pun: draf tetap ada, dan seluruh langkah aman diulang (id kejadian tetap, tulisan idempoten).
// Urutan: nilai dari draf → simpan `hasil` → catat ke percobaan_soal atau kuis → tandai `dicatat_pada` → capaian.
import { bacaDraf, bacaIsi, nilaiKuis, nilaiSoalUjian, VERSI_ENGINE } from '../catat-percobaan/penilai.js';
import { perbaruiCapaianPengguna } from '../catat-percobaan/capaian.ts';
import { catatJawabanSesi, catatLogKegiatan, catatPercobaan, muatSoalHitung, tutupSesiKuis } from '../_shared/catat.ts';
import { KUIS_MATERI } from './kuisMateri.js';
import { idTetap, type Jenis, type SoalSesi } from './logika.ts';
import { nilaiRahasia } from './rahasia.ts';

// deno-lint-ignore no-explicit-any
type KlienServis = any;

export interface BarisSesiUjian {
  id: string; user_id: string; jenis: Jenis; kode_paket: string | null; modul_terkunci: number | null;
  soal: SoalSesi[]; jawaban: Record<string, unknown>; mulai_pada: string; selesai_pada: string; rahasia: boolean;
}

const MS_PER_DETIK = 1000;
const DETIK_AKTIF_MAKS = 86_400; // sama dengan check `percobaan_soal.detik_aktif`

/** Melempar bila ada yang perlu diulang. */
export async function catatHasil(servis: KlienServis, sesi: BarisSesiUjian): Promise<void> {
  // Sesi rahasia hanya disimpan nilainya: jawaban_kuis dan log_kegiatan terbaca pelajar, jadi akan membocorkan kunci.
  if (sesi.rahasia) await simpanHasil(servis, sesi.id, await nilaiRahasia(servis, sesi.soal, sesi.jawaban));
  else await (sesi.jenis === 'hitung' ? catatHitung(servis, sesi) : catatKuis(servis, sesi));
  const { error } = await servis.from('sesi_ujian').update({ dicatat_pada: new Date().toISOString() }).eq('id', sesi.id);
  if (error) throw new Error(error.message);
  // Capaian gagal tidak perlu mengulang pencatatan: dihitung lagi pada penyelesaian berikutnya.
  try { await perbaruiCapaianPengguna(servis, sesi.user_id); } catch (galat) { console.error('perbaruiCapaianPengguna gagal', galat); }
}

async function simpanHasil(servis: KlienServis, idSesi: string, hasil: unknown): Promise<void> {
  const { error } = await servis.from('sesi_ujian').update({ hasil }).eq('id', idSesi);
  if (error) throw new Error(error.message);
}

async function catatHitung(servis: KlienServis, sesi: BarisSesiUjian): Promise<void> {
  const daftar = [];
  for (const { kode, idSesiSoal, revisiSoal } of sesi.soal) {
    const muat = await muatSoalHitung(servis, kode, revisiSoal);
    const identitas = { idSesiSoal, soalId: kode, revisiSoal, dimulaiPada: sesi.mulai_pada };
    const nilai = 'galat' in muat ? null : nilaiSoalUjian(identitas, muat.soal, bacaDraf(sesi.jawaban[kode]), VERSI_ENGINE);
    daftar.push({ kode, nilai });
  }
  // Nilai disimpan lebih dulu: batas laju pencatatan tidak boleh menahan nilai pelajar.
  await simpanHasil(servis, sesi.id, Object.fromEntries(daftar.map(({ kode, nilai }) => [kode, nilai?.hasil ?? { benarSemua: false, benar: 0, total: 0 }])));

  // Lama mengerjakan hanya diketahui per ujian, jadi rekor waktu per soal hanya ada untuk ujian satu soal.
  const detikAktif = sesi.soal.length === 1
    ? Math.min(Math.max(0, Math.floor((Date.parse(sesi.selesai_pada) - Date.parse(sesi.mulai_pada)) / MS_PER_DETIK)), DETIK_AKTIF_MAKS) : null;
  for (const { kode, nilai } of daftar) {
    if (!nilai) continue;
    for (const kejadian of [nilai.buka, nilai.kirim]) {
      if (!kejadian) continue;
      const kiriman = {
        ...kejadian.kiriman, id: await idTetap(sesi.id, kode, kejadian.kiriman.aksi),
        detikAktif: kejadian.kiriman.aksi === 'kirim' && kejadian.penilaian.benarSemua ? detikAktif : null,
      };
      const { error } = await catatPercobaan(servis, sesi.user_id, kiriman, kejadian.penilaian);
      if (!error) continue;
      // PT400/PT409 tidak akan berubah bila diulang (mis. idSesiSoal klien sudah terpakai); selain itu (429, 500) diulang.
      if (error.code !== 'PT400' && error.code !== 'PT409') throw new Error(error.message);
      console.error('catat_percobaan ditolak', sesi.id, kode, error.message);
    }
  }
}

async function catatKuis(servis: KlienServis, sesi: BarisSesiUjian): Promise<void> {
  const { data, error } = await servis.from('entri_konten')
    .select('slug, revisi_terbit:revisi!entri_konten_revisi_terbit_id_fkey(isi)').eq('jenis', 'soal_kuis').in('slug', sesi.soal.map(soal => soal.kode));
  if (error) throw new Error(error.message);
  const isiPerSlug = new Map((data as Array<{ slug: string; revisi_terbit: { isi: unknown } | null }>).map(baris => [baris.slug, baris.revisi_terbit?.isi]));
  // `nilai` = soal terbit di basis data (dicatat); soal pelajaran sementara hanya dinilai untuk `hasil`.
  const dinilai = sesi.soal.map(({ kode }) => {
    const isi = bacaIsi('soal_kuis', isiPerSlug.get(kode));
    const pilihan = sesi.jawaban[kode];
    if (!isi.ok) return { kode, benar: pilihan !== undefined && pilihan === (KUIS_MATERI as Record<string, string>)[kode], terbit: false, nilai: null, babKb: null };
    const nilai = typeof pilihan === 'string' ? nilaiKuis(isi.isi, pilihan) : null;
    return { kode, benar: nilai?.benar ?? false, terbit: true, nilai, babKb: isi.isi.bab };
  });
  await simpanHasil(servis, sesi.id, Object.fromEntries(dinilai.map(({ kode, benar }) => [kode, { benarSemua: benar, benar: benar ? 1 : 0, total: 1 }])));

  // Sesi berisi soal sementara tidak masuk sesi_kuis: persennya akan salah (kuis materi masih dinilai di perangkat saja).
  const semuaTerbit = dinilai.every(soal => soal.terbit);
  const sesiKuis = { id: sesi.id, kodePaket: sesi.kode_paket!, modulTerkunci: sesi.modul_terkunci, jumlahSoal: sesi.soal.length, mode: 'akhir' as const };
  if (semuaTerbit) {
    // Sesi dibuat walau tak ada yang dijawab: ujian kosong tetap nilai nol, bukan hilang.
    const gagalSesi = await catatJawabanSesi(servis, sesi.user_id, sesiKuis, null);
    if (gagalSesi === 'SESI_TIDAK_SAH') return console.error('sesi_kuis milik pengguna lain', sesi.id);
    if (gagalSesi) throw new Error(gagalSesi);
  }
  for (const { kode, nilai, babKb } of dinilai) {
    if (!nilai) continue;
    const gagal = semuaTerbit ? await catatJawabanSesi(servis, sesi.user_id, sesiKuis, { kode, babKb, ...nilai }) : null;
    const tercatat = await catatLogKegiatan(servis, sesi.user_id, { id: await idTetap(sesi.id, kode), jenis: 'kuis', slug: kode, benar: nilai.benar });
    if (gagal || !tercatat) throw new Error('GAGAL_MENCATAT');
  }
  if (semuaTerbit && !await tutupSesiKuis(servis, sesi.user_id, sesi.id, sesi.selesai_pada)) throw new Error('GAGAL_MENCATAT');
}
