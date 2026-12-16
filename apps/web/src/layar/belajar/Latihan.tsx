// Latihan: `#/latihan` = halaman Latihan baru (latihanSoal/HalamanLatihan); `#/latihan/kuis/<paket>` = satu sesi kuis.
// Alamat daftar kuis lama (`#/latihan/kuis`) sudah dialihkan ke Latihan oleh bacaRute.

import { type SoalHitung } from '@waris/content';
import type { Sesi } from '@waris/data';
import type { RepoAkun } from '../../akun/sinkron';
import type { Kasus } from '../../kasus';
import { HalamanLatihan } from '../latihanSoal/HalamanLatihan';
import { SesiKuis } from './KuisKonsep';

interface Props {
  paket?: string | undefined;
  lanjut?: boolean | undefined;
  kasusSekarang: Kasus | null;
  sesi?: Sesi | null;
  repo?: RepoAkun | null;
  saatKerjakan: (soal: SoalHitung) => void;
}

export function Latihan({ paket, lanjut, kasusSekarang, sesi, repo, saatKerjakan }: Props) {
  // Saat mengerjakan satu paket kuis, halaman fokus ke soal: tanpa hero Latihan.
  if (paket) return <SesiKuis key={paket} paket={paket} lanjut={lanjut ?? false} />;
  return <HalamanLatihan kasusSekarang={kasusSekarang} sesi={sesi} repo={repo} saatKerjakan={saatKerjakan} />;
}
