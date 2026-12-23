// Kartu "Lanjutkan" di hero Awal Lab: kasus terakhir yang berjalan. Tanpa kasus → tidak dirender (memulai ada di lembar
// Kasus baru). Kasus apa pun yang berjalan (bahkan baru memilih jenis kelamin) bisa dilanjutkan.

import type { Kasus } from '../../kasus';
import { ringkasKasus } from '../../riwayat';
import { panah, t } from '../../terjemah';

interface Props { kasusTerakhir: Kasus | null; saatLanjut: () => void }

export function HeroLab({ kasusTerakhir, saatLanjut }: Props) {
  if (!kasusTerakhir) return null;
  const { judul, keterangan } = ringkasKasus(kasusTerakhir);
  return (
    <button type="button" className="lab-lanjut" onClick={saatLanjut}>
      <span className="lab-lanjut-teks">
        <small>{t('hitung.lab_lanjutkan')}</small>
        <b>{judul}</b>
        <small>{keterangan}</small>
      </span>
      <span className="lab-bulat" aria-hidden="true">{panah()}</span>
    </button>
  );
}
