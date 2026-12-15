// Kerangka halaman hukum (Privasi, Syarat): hero gelap berisi Kembali, judul, versi; daftar isi berjangkar; tiap bagian satu panel.
// Teks dikirim pemanggil (lewat diksi); kerangka ini hanya menata.

import { useEffect } from 'react';
import { TAUTAN_BERANDA } from '../rute';
import { t } from '../terjemah';
import { Ikon } from './Ikon';

interface BagianHukum { id: string; judul: string; isi: string }
interface Props { awalan: string; judul: string; versi: string; bagian: BagianHukum[] }

export function HalamanHukum({ awalan, judul, versi, bagian }: Props) {
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);
  return (
    <main className="halaman-beranda halaman-materi halaman-hukum">
      <header className="hero-materi">
        <div className="baris-hero-materi">
          <a className="tombol-kembali" href={TAUTAN_BERANDA}><Ikon nama="kembali" ukuran={18} />{t('umum.kembali_2')}</a>
        </div>
        <p className="label-langkah">{versi}</p>
        <h1>{judul}</h1>
      </header>
      <div className="isi-hukum">
        <nav className="daftar-isi-hukum" aria-label={t('belajar.di_halaman_ini')}>
          <ol>{bagian.map(({ id, judul: judulBagian }) => <li key={id}><a href={`#${awalan}-${id}`} onClick={event => { event.preventDefault(); document.getElementById(`${awalan}-${id}`)?.scrollIntoView({ block: 'start' }); }}>{judulBagian}</a></li>)}</ol>
        </nav>
        {bagian.map(({ id, judul: judulBagian, isi }) => (
          <section key={id} className="panel-hukum tumpuk-rapat" aria-labelledby={`${awalan}-${id}`}>
            <h2 id={`${awalan}-${id}`}>{judulBagian}</h2>
            {isi.split('\n\n').map(paragraf => <p key={paragraf}>{paragraf}</p>)}
          </section>
        ))}
      </div>
    </main>
  );
}
