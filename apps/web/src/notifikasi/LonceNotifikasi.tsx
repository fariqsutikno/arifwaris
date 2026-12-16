// Lonceng notifikasi di header: titik jumlah belum dibaca, panel kotak masuk (menu turun di layar lebar, lembar dari bawah di HP),
// dan dua tautan perangkat (aktifkan notifikasi, pasang aplikasi). Membuka panel tidak menandai dibaca; menutupnya yang menandai.

import { useEffect, useRef, useState } from 'react';
import { useTutupDiLuar } from '../ui/tutupDiLuar';
import { Ikon, IkonApi, type NamaIkon } from '../ui/Ikon';
import type { Sesi } from '@waris/data';
import type { RepoAkun } from '../akun/sinkron';
import { bacaBahasa } from '../preferensi';
import { bahasaArab, t } from '../terjemah';
import {
  aturJeda, bacaJedaSampai, bacaNotifikasi, hapusSemuaNotifikasi, PERISTIWA_NOTIFIKASI, tandaiSemuaDibaca, type JenisNotifikasi, type Notifikasi,
} from './gudang';
import { ModalProfil } from '../akun/ModalProfil';
import { bisaDipasang, izinNotifikasi, mintaIzinNotifikasi, pasangAplikasi, PERISTIWA_PASANG, sinkronkanLangganan } from './perangkat';

const IKON_JENIS: Record<Exclude<JenisNotifikasi, 'streak'>, NamaIkon> = { peringkat: 'peringkat', konten: 'segarkan', belajar: 'pelajaran', kasus: 'hitung' };
const JEDA_NOTIFIKASI_MS = 7 * 86_400_000;
const SATUAN_WAKTU: Array<[Intl.RelativeTimeFormatUnit, number]> = [['day', 86_400_000], ['hour', 3_600_000], ['minute', 60_000]];

