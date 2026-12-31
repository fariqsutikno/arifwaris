// Logika murni ujian-latihan: membaca badan permintaan (kontrak spec 2026-12-31) dan menurunkan id kejadian yang tetap.
// Aturan waktu, pelanggaran, dan penangguhan ada di SQL; penilaian di @waris/latihan (bundel penilai.js).
import { bacaDraf } from '../catat-percobaan/penilai.js';

/** Cukup untuk 10 draf tabel (32 kB per soal). */
export const UKURAN_BADAN_UJIAN_MAKS_BAYT = 320_000;
const POLA_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Kode soal pelajaran bertitik (K-1.1-1).
const POLA_SLUG_KUIS = /^[A-Za-z0-9.-]{1,60}$/;
const POLA_KODE_PILIHAN = /^p[0-9a-f]{8}$/;
const PANJANG_KODE_SOAL_MAKS = 200;
const SOAL_HITUNG_MAKS = 10;
const SOAL_KUIS_MAKS = 100;
const MENIT_PER_SOAL = [5, 10, 15];
const KODE_PAKET_MAKS = 80;
const MODUL_KURIKULUM_MAKS = 15;
const DETIK_LANGGAR_MAKS = 86_400;
const JUMLAH_SOAL_RAHASIA = [5, 10, 20];

export type SoalSesi = { kode: string; idSesiSoal: string; revisiSoal: string | null };
export type Sifat = 'tryout' | 'ujian';
export type Jenis = 'hitung' | 'kuis';
export type Permintaan =
  | { aksi: 'keadaan' }
  | { aksi: 'mulai'; id: string; sifat: Sifat; jenis: Jenis; soal: SoalSesi[]; menitPerSoal: number | null; kodePaket: string | null; modulTerkunci: number | null;
      /** Terisi = ujian kuis rahasia: `soal` kosong, server yang memilih. */
      modul: number[] | null; jumlah: number | null }
  | { aksi: 'simpan' | 'kirim'; id: string; jawaban: Record<string, unknown> }
  | { aksi: 'tambah'; id: string; urutan: number }
  | { aksi: 'langgar'; id: string; idKejadian: string; jenis: 'tab' | 'fokus' | 'layar'; detik: number };

const KUNCI_SAH: Record<Permintaan['aksi'], readonly string[]> = {
  keadaan: [], mulai: ['id', 'sifat', 'jenis', 'soal', 'menitPerSoal', 'kodePaket', 'modulTerkunci', 'modul', 'jumlah'],
  simpan: ['id', 'jawaban'], kirim: ['id', 'jawaban'], tambah: ['id', 'urutan'], langgar: ['id', 'idKejadian', 'jenis', 'detik'],
};

const adalahObjek = (nilai: unknown): nilai is Record<string, unknown> => typeof nilai === 'object' && nilai !== null && !Array.isArray(nilai);
const adalahUuid = (nilai: unknown): nilai is string => typeof nilai === 'string' && POLA_UUID.test(nilai);
const adalahBulat = (nilai: unknown, minimum: number, maksimum: number): nilai is number =>
  Number.isInteger(nilai) && (nilai as number) >= minimum && (nilai as number) <= maksimum;

/** null = bentuk tidak sah. */
export function bacaPermintaan(mentah: unknown, ukuranBadan: number): Permintaan | null {
  if (ukuranBadan > UKURAN_BADAN_UJIAN_MAKS_BAYT || !adalahObjek(mentah)) return null;
  const { aksi, ...isi } = mentah;
  if (typeof aksi !== 'string' || !Object.hasOwn(KUNCI_SAH, aksi)) return null;
  if (Object.keys(isi).some(kunci => !KUNCI_SAH[aksi as Permintaan['aksi']].includes(kunci))) return null;
  if (aksi === 'keadaan') return { aksi };
  const { id } = isi;
  if (!adalahUuid(id)) return null;
  if (aksi === 'tambah') return adalahBulat(isi.urutan, 1, Number.MAX_SAFE_INTEGER) ? { aksi, id, urutan: isi.urutan } : null;
  if (aksi === 'langgar') {
    const { idKejadian, jenis, detik } = isi;
    if (!adalahUuid(idKejadian) || (jenis !== 'tab' && jenis !== 'fokus' && jenis !== 'layar')) return null;
    if (typeof detik !== 'number' || !(detik >= 0 && detik <= DETIK_LANGGAR_MAKS)) return null;
    return { aksi, id, idKejadian, jenis, detik };
  }
  if (aksi === 'simpan' || aksi === 'kirim') {
    const jawaban = bacaJawaban(isi.jawaban);
    return jawaban && { aksi, id, jawaban };
  }
  return bacaMulai(id, isi);
}

