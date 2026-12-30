// Dari pilihan di dialog "Beri aku soal" ke satu soal hitung (spec 2026-12-13 §5). Menerima: pilihan, tingkat tiap bab,
// riwayat pengguna, bank soal (disuntik). Memutuskan: bab mana, tingkat berapa, soal yang mana (Campur / Belum pernah dilihat /
// Pernah salah). Menyerahkan: soal siap kerja atau alasan gagal; layar yang membuka soalnya.
// Bagian murni (babLemah, babTerpilih, tingkatUntukBab) dipakai juga untuk teks ringkasan di dialog.

import { MODUL_BERSOAL_HITUNG, MODUL_DARI_BAB_KB, type SoalHitung, type Tingkat } from '@waris/content';
import type { RepositoriBankSoal } from '@waris/data';
import { tingkatOtomatis, type RekapBab } from '@waris/latihan';
import { cariCuplikanKode } from '../../bank/cariSoalBank';
import { cariSoal } from '../../bank/soalBank';
import { daftarSoalHitung } from '../../konten/sumber';
import { infoSoalDariKode, type BabRingkas } from './penguasaanPerangkat';

export type JenisLatihan = 'hitung' | 'kuis';
export type CaraBab = 'sedang' | 'lemah' | 'pilih' | 'semua';
export type PilihanTingkat = 'auto' | Tingkat;
export type Utamakan = 'campur' | 'baru' | 'salah';

export interface PilihanDialog {
  jenis: JenisLatihan;
  bab: CaraBab;
  babDipilih: number[];
  tingkat: PilihanTingkat;
  modeHitung: 'latihan' | 'ujian';
  modeKuis: 'latihan' | 'ujian';
  jumlahKuis: 5 | 10 | 20;
  waktu: 'stopwatch' | 'batas';
  batasMenit: 5 | 10 | 15;
  bantuan: 'boleh' | 'tanpa';
  utamakan: Utamakan;
}

export const PILIHAN_BAWAAN: PilihanDialog = {
  jenis: 'hitung', bab: 'sedang', babDipilih: [], tingkat: 'auto', modeHitung: 'latihan', modeKuis: 'latihan', jumlahKuis: 10,
  waktu: 'stopwatch', batasMenit: 10, bantuan: 'boleh', utamakan: 'campur',
};

export interface RiwayatPengguna {
  /** Kode soal yang pernah dibuka atau dikerjakan. */
  dilihat: ReadonlySet<string>;
  /** Selesai dengan petunjuk atau jawaban dibuka. */
  bermasalah: ReadonlySet<string>;
}

export interface KonteksBab {
  ringkasan: readonly BabRingkas[];
  /** Bab yang sedang dipelajari (4.1). */
  babSedang: number;
  /** Dibuka dari halaman bab: bab terkunci. */
  kunci?: number;
  riwayat: RiwayatPengguna;
}

/** Bab yang sudah dimulai tapi belum Mahir, yang paling rendah dulu; paling banyak dua. */
const JUMLAH_BAB_LEMAH = 2;
export function babLemah(ringkasan: readonly BabRingkas[], hanyaHitung: boolean): number[] {
  return ringkasan.filter(bab => bab.tingkat >= 1 && bab.tingkat <= 2 && (!hanyaHitung || bab.rekap.adaSoalHitung))
    .sort((a, b) => a.tingkat - b.tingkat || a.modul - b.modul).slice(0, JUMLAH_BAB_LEMAH).map(bab => bab.modul);
}

const bisaDilatih = (bab: BabRingkas, jenis: JenisLatihan): boolean => (jenis === 'hitung' ? bab.rekap.adaSoalHitung : bab.rekap.adaKuis);

export function babTerpilih(pilihan: PilihanDialog, konteks: KonteksBab): number[] {
  if (konteks.kunci !== undefined) return [konteks.kunci];
  const boleh = new Set(konteks.ringkasan.filter(bab => bisaDilatih(bab, pilihan.jenis)).map(bab => bab.modul));
  switch (pilihan.bab) {
    // Bab kuis saja (mis. dzawil arham) tidak punya soal hitung: lanjut ke bab terdekat sesudahnya yang punya.
    case 'sedang': return [[...boleh].find(modul => modul >= konteks.babSedang) ?? konteks.babSedang];
    case 'lemah': return babLemah(konteks.ringkasan, pilihan.jenis === 'hitung');
    case 'semua': return konteks.ringkasan.map(bab => bab.modul).filter(modul => boleh.has(modul));
    case 'pilih': return pilihan.babDipilih.filter(modul => boleh.has(modul));
  }
}

