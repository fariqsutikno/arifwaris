// Progres belajar (pelajaran selesai) dan latihan (kuis & soal hitung) di perangkat, berbentuk sama dengan tabel
// progres_belajar / progres_latihan supaya bisa disinkron apa adanya (spec akun pengguna "Data lokal").
// Catatan format lama ('selesai' / 'benar' / 'salah' / skor paket) dimigrasi sekali saat pertama dibaca.
// Skor terakhir dan rekor (nilai terbaik + jumlah percobaan) per paket kuis hanya untuk tampilan dan tetap lokal.

import type { Kegiatan, ProgresBelajar, ProgresLatihan } from '@waris/data';
import { antre } from './akun/antrean';
import { hapusSemuaBantuanSoal } from './bantuanSoal';
import { hapusSemuaIsianSoal } from './isianSoal';
import { hapusUjianHitung } from './ujianHitung';
import { kodeJawaban } from './jawabanKuis';
import { hapusMentah, bacaMentah, simpanMentah } from './penyimpanan';
import { hapusAktivitas } from './preferensi';
import { skorTerbaik } from './skorKuis';
import { idAcak } from './idAcak';

type JenisLatihan = ProgresLatihan['jenis'];

const KUNCI_BELAJAR = 'arif-waris:progres-belajar';
const KUNCI_LATIHAN = 'arif-waris:progres-latihan';
const KUNCI_SKOR_PAKET = 'arif-waris:skor-paket';
const KUNCI_REKOR_PAKET = 'arif-waris:rekor-paket';
const AWALAN_CATATAN_LAMA = 'arif-waris:catatan:';
const HAJB_INDUK = '5-1-hajb';
const HAJB_PECAHAN = '5-1b-hajb-hirman';
/** Data hasil migrasi kalah dari data mana pun yang punya waktu (spec: diubahPada = 0). */
const WAKTU_LAMA = new Date(0).toISOString();

export function bacaProgresBelajar(): Record<string, ProgresBelajar> {
  migrasiCatatanLama();
  migrasiPecahHajb();
  return bacaObjek<ProgresBelajar>(KUNCI_BELAJAR);
}

export const bacaPelajaranSelesai = (): Set<string> =>
  new Set(Object.values(bacaProgresBelajar()).filter(progres => progres.selesai).map(progres => progres.pelajaranSlug));

export const PERISTIWA_PELAJARAN_SELESAI = 'arif-waris:pelajaran-selesai';

export function tandaiPelajaranSelesai(slug: string): void {
  // Materi memanggil ini berulang saat menggulir; kegiatan hanya sekali per penyelesaian.
  if (bacaProgresBelajar()[slug]?.selesai) return;
  const baris: ProgresBelajar = { pelajaranSlug: slug, selesai: true, diubahPada: new Date().toISOString() };
  if (slug === HAJB_INDUK) tandaiHajbVersiBaru();
  simpanMentah(KUNCI_BELAJAR, JSON.stringify({ ...bacaProgresBelajar(), [slug]: baris }));
  antre({ tabel: 'belajar', baris });
  antre({ tabel: 'kegiatan', baris: { id: idAcak(), jenis: 'pelajaran', slug, benar: null } });
  window.dispatchEvent(new CustomEvent(PERISTIWA_PELAJARAN_SELESAI, { detail: { slug } }));
}

export function bacaProgresLatihan(jenis: JenisLatihan): Record<string, ProgresLatihan> {
  migrasiCatatanLama();
  return Object.fromEntries(Object.values(bacaObjek<ProgresLatihan>(KUNCI_LATIHAN))
    .filter(progres => progres.jenis === jenis).map(progres => [progres.soalSlug, progres]));
}

export function catatLatihan(jenis: JenisLatihan, soalSlug: string, benar: boolean, jawaban: unknown, sesi?: Kegiatan['sesi']): void {
  const semua = bacaObjek<ProgresLatihan>(KUNCI_LATIHAN);
  const sebelumnya = semua[kunciLatihan(jenis, soalSlug)];
  const baris: ProgresLatihan = {
    // Sekali benar tetap benar (T3): percobaan salah berikutnya hanya menambah jumlahCoba dan mengganti jawaban terakhir.
    soalSlug, jenis, benar: benar || !!sebelumnya?.benar, jawabanTerakhir: jawaban ?? null,
    jumlahCoba: (sebelumnya?.jumlahCoba ?? 0) + 1, diubahPada: new Date().toISOString(),
  };
  simpanMentah(KUNCI_LATIHAN, JSON.stringify({ ...semua, [kunciLatihan(jenis, soalSlug)]: baris }));
  antre({ tabel: 'latihan', baris });
  // Soal hitung: XP datang dari percobaan_soal (dinilai server), bukan dari sini. Kuis: server menilai dari pilihan.
  if (jenis === 'kuis' && typeof jawaban === 'string') {
    antre({ tabel: 'kegiatan', baris: { id: idAcak(), jenis: 'kuis', slug: soalSlug, benar, kodePilihan: jawaban, ...(sesi ? { sesi } : {}) } });
  }
}

