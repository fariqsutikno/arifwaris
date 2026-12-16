// Memuat Soal hari ini untuk layar Latihan: akun lewat edge function `soal-hari-ini` (gagal → jatuh ke jalur perangkat, sama seperti rekap),
// tamu langsung dari perangkat. `null` = belum ada / tak ada soal cocok: kartu tidak dirender.

import { useEffect, useState } from 'react';
import type { Sesi } from '@waris/data';
import type { RepoAkun } from '../../akun/sinkron';
import { muatBankSoal } from '../../bank/klienBank';
import type { BabRingkas } from './penguasaanPerangkat';
import { daripadaServer, soalHariIniTamu, type SoalHariIni } from './soalHariIni';

interface Masukan {
  aktif: boolean;
  sesi: Sesi | null | undefined;
  repo: RepoAkun | null | undefined;
  ringkasan: readonly BabRingkas[];
  babSedang: number;
  muatBank: typeof muatBankSoal;
  sekarang: () => number;
}

export function useSoalHariIni({ aktif, sesi, repo, ringkasan, babSedang, muatBank, sekarang }: Masukan): SoalHariIni | null {
  const [data, setData] = useState<SoalHariIni | null>(null);
  useEffect(() => {
    if (!aktif) { setData(null); return; }
    let dipakai = true;
    const dariPerangkat = async () => soalHariIniTamu({ ringkasan, babSedang, bank: await muatBank().catch(() => null), sekarang: sekarang() });
    const muat = sesi && repo
      ? Promise.resolve().then(() => repo.pengguna.bacaSoalHariIni(babSedang)).then(daripadaServer).catch(dariPerangkat)
      : dariPerangkat();
    muat.then(isi => { if (dipakai) setData(isi); }).catch(() => { if (dipakai) setData(null); });
    return () => { dipakai = false; };
    // ringkasan dibangun ulang tiap render; yang menentukan soal hari ini hanya akun, bab sedang, dan apakah layar sudah berisi hasil.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aktif, sesi?.userId, repo, babSedang]);
  return data;
}
