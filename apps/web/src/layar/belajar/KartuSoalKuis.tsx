// Satu soal kuis pilihan ganda berlabel A, B, C, D.
// mode 'langsung': pilihan bisa diganti sampai "Periksa" ditekan; baru setelah itu benar/salah dan pembahasan tampil
// (LAT-004: ketukan tak sengaja di HP tidak langsung menjadi jawaban final).
// mode 'akhir': pilihan hanya ditandai terpilih dan masih bisa diganti; penilaian ditunda ke halaman hasil.

import { useState, useEffect } from 'react';
import { indeksPilihanBerkode, kodePilihan, type SoalKuis } from '@waris/content';
import { ATRIBUT_KARTU_SOAL, useTandaiLayarSoal } from '../../amin/layarSoal';
import { kodeJawaban } from '../../jawabanKuis';
import { bacaProgresLatihan, catatLatihan } from '../../progres';
import { putar } from '../../suara';
import { Ikon } from '../../ui/Ikon';
import { Tombol } from '../../ui/komponen';
import { Sebaris } from './Sebaris';
import { bahasaArab, t } from '../../terjemah';

const HURUF = 'ABCDEFGH';
const HURUF_ARAB = 'أبجدهوزح';
/** Label pilihan: A B C D, atau أ ب ج د di tampilan Arab. */
export const hurufPilihan = (indeks: number): string => (bahasaArab() ? HURUF_ARAB : HURUF)[indeks] ?? '';
export type ModePembahasan = 'langsung' | 'akhir';

interface Props {
  fokusSaatPasang?: boolean;
  soal: SoalKuis;
  label?: string;
  /** Label tetap ada untuk pembaca layar, tapi tidak digambar (sesi kuis sudah menampilkan nomor soal di atasnya). */
  sembunyikanLabel?: boolean;
  mode?: ModePembahasan;
  /** Tanpa ini (kuis di materi) muncul tombol "Coba lagi" setelah menjawab; navigasi sesi diurus pemanggil. */
  saatDijawab?: (indeks: number) => void;
  /** Jawaban yang sudah dipilih sebelumnya (kembali ke soal di mode ujian). */
  dipilihAwal?: number | undefined;
  /** Kuis di dalam pelajaran: pilihan terakhir disimpan per soal dan dipulihkan saat halaman dibuka lagi (BLJ-009). */
  simpanJawaban?: boolean;
}