export const bacaSkorPaket = (): Record<string, string> => bacaObjek<string>(KUNCI_SKOR_PAKET);
export interface RekorPaket { terbaik: string; jumlahCoba: number }

/** Skor lama dari sebelum rekor dicatat dianggap satu percobaan. */
export function bacaRekorPaket(): Record<string, RekorPaket> {
  const rekor = bacaObjek<RekorPaket>(KUNCI_REKOR_PAKET);
  const dariSkorLama = Object.entries(bacaSkorPaket()).filter(([paket]) => !(paket in rekor))
    .map(([paket, skor]) => [paket, { terbaik: skor, jumlahCoba: 1 }] as const);
  return { ...Object.fromEntries(dariSkorLama), ...rekor };
}

export function simpanSkorPaket(paket: string, skor: string): void {
  const sebelumnya = bacaRekorPaket()[paket];
  simpanMentah(KUNCI_REKOR_PAKET, JSON.stringify({
    ...bacaObjek<RekorPaket>(KUNCI_REKOR_PAKET),
    [paket]: { terbaik: skorTerbaik(sebelumnya?.terbaik, skor), jumlahCoba: (sebelumnya?.jumlahCoba ?? 0) + 1 },
  }));
  simpanMentah(KUNCI_SKOR_PAKET, JSON.stringify({ ...bacaSkorPaket(), [paket]: skor }));
}

/** Reset progres belajar: pelajaran selesai, latihan, skor paket, isian soal yang belum selesai, dan jejak belajar. Riwayat hitung tidak tersentuh.
 * Di akun: pelajaran selesai diantre ulang sebagai `selesai: false`, latihan dihapus semua (antrean berurutan, jadi
 * latihan yang antre sebelum reset ikut terhapus). */
export function resetProgresBelajar(): void {
  Object.values(bacaProgresBelajar()).filter(baris => baris.selesai)
    .forEach(baris => antre({ tabel: 'belajar', baris: { ...baris, selesai: false, diubahPada: new Date().toISOString() } }));
  if (Object.keys(bacaObjek(KUNCI_LATIHAN)).length) antre({ tabel: 'hapus_latihan' });
  [KUNCI_BELAJAR, KUNCI_LATIHAN, KUNCI_SKOR_PAKET, KUNCI_REKOR_PAKET].forEach(kunci => simpanMentah(kunci, '{}'));
  hapusSemuaIsianSoal();
  hapusUjianHitung();
  hapusSemuaBantuanSoal();
  hapusAktivitas();
}

/** Untuk sinkron akun: semua baris progres di perangkat. */
export const semuaProgres = (): { belajar: ProgresBelajar[]; latihan: ProgresLatihan[] } => ({
  belajar: Object.values(bacaProgresBelajar()), latihan: Object.values(bacaObjek<ProgresLatihan>(KUNCI_LATIHAN)),
});

export function gantiSemuaProgres(data: { belajar: ProgresBelajar[]; latihan: ProgresLatihan[] }): void {
  simpanMentah(KUNCI_BELAJAR, JSON.stringify(Object.fromEntries(data.belajar.map(baris => [baris.pelajaranSlug, baris]))));
  simpanMentah(KUNCI_LATIHAN, JSON.stringify(Object.fromEntries(data.latihan.map(baris => [kunciLatihan(baris.jenis, baris.soalSlug), baris]))));
}

