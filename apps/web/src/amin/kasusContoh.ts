// Contoh berangka dari AMIN → kasus baru di Lab ("Buka di Lab"). Memakai pembuat kasus susunan cepat (satu sumber:
// pintu 'baru', kelompok lain dijawab tidak ada); harta dikosongkan, diisi pengguna lewat "Ubah harta" di Hasil.

import type { KunciAhliWaris, Ruleset } from '@waris/engine';
import type { MadzhabKartu, TabelContoh } from '@waris/data';
import type { Kasus } from '../kasus';
import { kasusDariSusunan } from '../lab';

const RULESET: Record<MadzhabKartu, Ruleset> = { SYF: 'syafii', HNB: 'hanbali', HNF: 'hanafi', MLK: 'maliki' };

export function kasusDariContoh(contoh: TabelContoh): Kasus {
  const ahliWaris = contoh.ahliWaris.flatMap(({ kunci, jumlah }) => Array.from({ length: jumlah }, () => kunci as KunciAhliWaris));
  return { ...kasusDariSusunan({ pewaris: contoh.pewaris, ahliWaris }), madzhab: RULESET[contoh.madzhab] };
}
