// Bar kerja layar soal hitung (spec 2026-12-13 §6, mockup `halamanKerjakan`): Simpan dan keluar, nomor + tingkat, waktu.
// Mode ujian: penanda Ujian, pengumuman sisa waktu, dan tautan Tambah 1 menit; yang mengirim saat habis adalah layar soal.
// Menerima detik yang sudah dihitung `useWaktuAktif`; tidak punya jam sendiri. Batas waktu hanya hitung mundur: lewat batas tidak menutup soal.

import type { Tingkat } from '@waris/content';
import { Ikon } from '../../ui/Ikon';
import { t } from '../../terjemah';
import { namaTingkatSoal } from './teksTingkat';
import { AMBANG_PENGUMUMAN_DETIK, BATAS_TAMBAH_WAKTU, teksPengumumanWaktu } from './teksWaktu';
import { sisaBatas, teksMenitDetik } from './waktuAktif';

interface Props {
  nomor: string | null;
  tingkat: Tingkat;
  detik: number;
  batasMenit: number | null;
  tampilWaktu: boolean;
  saatUbahTampil: () => void;
  saatSimpanKeluar: () => void;
  /** Hanya mode ujian. */
  ujian?: { kaliTambah: number; saatTambah: () => void } | undefined;
}

export function BarKerja({ nomor, tingkat, detik, batasMenit, tampilWaktu, saatUbahTampil, saatSimpanKeluar, ujian }: Props) {
  const sisa = batasMenit === null ? null : sisaBatas(detik, batasMenit);
  const habis = sisa !== null && sisa <= 0;
  const bolehTambah = !!ujian && sisa !== null && !habis && sisa <= AMBANG_PENGUMUMAN_DETIK[0]! && ujian.kaliTambah < BATAS_TAMBAH_WAKTU;
  return (
    <div className="ls-bar-kerja">
      <button type="button" className="tautan-hero" onClick={saatSimpanKeluar}><Ikon nama="kembali" ukuran={18} />{t('kerja.simpan_keluar')}</button>
      <div className="ls-bar-tengah">
        <span className="ls-kode" aria-label={t('kerja.nomor_soal_aria', { nomor: nomor ?? '–' })}>{nomor ?? '–'}</span>
        {ujian && <span className="ls-label">{t('kerja.ujian')}</span>}
        <span className="ls-label">{namaTingkatSoal(tingkat)}</span>
      </div>
      <div className="ls-bar-kanan">
        {ujian && sisa !== null && <span className="sembunyi-visual" aria-live="polite" aria-atomic="true">{teksPengumumanWaktu(sisa, ujian.kaliTambah)}</span>}
        {bolehTambah && <button type="button" className="tautan-hero" onClick={ujian.saatTambah}>{t('latihan.tambah_satu_menit')}</button>}
        <button type="button" className="tautan-hero" aria-pressed={!tampilWaktu} onClick={saatUbahTampil}>{tampilWaktu ? t('kerja.sembunyikan') : t('kerja.tampilkan_waktu')}</button>
        <div className={habis ? 'ls-jam habis' : 'ls-jam'} hidden={!tampilWaktu} aria-live="off">
          {sisa === null ? <>{teksMenitDetik(detik)}<small>{t('kerja.waktu_aktif')}</small></>
            : habis ? <>{teksMenitDetik(-sisa)}<small>{t('kerja.lewat_batas')}</small></>
            : <>{teksMenitDetik(sisa)}<small>{t('kerja.sisa_waktu')}</small></>}
        </div>
      </div>
    </div>
  );
}
