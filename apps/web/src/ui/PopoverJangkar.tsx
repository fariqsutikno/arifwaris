// Popover info berjangkar (spec 2026-12-13 §9.8): tombol (i) yang membuka kartu kecil di bawah pemicunya; di HP (≤ 560px) kartu yang
// sama tampil di tengah dengan latar redup. Esc, klik di luar, dan Tutup menutup, fokus kembali ke pemicu.
// USULAN: dibangun dengan state (bukan atribut `popover` bawaan peramban) supaya perilakunya sama di semua peramban dan bisa diuji di jsdom.

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { t } from '../terjemah';
import { Ikon } from './Ikon';
import { useTutupDiLuar } from './tutupDiLuar';

export const LEBAR_POP_JANGKAR = 300;
export const TEPI_LAYAR = 16;
const JARAK_BAWAH_PEMICU = 8;
const GESER_KIRI_PEMICU = 12;
const LEBAR_LAYAR_HP = 560;

export function posisiJangkar(pemicu: { bottom: number; left: number }, lebarLayar: number): { top: number; left: number } {
  const kiri = pemicu.left - GESER_KIRI_PEMICU;
  return { top: pemicu.bottom + JARAK_BAWAH_PEMICU, left: Math.min(Math.max(kiri, TEPI_LAYAR), lebarLayar - LEBAR_POP_JANGKAR - TEPI_LAYAR) };
}

export function PopoverJangkar({ label, judul, children }: { label: string; judul: string; children: ReactNode }) {
  const [terbuka, setTerbuka] = useState(false);
  const [letak, setLetak] = useState<{ top: number; left: number } | null>(null);
  const [diHp, setDiHp] = useState(false);
  const akar = useRef<HTMLSpanElement>(null);
  const pemicu = useRef<HTMLButtonElement>(null);
  const idJudul = useId();
  const tutup = () => { setTerbuka(false); pemicu.current?.focus(); };
  useTutupDiLuar(akar, terbuka, tutup);
  useLayoutEffect(() => {
    if (!terbuka || !pemicu.current) return;
    const hp = window.matchMedia?.(`(max-width:${LEBAR_LAYAR_HP}px)`).matches ?? false;
    setDiHp(hp);
    setLetak(hp ? null : posisiJangkar(pemicu.current.getBoundingClientRect(), window.innerWidth));
  }, [terbuka]);
  // Gulir atau ubah ukuran menutup supaya popover tidak tertinggal di tempat yang salah (posisinya fixed).
  useEffect(() => {
    if (!terbuka) return;
    const tutupDiam = () => setTerbuka(false);
    window.addEventListener('resize', tutupDiam);
    return () => window.removeEventListener('resize', tutupDiam);
  }, [terbuka]);

  return (
    <span ref={akar} className="pf-info-akar">
      <button type="button" ref={pemicu} className="pf-info" aria-label={label} aria-expanded={terbuka} aria-haspopup="dialog"
        onClick={() => setTerbuka(buka => !buka)}><Ikon nama="info" ukuran={18} /></button>
      {terbuka && (
        <>
          {diHp && <span className="pf-pop-tirai" data-tirai />}
          <div role="dialog" aria-labelledby={idJudul} className={`pf-pop${diHp ? ' pf-pop-hp' : ''}`} style={letak ? { top: letak.top, left: letak.left } : undefined}>
            <b id={idJudul}>{judul}</b>
            <p>{children}</p>
            <button type="button" className="ls-pil ls-pil-kecil ls-pil-garis pf-tutup-pop" onClick={tutup}>{t('umum.tutup')}</button>
          </div>
        </>
      )}
    </span>
  );
}
