// Satu soal hitung di layar ujian: semua kolom diisi tanpa umpan dan tanpa petunjuk; isian tersimpan di perangkat tiap berubah.
//   Menerima: soal siap ujian, dan sesudah ujian dikirim penilaiannya.
//   Memutuskan: hanya kapan tabel gharqa terbuka (keputusannya dikunci sekali). Mengirim dan menilai milik HalamanUjian.

import { useState } from 'react';
import type { KeputusanGharqa } from '@waris/latihan';
import { kunciIsianUjian, simpanKeputusanGharqa } from '../isianSoal';
import { bacaKeputusanUjian, type PenilaianUjian, type SoalUjianSiap } from '../layar/latihanSoal/soalUjian';
import { t } from '../terjemah';
import { labelKeputusan, PILIHAN_KEPUTUSAN } from './GharqaLatihan';
import { TabelLatihan } from './TabelLatihan';
import { Tebal } from './Tebal';

interface Props {
  soal: SoalUjianSiap;
  /** Ada = ujian sudah dikirim: tabel menampilkan kunci dan sel yang salah. */
  penilaian: PenilaianUjian | null;
  /** Isian atau keputusan berubah dan sudah tersimpan. */
  saatUbah: () => void;
}

export function UjianSoal({ soal, penilaian, saatUbah }: Props) {
  const { bagian, keputusanSoal, kode, revisi, namaDari } = soal;
  const [dikunci, setDikunci] = useState(() => bacaKeputusanUjian(soal));
  const [dipilih, setDipilih] = useState<KeputusanGharqa | null>(dikunci);
  const [mintaPilih, setMintaPilih] = useState(false);
  const terbuka = penilaian !== null;

  const kunciKeputusan = () => {
    if (!dipilih) return setMintaPilih(true);
    simpanKeputusanGharqa(kunciIsianUjian(kode), dipilih, revisi);
    setDikunci(dipilih);
    saatUbah();
  };

  const tabelTampil = keputusanSoal === null || terbuka || dikunci === keputusanSoal;
  return (
    <>
      {penilaian && <div className={`umpan-tabel ${penilaian.benarSemua ? 'benar' : 'salah'}`}><Tebal teks={teksPenilaian(soal, penilaian)} /></div>}
      {keputusanSoal !== null && (
        <section className="ubin-h tabel-latihan" aria-labelledby="judul-langkah-gharqa">
          <h2 id="judul-langkah-gharqa">{t('hitung.gharqa.langkah_pertama')}</h2>
          <p className="sub">{t('hitung.gharqa.pertanyaan')} {t('hitung.ujian.keputusan_sekali')}</p>
          <div className="chip-orang" role="group" aria-labelledby="judul-langkah-gharqa">
            {PILIHAN_KEPUTUSAN.map(pilihan => (
              <button key={pilihan} type="button" aria-pressed={(terbuka ? keputusanSoal : dipilih) === pilihan} disabled={terbuka || dikunci !== null}
                onClick={() => { setDipilih(pilihan); setMintaPilih(false); }}>{labelKeputusan(pilihan)}</button>
            ))}
          </div>
          {!terbuka && !dikunci && (
            <div className="aksi-tabel"><button type="button" className="aw-btn aw-btn-primary" onClick={kunciKeputusan}>{t('hitung.ujian.kunci_keputusan')}</button></div>
          )}
          {mintaPilih && <div className="umpan-tabel kurang" role="status">{t('hitung.ujian.pilih_dulu')}</div>}
          {!terbuka && dikunci && <p className="sub" role="status">{t('hitung.ujian.keputusan_terkunci')}</p>}
        </section>
      )}
      {tabelTampil && bagian.map(({ mayit, tabel, jangkar, kodeIsian }, indeks) => (
        <div key={mayit} className="tata-tabel-latihan">
          {keputusanSoal !== null && <h3 className="judul-panel">{t('hitung.gharqa.harta_nama', { nama: namaDari(mayit) })}</h3>}
          <TabelLatihan tabel={tabel} namaDari={namaDari} mode="ujian" jangkar={jangkar} terbuka={terbuka} tanpaCara={indeks > 0}
            kodeSoal={kodeIsian} revisiSoal={revisi} hasilUjian={penilaian?.perBagian.get(mayit)} saatIsian={saatUbah} />
        </div>
      ))}
    </>
  );
}

function teksPenilaian({ keputusanSoal }: SoalUjianSiap, { keputusan, benar, total, benarSemua }: PenilaianUjian): string {
  if (keputusanSoal !== null && keputusan === null) return t('hitung.ujian.keputusan_kosong');
  if (keputusan !== keputusanSoal) return t('hitung.ujian.keputusan_salah');
  if (total === 0) return t('hitung.gharqa.umpan_benar_ditahan');
  return benarSemua ? t('hitung.ujian.benar_semua') : `${t('hitung.ujian.nilai_kolom', { benar, total })} ${t('hitung.ujian.kotak_merah')}`;
}
