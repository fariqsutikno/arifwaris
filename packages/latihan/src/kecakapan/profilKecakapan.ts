// Profil kecakapan (spec latihan per bab 9.7, spec penilaian 4A.11): menerima hasil sel per soal yang diisi pelajar sendiri,
// memutuskan status 0–3 per dimensi (Kaidah, Hisab, Prosedur, Kelancaran), menyerahkan ke server (`kecakapan_pengguna`) dan layar profil.
// Murni, tanpa I/O dan tanpa jam: rentang menempel pada penyelesaian terakhir, jadi berhenti berlatih tidak menurunkan status.

import type { Tingkat } from '@waris/content';
import type { HasilKolom } from '../tabel/model.js';
import { qDari } from '../tabel/qMatriks.js';

export type DimensiKecakapan = 'kaidah' | 'hisab' | 'prosedur' | 'kelancaran';
export type StatusKecakapan = 0 | 1 | 2 | 3;
export type PredikatKecakapan = 'mandiri' | 'petunjuk' | 'dibuka';

/** Satu soal hitung yang selesai. Untuk soal yang jawabannya dilihat, server menandai semua kolomnya `dibuka`. */
export interface SoalKecakapan {
  tingkat: Tingkat;
  predikat: PredikatKecakapan;
  detikAktif: number | null;
  selesaiPada: string;
  kolom: ReadonlyArray<{ idJudul: string; dibuka: boolean; sel: ReadonlyArray<{ benar: boolean; benarEcf: boolean }> }>;
}
export type ProfilKecakapan = Record<DimensiKecakapan, { status: StatusKecakapan; jumlahSoal: number }>;

// USULAN spec 2026-12-13 §9.7: ambang dikalibrasi sesudah ada data pelajar; P10: rentang 30 hari.
export const ATURAN_KECAKAPAN = {
  rentangHari: 30,
  soalMin: 3,
  paham: { akurasi: 0.7 },
  mahir: { akurasi: 0.85, soalMenengahAtauSulit: 1 },
  dikuasai: { akurasi: 0.9, soalSulit: 2 },
  /** Patokan detik aktif per tingkat (4A.10); diganti median populasi sesudah ≥ 50 pelajar per tingkat. */
  patokanDetik: { dasar: 30, menengah: 45, sulit: 60 } satisfies Record<Tingkat, number>,
  /** Rata-rata rasio median/patokan paling tinggi untuk tiap status. */
  rasioMaks: { paham: 3, mahir: 2, dikuasai: 1 },
} as const;
export type AturanKecakapan = typeof ATURAN_KECAKAPAN;

const DIMENSI_SEL = ['kaidah', 'hisab', 'prosedur'] as const;
const MS_PER_HARI = 86_400_000;

export function profilKecakapan(soal: readonly SoalKecakapan[], aturan: AturanKecakapan = ATURAN_KECAKAPAN): ProfilKecakapan {
  const dalamRentang = soalDalamRentang(soal, aturan.rentangHari);
  return {
    kaidah: statusSel(dalamRentang, 'kaidah', aturan),
    hisab: statusSel(dalamRentang, 'hisab', aturan),
    prosedur: statusSel(dalamRentang, 'prosedur', aturan),
    kelancaran: statusKelancaran(dalamRentang, aturan),
  };
}

function soalDalamRentang(soal: readonly SoalKecakapan[], hari: number): SoalKecakapan[] {
  if (soal.length === 0) return [];
  const terakhir = Math.max(...soal.map(satu => Date.parse(satu.selesaiPada)));
  return soal.filter(satu => Date.parse(satu.selesaiPada) >= terakhir - hari * MS_PER_HARI);
}

