// Tahap 0 — Tirkah [R01-1]: harta yang dibagi = tirkah − tajhiz − hutang − wasiat (maks. 1/3).
// Urutan potongan itu wajib. Hutang ≥ tirkah → tidak ada yang dibagi (bab 1.5).
// Hak yang terkait 'ain tirkah belum ada di input (bab 1.4 no. 1).

import type { Uang } from '@waris/math';
import type { InputTirkah, LangkahJejak } from '../types.js';

const minimalNol = (x: Uang): Uang => (x < 0n ? 0n : x);
const lebihKecil = (a: Uang, b: Uang): Uang => (a < b ? a : b);

export interface PotonganTirkah {
  tajhizTerbayar: Uang; tajhizTakTertutup: Uang; hutangTerbayar: Uang; hutangTakTertutup: Uang;
  sisaSetelahHutang: Uang; wasiatTerbayar: Uang; ijazahKelebihan: Uang; wasiatTakTerpenuhi: Uang; bersih: Uang;
}

/** Satu sumber potongan [R01-1][R01-6]: tajhiz → hutang → wasiat → waris, tiap pos dipotong dari sisa sebelumnya dan tak pernah melebihi sisa itu. */
export function potongTirkah(tirkah: InputTirkah): PotonganTirkah {
  const tajhizTerbayar = lebihKecil(tirkah.tajhiz, minimalNol(tirkah.kotor));
  const sisaSetelahTajhiz = minimalNol(tirkah.kotor - tajhizTerbayar);
  const hutangTerbayar = lebihKecil(tirkah.hutang, sisaSetelahTajhiz);
  const sisaSetelahHutang = sisaSetelahTajhiz - hutangTerbayar;
  // [R01-4] wasiat maksimal 1/3 sisa setelah hutang; dibulatkan ke bawah ke rupiah [KH].
  const batasSepertiga = sisaSetelahHutang / 3n;
  const wasiatTerbayar = lebihKecil(tirkah.wasiat, batasSepertiga);
  // [R01-7][R01-9][K01-1] ijazah hanya bisa melampaui 1/3 sampai sisa setelah hutang, tidak lebih; mekanismenya tidak dihitung.
  const ijazahKelebihan = lebihKecil(tirkah.wasiat, sisaSetelahHutang) - wasiatTerbayar;
  return {
    tajhizTerbayar, tajhizTakTertutup: tirkah.tajhiz - tajhizTerbayar,
    hutangTerbayar, hutangTakTertutup: tirkah.hutang - hutangTerbayar,
    sisaSetelahHutang, wasiatTerbayar, ijazahKelebihan,
    wasiatTakTerpenuhi: minimalNol(tirkah.wasiat - sisaSetelahHutang),
    bersih: sisaSetelahHutang - wasiatTerbayar,
  };
}

export function hitungTirkah(tirkah: InputTirkah): { bersih: Uang; jejak: Extract<LangkahJejak, { jenis: 'TIRKAH' }> } {
  const potongan = potongTirkah(tirkah);
  return {
    bersih: potongan.bersih,
    jejak: {
      tahap: 'tirkah', refs: ['R01-1', 'R01-4'], jenis: 'TIRKAH',
      kotor: tirkah.kotor, tajhiz: tirkah.tajhiz, hutang: tirkah.hutang,
      wasiatDiminta: tirkah.wasiat, wasiatBatas: potongan.sisaSetelahHutang / 3n, wasiatDipakai: potongan.wasiatTerbayar,
      wasiatButuhIjazah: potongan.ijazahKelebihan, bersih: potongan.bersih,
      tajhizTerbayar: potongan.tajhizTerbayar, tajhizTakTertutup: potongan.tajhizTakTertutup,
      hutangTerbayar: potongan.hutangTerbayar, hutangTakTertutup: potongan.hutangTakTertutup,
      sisaSetelahHutang: potongan.sisaSetelahHutang, wasiatTakTerpenuhi: potongan.wasiatTakTerpenuhi,
    },
  };
}
