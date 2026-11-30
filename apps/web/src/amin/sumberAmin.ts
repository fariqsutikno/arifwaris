// Dari mana panel mendapat AMIN: repositori (Supabase lewat akun masuk, atau AMIN palsu untuk pengembangan lokal,
// VITE_AMIN_PALSU=1) dan izin konteks (persetujuan `ai_konteks`). Komponen tidak memanggil Supabase/fetch sendiri.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { buatAminPalsu, type RepositoriAmin, type Sesi } from '@waris/data';
import type { RepoAkun } from '../akun/klien';
import { VERSI_KEBIJAKAN_PRIVASI } from '../akun/persetujuan';

export interface SumberAmin {
  /** Null = belum bisa bertanya (belum masuk atau tanpa Supabase). */
  repo: RepositoriAmin | null;
  izinKonteks: boolean;
  setIzinKonteks(setuju: boolean): Promise<void>;
}

const PALSU = import.meta.env.VITE_AMIN_PALSU === '1';
const aminPalsu = PALSU ? buatAminPalsu() : null;

export function useSumberAmin(sesi: Sesi | null, repoAkun: RepoAkun | null): SumberAmin {
  const [izinKonteks, setIzin] = useState(false);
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
  return useMemo(() => ({ repo: aminPalsu ?? (idPengguna && repoAkun?.amin ? repoAkun.amin : null), izinKonteks, setIzinKonteks }),
    [idPengguna, repoAkun, izinKonteks, setIzinKonteks]);
}
