// Pohon layar penuh: zoom (tombol, roda tetikus, cubit dua jari, tombol +/-), geser (seret atau tombol panah), pas ke layar.
// Mengetuk orang membuka penjelasannya lewat saatPilih milik <Pohon/> (modal orang yang sudah ada).
// Bagikan: cetak, atau buka dialog Ekspor yang sudah ada. Escape menutup, kecuali ada modal di atasnya.

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useKunciGulir } from '../ui/fokus';
import { hitungPosisi, TombolIkon } from '../ui/Tooltip';
import { Ikon } from '../ui/Ikon';
import { t } from '../terjemah';
import { LEBAR_CETAK_PX } from './PanelPohon';

const ZOOM_MIN = 0.3;
const ZOOM_MAKS = 4;
const LANGKAH_ZOOM = 1.25;
const LANGKAH_GESER = 60;
const AMBANG_SERET = 5;
/** HSL-089: "Pas ke layar" tak boleh mengecil sampai nama tak terbaca; pohon lebih besar dari layar digeser. */
const ZOOM_PAS_MIN = 0.7;
const JARAK_PAS_PX = 16;
const FAKTOR_RUANG_PAS = 0.94;
const RUANG_PETUNJUK_PX = 40;

const pantauUkuran = (kabari: () => void) => { window.addEventListener('resize', kabari); return () => window.removeEventListener('resize', kabari); };
/** "lebarxtinggi" jendela; komponen yang memakainya digambar ulang saat ukurannya berubah. */
export const useUkuranLayar = (): string => useSyncExternalStore(pantauUkuran, () => `${window.innerWidth}x${window.innerHeight}`);

/** Skala dan posisi "pas": muat seluruhnya bila skala hasilnya masih terbaca, jika tidak sebesar zoomMin dan mulai dari kiri atas. */
export function posisiPas(kotakLebar: number, kotakTinggi: number, isiLebar: number, isiTinggi: number, zoomMaks = 1, zoomMin = ZOOM_PAS_MIN): { z: number; x: number; y: number } {
  const muat = Math.min((kotakLebar / isiLebar) * FAKTOR_RUANG_PAS, (kotakTinggi / isiTinggi) * FAKTOR_RUANG_PAS, zoomMaks === 1 ? FAKTOR_RUANG_PAS : zoomMaks);
  const z = Math.max(muat, zoomMin);
  const tengah = (kotak: number, isi: number) => Math.max(JARAK_PAS_PX, (kotak - isi * z) / 2);
  return { z, x: tengah(kotakLebar, isiLebar), y: tengah(kotakTinggi, isiTinggi) };
}

interface Posisi { z: number; x: number; y: number }

interface Props {
  pohon: ReactNode;
  zoomAwal?: number;
  /** Pohon kecil di layar lebar boleh diperbesar sampai segini saat "pas ke layar". Bila tetap tak muat, `fokus` diletakkan di tengah. */
  zoomPasMaks?: number;
  zoomPasMin?: number;
  fokus?: string;
  /** Isi tooltip saat kursor, ketukan, atau fokus ada di satu orang (`data-orang`). */
  penjelasanOrang?: (id: string) => ReactNode;
  /** Baris di antara judul dan pohon, mis. pilihan harta siapa yang ditampilkan. */
  kepala?: ReactNode;
  legenda?: ReactNode;
  /** Tanpa saatSembunyi dan saatEkspor (mis. pohon di wizard, belum ada nominal) tombol itu tidak tampil. */
  sembunyiNominal?: boolean;
  saatSembunyi?: () => void;
  saatEkspor?: () => void;
  saatTutup: () => void;
  /** false bila ketukan pada orang tidak membuka apa pun (pohon di wizard): petunjuk tak menjanjikannya (LAB-083). */
  bisaKetukOrang?: boolean;
}

