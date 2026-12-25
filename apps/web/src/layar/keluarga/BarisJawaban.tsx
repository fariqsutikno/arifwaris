// Potongan baris kartu keluarga: jawaban yang sudah selesai (satu baris + "Ubah"), pil orang, dan judul orang dengan
// "Beri nama". Menerima teks jadi dari isian/; tidak memutuskan apa pun tentang kelengkapan.

import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Tampilan } from '../../isian/sebutan';
import { BATAS_NAMA_HURUF } from '../../pewaris';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';

/** `label` = pertanyaannya dalam satu-dua kata; `judul` = kalimat lengkapnya, dibacakan di tombol Ubah. */
export function BarisRingkas({ label, judul, isi, saatUbah, tingkat = 0 }: { label: string; judul: string; isi: ReactNode; saatUbah: () => void; tingkat?: number }) {
  return (
    <li className={tingkat ? 'terjawab susulan' : 'terjawab'} style={{ '--tingkat': tingkat } as CSSProperties}>
      <span className="cek"><Ikon nama="benar" ukuran={14} /></span>
      <span className="label-jawab"><Sebutan teks={label} /></span>
      <div className="jawaban">{typeof isi === 'string' ? <span className="pil"><Sebutan teks={isi} /></span> : isi}</div>
      <button type="button" className="aksi-teks" aria-label={t('hitung.isian.baris.ubah_jawaban', { judul })} onClick={saatUbah}><Ikon nama="pensil" ukuran={15} />{t('hitung.isian.baris.ubah')}</button>
    </li>
  );
}

/** Satu orang satu pil: lambang, nama dan hubungannya, lalu keadaannya. */
export const DaftarRingkas = ({ orang }: { orang: Tampilan[] }) => (
  <ul className="daftar-ringkas">{orang.map((satu, nomor) => (
    <li key={nomor}>
      <i className={`lambang ${satu.kelamin}`} role="img" aria-label={satu.kelamin === 'L' ? t('hitung.isian.laki_laki') : t('hitung.isian.perempuan')}>{satu.kelamin}</i>
      <JudulOrang {...satu} /><Keadaan {...satu} />
    </li>
  ))}</ul>
);

export const JudulOrang = ({ judul, asal }: Pick<Tampilan, 'judul' | 'asal'>) => (
  <span className="judul"><b><Sebutan teks={judul} /></b>{asal && <span className="peran"><Sebutan teks={asal} /></span>}</span>
);
export const Keadaan = ({ jenis, keadaan }: Pick<Tampilan, 'jenis' | 'keadaan'>) => <span className={`keadaan-orang k-${jenis}`}>{keadaan}</span>;

/** "ke-1" dan "laki-laki" tidak boleh terbelah di tanda hubungnya. */
export const Sebutan = ({ teks }: { teks: string }) => (
  <>{teks.split(/(ke-\d+|laki-laki)/i).map((potong, nomor) => (nomor % 2 ? <span key={nomor} className="tak-terpotong">{potong}</span> : potong))}</>
);

/** Kolom nama menempati baris judul yang sama, supaya tombol di bawahnya tidak bergeser saat dibuka atau ditutup. */
export function JudulBernama({ siapa, minta, nilai, saatIsi, children }: { siapa: string; minta: boolean; nilai: string; saatIsi: (nama: string) => void; children: ReactNode }) {
  const [mengetik, setMengetik] = useState(false);
  const label = t('hitung.isian.nama.label', { siapa });
  const ajakan = nilai ? t('hitung.isian.nama.ubah') : t('hitung.isian.nama.beri');
  const ajakanUntuk = nilai ? t('hitung.isian.nama.ubah_untuk', { siapa }) : t('hitung.isian.nama.beri_untuk', { siapa });
  return (
    <div className="judul-bernama">
      {mengetik
        ? <><input autoFocus maxLength={BATAS_NAMA_HURUF} value={nilai} aria-label={label} placeholder={label} onChange={e => saatIsi(e.target.value)} onBlur={() => setMengetik(false)}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') setMengetik(false); }} /><div className="judul mengetik">{children}</div></>
        : <><div className="judul">{children}</div>
          <button type="button" className={minta ? 'beri-nama minta' : 'beri-nama'} aria-label={ajakanUntuk} onClick={() => setMengetik(true)}>
            <Ikon nama="pensil" ukuran={14} />{nilai ? <span className="hanya-pembaca">{ajakan}</span> : ajakan}</button></>}
    </div>
  );
}
