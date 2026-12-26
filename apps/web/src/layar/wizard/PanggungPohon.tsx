// Panggung gelap di samping pertanyaan wizard: pohon keluarga susunan sekarang, lalu ringkasan kasus.
// Kasus nyata memakai pohon isian (hanya-baca di luar langkah Keluarga); latihan memakai pohon yang bisa ditambah dari
// pewaris, dan di langkah lain pohon ringkas. Keduanya baru muncul setelah ada kerabat.

import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { IdOrang } from '@waris/engine';
import type { Kasus } from '../../kasus';
import { PohonLayarPenuh } from '../../hasil/PohonLayarPenuh';
import { t } from '../../terjemah';
import { PohonIsian } from '../keluarga/PohonIsian';
import { PohonSusunan } from '../lab/PohonSusunan';
import { PohonKeluarga } from './PohonKeluarga';
import { RingkasanSamping } from './RingkasanSamping';

/** Pohon lengkap di layar penuh memuat semua saudara satu baris (tanpa dibungkus) supaya garisnya tidak bersilangan. */
const MAKS_PER_BARIS_LENGKAP = 8;

interface Props {
  kasus: Kasus | null; ubah?: (f: (k: Kasus) => Kasus) => void; maksPerBaris?: number;
  /** Langkah Keluarga kasus nyata: menekan kotak orang membuka pertanyaannya. */
  saatPilihOrang?: (id: IdOrang) => void;
  /** Almarhum yang kartunya terbuka; pohon mengikuti hartanya. */
  sedangDiisi?: IdOrang | undefined;
}

export function PanggungPohon({ kasus, ubah, maksPerBaris, saatPilihOrang, sedangDiisi }: Props) {
  const [lengkap, setLengkap] = useState(false);
  const adaKerabat = !!kasus && Object.keys(kasus.graf.orang).length > 1;
  const nyata = kasus?.jenisKasus === 'nyata';
  const ringkasSaudara = { saatBuka: () => setLengkap(true) };
  return (
    <>
      {kasus && saatPilihOrang && <PohonIsian kasus={kasus} sedangDiisi={sedangDiisi ?? kasus.graf.idPewaris} saatPilih={saatPilihOrang} />}
      {kasus && ubah && !saatPilihOrang && <>
        <PohonKeluarga kasus={kasus} ubah={ubah} {...(maksPerBaris ? { maksPerBaris } : {})} />
        <p className="petunjuk-panggung">{t('hitung.petunjuk_kerabat_lain')}</p>
      </>}
      {kasus && !ubah && !saatPilihOrang && nyata && <PohonIsian kasus={kasus} sedangDiisi={kasus.graf.idPewaris} />}
      {kasus && !ubah && !saatPilihOrang && !nyata && adaKerabat && (
        <div className="panggung-pohon pohon-samping">
          <PohonSusunan kasus={kasus} skalaMaks={1} ringkasSaudara={ringkasSaudara} {...(maksPerBaris ? { maksPerBaris } : {})} />
          <button type="button" className="tautan-teks tautan-pohon-lengkap" onClick={ringkasSaudara.saatBuka}>{t('hitung.kanvas.pohon_lengkap')}</button>
        </div>
      )}
      <RingkasanSamping kasus={kasus} />
      {/* Portal ke body: bar bawah dan dok wizard punya konteks tumpukan sendiri dan akan menutupi dialog bila ikut di dalamnya. */}
      {kasus && lengkap && createPortal(<PohonLayarPenuh pohon={<PohonSusunan kasus={kasus} skalaMaks={1} maksPerBaris={MAKS_PER_BARIS_LENGKAP} tanpaPratinjau />} saatTutup={() => setLengkap(false)} bisaKetukOrang={false} />, document.body)}
    </>
  );
}
