// Kasus baru: "Mulai dari nol" sebagai satu-satunya ubin gelap (aksi utama), susunan keluarga umum sebagai ubin lembut
// (satu ketukan membuka wizard dengan ahli waris terisi), dan tautan impor berkas.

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
      <div className="lab-kepala">
        <h2 id="judul-lab-cepat" className="judul-bagian">{t('hitung.lab_kasus_baru')}</h2>
        <button type="button" className="tautan-cari lab-impor" onClick={saatImpor}><Ikon nama="berkas" ukuran={20} />{t('hitung.lab_impor')}</button>
      </div>
      {pesanImpor && <p className="isian-salah" role="alert">{pesanImpor}</p>}
      <ul className="daftar-polos lab-ubin-cepat">
        <li>
          <button type="button" className="ubin ubin-lab ubin-nol" onClick={saatDariNol}>
            <span className="panah-bulat" aria-hidden="true">{panah()}</span>
            <span className="lab-tambah"><Ikon nama="tambah" ukuran={40} /></span>
            <b className="judul-ubin">{t('hitung.lab_dari_nol')}</b>
            <span className="keterangan">{t('hitung.lab_dari_nol_tanya')}</span>
            {adaKasusBerjalan && <span className="keterangan">{t('hitung.lab_kasus_tetap')}</span>}
          </button>
        </li>
        {SUSUNAN_CEPAT.map(susunan => (
          <li key={susunan.kunci}>
            <button type="button" className="ubin ubin-lab" onClick={() => saatPilih(kasusDariSusunan(susunan))}>
              <span className="panah-bulat" aria-hidden="true">{panah()}</span>
              <span className="lab-avatar-deret" aria-hidden="true">
                {susunan.ahliWaris.map((kunci, i) => <AvatarOrang key={`${kunci}${i}`} nama={jenisDari(kunci)?.label ?? kunci} />)}
              </span>
              <b className="judul-ubin">{susunan.label()}</b>
              <span className="keterangan">{susunan.ahliWaris.map(kunci => LABEL_SEHARI[kunci] ?? jenisDari(kunci)?.label ?? kunci).join(t('hitung.teks'))}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
