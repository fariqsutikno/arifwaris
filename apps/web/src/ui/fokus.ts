// Dialog modal: saat ditutup, fokus kembali ke pemicu (WCAG 2.4.3), bukan jatuh ke BODY.
import { useEffect, useState } from 'react';

/** Panggil di baris pertama komponen dialog, sebelum efek yang memindahkan fokus ke dalam dialog. */
export function useKembalikanFokus(): void {
  const [pemicu] = useState(() => document.activeElement as HTMLElement | null);
  useEffect(() => () => { if (pemicu?.isConnected) pemicu.focus?.(); }, [pemicu]);
}
