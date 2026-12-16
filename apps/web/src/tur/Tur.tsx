// Tur singkat: menyorot satu elemen [data-tur] sekali, sisanya digelapkan. Lubang sorot digambar di level halaman
// (position: fixed) supaya tidak terjebak stacking context kartu sticky. Sasaran yang tidak terlihat dilewati.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { LangkahTur } from '../konten/tur';
import { tandaiTurDilihat } from '../preferensi';
import { Tombol } from '../ui/komponen';
import { t } from '../terjemah';

interface Props { daftar: LangkahTur[]; kunci: string; sedangBerjalan: boolean; saatSelesai: () => void }

const JARAK_SOROT = 6;
const TINGGI_POPUP_AWAL_PX = 180;
const JARAK_LAYAR_PX = 16;
/** Soal latihan memakai ulang layar Hasil, tetapi tur "Pohon keluarga" tak relevan di sana dan tirainya menelan klik pertama (LAT-030). */
const RUTE_TANPA_TUR = '#/latihan';

export function Tur({ daftar, kunci, sedangBerjalan: diminta, saatSelesai }: Props) {
  const sedangBerjalan = diminta && !location.hash.startsWith(RUTE_TANPA_TUR);
  const tersedia = useTersedia(daftar, sedangBerjalan);
  const [indeks, setIndeks] = useState(0);
  const [kotak, setKotak] = useState<DOMRect | null>(null);
  const popup = useRef<HTMLDivElement>(null);
  const [tinggiPopup, setTinggiPopup] = useState(TINGGI_POPUP_AWAL_PX);
  const langkahIni = tersedia[indeks];
  const pemicu = useRef<HTMLElement | null>(null); // fokus kembali ke sini saat tur ditutup (BRD-012)

  const selesai = useCallback(() => {
    tandaiTurDilihat(kunci); setIndeks(0); saatSelesai();
    pemicu.current?.focus?.(); pemicu.current = null;
  }, [kunci, saatSelesai]);

  useLayoutEffect(() => {
    if (!sedangBerjalan || !langkahIni) return;
    pemicu.current ??= document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const elemen = document.querySelector(`[data-tur="${langkahIni.sasaran}"]`);
    elemen?.scrollIntoView?.({ block: 'center' });
    const ukur = () => setKotak(elemen?.getBoundingClientRect() ?? null);
    ukur();
    window.addEventListener('scroll', ukur, { passive: true });
    window.addEventListener('resize', ukur);
    popup.current?.querySelector<HTMLButtonElement>('[data-utama]')?.focus();
    if (popup.current) setTinggiPopup(popup.current.offsetHeight);
    return () => { window.removeEventListener('scroll', ukur); window.removeEventListener('resize', ukur); };
  }, [sedangBerjalan, langkahIni]);

  useEffect(() => {
    if (!sedangBerjalan) return;
    const saatTombol = (event: KeyboardEvent) => { if (event.key === 'Escape') selesai(); };
    document.addEventListener('keydown', saatTombol);
    return () => document.removeEventListener('keydown', saatTombol);
  }, [sedangBerjalan, selesai]);

  if (!sedangBerjalan || !langkahIni) return null;
  const adalahTerakhir = indeks === tersedia.length - 1;
  const posisiPopup = hitungPosisiPopup(kotak, tinggiPopup);

  return (
    <>
      <div className="tur-tirai" onClick={selesai} />
      {kotak && (
        <div className="tur-lubang" aria-hidden="true" style={{
          top: kotak.top - JARAK_SOROT, left: kotak.left - JARAK_SOROT,
          width: kotak.width + JARAK_SOROT * 2, height: kotak.height + JARAK_SOROT * 2,
        }} />
      )}
      <div ref={popup} className="tur-pop" role="dialog" aria-modal="true" aria-label={t('umum.tur_singkat')} style={posisiPopup}>
        <small>{indeks + 1} / {tersedia.length}</small>
        <h4>{langkahIni.judul}</h4>
        <p>{langkahIni.isi}</p>
        <div className="tur-aksi">
          <Tombol varian="ghost" kecil onClick={selesai}>{t('hitung.lewati')}</Tombol>
          <span className="pengisi" />
          <Tombol varian="sun" kecil data-utama onClick={() => (adalahTerakhir ? selesai() : setIndeks(indeks + 1))}>
            {adalahTerakhir ? t('umum.selesai_2') : t('hitung.lanjut')}
          </Tombol>
        </div>
      </div>
    </>
  );
}

/** Hanya langkah yang elemennya ada dan terlihat di layar saat tur dimulai. */
function useTersedia(daftar: LangkahTur[], sedangBerjalan: boolean): LangkahTur[] {
  const [tersedia, setTersedia] = useState<LangkahTur[]>([]);
  useLayoutEffect(() => {
    if (!sedangBerjalan) return;
    setTersedia(daftar.filter(langkah => {
      const elemen = document.querySelector<HTMLElement>(`[data-tur="${langkah.sasaran}"]`);
      return !!elemen && !elemen.closest('[hidden]');
    }));
  }, [daftar, sedangBerjalan]);
  return tersedia;
}

/** Popup dijepit ke dalam viewport memakai tinggi nyata, supaya tombolnya tak jatuh di luar layar (LAT-030). */
function hitungPosisiPopup(kotak: DOMRect | null, tinggiPopup: number): { top: number; left: number } {
  const lebarPopup = 320, jarak = 14;
  const batasBawah = window.innerHeight - tinggiPopup - JARAK_LAYAR_PX;
  if (!kotak) return { top: Math.min(80, Math.max(JARAK_LAYAR_PX, batasBawah)), left: JARAK_LAYAR_PX };
  const muatDiBawah = kotak.bottom + jarak + tinggiPopup < window.innerHeight - 80;
  const top = muatDiBawah ? kotak.bottom + jarak : kotak.top - tinggiPopup - jarak;
  const left = Math.max(JARAK_LAYAR_PX, Math.min(kotak.left, window.innerWidth - lebarPopup - JARAK_LAYAR_PX));
  return { top: Math.max(JARAK_LAYAR_PX, Math.min(top, batasBawah)), left };
}
