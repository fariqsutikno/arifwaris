// Kotak "Punya nomor soal?" di hero (spec 2026-12-13 §2.6, §4): masker ketikan, validasi lokal (panjang, simbol, simbol cek),
// lalu terjemahan nomor → soal lewat bank. Pesan galat persis mockup; tanpa jaringan: "Butuh internet".

import { useId, useState, type FormEvent } from 'react';
import type { SoalHitung } from '@waris/content';
import { maskerNomor, periksaNomor, type GalatNomor } from '@waris/latihan';
import { cariSoal } from '../../bank/soalBank';
import { muatBankSoal } from '../../bank/klienBank';
import { t } from '../../terjemah';

const teksGalat = (galat: GalatNomor): string =>
  ({ kosong: t('latihan.nomor_kosong'), panjang: t('latihan.nomor_panjang'), simbol: t('latihan.nomor_simbol'), cek: t('latihan.nomor_tidak_ada') })[galat];
const PANJANG_TERTULIS = 7; // 6 simbol + 1 tanda hubung
const CONTOH_NOMOR = '4X2-9KZ';

interface Props { saatBuka: (soal: SoalHitung) => void; muatBank?: typeof muatBankSoal }

export function KotakNomorSoal({ saatBuka, muatBank = muatBankSoal }: Props) {
  const id = useId();
  const [isi, setIsi] = useState('');
  const [pesan, setPesan] = useState<string | null>(null);

  const kirim = async (kejadian: FormEvent) => {
    kejadian.preventDefault();
    const galat = periksaNomor(isi);
    if (galat) return setPesan(teksGalat(galat));
    try {
      const bank = await muatBank();
      if (!bank) return setPesan(t('latihan.nomor_butuh_internet'));
      const soalId = await bank.soalDariNomor(isi);
      const soal = soalId ? cariSoal(soalId) : undefined;
      if (!soal) return setPesan(t('latihan.nomor_tidak_ada'));
      setPesan(null);
      saatBuka(soal);
    } catch {
      setPesan(t('latihan.nomor_butuh_internet'));
    }
  };

  return (
    <form className="ls-nomor" onSubmit={kirim} noValidate>
      <label htmlFor={`${id}-isi`}>{t('latihan.nomor_label')}</label>
      <div className="ls-nomor-bar">
        <input id={`${id}-isi`} value={isi} placeholder={CONTOH_NOMOR} maxLength={PANJANG_TERTULIS} autoComplete="off" autoCapitalize="characters"
          spellCheck={false} aria-describedby={`${id}-pesan`} aria-invalid={pesan !== null}
          onChange={kejadian => { setIsi(maskerNomor(kejadian.target.value)); setPesan(null); }} />
        <button type="submit" className="ls-pil ls-pil-putih ls-pil-kecil">{t('latihan.nomor_buka')}</button>
      </div>
      <p className="ls-nomor-pesan" id={`${id}-pesan`} role="status">{pesan}</p>
    </form>
  );
}
