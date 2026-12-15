// Simpan kasus sebagai file JSON di perangkat pengguna.

import { keJson, type Kasus } from './kasus';

const CABUT_ALAMAT_MS = 1000;

export function unduhKasus(kasus: Kasus): void {
  const tautan = document.createElement('a');
  tautan.href = URL.createObjectURL(new Blob([keJson(kasus)], { type: 'application/json' }));
  tautan.download = 'kasus-waris.json';
  tautan.click();
  // HSL-127: dicabut sinkron, sebagian peramban membatalkan unduhan berkas besar.
  const alamat = tautan.href;
  setTimeout(() => URL.revokeObjectURL(alamat), CABUT_ALAMAT_MS);
}
