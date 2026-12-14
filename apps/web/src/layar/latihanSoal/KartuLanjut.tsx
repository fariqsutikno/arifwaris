// Kartu "Lanjutkan" untuk soal hitung yang terputus (spec 2026-12-13 §4 butir 2): bab, jenis, tingkat, bar isian, waktu relatif.
// Bagian yang menyusul: "Lanjut di kolom X" dan waktu aktif (T2), kartu kuis (T3).

import { PENDEK_MODUL, type SoalHitung } from '@waris/content';
import { hitungTerisi, type IsianSoal } from '../../isianSoal';
import { Ikon } from '../../ui/Ikon';
import { t } from '../../terjemah';
import { TEKS_TINGKAT } from '../AwalHitung';
import { infoSoalDariKode } from './penguasaanPerangkat';
import { teksSejak } from './teksWaktu';

interface Props { soal: SoalHitung; isian: IsianSoal; sekarang: number; saatLanjut: () => void; saatBuang: () => void }

export function KartuLanjut({ soal, isian, sekarang, saatLanjut, saatBuang }: Props) {
  const modul = infoSoalDariKode(soal.kode)?.modul[0];
  const judul = modul !== undefined ? PENDEK_MODUL[modul] ?? '' : '';
  const terisi = hitungTerisi(isian.isian);
  const total = isian.jumlahKotak;
  // Isian lama tanpa jumlah kotak: satu batang penuh, tanpa angka.
  const segmen = total > 0 ? total : 1;
  return (
    <article className="ls-kartu ls-lanjut-kartu">
      <div className="ls-lanjut-atas">
        <div>
          <h3>{judul}</h3>
          <div className="ls-tag-baris">
            <span className="ls-label ls-label-jingga">{t('umum.soal_hitung')}</span>
            <span className="ls-label">{TEKS_TINGKAT()[soal.tingkat]}</span>
          </div>
        </div>
        <button type="button" className="ls-buang" aria-label={t('latihan.lanjut_buang', { judul })} onClick={saatBuang}><Ikon nama="salah" ukuran={18} /></button>
      </div>
      <div className="ls-langkah" style={{ gridTemplateColumns: `repeat(${segmen}, 1fr)` }} role="img" aria-label={t('latihan.lanjut_progres_aria', { sudah: terisi, total: segmen })}>
        {Array.from({ length: segmen }, (_, indeks) => <i key={indeks} className={total > 0 ? (indeks < terisi ? 'on' : '') : 'on'} />)}
      </div>
      <div className="ls-lanjut-status"><span>{total > 0 ? t('latihan.lanjut_isian', { terisi, total }) : t('latihan.lanjut_mulai_diisi')}</span></div>
      <div className="ls-lanjut-kaki">
        <span className="ls-sub">{teksSejak(isian.diubahPada, sekarang)}</span>
        <button type="button" className="ls-pil ls-pil-kecil" onClick={saatLanjut}>{t('hitung.lab_lanjutkan')}</button>
      </div>
    </article>
  );
}
