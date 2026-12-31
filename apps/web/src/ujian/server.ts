// Jalur ke server ujian (`ujian-latihan`): jam server, draf yang ditunda, dan laporan pelanggaran yang menunggu jaringan.
// Akun = perangkat ini memegang data sebuah akun (sudah masuk dan menyetujui kebijakan); tanpa itu tidak ada tryout maupun ujian.

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { GalatPercobaan, type BalasanUjian, type JenisPelanggaran, type PermintaanUjian } from '@waris/data';
import { akunLokal, PERISTIWA_AKUN_BERUBAH } from '../akun/antrean';
import { muatRepoAkun } from '../akun/klien';
import { idAcak } from '../idAcak';
import { bacaMentah, simpanMentah } from '../penyimpanan';

const KUNCI_PELANGGARAN = 'arif-waris:pelanggaran-ujian';
const TUNDA_DRAF_MS = 1500;

export const ujianAkun = (): boolean => akunLokal() !== null;
/** Ikut berubah saat pengguna masuk dan menyetujui kebijakan tanpa meninggalkan layar. */
export const useUjianAkun = (): boolean => useSyncExternalStore(dengar => {
  window.addEventListener(PERISTIWA_AKUN_BERUBAH, dengar);
  return () => window.removeEventListener(PERISTIWA_AKUN_BERUBAH, dengar);
}, ujianAkun);

export async function panggilUjian(permintaan: PermintaanUjian): Promise<BalasanUjian> {
  const repo = await muatRepoAkun();
  if (!repo) throw new GalatPercobaan(0, 'JARINGAN');
  return repo.pengguna.ujian(permintaan);
}

/** Tenggat dihitung dari selisih `sekarang` server, jadi jam perangkat yang salah tidak mengubah sisa waktu. */
export const keJamPerangkat = (waktuServer: string, sekarangServer: string): number =>
  Date.parse(waktuServer) - Date.parse(sekarangServer) + Date.now();

interface Laporan { id: string; idKejadian: string; jenis: JenisPelanggaran; detik: number }

function bacaLaporan(): Laporan[] {
  try {
    const daftar: unknown = JSON.parse(bacaMentah(KUNCI_PELANGGARAN) ?? '[]');
    return Array.isArray(daftar) ? daftar as Laporan[] : [];
  } catch {
    return [];
  }
}
const simpanLaporan = (daftar: Laporan[]): void => { simpanMentah(KUNCI_PELANGGARAN, JSON.stringify(daftar)); };

export function laporkanPelanggaran(id: string, jenis: JenisPelanggaran, detik: number): Promise<BalasanUjian | null> {
  simpanLaporan([...bacaLaporan(), { id, idKejadian: idAcak(), jenis, detik }]);
  return kirimPelanggaran();
}

/** Balasan terakhir server, atau null bila tidak ada yang menunggu. Melempar bila server belum terjangkau. */
export async function kirimPelanggaran(): Promise<BalasanUjian | null> {
  let balasan: BalasanUjian | null = null;
  for (const laporan of bacaLaporan()) {
    try {
      balasan = await panggilUjian({ aksi: 'langgar', ...laporan });
    } catch (galat) {
      // 404 = sesinya sudah tidak ada di server; laporan itu tidak akan pernah diterima.
      if (!(galat instanceof GalatPercobaan && (galat.racun || galat.status === 404))) throw galat;
    }
    simpanLaporan(bacaLaporan().filter(lain => lain.idKejadian !== laporan.idKejadian));
  }
  return balasan;
}

/** Mengembalikan `jadwalkan`: kirim sesudah jeda, disegerakan saat halaman disembunyikan, diulang saat daring lagi. */
export function usePengirimDraf(aktif: boolean, kirim: () => Promise<void>): () => void {
  const terbaru = useRef(kirim);
  terbaru.current = kirim;
  const jeda = useRef<number>();
  const jalankan = () => { window.clearTimeout(jeda.current); void terbaru.current().catch(galat => console.warn('draf ujian belum terkirim:', galat)); };
  useEffect(() => {
    if (!aktif) return;
    const saatSembunyi = () => { if (document.visibilityState === 'hidden') jalankan(); };
    document.addEventListener('visibilitychange', saatSembunyi);
    window.addEventListener('pagehide', jalankan);
    window.addEventListener('online', jalankan);
    return () => {
      window.clearTimeout(jeda.current);
      document.removeEventListener('visibilitychange', saatSembunyi);
      window.removeEventListener('pagehide', jalankan);
      window.removeEventListener('online', jalankan);
    };
  }, [aktif]); // eslint-disable-line react-hooks/exhaustive-deps
  return () => {
    if (!aktif) return;
    window.clearTimeout(jeda.current);
    jeda.current = window.setTimeout(jalankan, TUNDA_DRAF_MS);
  };
}
