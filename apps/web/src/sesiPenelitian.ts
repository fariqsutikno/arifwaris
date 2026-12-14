// apps/web/src/sesiPenelitian.ts
// Mode sesi penelitian (RIS-001): peneliti membuka #/sesi?p=P3, data perangkat dibersihkan, lalu klik dan rute dicatat
// ke log yang bisa diunduh. Fitur peneliti di perangkat sendiri, bukan engine; jam perangkat dipakai apa adanya.
import { NAMA_DB } from './konten/cache';

export const KUNCI_SESI = 'arif-waris:sesi';
export const KUNCI_LOG = 'arif-waris:sesi-log';
const KODE_PESERTA = /^P\d{1,2}$/;
const PANJANG_TEKS_KLIK = 60;

export interface Sesi { peserta: string; mulai: number }
export interface CatatanLog { t: number; rute: string; aksi: 'rute' | 'klik'; teks?: string }

export const kodePesertaSah = (kode: string | null): kode is string => kode !== null && KODE_PESERTA.test(kode);

/** Hapus semua data peserta sebelumnya. Cache service worker sengaja tidak disentuh supaya mode luring tetap jalan. */
export async function bersihkanPerangkat(): Promise<void> {
  localStorage.clear();
  sessionStorage.clear();
  if (typeof indexedDB === 'undefined') return;
  const daftar = (await indexedDB.databases?.()) ?? [{ name: NAMA_DB }];
  await Promise.all(daftar.filter(db => db.name).map(db => new Promise<void>(selesai => {
    const minta = indexedDB.deleteDatabase(db.name!);
    minta.onsuccess = minta.onerror = minta.onblocked = () => selesai();
  })));
}

export async function mulaiSesi(peserta: string, sekarang: number): Promise<void> {
  await bersihkanPerangkat();
  localStorage.setItem(KUNCI_SESI, JSON.stringify({ peserta, mulai: sekarang } satisfies Sesi));
}

export function sesiAktif(): Sesi | null {
  try { return JSON.parse(localStorage.getItem(KUNCI_SESI) ?? 'null') as Sesi | null; } catch { return null; }
}

export const bacaLog = (): CatatanLog[] => {
  try { return JSON.parse(localStorage.getItem(KUNCI_LOG) ?? '[]') as CatatanLog[]; } catch { return []; }
};

/** Hanya label tombol/tautan yang dicatat (aria-label atau teks), tidak pernah nilai isian. */
export function teksKlik(sasaran: Element | null): string {
  const elemen = sasaran?.closest('button, a, [role="button"], summary, label');
  if (!elemen || sasaran?.closest('input, textarea, select')) return '';
  return (elemen.getAttribute('aria-label') ?? elemen.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, PANJANG_TEKS_KLIK);
}

export function catatLog(aksi: CatatanLog['aksi'], sekarang: number, rute: string, teks?: string): void {
  const sesi = sesiAktif();
  if (!sesi) return;
  const catatan: CatatanLog = { t: sekarang - sesi.mulai, rute, aksi, ...(teks ? { teks } : {}) };
  try { localStorage.setItem(KUNCI_LOG, JSON.stringify([...bacaLog(), catatan])); } catch { /* kuota: log hilang, sesi jalan terus */ }
}

/** Pasang pencatat; kembalikan fungsi pelepas. Tidak memasang apa pun bila sesi tidak aktif. */
export function pasangPencatat(sekarang: () => number = Date.now): () => void {
  if (!sesiAktif()) return () => undefined;
  const saatKlik = (e: Event) => catatLog('klik', sekarang(), location.hash, teksKlik(e.target as Element | null));
  const saatRute = () => catatLog('rute', sekarang(), location.hash);
  document.addEventListener('click', saatKlik, true);
  window.addEventListener('hashchange', saatRute);
  return () => { document.removeEventListener('click', saatKlik, true); window.removeEventListener('hashchange', saatRute); };
}

export function logKeCsv(log: CatatanLog[]): string {
  const sel = (nilai: string | number) => `"${String(nilai).replace(/"/g, '""')}"`;
  return ['t_ms,rute,aksi,teks', ...log.map(c => [c.t, sel(c.rute), c.aksi, sel(c.teks ?? '')].join(','))].join('\n');
}

export function namaBerkasLog(peserta: string, waktu: Date, ekstensi: 'csv' | 'json'): string {
  const dua = (n: number) => String(n).padStart(2, '0');
  const tanggal = `${waktu.getFullYear()}${dua(waktu.getMonth() + 1)}${dua(waktu.getDate())}-${dua(waktu.getHours())}${dua(waktu.getMinutes())}`;
  return `sesi-${peserta}-${tanggal}.${ekstensi}`;
}

export function unduhLog(peserta: string, ekstensi: 'csv' | 'json', waktu = new Date()): void {
  const log = bacaLog();
  const isi = ekstensi === 'csv' ? logKeCsv(log) : JSON.stringify(log, null, 2);
  const tautan = document.createElement('a');
  tautan.href = URL.createObjectURL(new Blob([isi], { type: ekstensi === 'csv' ? 'text/csv' : 'application/json' }));
  tautan.download = namaBerkasLog(peserta, waktu, ekstensi);
  tautan.click();
  URL.revokeObjectURL(tautan.href);
}
