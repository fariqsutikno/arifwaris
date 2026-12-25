// Kerangka halaman hukum (Privasi, Syarat): hero gelap berisi Kembali, judul, versi; daftar isi berjangkar; tiap bagian satu panel.
// Teks dikirim pemanggil (lewat diksi); kerangka ini hanya menata.

import { useEffect } from 'react';
import { TAUTAN_BERANDA } from '../rute';
import { t } from '../terjemah';
import { TombolKembali } from './TombolKembali';

interface BagianHukum { id: string; judul: string; isi: string }
interface Props { awalan: string; judul: string; versi: string; bagian: BagianHukum[]; intinya?: { judul: string; butir: string[] } }

export function HalamanHukum({ awalan, judul, versi, bagian, intinya }: Props) {
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);
  return (
    <main className="halaman-beranda halaman-materi halaman-hukum">
      <header className="hero-materi">
        <div className="baris-hero-materi">
          <TombolKembali href={TAUTAN_BERANDA} keAsal />
        </div>
        <p className="label-langkah">{versi}</p>
        <h1>{judul}</h1>
      </header>
      <div className="isi-hukum">
        {intinya && (
          <section className="panel-hukum tumpuk-rapat" aria-labelledby={`${awalan}-intinya`}>
            <h2 id={`${awalan}-intinya`}>{intinya.judul}</h2>
            <ul>{intinya.butir.map(butir => <li key={butir}>{butir}</li>)}</ul>
          </section>
        )}
        <nav className="daftar-isi-hukum" aria-label={t('belajar.di_halaman_ini')}>
          <ol>{bagian.map(({ id, judul: judulBagian }) => <li key={id}><button type="button" onClick={() => document.getElementById(`${awalan}-${id}`)?.scrollIntoView({ block: 'start' })}>{judulBagian}</button></li>)}</ol>
        </nav>
        {bagian.map(({ id, judul: judulBagian, isi }) => (
          <section key={id} className="panel-hukum tumpuk-rapat" aria-labelledby={`${awalan}-${id}`}>
            <h2 id={`${awalan}-${id}`}>{judulBagian}</h2>
            {isi.split('\n\n').map(paragraf => <p key={paragraf}>{denganTautan(paragraf)}</p>)}
          </section>
        ))}
      </div>
    </main>
  );
}

// Alamat https:// di dalam teks diksi (mis. kebijakan penyedia AI) dijadikan tautan; tanda baca penutup tidak ikut.
function denganTautan(teks: string) {
  return teks.split(/(https:\/\/[^\s)]+[^\s).,;])/).map((potong, indeks) =>
    indeks % 2 ? <a key={potong} href={potong} target="_blank" rel="noopener noreferrer">{potong}</a> : potong);
}