function statusSel(soal: readonly SoalKecakapan[], dimensi: (typeof DIMENSI_SEL)[number], aturan: AturanKecakapan) {
  const sentuh: Array<{ tingkat: Tingkat; benar: number; total: number }> = [];
  for (const satu of soal) {
    const sel = satu.kolom.filter(kolom => !kolom.dibuka && qDari(kolom.idJudul).dimensi === dimensi).flatMap(kolom => kolom.sel);
    if (sel.length === 0) continue;
    // Kaidah menilai keputusan itu sendiri; hisab dan prosedur memakai benarEcf supaya salah kaidah tidak menurunkan hisab (4A.11).
    const benar = sel.filter(isi => (dimensi === 'kaidah' ? isi.benar : isi.benarEcf)).length;
    sentuh.push({ tingkat: satu.tingkat, benar, total: sel.length });
  }
  const jumlahSoal = sentuh.length;
  if (jumlahSoal < aturan.soalMin) return { status: 0 as const, jumlahSoal };
  const akurasi = sentuh.reduce((jumlah, s) => jumlah + s.benar, 0) / sentuh.reduce((jumlah, s) => jumlah + s.total, 0);
  const soalSulit = sentuh.filter(s => s.tingkat === 'sulit').length;
  const soalBerat = sentuh.filter(s => s.tingkat !== 'dasar').length;
  const status: StatusKecakapan =
    akurasi >= aturan.dikuasai.akurasi && soalSulit >= aturan.dikuasai.soalSulit ? 3
    : akurasi >= aturan.mahir.akurasi && soalBerat >= aturan.mahir.soalMenengahAtauSulit ? 2
    : akurasi >= aturan.paham.akurasi ? 1 : 0;
  return { status, jumlahSoal };
}

function statusKelancaran(soal: readonly SoalKecakapan[], aturan: AturanKecakapan) {
  const mandiri = soal.filter(satu => satu.predikat === 'mandiri' && satu.detikAktif !== null);
  const jumlahSoal = mandiri.length;
  if (jumlahSoal < aturan.soalMin) return { status: 0 as const, jumlahSoal };
  const rasio = (Object.keys(aturan.patokanDetik) as Tingkat[]).flatMap(tingkat => {
    const detik = mandiri.filter(satu => satu.tingkat === tingkat).map(satu => satu.detikAktif!);
    return detik.length === 0 ? [] : [median(detik) / aturan.patokanDetik[tingkat]];
  });
  const rataRasio = rasio.reduce((jumlah, nilai) => jumlah + nilai, 0) / rasio.length;
  const status: StatusKecakapan = rataRasio <= aturan.rasioMaks.dikuasai ? 3 : rataRasio <= aturan.rasioMaks.mahir ? 2 : rataRasio <= aturan.rasioMaks.paham ? 1 : 0;
  return { status, jumlahSoal };
}

function median(angka: readonly number[]): number {
  const urut = [...angka].sort((a, b) => a - b);
  const tengah = Math.floor(urut.length / 2);
  return urut.length % 2 === 1 ? urut[tengah]! : (urut[tengah - 1]! + urut[tengah]!) / 2;
}

/** Satu baris `bahan_kecakapan` (SQL), apa adanya. */
export interface BarisBahanKecakapan {
  soal_id: string; tingkat: Tingkat; predikat: PredikatKecakapan; detik_aktif: number | null; selesai_pada: string;
  hasil_kolom: ReadonlyArray<Pick<HasilKolom, 'idKolom' | 'idJudul' | 'sel'>> | null;
  /** Id kolom (bukan judul) yang dibuka lewat "Buka kolom". */
  kolom_dibuka: readonly string[];
  jawaban_dilihat: boolean;
}

export function soalKecakapanDariBahan(bahan: readonly BarisBahanKecakapan[]): SoalKecakapan[] {
  return bahan.flatMap(baris => baris.hasil_kolom === null ? [] : [{
    tingkat: baris.tingkat, predikat: baris.predikat, detikAktif: baris.detik_aktif, selesaiPada: baris.selesai_pada,
    kolom: baris.hasil_kolom.map(kolom => ({
      idJudul: kolom.idJudul,
      dibuka: baris.jawaban_dilihat || baris.kolom_dibuka.includes(kolom.idKolom),
      sel: kolom.sel.map(({ benar, benarEcf }) => ({ benar, benarEcf })),
    })),
  }]);
}
