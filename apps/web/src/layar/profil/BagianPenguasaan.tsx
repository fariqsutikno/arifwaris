// Penguasaan (spec §9.1 butir 4): saklar Per kelompok (radar) / Per bab (bar tumpuk + ubin 15 bab) dan kartu Rekor waktu soal hitung.
// Menerima ringkasan 15 bab (tingkat sudah termasuk capaian tersimpan) dan rekor dari rekap server. Ubin bab = tautan ke halaman bab (pemilik).

import { useState, type ReactNode } from 'react';
import { PENDEK_MODUL, type Tingkat } from '@waris/content';
import type { RekapLatihanServer } from '@waris/data';
import { tautanBabLatihan } from '../../rute';
import { t } from '../../terjemah';
import type { BabRingkas } from '../latihanSoal/penguasaanPerangkat';
import { MeterBab } from '../latihanSoal/MeterBab';
import { namaTingkatBab, namaTingkatSoal } from '../latihanSoal/teksTingkat';
import { teksMenitDetik } from '../latihanSoal/waktuAktif';
import { KELOMPOK_PENGUASAAN, nilaiKelompok, pilihRekorWaktu, REKOR_PER_MUAT, tingkatKelompok, type KunciKelompok } from './profil';
import { Radar } from './Radar';

const namaKelompok = (kunci: KunciKelompok) => ({
  mengenal: t('profil.kel_mengenal'), menyaring: t('profil.kel_menyaring'), membagi: t('profil.kel_membagi'), menghitung: t('profil.kel_menghitung'), lanjutan: t('profil.kel_lanjutan'),
})[kunci];
const TINGKAT_DARI_ATAS = [4, 3, 2, 1, 0] as const;
export const WARNA_TINGKAT = ['var(--tingkat-0)', 'var(--tingkat-1)', 'var(--tingkat-2)', 'var(--tingkat-3)', 'var(--tingkat-4)'] as const;
const URUTAN_TINGKAT_SOAL: readonly Tingkat[] = ['dasar', 'menengah', 'sulit'];

export function BagianPenguasaan({ ringkasan, rekor, pengunjung = false }: { ringkasan: readonly BabRingkas[]; rekor: RekapLatihanServer['rekor']; pengunjung?: boolean }) {
  const [mode, setMode] = useState<'radar' | 'bab'>('radar');
  return (
    <section className="ls-bagian" aria-labelledby="pf-judul-penguasaan">
      <div className="ls-kepala">
        <h2 id="pf-judul-penguasaan">{t('profil.penguasaan')}</h2>
        <div className="pf-seg" role="group" aria-label={t('profil.tampilan_penguasaan')}>
          <button type="button" aria-pressed={mode === 'radar'} onClick={() => setMode('radar')}>{t('profil.per_kelompok')}</button>
          <button type="button" aria-pressed={mode === 'bab'} onClick={() => setMode('bab')}>{t('profil.per_bab')}</button>
        </div>
      </div>
      <div className="ls-kartu pf-penguasaan">{mode === 'radar' ? <PerKelompok ringkasan={ringkasan} /> : <PerBab ringkasan={ringkasan} pengunjung={pengunjung} />}</div>
      <RekorWaktu rekor={rekor} />
    </section>
  );
}

