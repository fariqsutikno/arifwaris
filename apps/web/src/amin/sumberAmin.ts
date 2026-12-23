// Dari mana panel mendapat AMIN: repositori (Supabase lewat akun masuk, atau AMIN palsu untuk pengembangan lokal,
// VITE_AMIN_PALSU=1) dan izin konteks (persetujuan `ai_konteks`). Komponen tidak memanggil Supabase/fetch sendiri.

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { RepositoriAmin, Sesi } from '@waris/data';
import type { RepoAkun } from '../akun/klien';
import { VERSI_KEBIJAKAN_PRIVASI } from '../akun/persetujuan';

export interface SumberAmin {
  /** Null = belum bisa bertanya (belum masuk atau tanpa Supabase). */
  repo: RepositoriAmin | null;
  izinKonteks: boolean;
  setIzinKonteks(setuju: boolean): Promise<void>;
}

const PALSU = import.meta.env.VITE_AMIN_PALSU === '1';
// Izin bisa berubah di luar panel (Pengaturan akun, atau server menolak karena dicabut di perangkat lain); panel yang sedang terbuka ikut tahu.
const pendengarIzin = new Set<(setuju: boolean) => void>();
export const kabarkanIzinKonteks = (setuju: boolean): void => pendengarIzin.forEach(dengar => dengar(setuju));

// AMIN palsu dimuat lewat import dinamis di balik flag build, jadi tidak ikut terbundel di produksi.
let aminPalsu: RepositoriAmin | null = null;

export function useSumberAmin(sesi: Sesi | null, repoAkun: RepoAkun | null): SumberAmin {
  const [izinKonteks, setIzin] = useState(false);
  const [palsu, setPalsu] = useState<RepositoriAmin | null>(aminPalsu);
  useEffect(() => {
    if (PALSU && !palsu) void import('@waris/data/amin-palsu').then(modul => { aminPalsu ??= modul.buatAminPalsu(); setPalsu(aminPalsu); });
  }, [palsu]);
  useEffect(() => { pendengarIzin.add(setIzin); return () => { pendengarIzin.delete(setIzin); }; }, []);
  const idPengguna = sesi?.userId;
  useEffect(() => {
    if (PALSU || !repoAkun || !idPengguna) { setIzin(false); return; }
    let batal = false;
    repoAkun.pengguna.bacaPersetujuan().then(daftar => { if (!batal) setIzin(daftar.some(butir => butir.jenis === 'ai_konteks' && butir.setuju)); }).catch(() => undefined);
    return () => { batal = true; };
  }, [idPengguna, repoAkun]);
  const setIzinKonteks = useCallback(async (setuju: boolean) => {
    if (!PALSU) await repoAkun?.pengguna.aturPersetujuan('ai_konteks', setuju, VERSI_KEBIJAKAN_PRIVASI);
    setIzin(setuju);
  }, [repoAkun]);
  return useMemo(() => ({ repo: palsu ?? (idPengguna && repoAkun?.amin ? repoAkun.amin : null), izinKonteks, setIzinKonteks }),
    [palsu, idPengguna, repoAkun, izinKonteks, setIzinKonteks]);
}
