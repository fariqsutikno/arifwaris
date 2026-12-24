// Mode "Sembunyikan nominal": narasi linimasa disusun di packages/explain sebagai teks jadi berisi "Rp 120.000.000".
// Sebelum diputar (teks, sinema, takarir, suara), rupiah di semua kalimat diganti kata netral, supaya tak terbaca maupun terucap.

import type { BarisPenjelasan, Linimasa, Potongan } from '@waris/explain';
import { t } from '../terjemah';

const RUPIAH = /Rp\s?\d[\d.]*/g;

const tutupPotongan = (daftar: Potongan[], pengganti: string): Potongan[] => daftar.map(potongan => ({ ...potongan, teks: potongan.teks.replace(RUPIAH, pengganti) }));

const tutupBaris = (baris: BarisPenjelasan, pengganti: string): BarisPenjelasan => ({
  ...baris,
  daftarPotongan: tutupPotongan(baris.daftarPotongan, pengganti),
  ...(baris.papan && { papan: tutupPotongan(baris.papan, pengganti) }),
  ...(baris.hitungan && { hitungan: { label: tutupPotongan(baris.hitungan.label, pengganti), isi: tutupPotongan(baris.hitungan.isi, pengganti) } }),
});

export function tutupRupiah(linimasa: Linimasa): Linimasa {
  const pengganti = t('hitung.nominal_dalam_narasi_disembunyikan');
  return {
    ...linimasa,
    tahap: linimasa.tahap.map(tahap => ({
      ...tahap,
      langkah: tahap.langkah.map(langkah => ({
        ...langkah,
        narasi: tutupBaris(langkah.narasi, pengganti),
        papan: tutupBaris(langkah.papan, pengganti),
        ...(langkah.hitungan && { hitungan: tutupBaris({ daftarPotongan: [], refs: [], hitungan: langkah.hitungan }, pengganti).hitungan! }),
      })),
    })),
  };
}
