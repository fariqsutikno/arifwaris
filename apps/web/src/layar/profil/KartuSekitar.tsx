// "Di sekitarmu minggu ini" (hanya pemilik, spec §9.1 butir 6): 5 baris peringkat pekan ini (julukan, bukan nama lengkap). Belum ikut papan
// → kartu ajakan ikut; tautan "Sembunyikan namaku" mencatat persetujuan keluar. Aksi sekunder berupa tautan teks.

import type { BarisSekitar } from '@waris/data';
import { t } from '../../terjemah';

interface Props { baris: BarisSekitar[]; ikutPapan: boolean; saatAtur: (ikut: boolean) => void }

export function KartuSekitar({ baris, ikutPapan, saatAtur }: Props) {
  if (!ikutPapan) {
    return (
      <div className="ls-kartu pf-sekitar-ajakan">
        <p>{t('profil.sekitar_ajakan')}</p>
        <button type="button" className="ls-tautan" onClick={() => saatAtur(true)}>{t('profil.ikut_papan')}</button>
      </div>
    );
  }
  return (
    <div className="ls-kartu pf-sekitar">
      {baris.length === 0 ? <p className="ls-kosong">{t('profil.sekitar_kosong')}</p> : baris.map(isi => (
        <div key={isi.peringkat + isi.namaTampilan} className={`pf-sk-baris${isi.saya ? ' aku' : ''}`}>
          <span>{isi.peringkat}</span><span>{isi.saya ? t('profil.nama_kamu', { nama: isi.namaTampilan }) : isi.namaTampilan}</span><span>{t('profil.n_xp', { jumlah: isi.xp })}</span>
        </div>
      ))}
    </div>
  );
}
