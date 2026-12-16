// Papan Sinema/Teks: istilah yang tidak punya arti di kalimat papannya diberi klausa "(artinya …)" pada kemunculan
// pertamanya saja (HSL-047). Arti dari kolom "Arti awam" KB bab 15, lewat diksi `narasi.umum.istilah_arti.*`.
// Hanya papan: narasi lengkapnya sudah menerangkan arti di dalam kalimat. Istilah tashih dan tawafuq ikut (HSL-105):
// tiap istilah baru muncul di langkah sendiri dan diberi arti kolom Makna glosarium KB 15, jadi satu istilah per langkah.

import type { Tahap } from './linimasa.js';
import { teksKamus, type Penyusun, type Potongan } from './segments.js';
import type { IdIstilah } from './terms.js';

const ISTILAH_BERARTI: readonly IdIstilah[] = ['tashih', 'tawafuq', 'kalalah', 'hajb-nuqshan', 'muashshib', 'ruus', 'tabayun', 'tadakhul', 'jam-min-al-ikhwah'];

export function jelaskanIstilahPertama(daftarTahap: Tahap[], penyusun: Penyusun): Tahap[] {
  const sudah = new Set<IdIstilah>();
  const klausa = (id: IdIstilah): Potongan =>
    ({ jenis: 'teks', teks: teksKamus(penyusun, 'narasi.umum.istilah_arti.klausa', { arti: teksKamus(penyusun, `narasi.umum.istilah_arti.${id.replaceAll('-', '_')}`) }) });
  return daftarTahap.map(tahap => ({
    ...tahap,
    langkah: tahap.langkah.map(langkah => {
      // papan = narasi (baris tanpa papan khusus) berarti kalimat penuh yang sudah menerangkan artinya.
      if (langkah.papan === langkah.narasi) return langkah;
      let adaArtiDiLangkahIni = false;   // istilah kedua di langkah yang sama menunggu kemunculan berikutnya
      const daftarPotongan = langkah.papan.daftarPotongan.flatMap(potongan => {
        if (potongan.jenis !== 'istilah' || !ISTILAH_BERARTI.includes(potongan.istilah) || sudah.has(potongan.istilah) || adaArtiDiLangkahIni) return [potongan];
        sudah.add(potongan.istilah);
        adaArtiDiLangkahIni = true;
        return [potongan, klausa(potongan.istilah)];
      });
      return { ...langkah, papan: { ...langkah.papan, daftarPotongan } };
    }),
  }));
}
