// Soal yang pernah kamu kerjakan, dari kurasi maupun bank: yang terputus paling atas (Lanjutkan), lalu yang sudah selesai
// (Pembahasan). Soal yang belum disentuh tidak tampil di sini; mulai soal baru lewat ubin bank atau Soal acak di atas.
// Soal tetap buta: judul susunan baru tampil setelah soalnya selesai.

import { useState, type CSSProperties } from 'react';
import type { SoalHitung } from '@waris/content';
import type { Kasus } from '../../kasus';
import { cariSoal } from '../../bank/soalBank';
import { bacaSemuaIsianSoal, hitungTerisi, type IsianSoal } from '../../isianSoal';
import { bacaProgresLatihan } from '../../progres';
import { bacaSemuaBantuanSoal } from '../../bantuanSoal';
import type { PredikatSoal } from '../../tanggaBantuan';
import { Ikon } from '../../ui/Ikon';
import { angka, t } from '../../terjemah';
import { TEKS_TINGKAT } from '../AwalHitung';
import { judulTopik } from './KuisKonsep';
import { judulSoalTampil } from './judulSoal';
import { porsiIsian, soalSelesai, soalTerputus, statusSoal, type StatusSoal } from './statusSoal';
import { TombolBukaKasus } from './TombolBukaKasus';

const BATAS_AWAL = 8;
const TAMBAHAN = 10;

interface Props { kasusSekarang: Kasus | null; saatKerjakan: (soal: SoalHitung) => void }

export function RiwayatSoal({ kasusSekarang, saatKerjakan }: Props) {
  const catatan = bacaProgresLatihan('hitung');
  const isianTersimpan = bacaSemuaIsianSoal();
  const bantuanTersimpan = bacaSemuaBantuanSoal();
  const [batas, setBatas] = useState(BATAS_AWAL);

  const disentuh = [...new Set([...Object.keys(catatan), ...Object.keys(isianTersimpan)])]
    .map(cariSoal).filter((soal): soal is SoalHitung => soal !== undefined);
  const terputus = soalTerputus(disentuh, catatan, isianTersimpan);
  const selesai = disentuh.filter(soal => catatan[soal.kode])
    .sort((a, b) => catatan[b.kode]!.diubahPada.localeCompare(catatan[a.kode]!.diubahPada));
  const urut = [...terputus, ...selesai];
  if (urut.length === 0) return null;

  return (
    <>
      {terputus[0] && (
        <div className="lanjut-terputus">
          <span><b>{t('latihan.lanjutkan_yang_terputus')}</b> · {judulSoalTampil(terputus[0], false)} · {judulTopik(terputus[0].bab)}</span>
          <TombolBukaKasus kasusSekarang={kasusSekarang} saatBuka={() => saatKerjakan(terputus[0]!)} varian="primary" kelas="tombol-baris">{t('hitung.lab_lanjutkan')}</TombolBukaKasus>
        </div>
      )}
      <section className="bab-soal terbuka">
        <h2><span className="judul-bab-soal">{t('latihan.riwayat_judul')}</span></h2>
        <ul className="daftar-polos daftar-soal-baru">
          {urut.slice(0, batas).map(soal => (
            <BarisSoal key={soal.kode} soal={soal} status={statusSoal(catatan[soal.kode], isianTersimpan[soal.kode])} isian={isianTersimpan[soal.kode]}
              predikat={bantuanTersimpan[soal.kode]?.predikat} kasusSekarang={kasusSekarang} saatKerjakan={saatKerjakan} />
          ))}
        </ul>
        {urut.length > batas && (
          <button type="button" className="tautan-lagi" onClick={() => setBatas(batas + TAMBAHAN)}>
            {t('latihan.tampilkan_lagi', { jumlah: angka(String(Math.min(TAMBAHAN, urut.length - batas))) })} <span className="keterangan">({t('latihan.sisa_jumlah', { jumlah: angka(String(urut.length - batas)) })})</span>
          </button>
        )}
      </section>
    </>
  );
}

interface BarisProps { soal: SoalHitung; status: StatusSoal; isian: IsianSoal | undefined; predikat: PredikatSoal | undefined; kasusSekarang: Kasus | null; saatKerjakan: (soal: SoalHitung) => void }

function BarisSoal({ soal, status, isian, predikat, kasusSekarang, saatKerjakan }: BarisProps) {
  const selesai = soalSelesai(status);
  const keterangan = keteranganStatus(status, isian, predikat);
  // Soal yang selesai dengan bantuan diajak diulang; jawaban yang dibuka lewat "Lihat jawaban" lama (tanpa predikat) juga.
  const layakDiulang = selesai && (predikat ? predikat !== 'mandiri' : status === 'lihatJawaban');
  return (
    <li className={['baris-soal-baru', selesai && 'selesai', status === 'terputus' && 'terputus'].filter(Boolean).join(' ')}>
      <span className={`status-soal-baru status-${status}`} role="img" aria-label={keterangan ?? t('latihan.belum_dikerjakan')}
        style={status === 'terputus' && isian ? { '--isi': `${porsiIsian(isian)}%` } as CSSProperties : undefined}>
        {status === 'benar' && <Ikon nama="benar" ukuran={16} />}
        {status === 'lihatJawaban' && <Ikon nama="mata" ukuran={16} />}
      </span>
      <div className="isi-soal">
        <b>{judulSoalTampil(soal, selesai)}</b>
        <span className="keterangan">
          <span className={`tingkat tingkat-${soal.tingkat}`}>{TEKS_TINGKAT()[soal.tingkat]}</span>
          {selesai && <> · {soal.topik}</>}
          {keterangan && <> · <span className={status === 'terputus' ? 'ket-terputus' : undefined}>{keterangan}</span></>}
          {layakDiulang && <> · <span className="penanda-ulang">{t('latihan.layak_diulang')}</span></>}
        </span>
      </div>
      <TombolBukaKasus kasusSekarang={kasusSekarang} saatBuka={() => saatKerjakan(soal)} varian="secondary" kelas="tombol-baris">
        {selesai ? t('hitung.pembahasan') : status === 'terputus' ? t('hitung.lab_lanjutkan') : t('hitung.kerjakan')}
      </TombolBukaKasus>
    </li>
  );
}

function keteranganStatus(status: StatusSoal, isian: IsianSoal | undefined, predikat: PredikatSoal | undefined): string | null {
  if (status === 'terputus' && isian) return t('latihan.terputus_isian', { terisi: angka(String(hitungTerisi(isian.isian))), total: angka(String(isian.jumlahKotak)) });
  if (status !== 'benar' && status !== 'lihatJawaban') return null;
  if (predikat) return predikat === 'mandiri' ? t('latihan.keterangan_mandiri') : predikat === 'petunjuk' ? t('latihan.keterangan_petunjuk') : t('latihan.keterangan_dibuka');
  return status === 'benar' ? t('latihan.sudah_benar') : t('latihan.sudah_lihat_jawaban');
}
