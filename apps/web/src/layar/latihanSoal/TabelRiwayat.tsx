// Tabel Riwayat (spec 2026-12-13 §8, mockup `tabelRiwayat`): dipakai halaman Riwayat dan "Riwayat di bab ini" di halaman bab.
// Kolom: nomor soal · bab · tingkat · hasil · waktu (+ Rekor) · kapan · Buka. Soal hitung → buka soalnya; kuis → hasil sesi itu.
// Aksi Buka berupa teks/tautan (bukan tombol berbingkai). Isi soal tidak tampil: hanya kode/nomor, bab, tingkat.

import { useEffect, useState } from 'react';
import { PENDEK_MODUL, type SoalHitung } from '@waris/content';
import { adalahKodeGenerator, nomorDariUrutan } from '@waris/latihan';
import { cariSoal } from '../../bank/soalBank';
import { muatBankSoal } from '../../bank/klienBank';
import { tautanHasilKuis } from '../../rute';
import { Ikon } from '../../ui/Ikon';
import { angka, t } from '../../terjemah';
import { predikatDari } from '../../skorKuis';
import { teksPredikat } from '../belajar/teksSkor';
import type { BarisHitung, BarisKuis, BarisRiwayat, HasilRiwayat } from './riwayat';
import { namaTingkatSoal } from './teksTingkat';
import { teksKapan } from './teksWaktu';
import { teksMenitDetik } from './waktuAktif';

interface Props {
  baris: readonly BarisRiwayat[];
  /** Di halaman bab: kolom Bab disembunyikan. */
  tanpaBab?: boolean;
  sekarang: number;
  saatBukaSoal: (soal: SoalHitung) => void;
  muatBank?: typeof muatBankSoal;
}

const labelHasil = (hasil: HasilRiwayat): string =>
  ({ mandiri: t('latihan.riw_h_mandiri'), petunjuk: t('latihan.riw_h_petunjuk'), dibuka: t('latihan.riw_h_dibuka'), belum: t('latihan.riw_h_belum') })[hasil];
const KELAS_HASIL: Record<HasilRiwayat, string> = { mandiri: 'ls-h-mandiri', petunjuk: 'ls-h-petunjuk', dibuka: 'ls-h-dibuka', belum: 'ls-h-belum' };

const namaBab = (baris: BarisHitung | BarisKuis): string => {
  const daftar = baris.jenis === 'hitung' ? baris.modul : baris.modul !== null ? [baris.modul] : [];
  return daftar.length ? daftar.map(modul => PENDEK_MODUL[modul] ?? '').join(', ') : t('latihan.riw_kuis_campur');
};

/** Nomor pendek untuk soal bank (dari server, "–" sebelum diketahui); soal kurasi memakai kodenya. */
function NomorSoal({ kode, muatBank }: { kode: string; muatBank: typeof muatBankSoal }) {
  const bank = adalahKodeGenerator(kode);
  const [nomor, setNomor] = useState<string | null>(null);
  useEffect(() => {
    if (!bank) return;
    let dipakai = true;
    void muatBank().then(repo => repo?.urutanNomorSoal(kode)).then(urutan => { if (dipakai && urutan != null) setNomor(nomorDariUrutan(urutan)); }).catch(() => {});
    return () => { dipakai = false; };
  }, [kode, bank, muatBank]);
  return <span className="ls-kode-riw" aria-label={t('kerja.nomor_soal_aria', { nomor: bank ? nomor ?? '–' : kode })}>{bank ? nomor ?? '–' : kode}</span>;
}

export function TabelRiwayat({ baris, tanpaBab = false, sekarang, saatBukaSoal, muatBank = muatBankSoal }: Props) {
  return (
    <>
      <div className={`ls-riw ls-riw-kepala${tanpaBab ? ' tanpa-bab' : ''}`} aria-hidden="true">
        <span>{t('latihan.riw_kol_nomor')}</span><span>{t('latihan.riw_kol_bab')}</span><span>{t('latihan.riw_kol_tingkat')}</span>
        <span>{t('latihan.riw_kol_hasil')}</span><span>{t('latihan.riw_kol_waktu')}</span><span>{t('latihan.riw_kol_kapan')}</span><span />
      </div>
      <ul className="ls-riw-daftar">
        {baris.map(item => (
          <li key={item.jenis === 'hitung' ? `h-${item.kode}` : `k-${item.id}`} className={`ls-riw${tanpaBab ? ' tanpa-bab' : ''}`}>
            {item.jenis === 'kuis' ? <BarisKuisTabel item={item} sekarang={sekarang} /> : <BarisHitungTabel item={item} sekarang={sekarang} saatBukaSoal={saatBukaSoal} muatBank={muatBank} />}
          </li>
        ))}
      </ul>
    </>
  );
}

function BarisHitungTabel({ item, sekarang, saatBukaSoal, muatBank }: { item: BarisHitung; sekarang: number; saatBukaSoal: Props['saatBukaSoal']; muatBank: typeof muatBankSoal }) {
  const soal = cariSoal(item.kode);
  const waktu = item.detik === null ? null : teksMenitDetik(item.detik);
  return (
    <>
      <NomorSoal kode={item.kode} muatBank={muatBank} />
      <span className="ls-sub">{namaBab(item)}</span>
      <span className="ls-sub">{namaTingkatSoal(item.tingkat)}</span>
      <span className={`ls-hasil ${KELAS_HASIL[item.hasil]}`}><i />{labelHasil(item.hasil)}</span>
      <span className="ls-waktu-sel">
        {waktu === null ? <span className="ls-sub">–</span> : item.hasil === 'belum' ? <span className="ls-sub">{t('latihan.riw_berjalan', { waktu })}</span> : waktu}
        {item.rekor && <span className="ls-label ls-label-jingga"><Ikon nama="peringkat" ukuran={14} />{t('latihan.riw_rekor')}</span>}
      </span>
      <span className="ls-sub">{teksKapan(item.waktu, sekarang)}</span>
      {soal && <button type="button" className="ls-tautan ls-buka" aria-label={t('latihan.riw_buka_aria', { nama: item.kode })} onClick={() => saatBukaSoal(soal)}>{t('latihan.riw_buka')}</button>}
    </>
  );
}

function BarisKuisTabel({ item, sekarang }: { item: BarisKuis; sekarang: number }) {
  const predikat = teksPredikat(predikatDari(item.persen));
  const nama = t('latihan.riw_kuis_n', { jumlah: item.jumlah });
  return (
    <>
      <b>{nama}</b>
      <span className="ls-sub">{namaBab(item)}</span>
      <span className="ls-sub">–</span>
      <span className={`ls-hasil ${item.persen >= 70 ? 'ls-h-mandiri' : 'ls-h-petunjuk'}`}><i />{t('latihan.riw_kuis_nilai', { persen: angka(String(item.persen)), predikat })}</span>
      <span className="ls-sub">–</span>
      <span className="ls-sub">{teksKapan(item.waktu, sekarang)}</span>
      <a className="ls-tautan ls-buka" href={tautanHasilKuis(item.id)} aria-label={t('latihan.riw_buka_aria', { nama })}>{t('latihan.riw_buka')}</a>
    </>
  );
}

