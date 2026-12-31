// Antrean perubahan data pengguna yang belum terkirim ke akun (spec akun pengguna "Sinkron"). Hanya aktif bila perangkat
// memegang data sebuah akun (akunLokal). Satu entri per kunci baris: perubahan baru menimpa yang lama, jadi antrean tidak
// membengkak saat luring. Kegiatan (log_kegiatan) berkunci id-nya sendiri, jadi tidak pernah saling menimpa.
// Menerima entri dari progres/tersimpan/preferensi; menyerahkannya ke RepositoriPengguna lewat kirimAntrean.

import { adalahKodeGenerator, type KejadianPercobaan } from '@waris/latihan';
import { GalatPercobaan, type RepositoriBagikan, type Kegiatan, type Preferensi, type ProgresBelajar, type ProgresLatihan, type RepositoriPengguna, type RiwayatTersimpan } from '@waris/data';
import { keKiriman } from './kiriman';
import { kodeJawaban } from '../jawabanKuis';
import { bacaMentah, hapusMentah, simpanMentah } from '../penyimpanan';

export type EntriAntrean =
  | { tabel: 'tersimpan'; baris: RiwayatTersimpan }
  | { tabel: 'hapus_tersimpan'; id: string }
  /** Kasus dihapus saat tautan bagikannya gagal dihentikan (luring): dicoba lagi sampai berhasil. */
  | { tabel: 'hentikan_bagikan'; idRiwayat: string }
  | { tabel: 'belajar'; baris: ProgresBelajar }
  | { tabel: 'latihan'; baris: ProgresLatihan }
  | { tabel: 'hapus_latihan' }
  | { tabel: 'preferensi'; baris: Preferensi }
  | { tabel: 'kegiatan'; baris: Kegiatan }
  /** Kejadian percobaan: berkunci id-nya sendiri; dikirim berurutan ke catat-percobaan, yang menilai ulang semuanya. */
  | { tabel: 'percobaan'; baris: KejadianPercobaan };

const KUNCI_ANTREAN = 'arif-waris:antrean';
/** Kejadian percobaan yang menunggu terlalu lama dibuang yang tertua, supaya localStorage tidak penuh (spec 6.2). */
const BATAS_ANTREAN_PERCOBAAN = 500;
/** Dipancarkan di window setelah ≥1 kegiatan sampai server: XP & streak bisa dimuat ulang (StreakKepala). */
export const PERISTIWA_KEGIATAN_TERKIRIM = 'arif-waris:kegiatan-terkirim';
const KUNCI_AKUN = 'arif-waris:akun';
/** Entri yang ditolak server karena bentuk/urutannya (400/409): disimpan untuk dilihat, tidak diulang (audit T10). */
const KUNCI_ANTREAN_GAGAL = 'arif-waris:antrean-gagal';
const BATAS_ANTREAN_GAGAL = 50;
let pengirim: (() => void) | null = null;
let jumlahAntre = 0;

/** Naik tiap antre(); sinkron.ts membandingkannya untuk tahu ada perubahan lokal meski entrinya sudah terkirim. */
export const versiAntrean = (): number => jumlahAntre;

export const akunLokal = (): string | null => bacaMentah(KUNCI_AKUN);
export const PERISTIWA_AKUN_BERUBAH = 'arif-waris:akun-berubah';
export const aturAkunLokal = (userId: string | null): void => {
  if (userId) simpanMentah(KUNCI_AKUN, userId); else hapusMentah(KUNCI_AKUN);
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(PERISTIWA_AKUN_BERUBAH));
};
/** Dipasang sinkron.ts: dipanggil tiap ada entri baru supaya langsung dicoba kirim. */
export const aturPengirim = (kirim: (() => void) | null): void => { pengirim = kirim; };

