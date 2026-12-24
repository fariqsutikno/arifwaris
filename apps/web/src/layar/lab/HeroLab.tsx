// Panel kaca di hero Awal Lab: pohon kasus terakhir dan satu aksi, Lanjutkan. Tanpa kasus → tidak dirender (memulai ada di
// Kasus baru). Kasus apa pun yang berjalan (bahkan baru memilih jenis kelamin) bisa dilanjutkan; pohon muncul begitu ada kerabat.

import type { Kasus } from '../../kasus';
import { ringkasKasus } from '../../riwayat';
import { panah, t } from '../../terjemah';
import { PohonSusunan } from './PohonSusunan';

const SKALA_HERO = 1;

interface Props { kasusTerakhir: Kasus | null; saatLanjut: () => void }

export function HeroLab({ kasusTerakhir, saatLanjut }: Props) {
  if (!kasusTerakhir) return null;
  const { judul, keterangan } = ringkasKasus(kasusTerakhir);
  const adaKerabat = Object.keys(kasusTerakhir.graf.orang).length > 1;
  return (
    <div className="lab-panel">
      {adaKerabat && <div aria-hidden="true"><PohonSusunan kasus={kasusTerakhir} skalaMaks={SKALA_HERO} /></div>}
      <button type="button" className="lab-lanjut" onClick={saatLanjut}>
        <span className="lab-lanjut-teks">
          <small>{t('hitung.lab_lanjutkan')}</small>
          <b>{judul}</b>
          <small>{keterangan}</small>
        </span>
        <span className="lab-bulat" aria-hidden="true">{panah()}</span>
      </button>
    </div>
  );
}
