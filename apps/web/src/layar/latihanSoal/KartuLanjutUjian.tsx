// Kartu "Lanjutkan" untuk ujian soal hitung yang belum dikirim: berapa soal yang sudah lengkap dan sisa waktunya.
// Tanpa tombol buang: waktunya terus berjalan dan ujian selalu berakhir dengan nilai.

import { Tebal } from '../../hasil/Tebal';
import { tautanUjian } from '../../rute';
import { t } from '../../terjemah';
import type { UjianHitung } from '../../ujianHitung';
import { sudahLengkap, susunSoalUjian } from './soalUjian';
import { teksMenitDetik } from './waktuAktif';

const MS_PER_DETIK = 1000;

export function KartuLanjutUjian({ ujian, sekarang }: { ujian: UjianHitung; sekarang: number }) {
  const lengkap = ujian.soal.map(({ kode }) => { const soal = susunSoalUjian(kode, ujian.id); return !soal || sudahLengkap(soal); });
  const sisa = Math.ceil((ujian.batasPada - sekarang) / MS_PER_DETIK);
  const total = lengkap.length;
  const sudah = lengkap.filter(Boolean).length;
  const status = t('latihan.ujian_kartu_status', { lengkap: sudah, total });
  return (
    <article className="ls-kartu ls-lanjut-kartu">
      <div className="ls-lanjut-atas">
        <div>
          <h3>{t('umum.soal_hitung')}</h3>
          <div className="ls-tag-baris"><span className="ls-label ls-label-jingga">{ujian.sifat === 'ujian' ? t('latihan.cara_ujian') : t('latihan.tryout_judul')}</span></div>
        </div>
      </div>
      <div className="ls-langkah" style={{ gridTemplateColumns: `repeat(${total}, 1fr)` }} role="img" aria-label={status.replaceAll('**', '')}>
        {ujian.soal.map(({ kode }, urutan) => <i key={kode} className={lengkap[urutan] ? 'on' : ''} />)}
      </div>
      <div className="ls-lanjut-status"><span><Tebal teks={status} /></span></div>
      <div className="ls-lanjut-kaki">
        <span className="ls-sub">{sisa > 0 ? t('latihan.ujian_kartu_sisa', { waktu: teksMenitDetik(sisa) }) : t('latihan.ujian_kartu_habis')}</span>
        <a className="ls-pil ls-pil-kecil" href={tautanUjian()}>{sisa > 0 ? t('hitung.lab_lanjutkan') : t('hitung.lihat_hasil')}</a>
      </div>
    </article>
  );
}
