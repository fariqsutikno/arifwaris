// Format tampilan: uang, pecahan, nama orang. Tidak ada hitungan waris di sini.

import { fpb } from '@waris/math';
import type { GrafKeluarga, IdOrang, StatusOrang, TabelMasalah } from '@waris/engine';
import { namaBersebutan } from '@waris/explain';
import { jenisDari, labelBawaan } from './checklist';
import { LABEL_SEHARI } from './konten/ahliWaris';
import { angka, angkaLatin, t } from './terjemah';

const ANGKA_INDONESIA = new Intl.NumberFormat('id-ID');
const URUTAN_PENYEBUT = ['ashl', 'aul', 'radd', 'tashih'] as const;

export const formatRupiah = (nilai: bigint): string => angka(`Rp ${ANGKA_INDONESIA.format(nilai)}`);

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
    return angka(teks(`${ANGKA_INDONESIA.format(perSeratus / 100n)}${desimal ? `,${desimal}` : ''}`));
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

/** Nama tampil: "Ahmad (Anak laki-laki)" bila bernama, kalau tidak label peran + urutan ("Anak laki-laki 2"). */
export function namaOrang(graf: GrafKeluarga, statusOrang: Record<IdOrang, StatusOrang>, idOrang: IdOrang): string {
  const nama = graf.orang[idOrang]?.nama;
  const label = labelDari(statusOrang[idOrang]);
  if (label === TANPA_PERAN) return sebutMenurutHubungan(graf, idOrang);
  if (nama) return namaBersebutan(nama, label);
  const sePeran = Object.keys(statusOrang).filter(id => labelDari(statusOrang[id]) === label && !graf.orang[id]?.penghubung);
  return sePeran.length > 1 ? `${label} ${angka(String(sePeran.indexOf(idOrang) + 1))}` : label;
}

const TANPA_PERAN = 'Kerabat';

export function labelDari(status: StatusOrang | undefined): string {
  if (!status || !('peran' in status)) return TANPA_PERAN;
  const kunci = status.peran.kunci;
  return kunci === 'DZAWIL_ARHAM' || kunci === 'BUKAN_AHLI_WARIS' ? TANPA_PERAN : LABEL_SEHARI[kunci] ?? jenisDari(kunci)?.label ?? TANPA_PERAN;
}

/** Tanpa peran di tabel (dzawil arham, sudah wafat, bukan ahli waris): disebut seperti di isian, dari hubungannya. */
function sebutMenurutHubungan(graf: GrafKeluarga, idOrang: IdOrang): string {
  const nama = graf.orang[idOrang]?.nama;
  return nama ? namaBersebutan(nama, labelBawaan(graf, graf.idPewaris, idOrang)) : sebutanHubungan(graf, graf.idPewaris, idOrang);
}

/** Sebutan tanpa nama terhadap `idMayit`, bernomor bila kembar; dipakai kartu/tabel dan narasi supaya keduanya sama. */
export function sebutanHubungan(graf: GrafKeluarga, idMayit: IdOrang, idOrang: IdOrang): string {
  const label = labelPerOrang(graf, idMayit);
  const sebutan = label.get(idOrang)!;
  const senama = Object.values(graf.orang)
    .filter(lain => !lain.nama && !lain.penghubung && lain.id !== idMayit && label.get(lain.id) === sebutan)
    .map(lain => lain.id);
  return senama.length > 1 ? `${sebutan} ${angka(String(senama.indexOf(idOrang) + 1))}` : sebutan;
}

// Sekali per (graf, mayit): tiap penyebutan membandingkan semua orang, dan menurunkan label berulang membuat render berdetik-detik.
// Aman disimpan: graf tidak diubah di tempat, dan ganti bahasa memuat ulang halaman.
const LABEL_TERSIMPAN = new WeakMap<GrafKeluarga, Map<IdOrang, Map<IdOrang, string>>>();
function labelPerOrang(graf: GrafKeluarga, idMayit: IdOrang): Map<IdOrang, string> {
  let perMayit = LABEL_TERSIMPAN.get(graf);
  if (!perMayit) LABEL_TERSIMPAN.set(graf, (perMayit = new Map()));
  let label = perMayit.get(idMayit);
  if (!label) perMayit.set(idMayit, (label = new Map(Object.keys(graf.orang).map(id => [id, labelBawaan(graf, idMayit, id)]))));
  return label;
}
