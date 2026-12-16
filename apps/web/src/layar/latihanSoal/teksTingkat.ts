// Nama dan arti tingkat bab serta tingkat soal; kunci diksi ditulis literal (cek cakupan diksi tidak menerima kunci dinamis).

import type { Tingkat } from '@waris/content';
import { t } from '../../terjemah';

export const namaTingkatBab = (tingkat: number): string =>
  [t('latihan.tingkat_bab_0'), t('latihan.tingkat_bab_1'), t('latihan.tingkat_bab_2'), t('latihan.tingkat_bab_3'), t('latihan.tingkat_bab_4')][tingkat] ?? '';

export const artiTingkatBab = (tingkat: number): string =>
  ['', t('latihan.arti_bab_1'), t('latihan.arti_bab_2'), t('latihan.arti_bab_3'), t('latihan.arti_bab_4')][tingkat] ?? '';

export const namaTingkatSoal = (tingkat: Tingkat): string =>
  ({ dasar: t('latihan.dlg_tingkat_dasar'), menengah: t('latihan.dlg_tingkat_menengah'), sulit: t('latihan.dlg_tingkat_sulit') })[tingkat];

export const namaUtamakan = (utamakan: 'campur' | 'baru' | 'salah'): string =>
  ({ campur: t('latihan.dlg_campur'), baru: t('latihan.dlg_baru'), salah: t('latihan.dlg_salah') })[utamakan];
