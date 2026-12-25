// Kamus narasi explain dari diksi terbit (snapshot/cache yang sama dengan t()).
import type { GrafKeluarga, IdOrang } from '@waris/engine';
import { sebutanHubungan } from '../format';
import type { Kamus } from '@waris/explain';
import { cariDiksi } from './sumber';

export const kamusNarasi: Kamus = kunci => cariDiksi(kunci);

/** Kamus + sebutan orang yang sama dengan isian, huruf kecil karena dipakai di tengah kalimat. */
export const opsiNarasi = (graf: GrafKeluarga) => ({
  kamus: kamusNarasi,
  sebutanOrang: (id: IdOrang, idMayit: IdOrang) => {
    const sebutan = sebutanHubungan(graf, idMayit, id);
    return sebutan.charAt(0).toLowerCase() + sebutan.slice(1);
  },
});
