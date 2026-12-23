// Kartu "Soal hari ini" (spec 2026-12-13 §4.3, mockup v2 `kartuSoalHariIni`): ubin tanggal, judul bab + alasan, tombol Kerjakan,
// dan tujuh titik pekan. Judul hanya menyebut bab, tidak pernah susunan ahli waris (4.2). Tanpa hitung mundur atau kalimat bersalah (4A.6).

import { nomorDariUrutan } from '@waris/latihan';
import { Ikon } from '../../ui/Ikon';
import { t } from '../../terjemah';
import { namaTingkatSoal } from './teksTingkat';
import type { SoalHariIni } from './soalHariIni';

// Awal nama hari Senin–Minggu (S S R K J S M), sama dengan mockup.
const HURUF_HARI = ['S', 'S', 'R', 'K', 'J', 'S', 'M'] as const;

const tanggalUtc = (tanggal: string) => new Date(`${tanggal}T00:00:00Z`);
const format = (tanggal: string, pilihan: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', ...pilihan }).format(tanggalUtc(tanggal));

function judulDan(data: SoalHariIni, judulModul: string) {
  switch (data.alasan) {
    case 'pulihkan': return { judul: t('latihan.soal_hari_ini_judul_pulihkan', { modul: judulModul }), alasan: data.kemarin ? t('latihan.soal_hari_ini_alasan_kemarin') : t('latihan.soal_hari_ini_alasan_lalu') };
    case 'menujuMahir': return { judul: t('latihan.soal_hari_ini_judul_menuju_mahir', { modul: judulModul }), alasan: t('latihan.soal_hari_ini_alasan_menuju_mahir') };
    case 'lanjutan': return { judul: t('latihan.soal_hari_ini_judul_lanjutan', { modul: judulModul }), alasan: t('latihan.soal_hari_ini_alasan_lanjutan') };
  }
}

const kalimatBeres = (predikat: SoalHariIni['predikat']) =>
  predikat === 'dibuka' ? t('latihan.soal_hari_ini_beres_dibuka') : predikat === 'petunjuk' ? t('latihan.soal_hari_ini_beres_petunjuk') : t('latihan.soal_hari_ini_beres_mandiri');

interface Props { data: SoalHariIni; judulModul: string; saatKerjakan: () => void }

export function KartuSoalHariIni({ data, judulModul, saatKerjakan }: Props) {
  const { judul, alasan } = judulDan(data, judulModul);
  const jumlah = data.pekan.filter(hari => hari.selesai).length;
  return (
    <section className="ls-bagian" aria-labelledby="ls-judul-soal-hari-ini">
      <div className="ls-kepala">
        <h2 id="ls-judul-soal-hari-ini">{t('latihan.soal_hari_ini')}</h2>
        <p className="ls-kepala-ket">{t('latihan.soal_hari_ini_berganti')}</p>
      </div>
      <article className={`ls-kartu ls-sh${data.selesai ? ' ls-sh-beres' : ''}`}>
        <div className="ls-sh-tanggal" aria-label={t('latihan.soal_hari_ini_tanggal_aria', { hari: format(data.tanggal, { weekday: 'long' }), tanggal: format(data.tanggal, { day: 'numeric' }), bulan: format(data.tanggal, { month: 'long' }) })}>
          <span aria-hidden="true">{format(data.tanggal, { month: 'short' })}</span><b aria-hidden="true">{format(data.tanggal, { day: 'numeric' })}</b>
        </div>
        <div className="ls-sh-teks">
          <h3>{data.selesai ? t('latihan.soal_hari_ini_beres') : judul}</h3>
          <p className="ls-sh-meta">
            <span>{t('umum.soal_hitung')}</span><span>{namaTingkatSoal(data.tingkat)}</span>
            {data.urutan !== null && <code>{nomorDariUrutan(data.urutan)}</code>}
          </p>
          <p>{data.selesai ? kalimatBeres(data.predikat) : alasan}</p>
        </div>
        {data.selesai
          ? <span className="ls-sh-selesai"><Ikon nama="benar" ukuran={16} />{t('latihan.soal_hari_ini_selesai')}</span>
          : <button type="button" className="ls-pil ls-pil-kecil" onClick={saatKerjakan}>{t('latihan.soal_hari_ini_kerjakan')}</button>}
        <div className="ls-sh-pekan">
          <ol aria-label={t('latihan.soal_hari_ini_pekan_aria', { n: jumlah })}>
            {data.pekan.map((hari, urut) => (
              <li key={hari.tanggal} className={`${hari.selesai ? 'on' : ''}${hari.tanggal === data.tanggal ? ' kini' : ''}`.trim()}>
                {hari.selesai ? <Ikon nama="benar" ukuran={12} /> : HURUF_HARI[urut]}
              </li>
            ))}
          </ol>
          <span>{t('latihan.soal_hari_ini_pekan', { n: jumlah })}</span>
        </div>
      </article>
    </section>
  );
}
