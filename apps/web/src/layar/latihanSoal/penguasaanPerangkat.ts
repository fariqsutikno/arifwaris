// Tingkat penguasaan per bab dari data perangkat (K1: tamu; akun memakai data yang sama sampai `rekap_latihan` server
// dibaca di T3). Menerima: progres soal hitung, jejak bantuan (predikat), isian terputus, rekor paket kuis, modul yang punya kuis.
// Memutuskan: rekap tiap modul → tingkat (fungsi murni @waris/latihan), tidak turun dari yang pernah dicapai (P9).
// Menyerahkan: 15 `BabRingkas` ke layar Latihan; `baru` memberi tahu pemanggil untuk menyimpan capaian.

import { JUMLAH_MODUL, MODUL_BERSOAL_HITUNG, MODUL_DARI_BAB_KB, type Tingkat } from '@waris/content';
import type { ProgresLatihan } from '@waris/data';
import { rekapBabDari, soalDariKode, adalahKodeGenerator, tingkatBab, type HasilKuisSesi, type HasilSoalRingkas, type RekapBab, type TingkatBab } from '@waris/latihan';
import { bacaSemuaBantuanSoal, type BantuanSoal } from '../../bantuanSoal';
import { cariSoal } from '../../bank/soalBank';
import { daftarSoalKuis } from '../../konten/sumber';
import { bacaSemuaIsianSoal } from '../../isianSoal';
import { bacaMentah, simpanMentah } from '../../penyimpanan';
import { bacaProgresLatihan, bacaRekorPaket, type RekorPaket } from '../../progres';
import { bacaSkor, persenBulat } from '../../skorKuis';
import { bacaSesiKuisSelesai } from './sesiKuisLokal';

const KUNCI_CAPAIAN_BAB = 'arif-waris:capaian-bab';
const AWALAN_PAKET_BAB = 'bab-';

export interface InfoSoal { modul: readonly number[]; tingkat: Tingkat }

export interface MasukanPerangkat {
  progresHitung: Record<string, ProgresLatihan>;
  bantuan: Record<string, BantuanSoal>;
  isian: Record<string, { diubahPada: number }>;
  rekorPaket: Record<string, RekorPaket>;
  /** Sesi kuis selesai di perangkat (satu entri per sesi); mengalahkan rekor paket lama untuk modul yang sama. */
  sesiKuisSelesai?: ReadonlyArray<{ modulTerkunci: number | null; persen: number }>;
  /** Modul yang punya kuis yang bisa dikerjakan (P1: dibaca dari ketersediaan, bukan daftar tertulis). */
  modulBerkuis: ReadonlySet<number>;
  /** Tingkat tertinggi yang pernah dicapai per modul (P9). */
  tersimpan: Readonly<Record<number, TingkatBab>>;
  infoSoal: (kode: string) => InfoSoal | null;
}

export interface BabRingkas {
  modul: number;
  rekap: RekapBab;
  tingkat: TingkatBab;
  /** Tingkat sekarang melewati yang tersimpan: pemanggil menyimpannya. */
  baru: boolean;
  /** Waktu (ms) soal atau isian modul ini terakhir disentuh; null = belum pernah. */
  terakhir: number | null;
}

export function ringkasBabPerangkat(masukan: MasukanPerangkat): BabRingkas[] {
  const hasil: Array<HasilSoalRingkas & { kode: string; waktu: number }> = [];
  for (const [kode, progres] of Object.entries(masukan.progresHitung)) {
    const info = masukan.infoSoal(kode);
    // USULAN spec 2026-12-13 §2.4: catatan lama tanpa predikat dianggap `dibuka`, supaya tidak menaikkan tingkat tanpa bukti.
    if (info) hasil.push({ kode, modul: info.modul, tingkat: info.tingkat, predikat: masukan.bantuan[kode]?.predikat ?? 'dibuka', waktu: Date.parse(progres.diubahPada) || 0 });
  }
  const sesiLokal = (masukan.sesiKuisSelesai ?? []).filter(sesi => sesi.modulTerkunci !== null);
  const modulBerSesi = new Set(sesiLokal.map(sesi => sesi.modulTerkunci));
  // Rekor paket lama (sebelum sesi disimpan) hanya dipakai untuk modul yang belum punya sesi tersimpan.
  const kuis = [...sesiLokal, ...sesiKuis(masukan.rekorPaket).filter(sesi => !modulBerSesi.has(sesi.modulTerkunci))];
  return Array.from({ length: JUMLAH_MODUL }, (_, indeks) => {
    const modul = indeks + 1;
    const rekap = rekapBabDari(modul, hasil, kuis, { adaSoalHitung: MODUL_BERSOAL_HITUNG.includes(modul), adaKuis: masukan.modulBerkuis.has(modul) });
    const dihitung = tingkatBab(rekap);
    const tersimpan = masukan.tersimpan[modul] ?? 0;
    const waktu = [
      ...hasil.filter(soal => soal.modul.includes(modul)).map(soal => soal.waktu),
      ...Object.entries(masukan.isian).filter(([kode]) => masukan.infoSoal(kode)?.modul.includes(modul)).map(([, isian]) => isian.diubahPada),
    ].filter(nilai => nilai > 0);
    return { modul, rekap, tingkat: Math.max(dihitung, tersimpan) as TingkatBab, baru: dihitung > tersimpan, terakhir: waktu.length ? Math.max(...waktu) : null };
  });
}

