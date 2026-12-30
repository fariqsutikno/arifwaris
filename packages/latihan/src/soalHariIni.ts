// Soal hari ini (spec latihan per bab 4.3): memutuskan soal macam apa yang diminta hari ini, bukan soal mana (itu `cari_soal` di server).
// Menerima: hasil soal pengguna, tingkat+rekap tiap bab, bab sedang dipelajari, tanggal hari ini (zona profil, YYYY-MM-DD).
// Memutuskan: satu permintaan menurut prioritas pulihkan → menujuMahir → lanjutan. Murni; dipakai server (akun) dan klien (tamu).

import type { Tingkat } from '@waris/content';
import { aksiDisarankan, tingkatSoalTerdekat, type RekapBab, type TingkatBab } from './penguasaan/tingkatBab.js';
import type { HasilSoal } from './penguasaan/tipe.js';

export type AlasanSoalHariIni = 'pulihkan' | 'menujuMahir' | 'lanjutan';
export interface PermintaanSoalHariIni { modul: number; tingkat: Tingkat; labelUtama?: string; alasan: AlasanSoalHariIni; kemarin: boolean }
export interface BabUntukRencana { modul: number; tingkat: TingkatBab; rekap: RekapBab }

const ZONA_BAWAAN = 'Asia/Jakarta';
const MS_PER_HARI = 86_400_000;
const TINGKAT_PAHAM: TingkatBab = 2;

export function rencanaSoalHariIni(hasil: readonly HasilSoal[], bab: readonly BabUntukRencana[], babSedang: number, tanggal: string, zona = ZONA_BAWAAN): PermintaanSoalHariIni {
  return untukPulihkan(hasil, tanggal, zona) ?? untukMenujuMahir(bab) ?? untukLanjutan(bab, babSedang);
}

// Tanggal kalender di zona profil (en-CA = YYYY-MM-DD).
const tanggalDi = (iso: string, zona: string) => new Intl.DateTimeFormat('en-CA', { timeZone: zona }).format(new Date(iso));
const selisihHari = (dari: string, sampai: string) => Math.round((Date.parse(sampai) - Date.parse(dari)) / MS_PER_HARI);
const waktuSentuh = (soal: HasilSoal) => soal.selesaiPada ?? soal.terakhirDisentuh;

function untukPulihkan(hasil: readonly HasilSoal[], tanggal: string, zona: string): PermintaanSoalHariIni | null {
  // Soal yang "tidak beres": jawabannya dilihat, atau Periksa salah lalu ditinggal.
  const kandidat = hasil
    .filter(soal => soal.predikat === 'dibuka' || (soal.predikat === null && soal.adaPeriksaSalah))
    .filter(soal => selisihHari(tanggalDi(waktuSentuh(soal), zona), tanggal) >= 1)
    .sort((a, b) => Date.parse(waktuSentuh(b)) - Date.parse(waktuSentuh(a)));
  const belumPulih = kandidat.find(soal => !hasil.some(lain => lain.predikat === 'mandiri' && lain.selesaiPada !== null
    && Date.parse(lain.selesaiPada) > Date.parse(waktuSentuh(soal)) && lain.modul[0] === soal.modul[0] && lain.label[0] === soal.label[0]));
  if (!belumPulih) return null;
  return {
    modul: belumPulih.modul[0]!, tingkat: belumPulih.tingkat, ...(belumPulih.label[0] ? { labelUtama: belumPulih.label[0] } : {}),
    alasan: 'pulihkan', kemarin: selisihHari(tanggalDi(waktuSentuh(belumPulih), zona), tanggal) === 1,
  };
}

function untukMenujuMahir(bab: readonly BabUntukRencana[]): PermintaanSoalHariIni | null {
  const sasaran = [...bab].sort((a, b) => a.modul - b.modul).find(isi => isi.tingkat === TINGKAT_PAHAM && isi.rekap.adaSoalHitung);
  return sasaran ? { modul: sasaran.modul, tingkat: tingkatSoalTerdekat(sasaran.rekap, 'menengah'), alasan: 'menujuMahir', kemarin: false } : null;
}

function untukLanjutan(bab: readonly BabUntukRencana[], babSedang: number): PermintaanSoalHariIni {
  // Bab kuis saja tidak punya soal hitung: ambil bab terdekat sesudahnya yang punya.
  const sasaran = [...bab].sort((a, b) => a.modul - b.modul).find(isi => isi.modul >= babSedang && isi.rekap.adaSoalHitung);
  if (!sasaran) return { modul: babSedang, tingkat: 'dasar', alasan: 'lanjutan', kemarin: false };
  const disarankan = aksiDisarankan(sasaran.rekap);
  const tingkat = disarankan && disarankan !== 'kuis' ? disarankan : tingkatSoalTerdekat(sasaran.rekap, 'dasar');
  return { modul: sasaran.modul, tingkat, alasan: 'lanjutan', kemarin: false };
}

// Kolom `soal_hari_ini.alasan` memuat juga "kemarin" supaya kalimat alasan tetap sama sepanjang hari walau rencananya tak dihitung ulang.
const KEMARIN_TERSIMPAN = 'pulihkan_kemarin';
export const alasanTersimpan = (rencana: PermintaanSoalHariIni): string => (rencana.alasan === 'pulihkan' && rencana.kemarin ? KEMARIN_TERSIMPAN : rencana.alasan);
export function alasanDariTersimpan(teks: string): { alasan: AlasanSoalHariIni; kemarin: boolean } | null {
  if (teks === KEMARIN_TERSIMPAN) return { alasan: 'pulihkan', kemarin: true };
  return teks === 'pulihkan' || teks === 'menujuMahir' || teks === 'lanjutan' ? { alasan: teks, kemarin: false } : null;
}

/** Satu baris `hasil_soal(p_user)` dari server. */
export interface BarisHasilSoal {
  soal_id: string; modul: number[]; tingkat: Tingkat; label: string[]; predikat: HasilSoal['predikat']; detik_aktif: number | null;
  selesai_pada: string | null; periksa_pertama_benar: boolean; ada_periksa_salah: boolean; terakhir_disentuh: string;
}
export const hasilSoalDariBaris = (baris: BarisHasilSoal): HasilSoal => ({
  soalId: baris.soal_id, modul: baris.modul, tingkat: baris.tingkat, label: baris.label, predikat: baris.predikat, detikAktif: baris.detik_aktif,
  selesaiPada: baris.selesai_pada, terakhirDisentuh: baris.terakhir_disentuh, periksaPertamaBenar: baris.periksa_pertama_benar, adaPeriksaSalah: baris.ada_periksa_salah,
});
