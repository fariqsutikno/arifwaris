// Layar Riwayat (`#/latihan/riwayat`, spec 2026-12-13 §8): soal hitung dan kuis yang pernah dibuka, terbaru dulu, dengan saringan
// jenis/hasil/bab. Tamu: dari perangkat. Akun: dari server (`riwayat_latihan_saya`) digabung dengan yang belum tersinkron.
// Muat bertahap 30 baris (USULAN §8); isi soal tetap rahasia (hanya nomor, bab, tingkat).

import { useEffect, useMemo, useRef, useState } from 'react';
import type { SoalHitung } from '@waris/content';
import type { Sesi } from '@waris/data';
import type { RepoAkun } from '../../akun/sinkron';
import { muatBankSoal } from '../../bank/klienBank';
import type { Kasus } from '../../kasus';
import { tautanLatihan } from '../../rute';
import { Ikon } from '../../ui/Ikon';
import { useCahayaIkutKursor } from '../../ui/sorotan';
import { t } from '../../terjemah';
import { KotakNomorSoal } from './KotakNomorSoal';
import { gabungRiwayat, saringRiwayat, SARINGAN_AWAL, type SaringanRiwayat } from './riwayat';
import { bacaRiwayatPerangkat } from './riwayatPerangkat';
import { TabelRiwayat } from './TabelRiwayat';
import { useMulaiLatihan } from './useMulaiLatihan';
import { useRiwayatServer } from './useDataAkun';
import { PENDEK_MODUL } from '@waris/content';

const HALAMAN_BARIS = 30;

interface Props {
  bab?: number | undefined;
  kasusSekarang: Kasus | null;
  sesi?: Sesi | null | undefined;
  repo?: RepoAkun | null | undefined;
  saatKerjakan: (soal: SoalHitung) => void;
  muatBank?: typeof muatBankSoal;
  sekarang?: () => number;
}

export function HalamanRiwayat({ bab, kasusSekarang, sesi, repo, saatKerjakan, muatBank = muatBankSoal, sekarang = Date.now }: Props) {
  const hero = useRef<HTMLElement>(null);
  useCahayaIkutKursor(hero);
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);

  const [saringan, setSaringan] = useState<SaringanRiwayat>({ ...SARINGAN_AWAL, bab: bab ?? null });
  const [tampilBanyak, setTampilBanyak] = useState(HALAMAN_BARIS);
  const server = useRiwayatServer(sesi, repo, HALAMAN_BARIS);
  const semua = useMemo(() => gabungRiwayat(bacaRiwayatPerangkat(), server.baris), [server.baris]);
  const terlihat = saringRiwayat(semua, saringan);
  const bukaSoal = useMulaiLatihan({ ringkasan: [], babSedang: 1, kasusSekarang, saatKerjakan, muatBank });

  const ubah = (bagian: Partial<SaringanRiwayat>) => { setSaringan(lama => ({ ...lama, ...bagian })); setTampilBanyak(HALAMAN_BARIS); };
  // Memilih hasil memaksa jenis = soal hitung (kuis tidak punya predikat soal hitung).
  const pilihHasil = (hasil: SaringanRiwayat['hasil']) => ubah(hasil === 'semua' ? { hasil } : { hasil, jenis: 'hitung' });
  const muatLagi = () => {
    setTampilBanyak(lama => lama + HALAMAN_BARIS);
    if (!server.sudahSemua) server.muatLagi();
  };
  const chip = (nama: string, aktif: boolean, saat: () => void) => <button type="button" className="ls-chip" aria-pressed={aktif} onClick={saat}>{nama}</button>;

  return (
    <main className="halaman-beranda halaman-latihan ls-halaman">
      <header className="hero-beranda ls-hero" ref={hero}>
        <div className="ls-hero-isi">
          <a className="ls-balik" href={tautanLatihan()}><Ikon nama="kembali" ukuran={18} />{t('latihan.riw_balik')}</a>
          <h1>{t('latihan.riw_judul')}</h1>
          <p className="lead">{t('latihan.riw_lead')}</p>
        </div>
        <KotakNomorSoal saatBuka={soal => bukaSoal.bukaSoal(soal)} muatBank={muatBank} />
      </header>

      <div className="ls-isi">
        {server.gagal && <p className="ls-sub" role="status">{t('latihan.riw_dari_server_gagal')}</p>}
        {semua.length > 0 && (
          <div className="ls-saring">
            <div className="ls-grup-chip"><span>{t('latihan.riw_jenis')}</span>
              {chip(t('latihan.riw_semua'), saringan.jenis === 'semua', () => ubah({ jenis: 'semua' }))}
              {chip(t('latihan.riw_jenis_hitung'), saringan.jenis === 'hitung', () => ubah({ jenis: 'hitung' }))}
              {chip(t('latihan.riw_jenis_kuis'), saringan.jenis === 'kuis', () => ubah({ jenis: 'kuis', hasil: 'semua' }))}
            </div>
            <div className="ls-grup-chip"><span>{t('latihan.riw_hasil')}</span>
              {chip(t('latihan.riw_semua'), saringan.hasil === 'semua', () => pilihHasil('semua'))}
              {chip(t('latihan.riw_saring_jawaban'), saringan.hasil === 'jawaban', () => pilihHasil('jawaban'))}
              {chip(t('latihan.riw_saring_petunjuk'), saringan.hasil === 'petunjuk', () => pilihHasil('petunjuk'))}
              {chip(t('latihan.riw_saring_belum'), saringan.hasil === 'belum', () => pilihHasil('belum'))}
            </div>
            {saringan.bab !== null && (
              <div className="ls-grup-chip"><span>{t('latihan.riw_bab')}</span>
                <button type="button" className="ls-chip ls-chip-hapus" aria-pressed="true" aria-label={t('latihan.riw_hapus_bab', { bab: PENDEK_MODUL[saringan.bab] ?? '' })} onClick={() => ubah({ bab: null })}>
                  {PENDEK_MODUL[saringan.bab]}<Ikon nama="salah" ukuran={14} />
                </button>
              </div>
            )}
          </div>
        )}
        <div className="ls-kartu">
          {terlihat.length > 0
            ? <TabelRiwayat baris={terlihat.slice(0, tampilBanyak)} sekarang={sekarang()} saatBukaSoal={soal => bukaSoal.bukaSoal(soal)} muatBank={muatBank} />
            : <p className="ls-kosong">{semua.length > 0
              ? <>{t('latihan.riw_kosong_saringan')} <button type="button" className="ls-tautan" onClick={() => setSaringan(SARINGAN_AWAL)}>{t('latihan.riw_tampilkan_semua')}</button></>
              : t('latihan.riw_kosong')}</p>}
        </div>
        {(terlihat.length > tampilBanyak || (!server.sudahSemua && repo && sesi && terlihat.length >= tampilBanyak)) && (
          <button type="button" className="ls-tautan ls-lagi" onClick={muatLagi}>{t('latihan.riw_muat_lagi')}</button>
        )}
      </div>
      {bukaSoal.perangkat}
    </main>
  );
}
