// Hitung mundur ujian (kuis dan soal hitung): angka, pengumuman pembaca layar di ambang tertentu, dan Tambah 1 menit.
// Jamnya dari tenggat, bukan dari detik yang dijumlah, jadi tetap tepat walau tab lama tersembunyi.

import { useEffect, useState } from 'react';
import { angka, t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { AMBANG_PENGUMUMAN_DETIK, BATAS_TAMBAH_WAKTU, teksPengumumanWaktu } from './teksWaktu';
import { teksMenitDetik } from './waktuAktif';

const DETIK_PERINGATAN = 30;
const MS_PER_DETIK = 1000;
const TIK_MS = 250;

/** Sisa detik sampai `batas`; `saatHabis` dipanggil sekali saat terlewati. Batas null = tanpa batas. */
export function useHitungMundur(batas: number | null, saatHabis: () => void): number | null {
  const [sekarang, setSekarang] = useState(() => Date.now());
  useEffect(() => {
    if (batas === null) return;
    setSekarang(Date.now());
    const jeda = window.setInterval(() => {
      const kini = Date.now();
      setSekarang(kini);
      if (kini >= batas) { window.clearInterval(jeda); saatHabis(); }
    }, TIK_MS);
    return () => window.clearInterval(jeda);
  }, [batas]); // eslint-disable-line react-hooks/exhaustive-deps
  return batas === null ? null : Math.max(0, Math.ceil((batas - sekarang) / MS_PER_DETIK));
}

export function SisaWaktu({ sisaDetik, kaliTambah, saatTambah }: { sisaDetik: number; kaliTambah: number; saatTambah: () => void }) {
  return (
    <>
      <span className={sisaDetik <= DETIK_PERINGATAN ? 'sisa-waktu hampir' : 'sisa-waktu'} role="timer">
        <Ikon nama="jam" ukuran={16} /> {angka(teksMenitDetik(sisaDetik))}
      </span>
      <span className="sembunyi-visual" aria-live="polite" aria-atomic="true">{teksPengumumanWaktu(sisaDetik, kaliTambah)}</span>
      {sisaDetik <= AMBANG_PENGUMUMAN_DETIK[0]! && kaliTambah < BATAS_TAMBAH_WAKTU && (
        <button type="button" className="tautan-aksi" onClick={saatTambah}>{t('latihan.tambah_satu_menit')}</button>
      )}
    </>
  );
}
