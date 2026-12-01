// Menu di atas teks yang disorot: "Salin | Tanya AMIN". Hanya dirender di halaman yang mengizinkan AMIN; di layar soal
// tidak ada menu kustom sama sekali, yang tampil menu bawaan peramban. Sorotan di dalam panel/kolom isian diabaikan.

import { useEffect, useState } from 'react';
import { Ikon } from '../ui/Ikon';
import { t } from '../terjemah';
import { BATAS_KUTIPAN } from '@waris/data';
import { ATRIBUT_KARTU_SOAL } from './layarSoal';

interface Sorotan { teks: string; atas: number; kiri: number }
const JARAK_ATAS_PX = 44;
// Layar sentuh: menu bawaan sistem muncul di atas sorotan, jadi menu kita ditaruh di bawahnya.
const JARAK_BAWAH_PX = 12;
const LEBAR_MENU_PX = 220;
const TEPI_PX = 8;

export function MenuSorot({ saatTanya }: { saatTanya: (kutipan: string) => void }) {
  const [sorotan, setSorotan] = useState<Sorotan | null>(null);
  useEffect(() => {
    const baca = () => setSorotan(bacaSorotan());
    document.addEventListener('selectionchange', baca);
    window.addEventListener('scroll', baca, { passive: true });   // posisi menu mengikuti teks yang disorot
    return () => { document.removeEventListener('selectionchange', baca); window.removeEventListener('scroll', baca); };
  }, []);
  if (!sorotan) return null;
  const tutup = () => { window.getSelection()?.removeAllRanges(); setSorotan(null); };
  return (
    <div className="amin-menu-sorot" role="toolbar" aria-label={t('amin.nama')} style={{ top: sorotan.atas, left: sorotan.kiri }}>
      <button type="button" onPointerDown={aksi(() => { void navigator.clipboard?.writeText(sorotan.teks); tutup(); })}><Ikon nama="salin" ukuran={16} />{t('amin.salin')}</button>
      <button type="button" className="utama" onPointerDown={aksi(() => { saatTanya(sorotan.teks.slice(0, BATAS_KUTIPAN)); tutup(); })}><Ikon nama="tanya" ukuran={16} />{t('amin.tanya_amin')}</button>
    </div>
  );
}

/** Di layar sentuh `click` datang setelah sorotan hilang; `pointerdown` + preventDefault menjalankan aksi selagi teks masih terpilih. */
const aksi = (jalankan: () => void) => (event: React.PointerEvent) => { event.preventDefault(); jalankan(); };

function bacaSorotan(): Sorotan | null {
  const pilihan = window.getSelection();
  if (!pilihan || pilihan.isCollapsed || pilihan.rangeCount === 0) return null;
  const teks = pilihan.toString().replace(/\s+/g, ' ').trim();
  if (!teks) return null;
  const simpul = pilihan.anchorNode?.nodeType === Node.ELEMENT_NODE ? pilihan.anchorNode as Element : pilihan.anchorNode?.parentElement;
  if (!simpul || simpul.closest(`.amin-panel, .amin-menu-sorot, input, textarea, [contenteditable="true"], [${ATRIBUT_KARTU_SOAL}]`)) return null;   // sorotan di kartu soal = tanpa menu
  const kotak = pilihan.getRangeAt(0).getBoundingClientRect();
  const kiri = Math.min(Math.max(TEPI_PX, kotak.left + kotak.width / 2 - LEBAR_MENU_PX / 2), window.innerWidth - LEBAR_MENU_PX - TEPI_PX);
  const sentuh = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return { teks, atas: sentuh ? kotak.bottom + JARAK_BAWAH_PX : Math.max(TEPI_PX, kotak.top - JARAK_ATAS_PX), kiri };
}