export function KartuSoalKuis({ soal, label = soal.kode, sembunyikanLabel, mode = 'langsung', saatDijawab, dipilihAwal, simpanJawaban, fokusSaatPasang }: Props) {
  const ref = useTandaiLayarSoal<HTMLFieldSetElement>();   // AMIN mati selama ada kartu soal terlihat (spec AMIN 3.1)
  const [dipilih, setDipilih] = useState<number | null>(() => dipilihAwal ?? (simpanJawaban ? jawabanTersimpan(soal) : null));
  // Jawaban awal (dipulihkan) sudah pernah diperiksa; pilihan baru di mode langsung menunggu "Periksa".
  const [diperiksa, setDiperiksa] = useState(dipilih !== null);
  const [mintaPilih, setMintaPilih] = useState(false);
  const sudahMenjawab = dipilih !== null && (mode === 'akhir' || diperiksa);
  const tampilkanNilai = sudahMenjawab && mode === 'langsung';
  // Pindah soal: fokus ke kartu soal baru, bukan jatuh ke body (LAT-032).
  useEffect(() => { if (fokusSaatPasang) ref.current?.focus(); }, []);
  const benar = dipilih === soal.indeksBenar;
  const pilih = (indeks: number) => {
    setDipilih(indeks);
    if (mode === 'akhir') kunci(indeks);
  };
  const kunci = (indeks: number) => {
    setDiperiksa(true);
    if (simpanJawaban) catatLatihan('kuis', soal.kode, indeks === soal.indeksBenar, kodePilihan(soal.pilihan[indeks]!));
    saatDijawab?.(indeks);
    // Mode ujian tidak membocorkan benar/salah; hanya ketukan.
    putar(mode === 'langsung' ? (indeks === soal.indeksBenar ? 'benar' : 'salah') : 'ketuk', 'belajar');
  };
  const kelas = (indeks: number) => ['pilihan-kuis-item',
    tampilkanNilai && indeks === soal.indeksBenar && 'benar',
    tampilkanNilai && indeks === dipilih && !benar && 'salah',
    !tampilkanNilai && indeks === dipilih && 'dipilih'].filter(Boolean).join(' ');
  return (
    <fieldset ref={ref} {...{ [ATRIBUT_KARTU_SOAL]: '' }} className="kartu kartu-kuis" tabIndex={-1}>
      <legend className={sembunyikanLabel ? 'sembunyi-visual' : 'label-langkah'}>{label}</legend>
      <p className="pertanyaan-kuis"><Sebaris isi={soal.pertanyaan} /></p>
      <div className="pilihan-kuis">
        {soal.pilihan.map((pilihan, indeks) => (
          <button key={indeks} type="button" disabled={sudahMenjawab && mode === 'langsung'} onClick={() => pilih(indeks)} className={kelas(indeks)}
            aria-pressed={tampilkanNilai ? undefined : indeks === dipilih}
            aria-label={`${hurufPilihan(indeks)}. ${pilihan.map(potongan => ('teks' in potongan ? potongan.teks : '')).join('')}`}>
            <span className="huruf-pilihan" aria-hidden="true">{hurufPilihan(indeks)}</span>
            <span><Sebaris isi={pilihan} /></span>
          </button>
        ))}
      </div>
      {mode === 'langsung' && !diperiksa && (
        <div className="aksi-pembahasan">
          <Tombol varian="primary" kecil onClick={() => (dipilih === null ? setMintaPilih(true) : kunci(dipilih))}
            aria-disabled={dipilih === null}>{t('latihan.periksa_pilihan')}</Tombol>
          {mintaPilih && dipilih === null && <span className="keterangan" role="status">{t('latihan.pilih_jawaban_dulu')}</span>}
        </div>
      )}
      {tampilkanNilai && (
        <div className={benar ? 'hasil-tebak benar' : 'hasil-tebak salah'} role="status">
          <b><Ikon nama={benar ? 'benar' : 'salah'} ukuran={18} /> {benar ? t('latihan.benar') : t('latihan.belum_tepat_jawabannya_huruf', { huruf: hurufPilihan(soal.indeksBenar) })}</b>
          <p><Sebaris isi={soal.pembahasan} /></p>
          <PembahasanTambahan soal={soal} dipilih={dipilih} />
        </div>
      )}
      {sudahMenjawab && !saatDijawab && (
        <div className="aksi-pembahasan">
          <button type="button" className="tautan-aksi" onClick={() => { setDipilih(null); setDiperiksa(false); }}>{t('latihan.coba_lagi')}</button>
        </div>
      )}
    </fieldset>
  );
}

const jawabanTersimpan = (soal: SoalKuis): number | null =>
  indeksPilihanBerkode(soal, kodeJawaban(soal.kode, bacaProgresLatihan('kuis')[soal.kode]?.jawabanTerakhir)) ?? null;

/** Bagian opsional pembahasan, dipakai juga di hasil kuis konsep: penjelasan pilihan yang dijawab langsung tampil,
 * penjelasan pilihan lain bisa dibuka; lalu catatan. Penjelasan pilihan yang benar = pembahasan (sudah tampil), jadi
 * tidak diulang. */
export function PembahasanTambahan({ soal, dipilih }: { soal: SoalKuis; dipilih?: number | null | undefined }) {
  const alasan = soal.alasanPilihan;
  const lainnya = alasan ? soal.pilihan.map((_, indeks) => indeks).filter(indeks => indeks !== dipilih && indeks !== soal.indeksBenar) : [];
  return (
    <>
      {alasan && dipilih != null && dipilih !== soal.indeksBenar && alasan[dipilih] ? (
        <p><b>{t('latihan.pilihan_huruf', { huruf: hurufPilihan(dipilih) })}:</b> <Sebaris isi={alasan[dipilih]} /></p>
      ) : null}
      {alasan && lainnya.length ? (
        <details className="penjelasan-pilihan">
          <summary>{t('latihan.penjelasan_pilihan_lain')}</summary>
          <ul className="daftar-polos tumpuk-rapat">
            {lainnya.map(indeks => <li key={indeks}><b>{hurufPilihan(indeks)}.</b> <Sebaris isi={alasan[indeks]!} /></li>)}
          </ul>
        </details>
      ) : null}
      {soal.catatan?.length ? <p className="keterangan"><b>{t('umum.catatan')}</b> <Sebaris isi={soal.catatan} /></p> : null}
    </>
  );
}