export function PohonLayarPenuh({ pohon, zoomAwal = 1, legenda, sembunyiNominal, saatSembunyi, saatEkspor, saatTutup, bisaKetukOrang = true, zoomPasMaks = 1, zoomPasMin, fokus = '.w-almarhum', penjelasanOrang, kepala }: Props) {
  // Layar diputar atau diubah ukurannya: pohon dipaskan lagi selama pengguna belum mengatur sendiri.
  const ukuranLayar = useUkuranLayar();
  const [ditunjuk, setDitunjuk] = useState<HTMLElement | null>(null);
  useKunciGulir();
  const panggung = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Posisi>({ z: 1, x: 0, y: 0 });
  const [menuBagikan, setMenuBagikan] = useState(false);
  const [diseret, setDiseret] = useState(false);
  const titik = useRef(new Map<number, { x: number; y: number }>());
  const jarakCubit = useRef<number | null>(null);
  const seret = useRef<{ x: number; y: number; px: number; py: number; geser: boolean } | null>(null);
  const diaturSendiri = useRef(false);

  const pas = () => {
    const kotak = panggung.current?.getBoundingClientRect();
    const pohonEl = isi.current;
    if (!kotak || !pohonEl) return;
    // Skala cetak dipasang di sini karena hanya di sini lebar asli pohon diukur.
    pohonEl.style.setProperty('--skala-cetak', String(Math.min(1, LEBAR_CETAK_PX / pohonEl.offsetWidth)));
    const tinggi = kotak.height - (panggung.current!.querySelector<HTMLElement>('.pohon-penuh-legenda')?.offsetHeight ?? 0) - RUANG_PETUNJUK_PX;
    const utuh = posisiPas(kotak.width, tinggi, pohonEl.offsetWidth, pohonEl.offsetHeight, zoomPasMaks, zoomPasMin);
    const pusat = pohonEl.querySelector<HTMLElement>(fokus)?.closest<HTMLElement>('.tempat') ?? undefined;
    const geser = (ruang: number, ukuranIsi: number, awal: number, tengah?: number) => (ukuranIsi * utuh.z <= ruang || tengah === undefined ? awal
      : Math.min(JARAK_PAS_PX, Math.max(ruang - ukuranIsi * utuh.z - JARAK_PAS_PX, ruang / 2 - tengah * utuh.z)));
    setPos({ z: utuh.z, x: geser(kotak.width, pohonEl.offsetWidth, utuh.x, pusat && pusat.offsetLeft + pusat.offsetWidth / 2),
      y: geser(tinggi, pohonEl.offsetHeight, utuh.y, pusat && pusat.offsetTop + pusat.offsetHeight / 2) });
  };
  const aturSendiri = (ubah: (lama: Posisi) => Posisi) => { diaturSendiri.current = true; setPos(ubah); };
  const zoomDi = (faktor: number, cx?: number, cy?: number) => aturSendiri(lama => {
    const kotak = panggung.current?.getBoundingClientRect();
    const px = cx ?? (kotak?.width ?? 0) / 2;
    const py = cy ?? (kotak?.height ?? 0) / 2;
    const z = Math.min(ZOOM_MAKS, Math.max(ZOOM_MIN, lama.z * faktor));
    return { z, x: px - (px - lama.x) * (z / lama.z), y: py - (py - lama.y) * (z / lama.z) };
  });

  useLayoutEffect(() => {
    if (diaturSendiri.current) return;
    pas();
    if (zoomAwal !== 1) zoomDi(zoomAwal);
    diaturSendiri.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hanya saat dibuka dan saat ukuran layar berubah
  }, [ukuranLayar]);

  // Fokus ke panggung (HSL-086: panah langsung menggeser), kembalikan fokus saat ditutup.
  useEffect(() => {
    const sebelumnya = document.activeElement as HTMLElement | null;
    panggung.current?.focus();
    return () => { sebelumnya?.focus?.(); };
  }, []);

  useEffect(() => {
    const saatKunci = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('.modal-latar')) return; // modal orang menutup dirinya dulu
        if (ditunjuk) setDitunjuk(null); else if (menuBagikan) setMenuBagikan(false); else saatTutup();
      } else if (e.key === '+' || e.key === '=') zoomDi(LANGKAH_ZOOM);
      else if (e.key === '-') zoomDi(1 / LANGKAH_ZOOM);
      // Sasaran bisa berupa document (tak ada yang difokus), yang tidak punya closest.
      else if (e.key.startsWith('Arrow') && !(e.target instanceof Element && e.target.closest('input, select, a, [role=radiogroup]'))) {
        const dx = e.key === 'ArrowLeft' ? LANGKAH_GESER : e.key === 'ArrowRight' ? -LANGKAH_GESER : 0;
        const dy = e.key === 'ArrowUp' ? LANGKAH_GESER : e.key === 'ArrowDown' ? -LANGKAH_GESER : 0;
        aturSendiri(lama => ({ ...lama, x: lama.x + dx, y: lama.y + dy }));
      }
    };
    document.addEventListener('keydown', saatKunci);
    return () => document.removeEventListener('keydown', saatKunci);
  }, [menuBagikan, saatTutup, ditunjuk]);

  useEffect(() => { // roda tetikus: pendengar non-pasif supaya halaman tidak ikut tergulir
    const el = panggung.current;
    if (!el) return;
    const saatRoda = (e: WheelEvent) => {
      e.preventDefault();
      const kotak = el.getBoundingClientRect();
      zoomDi(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - kotak.left, e.clientY - kotak.top);
    };
    el.addEventListener('wheel', saatRoda, { passive: false });
    return () => el.removeEventListener('wheel', saatRoda);
  }, []);

  const tunjuk = (sasaran: EventTarget) => setDitunjuk((sasaran as Element).closest<HTMLElement>('[data-orang]'));
  // Fokus ke kotak di luar layar menggulir panggung yang tersembunyi gulirnya; dipindah ke geseran supaya "pas" tetap benar.
  const gulirJadiGeser = () => {
    const el = panggung.current!;
    const { scrollLeft, scrollTop } = el;
    if (!scrollLeft && !scrollTop) return;
    el.scrollTo(0, 0);
    aturSendiri(lama => ({ ...lama, x: lama.x - scrollLeft, y: lama.y - scrollTop }));
  };

  // Dua jari = cubit (zoom di titik tengah); satu jari = seret. Jari kedua membatalkan seret agar cubit tak menggeser pohon (HSL-087).
  const jarakJari = () => { const [a, b] = [...titik.current.values()]; return Math.hypot(a!.x - b!.x, a!.y - b!.y); };
  const mulaiSeret = (e: React.PointerEvent) => {
    titik.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (titik.current.size === 2) { seret.current = null; setDiseret(false); jarakCubit.current = jarakJari(); return; }
    seret.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y, geser: false };
  };
  const gerakSeret = (e: React.PointerEvent) => {
    if (titik.current.has(e.pointerId)) titik.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (titik.current.size === 2 && jarakCubit.current) {
      const jarak = jarakJari();
      const [a, b] = [...titik.current.values()];
      const kotak = panggung.current!.getBoundingClientRect();
      zoomDi(jarak / jarakCubit.current, (a!.x + b!.x) / 2 - kotak.left, (a!.y + b!.y) / 2 - kotak.top);
      jarakCubit.current = jarak;
      return;
    }
    const s = seret.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.geser && Math.hypot(dx, dy) > AMBANG_SERET) { s.geser = true; setDiseret(true); panggung.current?.setPointerCapture(e.pointerId); }
    if (s.geser) aturSendiri(lama => ({ ...lama, x: s.px + dx, y: s.py + dy }));
  };
  const selesaiSeret = (e: React.PointerEvent) => { titik.current.delete(e.pointerId); jarakCubit.current = null; seret.current = null; setDiseret(false); };

  return (
    <div className="pohon-penuh" role="dialog" aria-modal="true" aria-label={t('hitung.pohon_keluarga')}>
      <div className="pohon-penuh-atas">
        <h2>{t('hitung.pohon_keluarga')}</h2>
        <div className="pohon-penuh-alat">
          <TombolIkon className="alat-bulat" label={t('hitung.perkecil')} aria-disabled={pos.z <= ZOOM_MIN} onClick={() => zoomDi(1 / LANGKAH_ZOOM)}><Ikon nama="zoomKeluar" /></TombolIkon>
          <TombolIkon className="alat-bulat" label={t('hitung.perbesar')} aria-disabled={pos.z >= ZOOM_MAKS} onClick={() => zoomDi(LANGKAH_ZOOM)}><Ikon nama="zoomMasuk" /></TombolIkon>
          <TombolIkon className="alat-bulat" label={t('hitung.pas_ke_layar')} onClick={() => { diaturSendiri.current = false; pas(); }}><Ikon nama="fokus" /></TombolIkon>
          {saatSembunyi && <button type="button" className="alat-teks" onClick={saatSembunyi}>{sembunyiNominal ? t('hitung.tampilkan_nominal') : t('hitung.sembunyikan_nominal')}</button>}
        </div>
        <div className="pohon-penuh-alat">
          {saatEkspor && <div className="menu-bagikan">
            <button type="button" className="aw-btn aw-btn-primary" aria-haspopup="true" aria-expanded={menuBagikan} onClick={() => setMenuBagikan(!menuBagikan)}>
              <Ikon nama="bagikan" /> {t('hitung.bagikan')}
            </button>
            {menuBagikan && (
              <div className="menu-bagikan-isi" role="menu">
                <button type="button" role="menuitem" onClick={() => { setMenuBagikan(false); saatEkspor?.(); }}><Ikon nama="unduh" /> {t('hitung.ekspor')}</button>
                <button type="button" role="menuitem" onClick={() => { setMenuBagikan(false); cetakPohon(); }}><Ikon nama="berkas" /> {t('hitung.cetak_pohon')}</button>
              </div>
            )}
          </div>}
          <TombolIkon className="alat-bulat" label={t('hitung.tutup_layar_penuh')} onClick={saatTutup}><Ikon nama="salah" /></TombolIkon>
        </div>
      </div>
      {kepala}
      <div className={diseret ? 'pohon-penuh-panggung diseret' : 'pohon-penuh-panggung'} ref={panggung} tabIndex={0} role="application" aria-label={t('hitung.pohon_keluarga')}
        onScroll={gulirJadiGeser} onPointerDown={mulaiSeret} onPointerMove={gerakSeret} onPointerUp={selesaiSeret} onPointerCancel={selesaiSeret}>
        <div className="pohon-penuh-isi" ref={isi} style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${pos.z})` }} {...(penjelasanOrang ? {
          onPointerOver: (e: React.PointerEvent) => tunjuk(e.target), onPointerLeave: () => setDitunjuk(null),
          onFocus: (e: React.FocusEvent) => tunjuk(e.target), onBlur: () => setDitunjuk(null) } : {})}>{pohon}</div>
        {penjelasanOrang && ditunjuk?.dataset.orang && !diseret && <TooltipOrang dekat={ditunjuk}>{penjelasanOrang(ditunjuk.dataset.orang)}</TooltipOrang>}
        {legenda && <div className="pohon-penuh-legenda">{legenda}</div>}
        <p className="pohon-penuh-petunjuk">{layarSentuh()
          ? (bisaKetukOrang ? t('hitung.petunjuk_pohon_layar_penuh_sentuh') : t('hitung.petunjuk_pohon_layar_penuh_sentuh_baca'))
          : (bisaKetukOrang ? t('hitung.petunjuk_pohon_layar_penuh') : t('hitung.petunjuk_pohon_layar_penuh_baca'))}</p>
      </div>
    </div>
  );
}

/** Lewat portal: posisi fixed di dalam pohon yang di-transform dihitung dari pohon, bukan dari layar. */
export function TooltipOrang({ dekat, children }: { dekat: HTMLElement; children: ReactNode }) {
  const kotak = useRef<HTMLDivElement>(null);
  const id = useId();
  const [posisi, setPosisi] = useState({ top: 0, left: 0 });
  useLayoutEffect(() => {
    // clientWidth, bukan innerWidth: bilah gulir tidak boleh menutup tooltip.
    if (kotak.current) setPosisi(hitungPosisi(dekat.getBoundingClientRect(), { lebar: kotak.current.offsetWidth, tinggi: kotak.current.offsetHeight }, { lebar: document.documentElement.clientWidth, tinggi: window.innerHeight }));
    dekat.setAttribute('aria-describedby', id);
    return () => dekat.removeAttribute('aria-describedby');
  }, [dekat]);
  return createPortal(<div ref={kotak} id={id} role="tooltip" className="tooltip tooltip-orang" style={posisi}>{children}</div>, document.body);
}

/** Kelas di body membedakan cetakan ini dari cetak laporan (cetak.css); dilepas sesudah dialog cetak selesai. */
function cetakPohon() {
  document.body.classList.add('cetak-pohon');
  window.addEventListener('afterprint', () => document.body.classList.remove('cetak-pohon'), { once: true });
  window.print();
}

const layarSentuh = (): boolean => !!window.matchMedia?.('(pointer: coarse)').matches;
