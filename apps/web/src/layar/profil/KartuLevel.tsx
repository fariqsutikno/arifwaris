// Kartu Level (spec §9.6, mockup `kartuLevel`) dan dialog Cara kerja level (`gambarInfoLevel`). Menerima tingkat tiap bab (sudah memuat
// capaian tersimpan) dan indeks level dari `levelDariBab`; hanya menyusun tampilan, aturan naik ada di `levelPelajar` (@waris/latihan).

import { LEVEL_PELAJAR, PENDEK_MODUL } from '@waris/content';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { DialogInfo } from '../../ui/DialogInfo';
import type { BabRingkas } from '../latihanSoal/penguasaanPerangkat';
import { MeterBab } from '../latihanSoal/MeterBab';
import { namaTingkatBab } from '../latihanSoal/teksTingkat';
import { babBerlatihan } from './profil';

const TINGKAT_PAHAM = 2;
const TINGKAT_MAHIR = 3;

/** Bab yang masih menahan level berikutnya: bab berlatihan di level ≤ berikutnya yang belum Paham, dan bab level berikutnya yang belum Mahir. */
export function babPenahan(indeksLevel: number, ringkasan: readonly BabRingkas[]): Array<{ modul: number; perlu: number; sekarang: number }> {
  const berlatih = babBerlatihan(ringkasan);
  const tingkatDi = (modul: number) => ringkasan.find(bab => bab.modul === modul)?.tingkat ?? 0;
  const berikutnya = indeksLevel + 1;
  return LEVEL_PELAJAR.slice(0, berikutnya + 1).flatMap((level, indeks) => level.modul.filter(modul => berlatih.has(modul))
    .map(modul => ({ modul, perlu: indeks === berikutnya ? TINGKAT_MAHIR : TINGKAT_PAHAM, sekarang: tingkatDi(modul) })))
    .filter(bab => bab.sekarang < bab.perlu);
}

export function KartuLevel({ indeksLevel, ringkasan }: { indeksLevel: number; ringkasan: readonly BabRingkas[] }) {
  const kini = LEVEL_PELAJAR[indeksLevel];
  const berikutnya = LEVEL_PELAJAR[indeksLevel + 1];
  return (
    <div className="ls-kartu pf-level">
      <div className="pf-lv-atas"><span className="pf-lv-kode">{kini?.kode ?? '–'}</span>
        <p>{kini ? t('profil.bisa', { isi: kini.bisa }) : t('profil.belum_ada_level')}</p></div>
      <ol className="pf-tangga" aria-label={t('profil.enam_level')}>
        {LEVEL_PELAJAR.map((level, indeks) => (
          <li key={level.kode} className={`${indeks <= indeksLevel ? 'on' : ''}${indeks === indeksLevel ? ' kini' : ''}`} aria-current={indeks === indeksLevel ? 'step' : undefined}>{level.kode}</li>
        ))}
      </ol>
      {berikutnya && (
        <div className="pf-lv-menuju"><b>{t('profil.menuju', { kode: berikutnya.kode })}</b>
          <ul>{babPenahan(indeksLevel, ringkasan).map(bab => (
            <li key={bab.modul}><MeterBab tingkat={bab.sekarang} /><span>{PENDEK_MODUL[bab.modul]}</span>
              <small>{t('profil.perlu_sekarang', { perlu: namaTingkatBab(bab.perlu), sekarang: namaTingkatBab(bab.sekarang) })}</small></li>
          ))}</ul></div>
      )}
    </div>
  );
}

export function DialogInfoLevel({ indeksLevel, saatTutup }: { indeksLevel: number; saatTutup: () => void }) {
  return (
    <DialogInfo judul={t('profil.cara_kerja_level')} saatTutup={saatTutup}>
      <p className="ls-sub">{t('profil.cara_kerja_level_sub')}</p>
      <ul className="pf-aturan">
        <li><Ikon nama="naik" ukuran={18} /><span>{t('profil.aturan_naik')}</span></li>
        <li><Ikon nama="kalender" ukuran={18} /><span>{t('profil.aturan_tidak_turun')}</span></li>
        <li><Ikon nama="kompas" ukuran={18} /><span>{t('profil.aturan_tampil_di_profil')}</span></li>
      </ul>
      <ol className="pf-daftar-level">
        {LEVEL_PELAJAR.map((level, indeks) => (
          <li key={level.kode} className={indeks === indeksLevel ? 'kini' : ''}>
            <span className="pf-lv-chip">{level.kode}</span>
            <div><b>{t('profil.bisa_dialog', { isi: level.bisa })}</b><small>{level.modul.map(modul => PENDEK_MODUL[modul]).join(' · ')}</small></div>
            {indeks === indeksLevel && <em>{t('profil.levelmu')}</em>}
          </li>
        ))}
      </ol>
    </DialogInfo>
  );
}
