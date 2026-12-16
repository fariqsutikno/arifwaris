// Dialog informasi tanpa aksi selain Tutup (Cara kerja level, Cara menilai kecakapan): judul, isi, tombol silang, Esc menutup,
// fokus awal ke judul dan kembali ke pemicu saat ditutup. Latar gelap menutup juga.

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { t } from '../terjemah';
import { Ikon } from './Ikon';

export function DialogInfo({ judul, saatTutup, children }: { judul: string; saatTutup: () => void; children: ReactNode }) {
  const idJudul = useId();
  const judulRef = useRef<HTMLHeadingElement>(null);
  const sebelum = useRef<Element | null>(document.activeElement);
  useEffect(() => {
    judulRef.current?.focus();
    const pemicu = sebelum.current;
    return () => { if (pemicu instanceof HTMLElement) pemicu.focus(); };
  }, []);
  return (
    <div className="modal-latar" onClick={event => { if (event.target === event.currentTarget) saatTutup(); }}>
      <div className="modal-orang modal-kecil" role="dialog" aria-modal="true" aria-labelledby={idJudul}
        onKeyDown={event => { if (event.key === 'Escape') saatTutup(); }}>
        <header className="kepala-modal netral pf-dialog-kepala">
          <h2 id={idJudul} ref={judulRef} tabIndex={-1}>{judul}</h2>
          <button type="button" className="ls-tutup" aria-label={t('umum.tutup')} onClick={saatTutup}><Ikon nama="salah" ukuran={18} /></button>
        </header>
        <div className="isi-modal tumpuk-rapat">{children}</div>
      </div>
    </div>
  );
}