/** Satu entri per percobaan paket bab: nilai terbaik di yang pertama, sisanya 0 (hanya jumlah percobaan yang dipakai). */
function sesiKuis(rekor: Record<string, RekorPaket>): HasilKuisSesi[] {
  return Object.entries(rekor).flatMap(([paket, catatan]) => {
    const babKb = paket.startsWith(AWALAN_PAKET_BAB) ? Number(paket.slice(AWALAN_PAKET_BAB.length)) : NaN;
    const modul = MODUL_DARI_BAB_KB[babKb];
    const skor = bacaSkor(catatan.terbaik);
    if (modul === undefined || !skor) return [];
    return Array.from({ length: Math.max(1, catatan.jumlahCoba) }, (_, urutan) => ({ modulTerkunci: modul, persen: urutan === 0 ? persenBulat(skor) : 0 }));
  });
}

/** Modul dan tingkat satu soal: bank dari kodenya, kurasi dari bab KB. Null bila soal tak lagi dikenal. */
export function infoSoalDariKode(kode: string): InfoSoal | null {
  if (adalahKodeGenerator(kode)) {
    const soal = soalDariKode(kode);
    return soal.ok ? { modul: soal.modul, tingkat: soal.tingkat } : null;
  }
  const soal = cariSoal(kode);
  const modul = soal ? MODUL_DARI_BAB_KB[soal.bab] : undefined;
  return soal && modul !== undefined ? { modul: [modul], tingkat: soal.tingkat } : null;
}

const bacaCapaianTersimpan = (): Record<number, TingkatBab> => {
  try { return JSON.parse(bacaMentah(KUNCI_CAPAIAN_BAB) ?? '{}') as Record<number, TingkatBab>; } catch { return {}; }
};

const modulBerkuis = (): ReadonlySet<number> =>
  new Set(daftarSoalKuis().map(soal => MODUL_DARI_BAB_KB[soal.bab]).filter((modul): modul is number => modul !== undefined));

/** 15 bab tanpa jejak perangkat: dasar bagi profil orang lain, yang tidak boleh bercampur dengan data peramban ini. */
export const ringkasBabKosong = (): BabRingkas[] =>
  ringkasBabPerangkat({ progresHitung: {}, bantuan: {}, isian: {}, rekorPaket: {}, tersimpan: {}, infoSoal: () => null, modulBerkuis: modulBerkuis() });

/** Membaca perangkat, menyimpan tingkat yang naik, dan mengembalikan 15 ringkasan bab. */
export function bacaPenguasaanPerangkat(): BabRingkas[] {
  const tersimpan = bacaCapaianTersimpan();
  const daftar = ringkasBabPerangkat({
    progresHitung: bacaProgresLatihan('hitung'), bantuan: bacaSemuaBantuanSoal(), isian: bacaSemuaIsianSoal(),
    rekorPaket: bacaRekorPaket(), tersimpan, infoSoal: infoSoalDariKode,
    sesiKuisSelesai: bacaSesiKuisSelesai().map(sesi => ({ modulTerkunci: sesi.modulTerkunci, persen: sesi.jumlah > 0 ? Math.floor((sesi.benar * 100) / sesi.jumlah) : 0 })),
    modulBerkuis: modulBerkuis(),
  });
  if (daftar.some(bab => bab.baru)) simpanMentah(KUNCI_CAPAIAN_BAB, JSON.stringify(Object.fromEntries(daftar.map(bab => [bab.modul, bab.tingkat]))));
  return daftar;
}

