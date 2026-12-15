// Satu baris di daftar "Pilih bab": nomor, judul modul, label (sedang dipelajari, kuis saja, terakhir latihan), meter tingkat.
// Seluruh baris adalah tautan ke halaman bab (T3).

import { PENDEK_MODUL } from '@waris/content';
import { Ikon } from '../../ui/Ikon';
import { t } from '../../terjemah';
import { tautanBabLatihan } from '../../rute';
import { namaTingkatBab } from './teksTingkat';
import { MeterBab } from './MeterBab';
import type { BabRingkas } from './penguasaanPerangkat';
import { teksKapan } from './teksWaktu';

interface Props { bab: BabRingkas; judul: string; sedangDipelajari: boolean; sekarang: number }

export function BarisBab({ bab, judul, sedangDipelajari, sekarang }: Props) {
  const adaLatihan = bab.rekap.adaSoalHitung || bab.rekap.adaKuis;
  const keterangan = [
    sedangDipelajari && <span key="sedang" className="ls-label ls-label-jingga">{t('latihan.sedang_dipelajari')}</span>,
    !bab.rekap.adaSoalHitung && adaLatihan && <span key="kuis" className="ls-label">{t('latihan.kuis_saja')}</span>,
    bab.terakhir !== null && <span key="terakhir" className="ls-sub">{t('latihan.terakhir_latihan', { kapan: teksKapan(bab.terakhir, sekarang) })}</span>,
  ].filter(Boolean);
  const nama = namaTingkatBab(bab.tingkat);
  return (
    <li>
      <a className="ls-baris" href={tautanBabLatihan(bab.modul)} data-pendek={PENDEK_MODUL[bab.modul]}>
        <span className="ls-no">{bab.modul}</span>
        <span><span className="ls-judul-baris">{judul}</span>{keterangan.length > 0 && <span className="ls-ket">{keterangan}</span>}</span>
        {adaLatihan
          ? <span className="ls-tingkat"><MeterBab tingkat={bab.tingkat} /><b className={`l${bab.tingkat}`}>{nama}</b></span>
          : <span className="ls-tingkat"><b className="l0">{t('latihan.belum_ada_latihan')}</b></span>}
        <span className="ls-chev"><Ikon nama="kanan" ukuran={18} /></span>
      </a>
    </li>
  );
}
