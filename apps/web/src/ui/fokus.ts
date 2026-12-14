// Dialog modal: saat ditutup, fokus kembali ke pemicu (WCAG 2.4.3), bukan jatuh ke BODY. Bila `saatTutup` diberikan, dialog
// juga menempati satu entri riwayat: tombol Kembali peramban/Android menutup dialog, bukan meninggalkan halaman (HSL-052).
import { useEffect, useRef, useState } from 'react';

let penghitungDialog = 0;
const idEntri = (): number | undefined => (history.state as { idDialog?: number } | null)?.idDialog;

/** Panggil di baris pertama komponen dialog, sebelum efek yang memindahkan fokus ke dalam dialog. */
export function useKembalikanFokus(saatTutup?: () => void): void {
  const [pemicu] = useState(() => document.activeElement as HTMLElement | null);
  useEffect(() => () => { if (pemicu?.isConnected) pemicu.focus?.(); }, [pemicu]);
  useTutupLewatKembali(saatTutup);
}

function useTutupLewatKembali(saatTutup: (() => void) | undefined): void {
  const terbaru = useRef(saatTutup);
  terbaru.current = saatTutup;
  const ikut = !!saatTutup;
  const id = useRef(0);
  const tertunda = useRef<number>();
  useEffect(() => {
    if (!ikut) return;
    id.current ||= ++penghitungDialog;
    const saya = id.current;
    window.clearTimeout(tertunda.current); // StrictMode memasang ulang efek seketika: pakai entri yang sama
    if (idEntri() !== saya) history.pushState({ idDialog: saya }, '');
    // Entri kita tak lagi yang aktif = pengguna menekan Kembali.
    const saatPop = () => { if (idEntri() !== saya) terbaru.current?.(); };
    window.addEventListener('popstate', saatPop);
    return () => {
      window.removeEventListener('popstate', saatPop);
      // Ditutup lewat tombol: buang entri yang kita dorong. Bila pengguna sudah pindah halaman, entri itu bukan lagi yang aktif.
      tertunda.current = window.setTimeout(() => { if (idEntri() === saya) history.back(); }, 0);
    };
  }, [ikut]);
}

const BISA_DIFOKUS = 'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

/** Pasang di onKeyDown dialog modal: Tab dan Shift+Tab berputar di dalam dialog, tidak keluar ke halaman di belakangnya (WCAG 2.4.3). */
export function jebakTab(event: { key: string; shiftKey: boolean; currentTarget: HTMLElement; preventDefault: () => void }): void {
  if (event.key !== 'Tab') return;
  const daftar = [...event.currentTarget.querySelectorAll<HTMLElement>(BISA_DIFOKUS)];
  const pertama = daftar[0];
  const terakhir = daftar[daftar.length - 1];
  if (!pertama || !terakhir) return;
  const aktif = document.activeElement;
  if (event.shiftKey && aktif === pertama) { event.preventDefault(); terakhir.focus(); }
  else if (!event.shiftKey && aktif === terakhir) { event.preventDefault(); pertama.focus(); }
  else if (!event.currentTarget.contains(aktif)) { event.preventDefault(); pertama.focus(); }
}
