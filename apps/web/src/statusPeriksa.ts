// Status bar bawah langkah Periksa nyata (spec kanvas 7.1, keputusan P1). Menerima Kasus; menyerahkan aksi utama yang
// berlaku dan kalimat statusnya, menurut urutan prioritas: Keluarga belum lengkap, orang belum tahu (dipastikan dulu), kemungkinan, siap.

import type { IdOrang } from '@waris/engine';
import { orangBelumPasti } from '@waris/latihan';
import { bisaDihitungDenganKemungkinan, daftarBelumPasti } from './belumPasti';
import type { Kasus } from './kasus';
import { namaSingkat } from './keadaanOrang';
import { penahanKeluarga } from './layar/wizard/validasi';
import { t } from './terjemah';

export type AksiPeriksa =
  | { jenis: 'keluarga'; idTanya: string }
  | { jenis: 'pastikan'; orang: IdOrang }
  | { jenis: 'kemungkinan' }
  | { jenis: 'hitung' };

export interface StatusPeriksa { aksi: AksiPeriksa; status: string | null }

const MAKS_NAMA_DI_STATUS = 3;

export function statusPeriksa(kasus: Kasus): StatusPeriksa {
  const pertama = penahanKeluarga(kasus);
  if (pertama) return { aksi: { jenis: 'keluarga', idTanya: pertama.id }, status: t('hitung.periksa.keluarga_belum_lengkap', { bagian: pertama.pendek }) };
  if (!bisaDihitungDenganKemungkinan(kasus)) {
    const orang = daftarBelumPasti(kasus).map(hal => hal.orang);
    // Lebih dari itu bar bawah jadi terlalu panjang; namanya sudah tertulis di daftar "Belum dipastikan".
    const status = orang.length > MAKS_NAMA_DI_STATUS ? t('hitung.periksa.n_orang_belum_dipastikan', { n: orang.length })
      : t('hitung.periksa.belum_dipastikan_hidup', { daftar: orang.map(id => namaSingkat(kasus, id)).join(', ') });
    return { aksi: { jenis: 'pastikan', orang: orang[0]! }, status };
  }
  const kemungkinan = orangBelumPasti(kasus);
  if (kemungkinan.length > 0) return { aksi: { jenis: 'kemungkinan' }, status: t('hitung.periksa.n_belum', { jumlah: kemungkinan.length }) };
  return { aksi: { jenis: 'hitung' }, status: null };
}
