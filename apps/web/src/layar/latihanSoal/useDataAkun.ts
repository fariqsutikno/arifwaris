// Data latihan dari server untuk akun (spec 2026-12-13 §10): rekap per bab dan riwayat. Tamu atau gagal muat = null, jadi layar
// jatuh ke data perangkat. Satu pemuat per layar; tidak ada cache bersama (server murah dan dihitung per kunjungan).

import { useEffect, useState } from 'react';
import type { BarisRiwayatServer, RekapLatihanServer, Sesi } from '@waris/data';
import type { RepoAkun } from '../../akun/sinkron';

export function useRekapServer(sesi: Sesi | null | undefined, repo: RepoAkun | null | undefined, versi = 0): RekapLatihanServer | null {
  const [rekap, setRekap] = useState<RekapLatihanServer | null>(null);
  useEffect(() => {
    if (!sesi || !repo) { setRekap(null); return; }
    let dipakai = true;
    repo.pengguna.bacaRekapLatihan().then(isi => { if (dipakai) setRekap(isi); }).catch(() => { if (dipakai) setRekap(null); });
    return () => { dipakai = false; };
  }, [sesi?.userId, repo, versi]);
  return rekap;
}

export interface RiwayatServer { baris: BarisRiwayatServer[]; gagal: boolean; sudahSemua: boolean }
/** Satu halaman pertama; `muatLagi` menambah halaman berikutnya (terbaru dulu, spec §8). */
export function useRiwayatServer(sesi: Sesi | null | undefined, repo: RepoAkun | null | undefined, batas: number): RiwayatServer & { muatLagi: () => void } {
  const [keadaan, setKeadaan] = useState<RiwayatServer>({ baris: [], gagal: false, sudahSemua: false });
  const [halaman, setHalaman] = useState(0);
  useEffect(() => { setKeadaan({ baris: [], gagal: false, sudahSemua: false }); setHalaman(0); }, [sesi?.userId, repo]);
  useEffect(() => {
    if (!sesi || !repo) return;
    let dipakai = true;
    const terakhir = halaman === 0 ? undefined : keadaan.baris[keadaan.baris.length - 1]?.waktu;
    if (halaman > 0 && !terakhir) return;
    repo.pengguna.bacaRiwayatLatihan(terakhir, batas)
      .then(baru => { if (dipakai) setKeadaan(lama => ({ baris: [...lama.baris, ...baru], gagal: false, sudahSemua: baru.length < batas })); })
      .catch(() => { if (dipakai) setKeadaan(lama => ({ ...lama, gagal: true })); });
    return () => { dipakai = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- halaman berikutnya bergantung pada baris yang sudah ada, tetapi tidak memicu muat
  }, [sesi?.userId, repo, halaman, batas]);
  return { ...keadaan, muatLagi: () => setHalaman(lama => lama + 1) };
}
