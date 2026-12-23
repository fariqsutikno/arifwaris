// Pengukur lencana (spec 2026-12-13 §9.2): tiap fungsi murni menghitung nilai kemajuan satu lencana dari `RekapLencana`.
// Menerima rekap dari server (hasil soal, hari aktif, capaian bab, kuis); memutuskan angka; ambang dan tingkat urusan katalog.
// Tanpa I/O dan tanpa jam: waktu lokal dihitung dari zona profil yang ikut di rekap.

import type { HasilSoal } from '../penguasaan/tipe.js';

export interface RekapLencana {
  hasil: readonly HasilSoal[];
  /** Sesi kuis satu bab yang bernilai 100%. */
  kuisPenuh: number;
  /** Tanggal lokal (YYYY-MM-DD) hari aktif, dari `hari_aktif` server. */
  hariAktif: readonly string[];
  /** `streak_pada` server: dua sumber streak tidak boleh ada. */
  streakTerpanjang: number;
  capaian: ReadonlyArray<{ modul: number; tingkat: number }>;
  zonaWaktu: string;
}
export type Pengukur = (rekap: RekapLencana) => number;

const MS_PER_HARI = 86_400_000;
const HARI_PER_PEKAN = 7;
const TINGKAT_DIKUASAI = 4;
const JEDA_PULANG_KAMPUNG_HARI = 30;
const SOAL_SULIT_MARATON = 5;
const PEKAN_AKHIR_PEKAN = 4;
const JAM_MALAM = { dari: 0, sampai: 3 } as const; // jam lokal [dari, sampai)
const JAM_SUBUH = { dari: 4, sampai: 6 } as const;
const SABTU = 6;

const tanggalMs = (teks: string): number => Date.parse(`${teks}T00:00:00Z`);
const selesai = (rekap: RekapLencana) => rekap.hasil.filter(isi => isi.predikat !== null && isi.selesaiPada !== null)
  .sort((a, b) => Date.parse(a.selesaiPada!) - Date.parse(b.selesaiPada!));
const mandiri = (rekap: RekapLencana) => selesai(rekap).filter(isi => isi.predikat === 'mandiri');
const benar = (rekap: RekapLencana) => selesai(rekap).filter(isi => isi.predikat !== 'dibuka');
const adaLabel = (isi: HasilSoal, awalan: string) => isi.label.some(label => label === awalan || label.startsWith(`${awalan}:`));

function waktuLokal(iso: string, zona: string): { tanggal: string; jam: number } {
  const bagian = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: zona, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' })
    .formatToParts(new Date(iso)).map(isi => [isi.type, isi.value]));
  return { tanggal: `${bagian.year}-${bagian.month}-${bagian.day}`, jam: Number(bagian.hour) };
}

const ukurPembuka: Pengukur = rekap => selesai(rekap).length;
const ukurTakPutus: Pengukur = rekap => rekap.streakTerpanjang;
const ukurPengembara: Pengukur = rekap => new Set(rekap.capaian.map(isi => isi.modul)).size;
const ukurPenguasaBab: Pengukur = rekap => new Set(rekap.capaian.filter(isi => isi.tingkat >= TINGKAT_DIKUASAI).map(isi => isi.modul)).size;

const ukurPulangKampung: Pengukur = rekap => {
  const hari = [...new Set(rekap.hariAktif)].sort();
  return hari.some((tanggal, urut) => urut > 0 && (tanggalMs(tanggal) - tanggalMs(hari[urut - 1]!)) / MS_PER_HARI >= JEDA_PULANG_KAMPUNG_HARI) ? 1 : 0;
};

const ukurBerdikari: Pengukur = rekap => mandiri(rekap).length;

const ukurTanganDingin: Pengukur = rekap => {
  let terbaik = 0, runtun = 0;
  for (const isi of selesai(rekap)) {
    runtun = isi.predikat === 'mandiri' && isi.periksaPertamaBenar ? runtun + 1 : 0;
    terbaik = Math.max(terbaik, runtun);
  }
  return terbaik;
};

const ukurPenembakJitu: Pengukur = rekap => rekap.hasil.filter(isi => isi.tingkat === 'sulit' && isi.periksaPertamaBenar && isi.predikat !== null).length;

// "Pulih" mengikuti spec 4.3 butir 1: sesudahnya ada soal mandiri di bab yang sama dengan label sama (atau sama-sama tanpa label).
const serupa = (a: HasilSoal, b: HasilSoal) => a.modul.some(modul => b.modul.includes(modul))
  && (a.label.length === 0 && b.label.length === 0 || a.label.some(label => b.label.includes(label)));
