// Nomor soal yang boleh dilihat pengguna: soal bank memakai nomor pendek dari server (kode aslinya memuat susunan
// keluarga, jadi tidak boleh tampil), soal kurasi memakai kodenya. Null = belum atau tidak diketahui (luring).

import { useEffect, useState } from 'react';
import { adalahKodeGenerator, nomorDariUrutan } from '@waris/latihan';
import type { muatBankSoal } from '../../bank/klienBank';

export function useNomorSoal(kode: string | undefined, muatBank: typeof muatBankSoal): string | null {
  const dariBank = kode !== undefined && adalahKodeGenerator(kode);
  const [nomor, setNomor] = useState<string | null>(null);
  useEffect(() => {
    setNomor(null);
    if (!dariBank) return;
    let dipakai = true;
    void muatBank().then(repo => repo?.urutanNomorSoal(kode)).then(urutan => { if (dipakai && urutan != null) setNomor(nomorDariUrutan(urutan)); }).catch(() => {});
    return () => { dipakai = false; };
  }, [kode, dariBank, muatBank]);
  return dariBank ? nomor : kode ?? null;
}
