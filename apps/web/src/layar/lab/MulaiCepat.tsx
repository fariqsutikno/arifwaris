// Kasus baru dalam satu lembar: "Mulai dari nol" di kiri, susunan keluarga umum sebagai baris di kanan (satu ketukan
// membuka wizard dengan ahli waris terisi), dan tautan impor berkas di bawahnya.

import { AvatarOrang } from '../../hasil/AvatarOrang';
import { jenisDari } from '../../checklist';
import { kasusDariSusunan, SUSUNAN_CEPAT } from '../../lab';
import type { Kasus } from '../../kasus';
import { Ikon } from '../../ui/Ikon';
import { LABEL_SEHARI } from '../../konten/ahliWaris';
import { panah, t } from '../../terjemah';

interface Props { saatPilih: (kasus: Kasus) => void; saatDariNol: () => void; adaKasusBerjalan: boolean; saatImpor: () => void; pesanImpor: string | null }

export function MulaiCepat({ saatPilih, saatDariNol, adaKasusBerjalan, saatImpor, pesanImpor }: Props) {
  return (
    <section className="bagian-lab" aria-labelledby="judul-lab-cepat">
      <h2 id="judul-lab-cepat" className="judul-bagian">{t('hitung.lab_kasus_baru')}</h2>
      <div className="lab-lembar lab-mulai">
        <div className="lab-nol">
          <h3>{t('hitung.lab_dari_nol')}</h3>
          <p>{t('hitung.lab_dari_nol_tanya')}</p>
          {adaKasusBerjalan && <p>{t('hitung.lab_kasus_tetap')}</p>}
          <button type="button" className="lab-pil" onClick={saatDariNol}><Ikon nama="tambah" ukuran={20} />{t('hitung.lab_buat_kasus')}</button>
        </div>
        <div>
          <p className="lab-mirip">{t('hitung.lab_susunan_mirip')}</p>
          <ul className="daftar-polos">
            {SUSUNAN_CEPAT.map(susunan => (
              <li key={susunan.kunci}>
                <button type="button" className="lab-baris lab-susunan" onClick={() => saatPilih(kasusDariSusunan(susunan))}>
                  <span className="lab-avatar-deret" aria-hidden="true">
                    {susunan.ahliWaris.map((kunci, i) => <AvatarOrang key={`${kunci}${i}`} nama={jenisDari(kunci)?.label ?? kunci} ukuran={32} />)}
                  </span>
                  <span className="lab-baris-teks">
                    <b>{susunan.label()}</b>
                    <small>{susunan.ahliWaris.map(kunci => LABEL_SEHARI[kunci] ?? jenisDari(kunci)?.label ?? kunci).join(t('hitung.teks'))}</small>
                  </span>
                  <span className="lab-panah" aria-hidden="true">{panah()}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <button type="button" className="tautan-cari lab-impor" onClick={saatImpor}><Ikon nama="berkas" ukuran={20} />{t('hitung.lab_impor')}</button>
      {pesanImpor && <p className="isian-salah" role="alert">{pesanImpor}</p>}
    </section>
  );
}
