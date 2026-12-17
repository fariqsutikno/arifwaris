// Kerangka satu langkah: hero gelap (nomor langkah, stepper, pertanyaan utama, caption) lalu lembar terang yang
// menimpanya berisi isian dan panggung pohon di samping. Hero memakai kerangka Beranda, jadi navbar menyatu dengannya.

import { useEffect, useRef, type ReactNode } from 'react';
import { LANGKAH_WIZARD } from '../../konten/wizard';
import { t } from '../../terjemah';

export function KerangkaLangkah({ langkah, children, ringkasan, subjudul, stepper, saatReset }: { langkah: number; children: ReactNode; ringkasan?: ReactNode; subjudul?: string | undefined; stepper: ReactNode; saatReset: () => void }) {
  const teks = LANGKAH_WIZARD[langkah - 1]!;
  // Pindah langkah: fokus ke pertanyaan baru, bukan tetap di tombol Lanjut yang bergeser (LAB-039). Bukan saat pertama tampil.
  const judul = useRef<HTMLHeadingElement>(null);
  const langkahSebelumnya = useRef(langkah);
  useEffect(() => {
    // Isi langkah yang sudah memindahkan fokusnya sendiri (mis. ke kartu dari "ubah" di Periksa) dibiarkan.
    const fokusDiIsi = !!document.activeElement?.closest('.lembar-wizard');
    if (langkahSebelumnya.current !== langkah && !fokusDiIsi) judul.current?.focus({ preventScroll: true });
    langkahSebelumnya.current = langkah;
  }, [langkah]);
  return (
    <>
      <div className="hero-beranda hero-wizard">
        <div className="isi-hero-wizard">
          <p className="label-langkah">{t('hitung.langkah_nomor_dari_total', { nomor: langkah, total: LANGKAH_WIZARD.length })}{subjudul && <> · {subjudul}</>}</p>
          {stepper}
          <h1 ref={judul} tabIndex={-1} id="pertanyaan-utama" data-tur="pertanyaan" className="pertanyaan-utama">{tanpaPatahDiTandaHubung(teks.pertanyaan)}</h1>
          <p className="caption-langkah">{teks.caption}</p>
          <button type="button" className="tautan-hero" onClick={saatReset}>{t('umum.reset_skenario_2')}</button>
        </div>
      </div>
      <div className="lembar-wizard">
        <div className={ringkasan ? 'kerangka-langkah' : 'kerangka-langkah tanpa-samping'} data-langkah={langkah}>
          <section className="kerangka-utama" aria-labelledby="pertanyaan-utama"><div className="tumpuk">{children}</div></section>
          {ringkasan && <aside className="kerangka-samping" aria-label={t('hitung.ringkasan_kasus')}>{ringkasan}</aside>}
        </div>
      </div>
    </>
  );
}

/** Kata ulang ("laki-laki") jangan dipatah di tanda hubung; judul besar jadi "laki-/laki" kalau dibiarkan. */
function tanpaPatahDiTandaHubung(teks: string): ReactNode {
  return teks.split(/(\S+-\S+)/).map((bagian, indeks) => (indeks % 2 ? <span key={indeks} className="tanpa-patah">{bagian}</span> : bagian));
}
