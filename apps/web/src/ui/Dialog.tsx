// Dialog konfirmasi di halaman (tanpa window.confirm). Aturan baku semua dialog (GAY-052..GAY-062): dua tombol sejajar
// selebar sama, Batal sekunder (fokus awal, aksi aman) dan aksi lanjut primer, merah bila `bahaya`. Esc = Batal. Gulir
// latar dikunci dan fokus kembali ke pemicu (ui/fokus.ts). Klik di latar hanya menutup dialog baca-saja; dialog berisian
// atau pengambil keputusan tidak, supaya ketukan nyasar tak membuang isian. Untuk aksi yang sengaja dibuat berat (membuka jawaban di mode Belajar), `tahan`
// mengganti tombol lanjut dengan tombol yang harus ditekan-tahan sampai penuh (mouse, sentuh, atau Spasi/Enter).

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { jebakTab, useKembalikanFokus } from './fokus';
import { createPortal } from 'react-dom';
import { Tombol } from './komponen';
import { t } from '../terjemah';

interface Props {
  judul: string;
  children: ReactNode;
  labelLanjut: string;
  labelBatal?: string;
  saatLanjut: () => void;
  saatBatal: () => void;
  tahan?: boolean;
  /** Tantangan ketik: tombol lanjut baru aktif setelah kalimat ini diketik persis. Untuk aksi yang tidak bisa dibatalkan. */
  kataKunci?: string;
  /** Tombol lanjut nonaktif selama isian belum lengkap. */
  lanjutNonaktif?: boolean;
  /** Kalimat di atas tombol selama lanjut nonaktif, supaya tombol abu-abu tidak membisu (LAB-073). */
  alasanNonaktif?: string;
  /** Aksi merusak (hapus, reset): tombol lanjut merah. */
  bahaya?: boolean;
  /** Salah ketik tidak menonaktifkan tombol lanjut: tombol tetap aktif dan memunculkan pesan (aturan produk: tombol tidak pernah nonaktif). */
  tanpaNonaktif?: boolean;
}

export function DialogKonfirmasi({ judul, children, labelLanjut, labelBatal = 'Batal', saatLanjut, saatBatal, tahan, kataKunci, lanjutNonaktif, alasanNonaktif, bahaya, tanpaNonaktif }: Props) {
  useKembalikanFokus();
  const id = useId();
  const [ketikan, setKetikan] = useState('');
  const cocok = !kataKunci || ketikan.trim() === kataKunci;
  const [salahKetik, setSalahKetik] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  useEffect(() => { wadah.current?.querySelector<HTMLButtonElement>('[data-batal]')?.focus(); }, []);
  // Lewat portal ke body: dialog fixed di dalam leluhur ber-transform (kartu Kasusmu) terperangkap dan tertutup nav bawah (VIS-001).
  return createPortal(
    <div className="konfirmasi" role="alertdialog" aria-modal="true" aria-labelledby={`${id}-judul`} aria-describedby={`${id}-isi`}
      ref={wadah} onKeyDown={event => { if (event.key === 'Escape') saatBatal(); jebakTab(event); }}>
      <div className="konfirmasi-isi">
        <h2 id={`${id}-judul`}>{judul}</h2>
        <div id={`${id}-isi`} className="isi-konfirmasi">{children}</div>
        {kataKunci && (
          <label className="isian isian-kecil">
            <span>{t('umum.ketik')} <b>{kataKunci}</b> {t('hitung.untuk_melanjutkan')}</span>
            <input value={ketikan} onChange={event => { setKetikan(event.target.value); setSalahKetik(false); }} autoComplete="off" spellCheck={false} />
            {salahKetik && <small className="isian-salah" role="alert">{t('profil.ketik_persis', { kata: kataKunci })}</small>}
          </label>
        )}
        {lanjutNonaktif && alasanNonaktif && <p className="kecil redup" role="status">{alasanNonaktif}</p>}
        <div className="aksi-konfirmasi">
          <Tombol varian="secondary" data-batal onClick={saatBatal}>{labelBatal}</Tombol>
          {tahan ? <TombolTahan label={labelLanjut} saatSelesai={saatLanjut} />
            : <Tombol varian={bahaya ? 'danger' : 'primary'} disabled={tanpaNonaktif ? lanjutNonaktif : !cocok || lanjutNonaktif} onClick={() => (cocok ? saatLanjut() : setSalahKetik(true))}>{labelLanjut}</Tombol>}
        </div>
      </div>
    </div>,
    document.body,
  );
}

const DURASI_TAHAN = 1200;

/** Tombol tekan-tahan: aksi baru jalan setelah ditahan penuh; dilepas sebelum penuh = batal. */
export function TombolTahan({ label, saatSelesai }: { label: string; saatSelesai: () => void }) {
  const [menahan, setMenahan] = useState(false);
  const waktu = useRef<number>();
  const mulai = () => {
    setMenahan(true);
    waktu.current = window.setTimeout(() => { setMenahan(false); saatSelesai(); }, DURASI_TAHAN);
  };
  const lepas = () => { window.clearTimeout(waktu.current); setMenahan(false); };
  useEffect(() => () => window.clearTimeout(waktu.current), []);
  const tombolTahan = (event: React.KeyboardEvent) => event.key === ' ' || event.key === 'Enter';
  return (
    <button type="button" className={menahan ? 'aw-btn aw-btn-secondary tombol-tahan menahan' : 'aw-btn aw-btn-secondary tombol-tahan'}
      style={{ ['--durasi-tahan' as string]: `${DURASI_TAHAN}ms` }}
      onPointerDown={mulai} onPointerUp={lepas} onPointerLeave={lepas} onPointerCancel={lepas} onContextMenu={event => event.preventDefault()}
      onKeyDown={event => { if (tombolTahan(event) && !event.repeat) { event.preventDefault(); mulai(); } }}
      onKeyUp={event => { if (tombolTahan(event)) lepas(); }}>
      <span className="isi-tahan" aria-hidden="true" />
      <span className="label-tahan">{label}</span>
    </button>
  );
}