// Sakelar per perangkat "Simpan riwayat kasus di akun" (SEC-013); bawaan nyala karena sudah disetujui lewat kebijakan privasi.
const KUNCI_SIMPAN_RIWAYAT = 'arif-waris:simpan-riwayat-akun';
export const simpanRiwayatDiAkun = (): boolean => bacaMentah(KUNCI_SIMPAN_RIWAYAT) !== '0';
export function aturSimpanRiwayatDiAkun(nyala: boolean): void {
  simpanMentah(KUNCI_SIMPAN_RIWAYAT, nyala ? '1' : '0');
  if (!nyala) tulis(bacaAntrean().filter(entri => entri.tabel !== 'tersimpan'));   // yang sudah menunggu ikut dibatalkan
}

export function antre(entri: EntriAntrean): void {
  if (!akunLokal()) return;
  // Bagikan kasus lewat bagikan.ts, aksi eksplisit pengguna, tidak lewat jalur ini.
  if (entri.tabel === 'tersimpan' && !simpanRiwayatDiAkun()) return;
  // Server belum menilai soal bank (tak ada baris revisi); dikirim hanya akan ditolak. Tetap tercatat di perangkat (percobaan.ts).
  if (entri.tabel === 'percobaan' && adalahKodeGenerator(entri.baris.soalId)) return;
  // Ujian milik server (fungsi ujian-latihan); catat-percobaan menolaknya.
  if (entri.tabel === 'percobaan' && entri.baris.mode === 'ujian') return;
  if (entri.tabel === 'kegiatan' && entri.baris.sesi?.mode === 'akhir') return;
  jumlahAntre++;
  const kunci = kunciEntri(entri);
  // Hapus & simpan tersimpan berbagi kunci: yang terakhir yang berlaku.
  tulis(batasiPercobaan([...bacaAntrean().filter(lama => kunciEntri(lama) !== kunci), entri]));
  pengirim?.();
}

export function bacaAntrean(): EntriAntrean[] {
  try {
    const daftar: unknown = JSON.parse(bacaMentah(KUNCI_ANTREAN) ?? '[]');
    return Array.isArray(daftar) ? daftar.filter(entriUtuh) : [];
  } catch {
    return [];
  }
}

/** Sekali jalan saat muat (main.tsx): jawaban kuis luring yang belum terkirim diubah dari nomor pilihan ke kode. */
export function migrasiJawabanAntrean(): void {
  const antrean = bacaAntrean();
  if (antrean.length) tulis(antrean.map(entri => {
    if (entri.tabel === 'latihan' && entri.baris.jenis === 'kuis') {
      const { soalSlug, jawabanTerakhir } = entri.baris;
      return { ...entri, baris: { ...entri.baris, jawabanTerakhir: kodeJawaban(soalSlug, jawabanTerakhir) ?? jawabanTerakhir } };
    }
    if (entri.tabel === 'kegiatan' && entri.baris.indeksPilihan !== undefined) {
      const { indeksPilihan, ...baris } = entri.baris;
      const kode = kodeJawaban(baris.slug, indeksPilihan);
      return kode ? { ...entri, baris: { ...baris, kodePilihan: kode } } : entri;
    }
    return entri;
  }));
}

const TABEL_BERBARIS = ['tersimpan', 'belajar', 'latihan', 'preferensi', 'kegiatan', 'percobaan'];
// Isi localStorage bisa rusak/versi lama; entri cacat dibuang supaya kunciEntri tidak melempar dari antre().
const entriUtuh = (entri: any): entri is EntriAntrean =>
  entri?.tabel === 'hapus_tersimpan' ? typeof entri.id === 'string'
    : entri?.tabel === 'hentikan_bagikan' ? typeof entri.idRiwayat === 'string'
    : entri?.tabel === 'hapus_latihan' ? true
    : TABEL_BERBARIS.includes(entri?.tabel) && typeof entri.baris === 'object' && entri.baris !== null;

