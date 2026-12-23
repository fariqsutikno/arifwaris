// Ringkasan apa yang terlihat orang lain bila profil dijadikan publik + kotak persetujuan (P7). Dipakai Bagikan dan Edit profil.
// Hanya ringkasan fitur; teks kebijakannya sendiri ada di halaman Kebijakan privasi (ditulis pemilik).

import { tautanPrivasi } from '../../rute';
import { t } from '../../terjemah';

interface Props { setuju: boolean; saatUbah: (setuju: boolean) => void; galat?: string | null }

export function PersetujuanPublik({ setuju, saatUbah, galat }: Props) {
  return (
    <div className="pf-setuju">
      <p><b>{t('profil.publik_terlihat_judul')}</b></p>
      <p>{t('profil.publik_terlihat')}</p>
      <p className="ls-sub">{t('profil.publik_tersembunyi')}</p>
      <label className="cek"><input type="checkbox" checked={setuju} onChange={event => saatUbah(event.target.checked)} />{t('profil.publik_setuju')}</label>
      <a className="ls-tautan" href={tautanPrivasi()} target="_blank" rel="noreferrer">{t('profil.baca_kebijakan')}</a>
      {galat && <p role="alert" className="peringatan-isian">{galat}</p>}
    </div>
  );
}
