// Contoh berangka dari AMIN → kasus baru di Lab ("Buka di Lab"). Pembantu yang sama dengan soal kasus materi
// (tambahAhliWaris); harta dikosongkan, diisi pengguna lewat "Ubah harta" di Hasil.

import type { KunciAhliWaris, Ruleset } from '@waris/engine';
import type { MadzhabKartu, TabelContoh } from '@waris/data';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru, type Kasus } from '../kasus';

const RULESET: Record<MadzhabKartu, Ruleset> = { SYF: 'syafii', HNB: 'hanbali', HNF: 'hanafi', MLK: 'maliki' };

export function kasusDariContoh(contoh: TabelContoh): Kasus {
  const dasar = kasusBaru(contoh.pewaris);
  const graf = contoh.ahliWaris.reduce((grafIni, { kunci, jumlah }) =>
    Array.from({ length: jumlah }).reduce<typeof grafIni>(ini => tambahAhliWaris(ini, dasar.graf.idPewaris, kunci as KunciAhliWaris), grafIni), dasar.graf);
  return { ...dasar, graf, madzhab: RULESET[contoh.madzhab] };
}
