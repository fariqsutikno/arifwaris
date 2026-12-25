// Hero kepala halaman utama tiap menu (FAQ, Glosarium, Tanya jawab, percakapan AMIN): pita teal selebar layar, kepala menyatu di atasnya
// (body.layar-beranda), Kembali dan Bagikan di dalam hero, lalu judul dan satu kalimat dengan ikon menu di kanan (GAY-006, GAY-007).

import { useEffect } from 'react';
import { bacaRute, tautanInduk } from '../rute';
import { Bagikan } from './Bagikan';
import { Ikon, type NamaIkon } from './Ikon';
import { judulBagikan } from './KepalaHalaman';
import { TombolKembali } from './TombolKembali';

export function HeroMini({ judul, keterangan, ikon }: { judul: string; keterangan: string; ikon: NamaIkon }) {
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);
  const rute = bacaRute(window.location.hash);
  const judulTautan = judulBagikan(rute);
  return (
    <header className="hero-materi hero-mini">
      <div className="baris-hero-materi">
        <TombolKembali href={tautanInduk(rute)} keAsal />
        {judulTautan && <Bagikan judul={judulTautan} tautan={window.location.hash} />}
      </div>
      <div className="isi-hero-mini">
        <div className="tumpuk-rapat">
          <h1>{judul}</h1>
          <p className="lead">{keterangan}</p>
        </div>
        <Ikon nama={ikon} ukuran={56} />
      </div>
    </header>
  );
}