/** Otomatis = tingkat syarat pertama yang belum terpenuhi (2.4); bab tanpa soal hitung tidak punya, jatuh ke Dasar. */
export function tingkatUntukBab(pilihan: PilihanTingkat, rekap: RekapBab): Tingkat {
  return pilihan === 'auto' ? tingkatOtomatis(rekap) ?? 'dasar' : pilihan;
}

export type CatatanAmbil = 'semuaPernahDilihat' | 'tidakAdaYangSalah';
export interface HasilAmbil { soal?: SoalHitung; catatan?: CatatanAmbil; galat?: 'tidakTerhubung' | 'tidakAda' }

const sama = (modul: number, tingkat: Tingkat) => (kode: string): boolean => {
  const info = infoSoalDariKode(kode);
  return !!info && info.modul.includes(modul) && info.tingkat === tingkat;
};

/** Soal kurasi yang cocok ikut sebagai kandidat, satu kandidat per soal, setara satu soal bank (USULAN spec 2026-12-13 §5). */
const kodeKurasi = (modul: number, tingkat: Tingkat): string[] =>
  daftarSoalHitung().filter(soal => MODUL_DARI_BAB_KB[soal.bab] === modul && soal.tingkat === tingkat).map(soal => soal.kode);

/** Tingkat yang bisa diminta untuk bab-bab itu: gabungan isi bank dan soal kurasi. */
export const tingkatBisaDiminta = (daftarRekap: readonly BabRingkas[]): Tingkat[] =>
  (['dasar', 'menengah', 'sulit'] as const).filter(tingkat => daftarRekap.some(bab => punyaTingkat(bab, tingkat)));
const punyaTingkat = (bab: BabRingkas, tingkat: Tingkat): boolean =>
  bab.rekap.adaSoalHitung && (bab.rekap.tingkatSoal.includes(tingkat) || kodeKurasi(bab.modul, tingkat).length > 0);

/** Pilih satu bab (berbobot sama), tingkatnya, lalu soalnya. `acak` menghasilkan [0,1). */
export async function mulaiSoal(
  pilihan: PilihanDialog, konteks: KonteksBab, bank: RepositoriBankSoal | null, benih: string, acak: () => number = Math.random,
): Promise<HasilAmbil> {
  const terpilih = babTerpilih(pilihan, konteks);
  const semuaBab = konteks.ringkasan.filter(bab => terpilih.includes(bab.modul) && bab.rekap.adaSoalHitung);
  if (semuaBab.length === 0) return { galat: 'tidakAda' };
  // Tingkat pilihan (bisa pilihan lama yang diingat) yang tidak dimiliki satu bab pun diperlakukan sebagai Otomatis.
  const { tingkat: diminta } = pilihan;
  const bertingkat = diminta === 'auto' ? [] : semuaBab.filter(bab => punyaTingkat(bab, diminta));
  const daftarBab = bertingkat.length ? bertingkat : semuaBab;
  const { modul, rekap } = daftarBab[Math.floor(acak() * daftarBab.length)]!;
  const tingkat = tingkatUntukBab(bertingkat.length ? diminta : 'auto', rekap);
  const cocok = sama(modul, tingkat);
  let catatan: CatatanAmbil | undefined;

  if (pilihan.utamakan === 'salah') {
    const sendiri = [...konteks.riwayat.bermasalah].filter(cocok);
    const soal = sendiri.length ? cariSoal(sendiri[Math.floor(acak() * sendiri.length)]!) : undefined;
    if (soal) return { soal };
    catatan = 'tidakAdaYangSalah';
  }

  // Bank yang tak terjangkau tidak menghalangi soal kurasi, yang sudah ada di aplikasi.
  const kurasi = kodeKurasi(modul, tingkat);
  let kandidat = kurasi;
  if (rekap.tingkatSoal.includes(tingkat)) {
    const dariBank = bank && await cariCuplikanKode(bank, { tingkat, modul }, benih).catch(() => null);
    if (!dariBank && kurasi.length === 0) return { galat: 'tidakTerhubung' };
    kandidat = [...dariBank ?? [], ...kurasi];
  }
  if (kandidat.length === 0) return { galat: 'tidakAda' };
  const belum = kandidat.filter(kode => !konteks.riwayat.dilihat.has(kode));
  if (pilihan.utamakan === 'baru' && belum.length === 0) catatan = 'semuaPernahDilihat';
  const dari = pilihan.utamakan === 'baru' && belum.length ? belum : kandidat;
  const soal = cariSoal(dari[Math.floor(acak() * dari.length)]!);
  return soal ? { soal, ...(catatan ? { catatan } : {}) } : { galat: 'tidakAda' };
}
