// Menggeser urutan wafat di Periksa (spec kanvas 9.1). Menerima Kasus; menyerahkan Kasus dengan urutan baru, atau tahu bahwa
// urutannya sudah ditentukan tahun wafat.

import type { IdOrang } from '@waris/engine';
import type { Kasus } from './kasus';
import { bandingTanggal } from './silsilah';
import { posisiWafat, wakilKejadian } from './urutan';

/** Urutan a dan b ditentukan oleh tahun wafat keduanya (spec kanvas 9.1): tidak perlu ditanya dan tidak bisa digeser. */
export const urutanDariTahun = (kasus: Kasus, a: IdOrang, b: IdOrang): boolean =>
  bandingTanggal(kasus.waktu?.[a]?.wafat, kasus.waktu?.[b]?.wafat) !== null;

/** Tukar kejadian yang memuat orang itu dengan tetangganya di urutan wafat. Ditolak bila keduanya bertahun: tahun menentukan urutan. */
export function geserUrutan(kasus: Kasus, idOrang: IdOrang, arah: -1 | 1): Kasus {
  const i = posisiWafat(kasus.urutanWafat, idOrang), j = i + arah;
  if (i < 0 || j < 0 || j >= kasus.urutanWafat.length) return kasus;
  if (urutanDariTahun(kasus, idOrang, wakilKejadian(kasus.urutanWafat[j]!))) return kasus;
  const urutanWafat = [...kasus.urutanWafat];
  [urutanWafat[i], urutanWafat[j]] = [urutanWafat[j]!, urutanWafat[i]!];
  return catatBersebelahan({ ...kasus, urutanWafat }, Math.min(i, j));
}

/** Pasangan yang jadi bersebelahan sesudah digeser sudah dilihat pengguna di linimasa; tanpa dicatat, ditanyakan lagi di isian. */
function catatBersebelahan(kasus: Kasus, atas: number): Kasus {
  const jawaban = [atas - 1, atas, atas + 1].flatMap((i): Array<[string, string]> => {
    const [dulu, kemudian] = [kasus.urutanWafat[i], kasus.urutanWafat[i + 1]];
    return typeof dulu === 'string' && typeof kemudian === 'string' ? [[`urutan:${[dulu, kemudian].sort().join(':')}`, dulu]] : [];
  });
  return { ...kasus, jawaban: { ...kasus.jawaban, ...Object.fromEntries(jawaban) } };
}
