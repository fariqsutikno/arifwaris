// Pratinjau pohon di hero hasil: seluruh pohon (apa adanya, dari <Pohon/>) diperkecil sampai muat lebar dan tinggi kotak.
// Tanpa saatBuka = pratinjau murni (tidak bisa diklik; dipakai Beranda). Hanya pratinjau: tidak bisa diklik per orang dan tidak ikut urutan tab (inert); mengetuk di mana saja membuka layar penuh,
// tempat zoom, geser, dan penjelasan per orang.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { t } from '../terjemah';

const TINGGI_MAKS = 360;
const RUANG_BILAH_PX = 10;

export function PratinjauPohon({ children, saatBuka, label, skalaMaks = 1, interaktif = false, tinggiMaks = TINGGI_MAKS, skalaMin = 0, fokus, saatUkurLebar }: { children: ReactNode; saatBuka?: () => void; label?: string; skalaMaks?: number; interaktif?: boolean; tinggiMaks?: number;
  /** Lebih kecil dari ini tulisannya tidak terbaca: pohonnya digeser. */
  skalaMin?: number;
  /** Saat digeser, yang diperlihatkan pertama kali. */
  fokus?: string;
  saatUkurLebar?: (lebar: number) => void }) {
  const wadah = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const [ukuran, setUkuran] = useState({ skala: 1, lebar: 0, tinggi: 0, digeser: false });

  useLayoutEffect(() => {
    const kotak = wadah.current;
    const pohon = isi.current;
    if (!kotak || !pohon) return;
    const ukur = () => {
      saatUkurLebar?.(kotak.clientWidth);
      const lebar = pohon.offsetWidth;
      const tinggi = pohon.offsetHeight;
      if (!lebar || !tinggi) return;
      const muat = Math.min(skalaMaks, kotak.clientWidth / lebar, tinggiMaks / tinggi);
      const [skala, digeser] = [Math.max(muat, skalaMin), muat < skalaMin];
      setUkuran(lama => (lama.skala === skala && lama.lebar === lebar && lama.tinggi === tinggi && lama.digeser === digeser ? lama : { skala, lebar, tinggi, digeser }));
    };
    ukur();
    const pengamat = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(ukur);
    pengamat?.observe(kotak);
    pengamat?.observe(pohon);
    return () => pengamat?.disconnect();
  }, [skalaMaks, tinggiMaks, skalaMin, saatUkurLebar]);

  useLayoutEffect(() => {
    const sasaran = ukuran.digeser && fokus ? isi.current?.querySelector(fokus)?.closest<HTMLElement>('.tempat') : null;
    if (sasaran && wadah.current) wadah.current.scrollLeft = (sasaran.offsetLeft + sasaran.offsetWidth / 2) * ukuran.skala - wadah.current.clientWidth / 2;
  }, [ukuran, fokus]);

  // Isi pratinjau tidak interaktif; React 18 belum mengenal atribut inert, jadi dipasang langsung.
  useEffect(() => { if (!interaktif) isi.current?.setAttribute('inert', ''); }, [interaktif]);

  return (
    <div className="pratinjau-pohon" ref={wadah} style={{ height: ukuran.tinggi * ukuran.skala + (ukuran.digeser ? RUANG_BILAH_PX : 0) || undefined, ...(ukuran.digeser && { overflowX: 'auto' as const, overflowY: 'hidden' as const }) }}
      {...(saatBuka ? { role: 'button', tabIndex: 0, 'aria-label': label ?? t('hitung.buka_pohon_layar_penuh'), onClick: saatBuka,
        onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); saatBuka(); } } } : { className: 'pratinjau-pohon murni' })}>
      <div className="pratinjau-isi" ref={isi}
        style={{ transform: `scale(${ukuran.skala})`, ...(interaktif && { pointerEvents: 'auto' as const }), // CSS .pratinjau-isi mematikan pointer untuk pratinjau murni [LAB-079]
 insetInlineStart: `max(0px, calc(50% - ${(ukuran.lebar * ukuran.skala) / 2}px))` }}>
        {children}
      </div>
    </div>
  );
}
