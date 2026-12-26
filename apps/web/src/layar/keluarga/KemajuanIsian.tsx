// Isi status bar bawah: satu baris untuk almarhum yang sedang diisi, dengan garis tipis. `pesan` menggantikan hitungannya.

import type { Kasus } from '../../kasus';
import type { Kartu } from '../../isian/pertanyaan';
import { kapital, sebutan } from '../../isian/sebutan';
import { t } from '../../terjemah';

export function KemajuanIsian({ kasus, kartu, pesan }: { kasus: Kasus; kartu: Kartu; pesan: string | null }) {
  // Yang tidak wajib tidak ikut dihitung.
  const wajib = kartu.daftar.filter(p => p.id !== 'kamu');
  const terjawab = wajib.filter(p => p.kurang === null).length;
  return (
    <span className="kemajuan">
      <span>{pesan ?? <>{kapital(sebutan(kasus, kartu.milik))}<b>{t('hitung.isian.bar.dari', { terjawab, total: wajib.length })}</b></>}</span>
      <span className="garis" aria-hidden="true"><i style={{ width: `${(terjawab / wajib.length) * 100}%` }} /></span>
    </span>
  );
}