/** Sekali jalan saat muat (main.tsx): nomor pilihan dari versi lama diganti kode. Yang tak dikenal dibiarkan. */
export function migrasiJawabanLatihan(): void {
  const semua = bacaObjek<ProgresLatihan>(KUNCI_LATIHAN);
  const lama = Object.values(semua).filter(baris => baris.jenis === 'kuis' && typeof baris.jawabanTerakhir === 'number');
  if (!lama.length) return;
  for (const baris of lama) baris.jawabanTerakhir = kodeJawaban(baris.soalSlug, baris.jawabanTerakhir) ?? baris.jawabanTerakhir;
  simpanMentah(KUNCI_LATIHAN, JSON.stringify(semua));
}

/** 5-1 lama dipecah jadi 5-1 + 5-1b (T095b): yang sudah selesai 5-1 lama dianggap selesai keduanya. Ciri "lama" =
 * belum ada baris 5-1b sama sekali; penyelesaian 5-1 versi baru selalu meninggalkan baris 5-1b (tandaiHajbVersiBaru).
 * Padanan server: migrasi 20261223000003. */
function migrasiPecahHajb(): void {
  const semua = bacaObjek<ProgresBelajar>(KUNCI_BELAJAR);
  const induk = semua[HAJB_INDUK];
  if (!induk?.selesai || semua[HAJB_PECAHAN]) return;
  simpanMentah(KUNCI_BELAJAR, JSON.stringify({ ...semua, [HAJB_PECAHAN]: { ...induk, pelajaranSlug: HAJB_PECAHAN } }));
}

/** Penanda "5-1b belum selesai". Waktunya paling lama supaya tidak pernah menimpa baris server yang sudah selesai. */
function tandaiHajbVersiBaru(): void {
  const semua = bacaObjek<ProgresBelajar>(KUNCI_BELAJAR);
  if (semua[HAJB_PECAHAN]) return;
  const penanda: ProgresBelajar = { pelajaranSlug: HAJB_PECAHAN, selesai: false, diubahPada: WAKTU_LAMA };
  simpanMentah(KUNCI_BELAJAR, JSON.stringify({ ...semua, [HAJB_PECAHAN]: penanda }));
  antre({ tabel: 'belajar', baris: penanda });
}

const kunciLatihan = (jenis: JenisLatihan, soalSlug: string) => `${jenis}:${soalSlug}`;

function bacaObjek<T>(kunci: string): Record<string, T> {
  try {
    const nilai: unknown = JSON.parse(bacaMentah(kunci) ?? '{}');
    return nilai && typeof nilai === 'object' && !Array.isArray(nilai) ? nilai as Record<string, T> : {};
  } catch {
    return {};
  }
}

function migrasiCatatanLama(): void {
  const lama = (jenis: 'pelajaran' | 'soal' | 'kuis') => bacaObjek<string>(AWALAN_CATATAN_LAMA + jenis);
  const [pelajaran, soal, kuis] = [lama('pelajaran'), lama('soal'), lama('kuis')];
  if (!Object.keys(pelajaran).length && !Object.keys(soal).length && !Object.keys(kuis).length) return;

  const belajar = Object.keys(pelajaran).map((slug): ProgresBelajar => ({ pelajaranSlug: slug, selesai: true, diubahPada: WAKTU_LAMA }));
  const latihanLama = (jenis: JenisLatihan, soalSlug: string, benar: boolean): ProgresLatihan =>
    ({ soalSlug, jenis, benar, jawabanTerakhir: null, jumlahCoba: 1, diubahPada: WAKTU_LAMA });
  // Soal hitung lama hanya mencatat "jawaban dibuka" → dianggap benar (spec "Data lokal").
  const latihan = [
    ...Object.keys(soal).map(slug => latihanLama('hitung', slug, true)),
    ...Object.entries(kuis).filter(([, nilai]) => nilai === 'benar' || nilai === 'salah')
      .map(([slug, nilai]) => latihanLama('kuis', slug, nilai === 'benar')),
  ];
  const skorPaket = Object.fromEntries(Object.entries(kuis).filter(([, nilai]) => nilai.includes('/')));

  gantiSemuaProgres({
    belajar: [...belajar, ...Object.values(bacaObjek<ProgresBelajar>(KUNCI_BELAJAR))],
    latihan: [...latihan, ...Object.values(bacaObjek<ProgresLatihan>(KUNCI_LATIHAN))],
  });
  simpanMentah(KUNCI_SKOR_PAKET, JSON.stringify({ ...skorPaket, ...bacaSkorPaket() }));
  (['pelajaran', 'soal', 'kuis'] as const).forEach(jenis => hapusMentah(AWALAN_CATATAN_LAMA + jenis));
}
