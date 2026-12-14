// Tombol yang membuka sebuah kasus (contoh materi, soal latihan) di kalkulator. Bila kalkulator sedang memuat
// kasus lain, tanya dulu supaya kasus itu tidak tertimpa diam-diam (sama seperti "Ulangi dari awal").

import { useState, type ReactNode } from 'react';
import type { Kasus } from '../../kasus';
import { Tombol } from '../../ui/komponen';
import { KonfirmasiKasusBaru } from '../KonfirmasiKasusBaru';

interface Props {
  kasusSekarang: Kasus | null;
  saatBuka: () => void;
  varian?: 'primary' | 'secondary' | 'ghost';
  kelas?: string;
  /** Nama aksesibel bila teks tombol saja ambigu di antara banyak kartu ("Buka" berulang) [LAB-011]. */
  namaAksesibel?: string;
  children: ReactNode;
}

export function TombolBukaKasus({ kasusSekarang, saatBuka, varian = 'secondary', kelas, namaAksesibel, children }: Props) {
  const [sedangKonfirmasi, setSedangKonfirmasi] = useState(false);
  return (
    <>
      <Tombol varian={varian} kecil className={kelas} aria-label={namaAksesibel} onClick={() => (kasusSekarang ? setSedangKonfirmasi(true) : saatBuka())}>{children}</Tombol>
      {sedangKonfirmasi && kasusSekarang && (
        <KonfirmasiKasusBaru kasus={kasusSekarang} judul="Buka kasus ini?" labelLanjut="Buka" saatBatal={() => setSedangKonfirmasi(false)}
          saatLanjut={() => { setSedangKonfirmasi(false); saatBuka(); }} />
      )}
    </>
  );
}