export function LonceNotifikasi({ sesi, repo }: { sesi: Sesi | null; repo: RepoAkun | null }) {
  const [daftar, setDaftar] = useState<Notifikasi[]>(bacaNotifikasi);
  const [terbuka, setTerbuka] = useState(false);
  const [izin, setIzin] = useState(izinNotifikasi);
  const [dapatDipasang, setDapatDipasang] = useState(bisaDipasang);
  const [profilTerbuka, setProfilTerbuka] = useState(false);
  const [jedaSampai, setJedaSampai] = useState(bacaJedaSampai);
  const akar = useRef<HTMLDivElement>(null);
  const belumDibaca = daftar.filter(ini => !ini.dibaca).length;

  useEffect(() => {
    const segarkan = () => setDaftar(bacaNotifikasi());
    const segarkanPasang = () => setDapatDipasang(bisaDipasang());
    window.addEventListener(PERISTIWA_NOTIFIKASI, segarkan);
    window.addEventListener(PERISTIWA_PASANG, segarkanPasang);
    return () => { window.removeEventListener(PERISTIWA_NOTIFIKASI, segarkan); window.removeEventListener(PERISTIWA_PASANG, segarkanPasang); };
  }, []);

  const aktifkanPerangkat = async () => {
    const hasil = await mintaIzinNotifikasi();
    setIzin(hasil);
    if (hasil === 'granted' && sesi && repo) await sinkronkanLangganan(repo, bacaBahasa() === 'ar' ? 'ar' : 'id');
  };
  // Jeda berlaku di perangkat ini (kotak masuk) dan, bila masuk akun, di server (push) lewat profil (BRD-041).
  const aturJedaNotifikasi = async (sampai: number | null) => {
    aturJeda(sampai);
    setJedaSampai(sampai);
    if (!sesi || !repo) return;
    try {
      const profil = await repo.pengguna.bacaProfil();
      if (profil) await repo.pengguna.simpanProfil({ ...profil, pushJedaSampai: sampai === null ? null : new Date(sampai).toISOString() });
    } catch { /* jeda di perangkat tetap berlaku */ }
  };
  const tutup = () => { setTerbuka(false); if (belumDibaca > 0) tandaiSemuaDibaca(); };
  useTutupDiLuar(akar, terbuka, tutup);

  return (
    <div className="lonceng" ref={akar}>
      <button type="button" className="tombol-lonceng" aria-haspopup="dialog" aria-expanded={terbuka}
        aria-label={belumDibaca > 0 ? t('notifikasi.buka_belum_dibaca', { jumlah: belumDibaca }) : t('notifikasi.buka')}
        onClick={() => (terbuka ? tutup() : setTerbuka(true))}>
        <Ikon nama="lonceng" ukuran={20} />
        {belumDibaca > 0 && <span className="titik-lonceng" aria-hidden="true">{belumDibaca > 9 ? '9+' : belumDibaca}</span>}
      </button>
      {terbuka && (
        <>
          <div className="tirai-lonceng" data-tirai aria-hidden="true" />
          <section className="panel-lonceng" role="dialog" aria-label={t('notifikasi.judul')}>
            <header className="kepala-panel">
              <h2>{t('notifikasi.judul')}</h2>
              <span className="aksi-panel">
                {belumDibaca > 0 && <button type="button" className="tautan-teks" onClick={tandaiSemuaDibaca}>{t('notifikasi.tandai_dibaca')}</button>}
                {daftar.length > 0 && <button type="button" className="tautan-teks" onClick={hapusSemuaNotifikasi}>{t('notifikasi.hapus_semua')}</button>}
              </span>
            </header>
            {daftar.length === 0 ? <p className="kosong-panel">{t('notifikasi.kosong')}</p> : (
              <ul className="daftar-polos daftar-notif">
                {daftar.map(notif => <li key={notif.id}><Butir notif={notif} saatPilih={tutup} /></li>)}
              </ul>
            )}
            <footer className="kaki-panel">
              {jedaSampai
                ? <><span>{t('notifikasi.dijeda_sampai', { tanggal: new Intl.DateTimeFormat(bahasaArab() ? 'ar' : 'id', { day: 'numeric', month: 'short' }).format(jedaSampai) })}</span>
                  <button type="button" className="tautan-teks" onClick={() => void aturJedaNotifikasi(null)}>{t('notifikasi.lanjutkan')}</button></>
                : <button type="button" className="tautan-teks" onClick={() => void aturJedaNotifikasi(Date.now() + JEDA_NOTIFIKASI_MS)}>{t('notifikasi.jeda_7_hari')}</button>}
              {sesi && repo && <button type="button" className="tautan-teks" onClick={() => { tutup(); setProfilTerbuka(true); }}>{t('notifikasi.atur')}</button>}
            </footer>
            {(izin === 'default' || izin === 'denied' || izin === 'granted' || dapatDipasang) && (
              <footer className="kaki-panel">
                {izin === 'default' && <button type="button" className="tautan-teks" onClick={() => void aktifkanPerangkat()}>{t('notifikasi.aktifkan_perangkat')}</button>}
                {izin === 'granted' && <span><Ikon nama="benar" ukuran={14} /> {t('notifikasi.perangkat_aktif')}</span>}
                {izin === 'denied' && <span>{t('notifikasi.perangkat_diblokir')}</span>}
                {dapatDipasang && <button type="button" className="tautan-teks" onClick={() => void pasangAplikasi()}>{t('notifikasi.pasang_aplikasi')}</button>}
              </footer>
            )}
          </section>
        </>
      )}
      {profilTerbuka && sesi && repo && <ModalProfil sesi={sesi} repo={repo} saatTutup={() => setProfilTerbuka(false)} saatTersimpan={() => setProfilTerbuka(false)} />}
    </div>
  );
}

function Butir({ notif, saatPilih }: { notif: Notifikasi; saatPilih: () => void }) {
  const isi = (
    <>
      <span className={`ikon-notif jenis-${notif.jenis}`}>{notif.jenis === 'streak' ? <IkonApi ukuran={20} /> : <Ikon nama={IKON_JENIS[notif.jenis]} ukuran={20} />}</span>
      <span className="teks-notif"><b>{notif.judul}</b><span>{notif.isi}</span><small>{waktuRelatif(notif.waktu)}</small></span>
      {!notif.dibaca && <i className="penanda-baru" aria-label="•" />}
    </>
  );
  return notif.tautan
    ? <a className="butir-notif" href={notif.tautan} onClick={saatPilih}>{isi}</a>
    : <div className="butir-notif">{isi}</div>;
}

function waktuRelatif(waktu: number): string {
  const format = new Intl.RelativeTimeFormat(bahasaArab() ? 'ar' : 'id', { numeric: 'auto' });
  const selisih = waktu - Date.now();
  for (const [satuan, ms] of SATUAN_WAKTU) if (Math.abs(selisih) >= ms) return format.format(Math.round(selisih / ms), satuan);
  return format.format(0, 'second');
}
