// Latihan: `#/latihan` = halaman Latihan baru (latihanSoal/HalamanLatihan); `#/latihan/kuis/<paket>` = satu sesi kuis.
// Alamat daftar kuis lama (`#/latihan/kuis`) sudah dialihkan ke Latihan oleh bacaRute.

import { type SoalHitung } from '@waris/content';
import type { Sesi } from '@waris/data';
import type { RepoAkun } from '../../akun/sinkron';
import type { Kasus } from '../../kasus';
import { HalamanLatihan } from '../latihanSoal/HalamanLatihan';
import { HalamanBab } from '../latihanSoal/HalamanBab';
import { HalamanUjian } from '../latihanSoal/HalamanUjian';
import { HalamanRiwayat } from '../latihanSoal/HalamanRiwayat';
import { SesiKuis, TinjauSesiKuis } from './KuisKonsep';

interface Props {
  layar?: 'utama' | 'riwayat' | 'bab' | 'kuis' | 'hasil-kuis' | 'ujian' | undefined;
  paket?: string | undefined;
  lanjut?: boolean | undefined;
  bab?: number | undefined;
  sesiId?: string | undefined;
  kasusSekarang: Kasus | null;
  sesi?: Sesi | null;
  repo?: RepoAkun | null;
  saatKerjakan: (soal: SoalHitung) => void;
}

export function Latihan({ layar, paket, lanjut, bab, sesiId, kasusSekarang, sesi, repo, saatKerjakan }: Props) {
  // Saat mengerjakan satu paket kuis, halaman fokus ke soal: tanpa hero Latihan.
  if (paket) return <SesiKuis key={paket} paket={paket} lanjut={lanjut ?? false} />;
  if (layar === 'hasil-kuis' && sesiId) return <TinjauSesiKuis key={sesiId} idSesi={sesiId} sesi={sesi} repo={repo} />;
  if (layar === 'ujian') return <HalamanUjian />;
  if (layar === 'riwayat') return <HalamanRiwayat key={bab ?? 0} bab={bab} kasusSekarang={kasusSekarang} sesi={sesi} repo={repo} saatKerjakan={saatKerjakan} />;
  if (layar === 'bab' && bab) return <HalamanBab key={bab} bab={bab} kasusSekarang={kasusSekarang} sesi={sesi} repo={repo} saatKerjakan={saatKerjakan} />;
  return <HalamanLatihan kasusSekarang={kasusSekarang} sesi={sesi} repo={repo} saatKerjakan={saatKerjakan} />;
}
