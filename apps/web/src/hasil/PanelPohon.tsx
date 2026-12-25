// Panel pohon di ubin "Pohon keluarga dan tabel faraidh" (acuan mockup-hasil-per-kasus): toolbar − + muat layar-penuh,
// tombol gelap "Putar aliran", lalu pohon yang bisa diperbesar di tempat. Zoom memakai transform seperti PratinjauPohon;
// garis pohon mengukur skala dari kotak node sesungguhnya, jadi tetap lurus. Tanpa zoom manual pohon muat lebar panel.

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { Ikon } from '../ui/Ikon';
import { t } from '../terjemah';

const ZOOM_MIN = 0.3;
const ZOOM_MAKS = 2.5;
const LANGKAH_ZOOM = 1.25;
/** Di bawah ini teks simpul (14-16 px) jatuh di bawah ±11 px; pohon lebih lebar dari panel digeser, bukan diperkecil lagi (HSL-021). */
const SKALA_TERBACA = 0.75;
/** Kira-kira lebar cetak A4 tegak. */
export const LEBAR_CETAK_PX = 680;

export function PanelPohon({ pohon, legenda, saatLayarPenuh, saatPutar }: { pohon: ReactNode; legenda: ReactNode; saatLayarPenuh: () => void; saatPutar?: (() => void) | undefined }) {
  /** null = bukaan awal (tetap terbaca); 'muat' = seluruh pohon diminta terlihat. */
  const [zoom, setZoom] = useState<number | 'muat' | null>(null);
  const { wadah, isi, ukuran } = useUkuranPas();
  const skala = zoom === 'muat' ? ukuran.muat : zoom ?? ukuran.pas;
  const ubah = (faktor: number) => setZoom(Math.min(ZOOM_MAKS, Math.max(ZOOM_MIN, skala * faktor)));

  return (
    <div className="panel-pohon-hasil" aria-label={t('hitung.pohon_keluarga')}>
      <div className="alat-pohon">
        <button type="button" className="alat-bulat" aria-label={t('hitung.perkecil')} onClick={() => ubah(1 / LANGKAH_ZOOM)}><Ikon nama="zoomKeluar" /></button>
        <button type="button" className="alat-bulat" aria-label={t('hitung.perbesar')} onClick={() => ubah(LANGKAH_ZOOM)}><Ikon nama="zoomMasuk" /></button>
        <button type="button" className="alat-bulat" aria-label={t('hitung.pas_ke_layar')} title={t('hitung.pas_ke_layar')} onClick={() => setZoom('muat')}><Ikon nama="fokus" /></button>
        <button type="button" className="alat-bulat" aria-label={t('hitung.layar_penuh')} title={t('hitung.layar_penuh')} onClick={saatLayarPenuh}><Ikon nama="perbesar" /></button>
        {saatPutar && <button type="button" className="tombol-aliran" onClick={saatPutar}><Ikon nama="putar" ukuran={16} />{t('hasil.putar_aliran')}</button>}
      </div>
      <div className="wadah-pohon" ref={wadah}>
        <PohonDiskala pohon={pohon} ukuran={ukuran} skala={skala} isi={isi} />
      </div>
      {legenda}
    </div>
  );
}

/** Ukuran asli pohon dan skala supaya muat selebar wadahnya ("Pas ke layar"). */
function useUkuranPas() {
  const wadah = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const [ukuran, setUkuran] = useState({ lebar: 0, tinggi: 0, pas: 1, muat: 1 });

  useLayoutEffect(() => {
    const kotak = wadah.current;
    const badan = isi.current;
    if (!kotak || !badan) return;
    const ukur = () => {
      const lebar = badan.offsetWidth;
      const tinggi = badan.offsetHeight;
      if (!lebar || !tinggi) return;
      const pas = Math.min(1, Math.max(SKALA_TERBACA, kotak.clientWidth / lebar));
      const muat = Math.min(1, Math.max(ZOOM_MIN, kotak.clientWidth / lebar));
      setUkuran(lama => (lama.lebar === lebar && lama.tinggi === tinggi && lama.muat === muat ? lama : { lebar, tinggi, pas, muat }));
    };
    ukur();
    // Pohon yang lebih lebar dari panel dibuka di almarhum, bukan di ujung kirinya.
    const almarhum = badan.querySelector<HTMLElement>('.w-almarhum')?.closest<HTMLElement>('.tempat');
    if (almarhum) kotak.scrollLeft = (almarhum.offsetLeft + almarhum.offsetWidth / 2) * Math.max(SKALA_TERBACA, Math.min(1, kotak.clientWidth / badan.offsetWidth)) - kotak.clientWidth / 2;
    const pengamat = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(ukur);
    pengamat?.observe(kotak);
    pengamat?.observe(badan);
    return () => pengamat?.disconnect();
  }, []);
  return { wadah, isi, ukuran };
}

function PohonDiskala({ pohon, ukuran, skala, isi }: { pohon: ReactNode; ukuran: { lebar: number; tinggi: number }; skala: number; isi: RefObject<HTMLDivElement> }) {
  return (
    <div className="pohon-diskala" style={{ width: ukuran.lebar * skala || undefined, height: ukuran.tinggi * skala || undefined,
      // Dipakai cetak.css: di kertas tidak ada gulir, jadi pohon lebar diperkecil sampai muat.
      ...(ukuran.lebar && { '--skala-cetak': Math.min(1, LEBAR_CETAK_PX / ukuran.lebar), '--tinggi-asli': `${ukuran.tinggi}px` }) } as CSSProperties}>
      <div ref={isi} style={{ width: 'max-content', transform: `scale(${skala})`, transformOrigin: 'top left' }}>{pohon}</div>
    </div>
  );
}

/** Pohon tanpa bilah alat yang selalu muat selebar wadahnya, untuk mode Langkah demi langkah. */
export function PohonPas({ pohon }: { pohon: ReactNode }) {
  const { wadah, isi, ukuran } = useUkuranPas();
  return <div ref={wadah} className="pohon-pas"><PohonDiskala pohon={pohon} ukuran={ukuran} skala={ukuran.pas} isi={isi} /></div>;
}