// Draf hitung = {isian, jangkar} | {gharqa}; draf kuis = kode pilihan. Keanggotaan kode di sesi dijaga SQL.
function bacaJawaban(mentah: unknown): Record<string, unknown> | null {
  if (!adalahObjek(mentah)) return null;
  const daftar = Object.entries(mentah);
  const sah = daftar.length <= SOAL_KUIS_MAKS && daftar.every(([kode, draf]) => kode.length <= PANJANG_KODE_SOAL_MAKS
    && (typeof draf === 'string' ? POLA_KODE_PILIHAN.test(draf) : bacaDraf(draf) !== null));
  return sah ? mentah : null;
}

function bacaMulai(id: string, isi: Record<string, unknown>): Permintaan | null {
  const { sifat, jenis, soal: soalMentah, menitPerSoal = null, kodePaket = null, modulTerkunci = null, modul = null, jumlah = null } = isi;
  if (sifat !== 'tryout' && sifat !== 'ujian') return null;
  if (jenis !== 'hitung' && jenis !== 'kuis') return null;
  const rahasia = sifat === 'ujian' && jenis === 'kuis';
  if (rahasia ? soalMentah !== undefined || !adalahDaftarModul(modul) || !JUMLAH_SOAL_RAHASIA.includes(jumlah as number) : modul !== null || jumlah !== null) return null;
  const soal = rahasia ? [] : soalMentah;
  if (!Array.isArray(soal)) return null;
  if (!rahasia && (soal.length < 1 || soal.length > (jenis === 'hitung' ? SOAL_HITUNG_MAKS : SOAL_KUIS_MAKS))) return null;
  if (!soal.every(butir => adalahSoalSesi(butir, jenis)) || new Set(soal.map(butir => butir.kode)).size !== soal.length) return null;
  if (jenis === 'hitung' && !MENIT_PER_SOAL.includes(menitPerSoal as number)) return null;
  if (kodePaket === null ? jenis === 'kuis' : typeof kodePaket !== 'string' || kodePaket.length < 1 || kodePaket.length > KODE_PAKET_MAKS) return null;
  if (modulTerkunci !== null && !adalahBulat(modulTerkunci, 1, MODUL_KURIKULUM_MAKS)) return null;
  return {
    aksi: 'mulai', id, sifat, jenis, soal: soal.map(({ kode, idSesiSoal, revisiSoal }) => ({ kode, idSesiSoal, revisiSoal })),
    menitPerSoal: jenis === 'hitung' ? menitPerSoal as number : null, kodePaket: kodePaket as string | null, modulTerkunci,
    modul: modul as number[] | null, jumlah: jumlah as number | null,
  };
}

const adalahDaftarModul = (nilai: unknown): nilai is number[] => Array.isArray(nilai) && nilai.length > 0
  && nilai.every(modul => adalahBulat(modul, 1, MODUL_KURIKULUM_MAKS)) && new Set(nilai).size === nilai.length;

function adalahSoalSesi(butir: unknown, jenis: Jenis): butir is SoalSesi {
  if (!adalahObjek(butir) || Object.keys(butir).length !== 3 || typeof butir.kode !== 'string') return false;
  if (jenis === 'kuis') return POLA_SLUG_KUIS.test(butir.kode) && butir.idSesiSoal === '' && butir.revisiSoal === null;
  return butir.kode.length >= 1 && butir.kode.length <= PANJANG_KODE_SOAL_MAKS && adalahUuid(butir.idSesiSoal)
    && (butir.revisiSoal === null || adalahUuid(butir.revisiSoal));
}

/** uuid yang sama untuk masukan yang sama, supaya pencatatan yang diulang tidak menggandakan baris. */
export async function idTetap(...bagian: string[]): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(bagian.join(':')));
  const hex = [...new Uint8Array(hash)].map(bita => bita.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}
