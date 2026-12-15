// Dialog "Pilih madzhab" di layar Hasil: empat pilihan radio; Pakai mengirim pilihan, Batal menutup tanpa mengubah.
// Syafi'i = bawaan; tiga lainnya mayoritas sudah primer, sisanya nukilan Lahim/Ithraa; tiap titik menyebut sumbernya di hasil.

import { useId, useState } from 'react';
import { jebakTab, useKembalikanFokus } from '../ui/fokus';
import type { Ruleset } from '@waris/engine';
import { Tombol } from '../ui/komponen';
import { t } from '../terjemah';

const DAFTAR_MADZHAB: Ruleset[] = ['syafii', 'hanbali', 'hanafi', 'maliki'];

// Kunci diksi harus literal (dicek tes diksi), jadi tiap madzhab dipetakan eksplisit.
export const namaMadzhab = (ruleset: Ruleset): string =>
  ({ syafii: t('hitung.madzhab_syafii'), hanbali: t('hitung.madzhab_hanbali'), hanafi: t('hitung.madzhab_hanafi'), maliki: t('hitung.madzhab_maliki') })[ruleset];

interface Props { awal: Ruleset; saatPakai: (ruleset: Ruleset) => void; saatBatal: () => void }

export function DialogMadzhab({ awal, saatPakai, saatBatal }: Props) {
  useKembalikanFokus(saatBatal);
  const id = useId();
  const [pilihan, setPilihan] = useState<Ruleset>(awal);
  return (
    <div className="konfirmasi" role="dialog" aria-modal="true" aria-labelledby={`${id}-judul`}
      onKeyDown={event => { if (event.key === 'Escape') saatBatal(); jebakTab(event); }}>
      <form className="konfirmasi-isi" onSubmit={event => { event.preventDefault(); saatPakai(pilihan); }}>
        <h2 id={`${id}-judul`}>{t('hitung.pilih_madzhab')}</h2>
        {DAFTAR_MADZHAB.map(ruleset => (
          <label key={ruleset} className="pilihan-madzhab">
            <input type="radio" autoFocus={ruleset === awal} aria-label={namaMadzhab(ruleset)} name={`${id}-madzhab`} checked={pilihan === ruleset} onChange={() => setPilihan(ruleset)} />
            <span><b>{namaMadzhab(ruleset)}</b>
              {ruleset === 'syafii' && <small>{t('hitung.madzhab_bawaan')}</small>}</span>
          </label>
        ))}
        <p className="sub-kartu">{t('hitung.madzhab_sumber_per_titik_semua')}</p>
        <div className="aksi-konfirmasi">
          <Tombol type="button" varian="secondary" onClick={saatBatal}>{t('umum.batal')}</Tombol>
          <Tombol type="submit">{t('hitung.madzhab_pakai')}</Tombol>
        </div>
      </form>
    </div>
  );
}
