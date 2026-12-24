// Lembar Bagikan di layar Hasil: pratinjau teks ringkasan + empat cara membagikan + "Hapus kasus ini".
// Menerima teks dan aksi dari Hasil (tidak tahu soal engine atau penyimpanan). HP: lembar dari bawah, laptop: dialog tengah.
// Fokus pindah ke tautan Tutup saat dibuka dan kembali ke pemicu saat ditutup; Esc dan ketuk latar menutup.

import { useEffect, useId, useRef } from 'react';
import { useKunciGulir } from '../ui/fokus';
import { Ikon, type NamaIkon } from '../ui/Ikon';
import { t } from '../terjemah';

interface Props {
  teks: string;
  /** Tanpa ini baris "Bagikan tautan" tidak tampil. */
  tautan?: { judul: string; saatPilih: () => void } | undefined;
  /** Tanpa ini bagian "Hapus kasus ini" tidak tampil (tampilan penerima tautan). */
  saatHapusKasus?: (() => void) | undefined;
  saatKirim: () => void;
  saatSalin: () => void;
  saatUnduh: () => void;
  saatCetak: () => void;
  saatTutup: () => void;
}

export function LembarBagikan({ teks, tautan, saatHapusKasus, saatKirim, saatSalin, saatUnduh, saatCetak, saatTutup }: Props) {
  const id = useId();
  const tombolTutup = useRef<HTMLButtonElement>(null);
  useKunciGulir();
  useEffect(() => {
    const pemicu = document.activeElement as HTMLElement | null;
    tombolTutup.current?.focus();
    return () => pemicu?.focus?.();
  }, []);
  const aksi: Array<{ ikon: NamaIkon; judul: string; keterangan: string; saatPilih: () => void }> = [
    { ikon: 'kirim', judul: t('hasil.bagikan_lembar.kirim'), keterangan: t('hasil.bagikan_lembar.kirim_ket'), saatPilih: saatKirim },
    { ikon: 'salin', judul: t('hasil.bagikan_lembar.salin'), keterangan: t('hasil.bagikan_lembar.salin_ket'), saatPilih: saatSalin },
    ...(tautan ? [{ ikon: 'tautan' as const, judul: tautan.judul, keterangan: t('hasil.bagikan_lembar.tautan_ket'), saatPilih: tautan.saatPilih }] : []),
    { ikon: 'unduh', judul: t('hasil.bagikan_lembar.unduh'), keterangan: t('hasil.bagikan_lembar.unduh_ket'), saatPilih: saatUnduh },
    { ikon: 'unduh', judul: t('hasil.bagikan_lembar.cetak'), keterangan: t('hasil.bagikan_lembar.cetak_ket'), saatPilih: saatCetak },
  ];
  return (
    <div className="modal-latar" onClick={event => { if (event.target === event.currentTarget) saatTutup(); }}>
      <div className="modal-orang lembar-bagikan" role="dialog" aria-modal="true" aria-labelledby={`${id}-judul`}
        onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); saatTutup(); } }}>
        <div className="kepala-lembar">
          <h2 id={`${id}-judul`}>{t('hasil.bagikan_lembar.judul')}</h2>
          <button type="button" className="tombol-ikon" ref={tombolTutup} aria-label={t('umum.tutup')} onClick={saatTutup}><Ikon nama="salah" ukuran={18} /></button>
        </div>
        <p className="sub-lembar">{t('hasil.bagikan_lembar.pratinjau')}</p>
        <pre className="pratinjau-teks">{teks}</pre>
        <div className="daftar-aksi-ubin">
          {aksi.map(butir => (
            <button key={butir.judul} type="button" onClick={butir.saatPilih}>
              <span className="ikon-bulat"><Ikon nama={butir.ikon} /></span><span><b>{butir.judul}</b><small>{butir.keterangan}</small></span>
            </button>
          ))}
        </div>
        {saatHapusKasus && <>
          <hr />
          <button type="button" className="tautan tautan-bahaya" onClick={saatHapusKasus}>{t('hasil.bagikan_lembar.hapus_kasus')}</button>
          <p className="sub-lembar">{tautan ? t('hasil.bagikan_lembar.hapus_kasus_ket') : t('hasil.bagikan_lembar.hapus_kasus_ket_perangkat')}</p>
        </>}
      </div>
    </div>
  );
}