function PerKelompok({ ringkasan }: { ringkasan: readonly BabRingkas[] }) {
  const sumbu = KELOMPOK_PENGUASAAN.map(kelompok => {
    const tingkat = tingkatKelompok(kelompok, ringkasan);
    return { kelompok, nama: namaKelompok(kelompok.kunci), nilai: nilaiKelompok(kelompok, ringkasan), tingkat, aria: `${namaKelompok(kelompok.kunci)} ${namaTingkatBab(tingkat)}` };
  });
  return (
    <div className="pf-radar-isi">
      <Radar sumbu={sumbu} aria={t('profil.penguasaan_per_kelompok_aria', { isi: sumbu.map(isi => isi.aria).join(', ') })} />
      <ul className="pf-daftar-kel">
        {sumbu.map(isi => (
          <li key={isi.kelompok.kunci}>
            <span><b>{isi.nama}</b><small>{isi.kelompok.modul.map(modul => PENDEK_MODUL[modul]).join(', ')}</small></span>
            <span className="pf-ub-tk"><MeterBab tingkat={isi.tingkat} /><b className={`pf-l${isi.tingkat}`}>{namaTingkatBab(isi.tingkat)}</b></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PerBab({ ringkasan, pengunjung }: { ringkasan: readonly BabRingkas[]; pengunjung: boolean }) {
  const jumlah = TINGKAT_DARI_ATAS.map(tingkat => ringkasan.filter(bab => bab.tingkat === tingkat).length);
  const urutan = (tingkat: number) => jumlah[TINGKAT_DARI_ATAS.indexOf(tingkat as (typeof TINGKAT_DARI_ATAS)[number])]!;
  return (
    <>
      <div className="pf-tumpuk" role="img" aria-label={TINGKAT_DARI_ATAS.map(tingkat => t('profil.n_bab_tingkat', { tingkat: namaTingkatBab(tingkat), jumlah: urutan(tingkat) })).join(', ')}>
        {TINGKAT_DARI_ATAS.map(tingkat => urutan(tingkat) > 0 && <i key={tingkat} style={{ flex: urutan(tingkat), background: WARNA_TINGKAT[tingkat] }} />)}
      </div>
      <div className="pf-legenda">{TINGKAT_DARI_ATAS.map(tingkat => <span key={tingkat}><i style={{ background: WARNA_TINGKAT[tingkat] }} />{namaTingkatBab(tingkat)} <b>{urutan(tingkat)}</b></span>)}</div>
      <ul className="pf-ubin">
        {ringkasan.map(bab => (
          <li key={bab.modul}>
            {/* Ubin pengunjung bukan tautan: halaman bab memuat riwayat pemilik (spec §9.1 butir 4). */}
            {(pengunjung ? (isi: ReactNode) => <div className="pf-ub">{isi}</div> : (isi: ReactNode) => <a className="pf-ub" href={tautanBabLatihan(bab.modul)}>{isi}</a>)(
              <>
                <span className="pf-ub-no">{bab.modul}</span><span className="pf-ub-nama">{PENDEK_MODUL[bab.modul]}</span>
                <span className="pf-ub-tk"><MeterBab tingkat={bab.tingkat} /><b className={`pf-l${bab.tingkat}`}>{namaTingkatBab(bab.tingkat)}</b></span>
              </>)}
          </li>
        ))}
      </ul>
    </>
  );
}

function RekorWaktu({ rekor }: { rekor: RekapLatihanServer['rekor'] }) {
  const [tingkat, setTingkat] = useState<Tingkat>('dasar');
  const [tampil, setTampil] = useState(REKOR_PER_MUAT);
  const { baris, sisa } = pilihRekorWaktu(rekor, tingkat, tampil);
  return (
    <div className="ls-kartu pf-rekor-waktu">
      <div className="pf-rw-kepala"><h3>{t('profil.rekor_waktu')}</h3>
        <div className="pf-seg" role="group" aria-label={t('profil.tingkat')}>
          {URUTAN_TINGKAT_SOAL.map(isi => <button key={isi} type="button" aria-pressed={tingkat === isi} onClick={() => { setTingkat(isi); setTampil(REKOR_PER_MUAT); }}>{namaTingkatSoal(isi)}</button>)}
        </div></div>
      <p className="ls-sub">{t('profil.rekor_waktu_ket')}</p>
      {baris.length > 0 ? (
        <>
          <table className="ls-tabel-catat"><thead><tr><th>{t('profil.kol_bab')}</th><th>{t('profil.kol_rekor')}</th><th>{t('profil.kol_rata')}</th></tr></thead>
            <tbody>{baris.map(isi => (
              <tr key={isi.modul}><td>{PENDEK_MODUL[isi.modul]}</td><td><b>{teksMenitDetik(isi.rekor)}</b></td>
                <td>{teksMenitDetik(isi.rata)} <span className="ls-sub">{t('profil.dari_n_soal', { jumlah: isi.dari })}</span></td></tr>
            ))}</tbody></table>
          {sisa > 0 && <button type="button" className="ls-tautan pf-lagi" onClick={() => setTampil(lama => lama + REKOR_PER_MUAT)}>{t('profil.tampilkan_n_bab_lagi', { jumlah: Math.min(sisa, REKOR_PER_MUAT) })}</button>}
        </>
      ) : <p className="ls-kosong">{t('profil.belum_ada_rekor', { tingkat: namaTingkatSoal(tingkat) })}</p>}
    </div>
  );
}
