import { t } from '../terjemah';

/** Lima keadaan kotak di pohon kaca; gaya tiap swatch sama dengan kotaknya (komponen.css, blok "pohon kaca") (HSL-140). */
export function Legenda() {
  return (
    <div className="legenda" aria-label={t('hitung.keterangan_pohon')}>
      <span><i className="kotak almarhum" />{t('hitung.legenda_pewaris')}</span>
      <span><i className="kotak meninggal" />{t('hitung.legenda_wafat')}</span>
      <span><i className="kotak menerima" />{t('hitung.legenda_menerima')}</span>
      <span><i className="kotak terhalang" />{t('hitung.legenda_terhalang')}</span>
      <span><i className="kotak putus" />{t('hitung.legenda_tidak_mewarisi')}</span>
    </div>
  );
}