/** Kirim berurutan; berhenti di kegagalan pertama supaya urutan terjaga. Mengembalikan jumlah entri yang tersisa. */
export async function kirimAntrean(pengguna: RepositoriPengguna, bagikan?: Pick<RepositoriBagikan, 'berhenti'>): Promise<number> {
  let adaKegiatanTerkirim = false;
  const kabari = () => { if (adaKegiatanTerkirim) window.dispatchEvent(new Event(PERISTIWA_KEGIATAN_TERKIRIM)); };
  for (const entri of bacaAntrean()) {
    try {
      await kirimSatu(pengguna, entri, bagikan);
    } catch (galat) {
      // Entri racun tidak boleh menyumbat antrean selamanya; 401/429/jaringan tetap di antrean dan dicoba lagi nanti.
      if (galat instanceof GalatPercobaan && galat.racun) {
        simpanGagal(entri);
        tulis(bacaAntrean().filter(sisa => JSON.stringify(sisa) !== JSON.stringify(entri)));
        continue;
      }
      console.warn('kirim perubahan akun gagal, dicoba lagi nanti:', galat);
      kabari();
      return bacaAntrean().length;
    }
    if (entri.tabel === 'kegiatan' || entri.tabel === 'percobaan') adaKegiatanTerkirim = true;
    // Entri bisa sudah ditimpa versi baru selama menunggu: hanya buang bila masih sama persis.
    tulis(bacaAntrean().filter(sisa => JSON.stringify(sisa) !== JSON.stringify(entri)));
  }
  kabari();
  return bacaAntrean().length;
}

function kirimSatu(pengguna: RepositoriPengguna, entri: EntriAntrean, bagikan?: Pick<RepositoriBagikan, 'berhenti'>): Promise<void> {
  switch (entri.tabel) {
    case 'hentikan_bagikan': return bagikan ? bagikan.berhenti(entri.idRiwayat) : Promise.reject(new Error('repositori bagikan belum siap'));
    case 'tersimpan': return pengguna.simpanRiwayat(entri.baris);
    case 'hapus_tersimpan': return pengguna.hapusRiwayat(entri.id);
    case 'belajar': return pengguna.simpanProgresBelajar(entri.baris);
    case 'latihan': return pengguna.simpanProgresLatihan(entri.baris);
    case 'hapus_latihan': return pengguna.hapusSemuaProgresLatihan();
    case 'preferensi': return pengguna.simpanPreferensi(entri.baris);
    case 'kegiatan': return pengguna.catatKegiatan(entri.baris);
    case 'percobaan': return pengguna.kirimPercobaan(keKiriman(entri.baris)).then(() => undefined);
  }
}

function kunciEntri(entri: EntriAntrean): string {
  switch (entri.tabel) {
    case 'tersimpan': return `tersimpan:${entri.baris.id}`;
    case 'hapus_tersimpan': return `tersimpan:${entri.id}`;
    case 'hentikan_bagikan': return `hentikan_bagikan:${entri.idRiwayat}`;
    case 'belajar': return `belajar:${entri.baris.pelajaranSlug}`;
    case 'latihan': return `latihan:${entri.baris.jenis}:${entri.baris.soalSlug}`;
    case 'hapus_latihan': return 'hapus_latihan';
    case 'preferensi': return 'preferensi';
    case 'kegiatan': return `kegiatan:${entri.baris.id}`;
    case 'percobaan': return `percobaan:${entri.baris.id}`;
  }
}

/** Menyisakan 500 entri percobaan terakhir; entri lain tidak tersentuh. */
function batasiPercobaan(daftar: EntriAntrean[]): EntriAntrean[] {
  let lebih = daftar.filter(entri => entri.tabel === 'percobaan').length - BATAS_ANTREAN_PERCOBAAN;
  return lebih <= 0 ? daftar : daftar.filter(entri => entri.tabel !== 'percobaan' || lebih-- <= 0);
}

export function bacaAntreanGagal(): EntriAntrean[] {
  try {
    const daftar: unknown = JSON.parse(bacaMentah(KUNCI_ANTREAN_GAGAL) ?? '[]');
    return Array.isArray(daftar) ? daftar.filter(entriUtuh) : [];
  } catch {
    return [];
  }
}
const simpanGagal = (entri: EntriAntrean): void => { simpanMentah(KUNCI_ANTREAN_GAGAL, JSON.stringify([...bacaAntreanGagal(), entri].slice(-BATAS_ANTREAN_GAGAL))); };

const tulis = (daftar: EntriAntrean[]): void => { simpanMentah(KUNCI_ANTREAN, JSON.stringify(daftar)); };
