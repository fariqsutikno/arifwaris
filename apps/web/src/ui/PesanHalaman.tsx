// Pesan satu halaman penuh (tidak ditemukan, tak berhak, terputus): kartu dengan ikon, judul, keterangan, lalu satu aksi utama berupa pil.
// Aksi sekunder dititipkan lewat `aksi` sebagai tautan teks, sesuai aturan satu tombol utama per kartu (GAY-029).

import type { ReactNode } from 'react';
import { Ikon } from './Ikon';

export function PesanHalaman({ judul, isi, aksi }: { judul: string; isi?: string | undefined; aksi: ReactNode }) {
  return (
    <main className="halaman tumpuk">
      <section className="kartu tumpuk-rapat pesan-halaman">
        <Ikon nama="info" ukuran={28} />
        <h1 className="judul-langkah">{judul}</h1>
        {isi && <p role="alert">{isi}</p>}
        {aksi}
      </section>
    </main>
  );
}
