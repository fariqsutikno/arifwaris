// Kartu "Lanjutkan" untuk sesi kuis yang terputus (spec 2026-12-13 §4 butir 2): bab, jenis, bar soal terjawab, "Lanjut di soal n dari m", waktu relatif.
// Kuis mode ujian tanpa tombol buang: membuang lalu memulai lagi berarti waktu penuh untuk soal yang sama.

import { PENDEK_MODUL } from '@waris/content';
import { Tebal } from '../../hasil/Tebal';
import { tautanLanjutKuis } from '../../rute';
import { Ikon } from '../../ui/Ikon';
import { t } from '../../terjemah';
import type { SesiKuisTertunda } from './sesiKuisLokal';
import { teksSejak } from './teksWaktu';

interface Props { sesi: SesiKuisTertunda; sekarang: number; saatBuang: () => void }

export function KartuLanjutKuis({ sesi, sekarang, saatBuang }: Props) {
  const judul = sesi.modulTerkunci !== null ? PENDEK_MODUL[sesi.modulTerkunci] ?? '' : t('latihan.lanjut_kuis_campur');
  const total = sesi.kodeSoal.length;
  const terjawab = sesi.pilihan.filter(isi => isi !== null).length;
  const berikutnya = Math.min(total, Math.max(0, sesi.pilihan.findIndex(isi => isi === null)) + 1);
  return (
    <article className="ls-kartu ls-lanjut-kartu">
      <div className="ls-lanjut-atas">
        <div>
          <h3>{judul}</h3>
          <div className="ls-tag-baris">
            <span className="ls-label ls-label-jingga">{t('latihan.lanjut_kuis_label')}</span>
            {sesi.mode === 'akhir' && <span className="ls-label">{sesi.sifat === 'ujian' ? t('latihan.cara_ujian') : t('latihan.tryout_judul')}</span>}
            {sesi.modulTerkunci !== null && <span className="ls-label">{t('latihan.lanjut_kuis_bab')}</span>}
          </div>
        </div>
        {sesi.mode !== 'akhir' && <button type="button" className="ls-buang" aria-label={t('latihan.lanjut_buang', { judul })} onClick={saatBuang}><Ikon nama="salah" ukuran={18} /></button>}
      </div>
      <div className="ls-langkah" style={{ gridTemplateColumns: `repeat(${total}, 1fr)` }} role="img" aria-label={t('latihan.lanjut_kuis_progres_aria', { sudah: terjawab, total })}>
        {sesi.kodeSoal.map((kode, indeks) => <i key={kode} className={sesi.pilihan[indeks] !== null ? 'on' : ''} />)}
      </div>
      <div className="ls-lanjut-status"><span><Tebal teks={t('latihan.lanjut_di_soal', { nomor: berikutnya, total })} /></span></div>
      <div className="ls-lanjut-kaki">
        <span className="ls-sub">{teksSejak(sesi.diubahPada, sekarang)}</span>
        <a className="ls-pil ls-pil-kecil" href={tautanLanjutKuis(sesi.paket)}>{t('hitung.lab_lanjutkan')}</a>
      </div>
    </article>
  );
}
