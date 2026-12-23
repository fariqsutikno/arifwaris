// Bahasa, gerak, suara, dan tur: jarang diganti, jadi tinggal di menu akun, bukan berjejer di bilah atas (keputusan pemilik 2026-12-23).
// Menyerahkan pilihan ke preferensi.ts (bahasa, memuat ulang halaman) dan tampilan.ts (gerak, suara), disimpan per perangkat.

import { muatUlangDenganPosisi } from '../muatUlang';
import { DAFTAR_BAHASA, simpanBahasa, useBahasa, type Bahasa } from '../preferensi';
import { simpanGerakKurang, simpanSuara, sistemMengurangiGerak, useGerakDikurangi, useSuara, type PilihanSuara } from '../tampilan';
import { t } from '../terjemah';
import { Ikon } from './Ikon';

export function KontrolTampilan({ saatTur }: { saatTur?: (() => void) | undefined }) {
  const bahasa = useBahasa();
  const dikurangi = useGerakDikurangi();
  const suara = useSuara();
  const dikunciSistem = sistemMengurangiGerak();
  return (
    <div className="kontrol-tampilan">
      <label className="butir-tampilan"><Ikon nama="kompas" ukuran={18} /><span>{t('umum.bahasa')}</span>
        {/* Mode santri: padanan Arab untuk istilah, atau penjelasan berbahasa Arab. */}
        <select value={bahasa} onChange={event => { simpanBahasa(event.target.value as Bahasa); muatUlangDenganPosisi(); }}>
          {DAFTAR_BAHASA.map(({ nilai, label }) => <option key={nilai} value={nilai}>{nilai === 'ar' ? `${label} (${t('umum.terjemah_sebagian')})` : label}</option>)}
        </select>
      </label>
      <label className="butir-tampilan"><Ikon nama="suara" ukuran={18} /><span>{t('tampilan.suara')}</span>
        <select value={suara} onChange={event => simpanSuara(event.target.value as PilihanSuara)}>
          <option value="ikut">{t('tampilan.suara_ikut_pendek')}</option>
          <option value="nyala">{t('tampilan.suara_nyala')}</option>
          <option value="mati">{t('tampilan.suara_mati')}</option>
        </select>
      </label>
      <button type="button" role="switch" aria-checked={!dikurangi} aria-label={t('tampilan.animasi')} disabled={dikunciSistem} onClick={() => simpanGerakKurang(!dikurangi)}>
        <Ikon nama="putar" ukuran={18} /><span className="teks-atur">{t('tampilan.animasi')}{dikunciSistem && <small>{t('tampilan.animasi_sistem')}</small>}</span>
        <span className="rel-atur" aria-hidden="true" />
      </button>
      {saatTur && <button type="button" onClick={saatTur}><Ikon nama="tanya" ukuran={18} />{t('umum.tur_singkat')}</button>}
    </div>
  );
}