const ukurPantangMenyerah: Pengukur = rekap => {
  const urut = selesai(rekap);
  return urut.filter((isi, indeks) => isi.predikat === 'dibuka' && urut.slice(indeks + 1).some(lain => lain.predikat === 'mandiri' && serupa(isi, lain))).length;
};

const ukurKilat: Pengukur = rekap => {
  const terbaikSel = new Map<string, number>();
  let pecah = 0;
  for (const isi of mandiri(rekap)) {
    if (isi.detikAktif === null) continue;
    for (const modul of isi.modul) {
      const sel = `${modul}:${isi.tingkat}`;
      const lama = terbaikSel.get(sel);
      if (lama !== undefined && isi.detikAktif < lama) pecah += 1;
      if (lama === undefined || isi.detikAktif < lama) terbaikSel.set(sel, isi.detikAktif);
    }
  }
  return pecah;
};

const ukurPerfeksionis: Pengukur = rekap => rekap.kuisPenuh;

const mandiriBerlabel = (awalan: string): Pengukur => rekap => mandiri(rekap).filter(isi => adaLabel(isi, awalan)).length;
const ukurPenjinakAul = mandiriBerlabel('aul');
const ukurAhliRadd = mandiriBerlabel('radd');
const ukurLintasGenerasi = mandiriBerlabel('munasakhat');

const ukurKolektorKasus: Pengukur = rekap => new Set(benar(rekap).flatMap(isi => isi.label.filter(label => label.startsWith('bernama:')))).size;

const jamBenar = (jam: { dari: number; sampai: number }): Pengukur => rekap =>
  benar(rekap).filter(isi => { const { jam: jamLokal } = waktuLokal(isi.selesaiPada!, rekap.zonaWaktu); return jamLokal >= jam.dari && jamLokal < jam.sampai; }).length;
const ukurBurungHantu = jamBenar(JAM_MALAM);
const ukurAyamJago = jamBenar(JAM_SUBUH);

const ukurPelariMaraton: Pengukur = rekap => {
  const perHari = new Map<string, number>();
  for (const isi of mandiri(rekap).filter(lain => lain.tingkat === 'sulit')) {
    const { tanggal } = waktuLokal(isi.selesaiPada!, rekap.zonaWaktu);
    perHari.set(tanggal, (perHari.get(tanggal) ?? 0) + 1);
  }
  return Math.max(0, ...perHari.values()) >= SOAL_SULIT_MARATON ? 1 : 0;
};

const ukurPejuangAkhirPekan: Pengukur = rekap => {
  const hari = new Set(rekap.hariAktif);
  const adaMinggu = (sabtu: string) => hari.has(new Date(tanggalMs(sabtu) + MS_PER_HARI).toISOString().slice(0, 10));
  const sabtuLengkap = new Set([...hari].filter(tanggal => new Date(tanggalMs(tanggal)).getUTCDay() === SABTU && adaMinggu(tanggal)).map(tanggalMs));
  const berturut = [...sabtuLengkap].some(awal => Array.from({ length: PEKAN_AKHIR_PEKAN }, (_, p) => awal + p * HARI_PER_PEKAN * MS_PER_HARI).every(ms => sabtuLengkap.has(ms)));
  return berturut ? 1 : 0;
};

export const PENGUKUR = {
  pembuka: ukurPembuka, 'tak-putus': ukurTakPutus, pengembara: ukurPengembara, 'penguasa-bab': ukurPenguasaBab, 'pulang-kampung': ukurPulangKampung,
  berdikari: ukurBerdikari, 'tangan-dingin': ukurTanganDingin, 'penembak-jitu': ukurPenembakJitu, 'pantang-menyerah': ukurPantangMenyerah,
  kilat: ukurKilat, perfeksionis: ukurPerfeksionis,
  'penjinak-aul': ukurPenjinakAul, 'ahli-radd': ukurAhliRadd, 'lintas-generasi': ukurLintasGenerasi, 'kolektor-kasus': ukurKolektorKasus,
  'burung-hantu': ukurBurungHantu, 'ayam-jago': ukurAyamJago, 'pelari-maraton': ukurPelariMaraton, 'pejuang-akhir-pekan': ukurPejuangAkhirPekan,
} as const satisfies Record<string, Pengukur>;
