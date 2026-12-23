// Soal hari ini untuk tamu dan bentuk bersama dengan akun (spec 2026-12-13 §4.3). Tamu: rencana murni `rencanaSoalHariIni` dari data perangkat
// dan tanggal perangkat, soalnya diambil dari bank (`cariCuplikanKode`) dan disimpan di `soalHariIniLokal` supaya tetap sepanjang hari.
// Akun: jawaban edge function `soal-hari-ini` hanya dipetakan ke bentuk yang sama (`daripadaServer`). Tidak ada XP atau hadiah di sini (4A.6).

import type { SoalHariIniServer, RepositoriBankSoal } from '@waris/data';
import type { Tingkat } from '@waris/content';
import { alasanDariTersimpan, alasanTersimpan, rencanaSoalHariIni, soalDariKode, type AlasanSoalHariIni, type HasilSoal, type PredikatSoal } from '@waris/latihan';
import { cariCuplikanKode } from '../../bank/cariSoalBank';
import { bacaSemuaBantuanSoal } from '../../bantuanSoal';
import { bacaMentah, simpanMentah } from '../../penyimpanan';
import { bacaProgresLatihan } from '../../progres';
import { infoSoalDariKode, type BabRingkas } from './penguasaanPerangkat';

const KUNCI_SOAL_HARI_INI_LOKAL = 'arif-waris:soal-hari-ini-lokal';
/** Cukup untuk pekan berjalan dan pekan lalu; sisanya dibuang supaya penyimpanan tidak tumbuh. */
const HARI_DISIMPAN = 14;
const HARI_PER_PEKAN = 7;
const MS_PER_HARI = 86_400_000;

export interface SoalHariIni {
  tanggal: string;
  kode: string;
  /** Nomor soal (urutan); akun dari server, tamu dari bank saat tersedia. */
  urutan: number | null;
  modul: number;
  tingkat: Tingkat;
  alasan: AlasanSoalHariIni;
  kemarin: boolean;
  predikat: PredikatSoal | null;
  selesai: boolean;
  /** Senin–Minggu pekan ini. */
  pekan: Array<{ tanggal: string; ada: boolean; selesai: boolean }>;
}

/** Tanggal kalender perangkat, `YYYY-MM-DD`. */
export const tanggalLokal = (waktuMs: number): string => new Intl.DateTimeFormat('en-CA').format(new Date(waktuMs));

/** Senin–Minggu pekan yang memuat `tanggal`. Dihitung di UTC dari tanggalnya saja, jadi tak terpengaruh zona. */
export function pekanDari(tanggal: string): string[] {
  const hari = new Date(`${tanggal}T00:00:00Z`);
  const indeksSenin = (hari.getUTCDay() + 6) % HARI_PER_PEKAN;
  return Array.from({ length: HARI_PER_PEKAN }, (_, urut) => new Date(hari.getTime() + (urut - indeksSenin) * MS_PER_HARI).toISOString().slice(0, 10));
}

/** Hasil soal dari jejak perangkat (tamu). Periksa salah tidak tercatat di perangkat, jadi hanya `dibuka` yang memicu "pulihkan". */
export function hasilDariPerangkat(): HasilSoal[] {
  const bantuan = bacaSemuaBantuanSoal();
  return Object.entries(bacaProgresLatihan('hitung')).flatMap(([kode, progres]) => {
    const info = infoSoalDariKode(kode);
    if (!info) return [];
    const predikat = bantuan[kode]?.predikat ?? null;
    const label = (() => { const soal = soalDariKode(kode); return soal.ok ? soal.label : []; })();
    return [{ soalId: kode, modul: info.modul, tingkat: info.tingkat, label, predikat, detikAktif: bantuan[kode]?.detikAktif ?? null,
      selesaiPada: predikat ? progres.diubahPada : null, terakhirDisentuh: progres.diubahPada, periksaPertamaBenar: false, adaPeriksaSalah: false }];
  });
}

type CatatanLokal = Record<string, { kode: string; alasan: string }>;
const bacaCatatan = (): CatatanLokal => { try { return JSON.parse(bacaMentah(KUNCI_SOAL_HARI_INI_LOKAL) ?? '{}') as CatatanLokal; } catch { return {}; } };
const simpanCatatan = (catatan: CatatanLokal) => {
  const terbaru = Object.keys(catatan).sort().slice(-HARI_DISIMPAN);
  simpanMentah(KUNCI_SOAL_HARI_INI_LOKAL, JSON.stringify(Object.fromEntries(terbaru.map(tanggal => [tanggal, catatan[tanggal]!]))));
};

interface MasukanTamu { ringkasan: readonly BabRingkas[]; babSedang: number; bank: RepositoriBankSoal | null; sekarang: number }

/** Null bila tak ada soal cocok atau bank tak terhubung: kartu tidak dirender, tak ada pesan galat. */
export async function soalHariIniTamu({ ringkasan, babSedang, bank, sekarang }: MasukanTamu): Promise<SoalHariIni | null> {
  const tanggal = tanggalLokal(sekarang);
  const hasil = hasilDariPerangkat();
  const catatan = bacaCatatan();
  let hariIni = catatan[tanggal];
  if (!hariIni) {
    if (!bank) return null;
    const zona = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const rencana = rencanaSoalHariIni(hasil, ringkasan, babSedang, tanggal, zona);
    const kandidat = await cariCuplikanKode(bank, { tingkat: rencana.tingkat, modul: rencana.modul }, `${tanggal}:${rencana.modul}`).catch(() => []);
    const sudah = new Set(hasil.map(isi => isi.soalId));
    const kode = kandidat.find(isi => !sudah.has(isi)) ?? kandidat[0];
    if (!kode) return null;
    hariIni = { kode, alasan: alasanTersimpan(rencana) };
    simpanCatatan({ ...catatan, [tanggal]: hariIni });
  }
  const info = infoSoalDariKode(hariIni.kode);
  const alasan = alasanDariTersimpan(hariIni.alasan);
  if (!info || !alasan) return null;
  const selesaiDi = (kode: string, tanggalHari: string) => {
    const soal = hasil.find(isi => isi.soalId === kode);
    return !!soal?.selesaiPada && tanggalLokal(Date.parse(soal.selesaiPada)) === tanggalHari;
  };
  const catatanTerbaru = bacaCatatan();
  const pekan = pekanDari(tanggal).map(hari => {
    const baris = catatanTerbaru[hari];
    return { tanggal: hari, ada: !!baris, selesai: !!baris && selesaiDi(baris.kode, hari) };
  });
  return {
    tanggal, kode: hariIni.kode, urutan: null, modul: info.modul[0]!, tingkat: info.tingkat, ...alasan,
    predikat: hasil.find(isi => isi.soalId === hariIni.kode)?.predikat ?? null, selesai: selesaiDi(hariIni.kode, tanggal), pekan,
  };
}

export const daripadaServer = (data: SoalHariIniServer): SoalHariIni => ({
  tanggal: data.tanggal, kode: data.soalId, urutan: data.urutan, modul: data.modul, tingkat: data.tingkat, alasan: data.alasan, kemarin: data.kemarin,
  predikat: data.predikat, selesai: data.selesai, pekan: data.pekan,
});
