// Kasus tersimpan: hanya yang pengguna simpan lewat tombol Simpan di layar hasil; tanpa kedaluwarsa; ikut disinkron
// ke akun (spec akun pengguna). Beda dengan riwayat.ts ("Terakhir dibuka") yang otomatis dan hanya di perangkat.
// Disimpan berbentuk RiwayatTersimpan dengan kasus = objek JSON dari keJson (bigint sebagai teks).

import type { RiwayatTersimpan } from '@waris/data';
import { antre } from './akun/antrean';
import { dariJson, keJson, type Kasus } from './kasus';
import { bacaMentah, simpanMentah } from './penyimpanan';
import { ringkasKasus } from './riwayat';

const KUNCI_TERSIMPAN = 'arif-waris:tersimpan';

export const BATAS_JUDUL = 80;

/**
 * Terbaru dulu. Salinan lama dari kasus yang sama (isi dan judul identik, id beda: tamu yang masuk dari dua perangkat) hanya disembunyikan
 * di sini; barisnya tetap ada di penyimpanan dan di server (SEC-041).
 */
export function bacaTersimpan(): Array<{ id: string; judul: string; disimpanPada: string; kasus: Kasus }> {
  const terlihat = new Set<string>();
  return semuaTersimpan().flatMap(baris => {
    const hasil = dariJson(JSON.stringify(baris.kasus));
    return hasil.berhasil ? [{ id: baris.id, judul: baris.judul, disimpanPada: baris.disimpanPada, kasus: hasil.kasus }] : [];
  }).sort((a, b) => b.disimpanPada.localeCompare(a.disimpanPada)).filter(baris => {
    const kunci = `${baris.judul}\n${keJson(baris.kasus)}`;
    return !terlihat.has(kunci) && !!terlihat.add(kunci);
  });
}

/**
 * Simpan kasus; false bila penyimpanan perangkat menolak. Nama buatan pengguna dipertahankan saat disimpan ulang;
 * nama otomatis (ringkasan ahli waris) ikut diperbarui bila kasusnya berubah.
 */
export function simpanKasus(id: string, kasus: Kasus, judul?: string): boolean {
  const lama = semuaTersimpan().find(baris => baris.id === id);
  return tulis({
    id, kasus: JSON.parse(keJson(kasus)), disimpanPada: waktuMaju(lama?.disimpanPada),
    judul: bersihkanJudul(judul ?? (lama && !judulOtomatis(lama) ? lama.judul : undefined) ?? kasus.nama ?? '', kasus),
  });
}

function judulOtomatis(baris: RiwayatTersimpan): boolean {
  const kasus = dariJson(JSON.stringify(baris.kasus));
  return kasus.berhasil && baris.judul === ringkasKasus(kasus.kasus).judul;
}

/** Lihat jumlahRiwayatTakTerbaca (SEC-038). */
export const jumlahTersimpanTakTerbaca = (): number => semuaTersimpan().filter(baris => !dariJson(JSON.stringify(baris.kasus)).berhasil).length;

export const bacaJudulTersimpan = (id: string): string | undefined => semuaTersimpan().find(baris => baris.id === id)?.judul;
export const bacaWaktuSimpan = (id: string): string | undefined => semuaTersimpan().find(baris => baris.id === id)?.disimpanPada;

export function ubahJudul(id: string, judul: string): void {
  const lama = semuaTersimpan().find(baris => baris.id === id);
  if (!lama) return;
  const kasus = dariJson(JSON.stringify(lama.kasus));
  tulis({ ...lama, judul: bersihkanJudul(judul, kasus.berhasil ? kasus.kasus : undefined, lama.judul), disimpanPada: waktuMaju(lama.disimpanPada) });
}

function tulis(baris: RiwayatTersimpan): boolean {
  const tersimpanDiPerangkat = gantiSemuaTersimpan([baris, ...semuaTersimpan().filter(lain => lain.id !== baris.id)]);
  antre({ tabel: 'tersimpan', baris });
  return tersimpanDiPerangkat;
}

/** Nama kosong → ringkasan otomatis; panjang dibatasi. */
function bersihkanJudul(judul: string, kasus: Kasus | undefined, cadangan = ''): string {
  const bersih = judul.trim().slice(0, BATAS_JUDUL);
  return bersih || (kasus ? ringkasKasus(kasus).judul : cadangan);
}

/** Waktu sekarang, tapi tidak pernah <= waktu lama (trigger server menolak waktu yang tidak lebih baru). */
function waktuMaju(lama?: string): string {
  const lamaMs = lama ? Date.parse(lama) : 0;
  return new Date(Math.max(Date.now(), lamaMs + 1)).toISOString();
}

export function hapusTersimpan(id: string): void {
  gantiSemuaTersimpan(semuaTersimpan().filter(baris => baris.id !== id));
  antre({ tabel: 'hapus_tersimpan', id });
}

export const sudahTersimpan = (id: string, kasus: Kasus): boolean =>
  semuaTersimpan().some(baris => baris.id === id && JSON.stringify(baris.kasus) === keJson(kasus));

export function semuaTersimpan(): RiwayatTersimpan[] {
  try {
    const daftar: unknown = JSON.parse(bacaMentah(KUNCI_TERSIMPAN) ?? '[]');
    return Array.isArray(daftar) ? daftar.filter((baris): baris is RiwayatTersimpan => typeof baris?.id === 'string') : [];
  } catch {
    return [];
  }
}

export const gantiSemuaTersimpan = (daftar: RiwayatTersimpan[]): boolean => simpanMentah(KUNCI_TERSIMPAN, JSON.stringify(daftar));
