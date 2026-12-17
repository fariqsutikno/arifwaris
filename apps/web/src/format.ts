// Format tampilan: uang, pecahan, nama orang. Tidak ada hitungan waris di sini.

import { fpb } from '@waris/math';
import type { GrafKeluarga, IdOrang, StatusOrang, TabelMasalah } from '@waris/engine';
import { jenisDari } from './checklist';
import { LABEL_SEHARI } from './konten/ahliWaris';
import { angka, angkaLatin, bahasaArab, t } from './terjemah';

const ANGKA_INDONESIA = new Intl.NumberFormat('id-ID');
const URUTAN_PENYEBUT = ['ashl', 'aul', 'radd', 'tashih'] as const;

/** Mode kanan-ke-kiri: nominal diisolasi kiri-ke-kanan supaya "Rp 240 jt" tidak terbalik jadi "jt ٢٤٠ Rp" (VIS-012). */
const isolasiNominal = (teks: string): string => (bahasaArab() ? `\u2066${teks}\u2069` : teks);

export const formatRupiah = (nilai: bigint): string => isolasiNominal(angka(`Rp ${ANGKA_INDONESIA.format(nilai)}`));

// Kunci diksi ditulis literal (tes diksi menolak kunci dinamis), jadi tiap satuan membawa pembuat teksnya sendiri.
const SATUAN_RINGKAS: Array<[bigint, (nilai: string) => string]> = [
  [1_000_000_000_000n, nilai => t('hitung.rp_ringkas_triliun', { nilai })],
  [1_000_000_000n, nilai => t('hitung.rp_ringkas_miliar', { nilai })],
  [1_000_000n, nilai => t('hitung.rp_ringkas_juta', { nilai })],
];

/** Rupiah diringkas untuk tempat sempit ("Rp 10,37 M", dua desimal dipotong). Tampilan saja; angka utuhnya selalu ada di kartu Pembagian. */
export function formatRupiahRingkas(nilai: bigint): string {
  for (const [batas, teks] of SATUAN_RINGKAS) {
    if (nilai < batas) continue;
    const perSeratus = nilai * 100n / batas;
    const desimal = String(perSeratus % 100n).padStart(2, '0').replace(/0+$/, '');
    return isolasiNominal(angka(teks(`${ANGKA_INDONESIA.format(perSeratus / 100n)}${desimal ? `,${desimal}` : ''}`)));
  }
  return formatRupiah(nilai);
}

/** Isian uang dari pengguna: digit dan titik ribuan saja. Kosong = 0. */
export function bacaInputUang(teks: string): bigint | null {
  const bersih = angkaLatin(teks).replace(/\./g, '').trim();
  if (bersih === '') return 0n;
  return /^\d+$/.test(bersih) ? BigInt(bersih) : null;
}

/** Selalu disederhanakan (2/6 → 1/3) untuk tampilan. */
export function teksPecahan({ n, d }: { n: bigint; d: bigint }): string {
  const faktor = n === 0n ? d : fpb(n, d);
  return angka(`${n / faktor}/${d / faktor}`);
}

/** Penyebut kolom terakhir tabel (tashih bila ada, lalu radd/'aul/ashl). */
export function penyebutAkhir(tabel: TabelMasalah): bigint {
  for (const kolom of [...URUTAN_PENYEBUT].reverse()) {
    const nilai = tabel.totalKolom[kolom];
    if (nilai !== undefined) return nilai;
  }
  throw new Error('tabel tanpa penyebut');
}

/**
 * Nama tampil: "Ahmad (Anak laki-laki)" bila bernama, kalau tidak label peran + urutan.
 * 'sel' (default, tabel dan simpul sempit): "Anak laki-laki 2"; 'urut' (daftar, kartu): "Anak laki-laki kedua" (HSL-193).
 */
export function namaOrang(graf: GrafKeluarga, statusOrang: Record<IdOrang, StatusOrang>, idOrang: IdOrang, gaya: 'sel' | 'urut' = 'sel', labelKhusus?: string): string {
  const nama = graf.orang[idOrang]?.nama;
  const label = labelKhusus ?? labelDari(statusOrang[idOrang]);
  if (nama) return `${nama} (${label})`;
  const sePeran = Object.keys(statusOrang).filter(id => labelDari(statusOrang[id]) === label && !graf.orang[id]?.penghubung);
  if (sePeran.length < 2) return label;
  const indeks = sePeran.indexOf(idOrang);
  return `${label} ${gaya === 'urut' ? urutanKata(indeks, sePeran.length) : angka(String(indeks + 1))}`;
}

/** "pertama" … "kesepuluh", lalu "ke-11"; kelompok lebih dari sepuluh orang memakai "ke-N" sejak awal (sama dengan narasi explain). */
const JUMLAH_URUTAN_BERNAMA = 10;
function urutanKata(indeks: number, jumlah: number): string {
  if (indeks >= JUMLAH_URUTAN_BERNAMA || jumlah > JUMLAH_URUTAN_BERNAMA) return t('narasi.umum.urutan_ke.lain', { nomor: angka(String(indeks + 1)) });
  // Kunci ditulis literal supaya uji cakupan diksi memeriksanya.
  return [t('narasi.umum.urutan_ke.1'), t('narasi.umum.urutan_ke.2'), t('narasi.umum.urutan_ke.3'), t('narasi.umum.urutan_ke.4'), t('narasi.umum.urutan_ke.5'),
    t('narasi.umum.urutan_ke.6'), t('narasi.umum.urutan_ke.7'), t('narasi.umum.urutan_ke.8'), t('narasi.umum.urutan_ke.9'), t('narasi.umum.urutan_ke.10')][indeks]!;
}

export function labelDari(status: StatusOrang | undefined): string {
  if (!status || !('peran' in status)) return 'Kerabat';
  const kunci = status.peran.kunci;
  return kunci === 'DZAWIL_ARHAM' || kunci === 'BUKAN_AHLI_WARIS' ? 'Kerabat' : LABEL_SEHARI[kunci] ?? jenisDari(kunci)?.label ?? 'Kerabat';
}
