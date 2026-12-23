// Halaman profil pemilik `#/profil` (spec 2026-12-13 §9.1; urutan: kepala → Minggu ini → Pencapaian → Level + Kecakapan → Penguasaan →
// Hasil + Hari berlatih → Di sekitarmu). Tamu: ajakan masuk. Belum pernah menyelesaikan soal: kartu "Profilmu masih kosong".
// Pencapaian = Lencana + Rekor pribadi (Rekor melebar bila belum ada lencana). Aksi: Bagikan profil, Edit profil, Lihat sebagai pengunjung (T5).

import { useEffect, useMemo, useState } from 'react';
import type { BarisSekitar, PorsiLencanaServer, Profil, RekapProfilSaya, Sesi } from '@waris/data';
import { DialogEditProfil, profilAwal } from '../../akun/DialogEditProfil';
import { bacaAntrean } from '../../akun/antrean';
import { VERSI_KEBIJAKAN_PRIVASI } from '../../akun/persetujuan';
import type { RepoAkun } from '../../akun/sinkron';
import { tautanLatihan } from '../../rute';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { gabungDenganServer } from '../latihanSoal/penguasaanAkun';
import { bacaPenguasaanPerangkat } from '../latihanSoal/penguasaanPerangkat';
import { HasilPerTingkat, KalenderBerlatih } from './BagianHasil';
import { MingguIni } from './BagianMingguIni';
import { PencapaianProfil } from './PencapaianProfil';
import { BagianPenguasaan } from './BagianPenguasaan';
import { DialogBagikanProfil } from './DialogBagikanProfil';
import { identitasPemilik, KepalaProfil } from './KepalaProfil';
import { TampilanPengunjung } from './TampilanPengunjung';
import { DialogCaraNilai, KartuKecakapan } from './KartuKecakapan';
import { DialogInfoLevel, KartuLevel } from './KartuLevel';
import { KartuSekitar } from './KartuSekitar';
import { levelDariBab } from './profil';

export function HalamanProfil({ sesi, repo, masuk }: { sesi: Sesi | null; repo: RepoAkun | null; masuk?: (() => void) | undefined }) {
  const [rekap, setRekap] = useState<RekapProfilSaya | null>(null);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [sekitar, setSekitar] = useState<BarisSekitar[]>([]);
  const [porsi, setPorsi] = useState<PorsiLencanaServer | null>(null);
  const [gagal, setGagal] = useState(false);
  const [dialog, setDialog] = useState<'edit' | 'level' | 'nilai' | 'bagikan' | null>(null);
  const [pratinjau, setPratinjau] = useState(false);
  const [versi, setVersi] = useState(0);
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);
  useEffect(() => {
    if (!sesi || !repo) return;
    let hidup = true;
    Promise.all([repo.pengguna.bacaRekapProfil(), repo.pengguna.bacaProfil(), repo.pengguna.bacaSekitarSaya().catch(() => []), repo.bagikan.bacaPorsiLencana().catch(() => null)])
      .then(([r, p, s, porsiLencana]) => { if (hidup) { setRekap(r); setProfil(p); setSekitar(s); setPorsi(porsiLencana); setGagal(false); } })
      .catch(() => { if (hidup) setGagal(true); });
    return () => { hidup = false; };
  }, [sesi?.userId, repo, versi]);

  const ringkasan = useMemo(() => gabungDenganServer(bacaPenguasaanPerangkat(), rekap?.rekap ?? null), [rekap]);
  if (!sesi || !repo) {
    return (
      <main className="halaman-beranda halaman-latihan ls-halaman"><div className="ls-isi">
        <div className="ls-kartu pf-kosong"><span className="pf-kosong-ikon"><Ikon nama="profil" ukuran={30} /></span>
          <h1>{t('profil.tamu_judul')}</h1><p>{t('profil.tamu_isi')}</p>
          {masuk && <button type="button" className="ls-pil ls-pil-jingga" onClick={masuk}>{t('umum.masuk_dengan_google')}</button>}</div>
      </div></main>
    );
  }
  const indeksLevel = levelDariBab(ringkasan);
  const belumTerkirim = bacaAntrean().length;
  const kosong = !!rekap && rekap.rekap.perTingkat.every(isi => isi.mandiri + isi.petunjuk + isi.dibuka === 0) && rekap.mingguIni.soal === 0;
  const jumlahSelesai = rekap?.rekap.perTingkat.reduce((jumlah, isi) => jumlah + isi.mandiri + isi.petunjuk + isi.dibuka, 0) ?? 0;
  const aksiPemilik = (
    <>
      <button type="button" className="ls-pil ls-pil-jingga" onClick={() => setDialog('bagikan')}>{t('profil.bagikan_profil')}</button>
      <button type="button" className="ls-tautan-terang pf-aksi-teks" onClick={() => setDialog('edit')}><Ikon nama="pensil" ukuran={15} />{t('profil.edit_profil')}</button>
      <button type="button" className="ls-tautan-terang pf-aksi-teks" onClick={() => setPratinjau(true)}><Ikon nama="mata" ukuran={15} />{t('profil.lihat_sebagai_pengunjung')}</button>
    </>
  );
  // Pratinjau = persis tampilan pengunjung, disusun dari data pemilik yang sama (tanpa Minggu ini, tips, dan aksi).
  if (pratinjau && rekap) {
    const identitas = identitasPemilik(sesi, profil);
    return (
      <TampilanPengunjung hariIni={rekap.mingguIni.hariIni} catatan={t('profil.pratinjau_pengunjung')}
        data={{ namaLengkap: identitas.nama, namaPengguna: profil?.namaPengguna ?? '', peran: identitas.peran, institusi: identitas.institusi, bio: identitas.bio, foto: identitas.foto,
          bergabung: identitas.bergabung ?? '', rekap: rekap.rekap, kecakapan: rekap.kecakapan, rekorPribadi: rekap.rekorPribadi, lencana: rekap.lencana }} porsi={porsi}
        aksi={<button type="button" className="ls-tautan-terang pf-aksi-teks" onClick={() => setPratinjau(false)}>{t('profil.kembali_ke_pemilik')}</button>} />
    );
  }
  const aturPapan = async (ikut: boolean) => {
    try { await repo.pengguna.aturPersetujuan('papan_peringkat', ikut, VERSI_KEBIJAKAN_PRIVASI); setVersi(lama => lama + 1); } catch { setGagal(true); }
  };

  return (
    <main className="halaman-beranda halaman-latihan ls-halaman pf-halaman">
      <header className="hero-beranda ls-hero pf-hero">
        <KepalaProfil identitas={identitasPemilik(sesi, profil)} indeksLevel={indeksLevel} status={profil?.publik ? 'publik' : 'pribadi'} aksi={aksiPemilik} />
      </header>
      <div className="ls-isi">
        {gagal && <p role="alert" className="peringatan-isian">{t('profil.gagal_dimuat')}</p>}
        {belumTerkirim > 0 && <p role="status" className="peringatan-isian">{t('profil.belum_terkirim', { jumlah: belumTerkirim })}</p>}
        {rekap && (kosong ? (
          <div className="ls-kartu pf-kosong"><span className="pf-kosong-ikon"><Ikon nama="target" ukuran={30} /></span>
            <h2>{t('profil.kosong_judul')}</h2><p>{t('profil.kosong_isi')}</p>
            <a className="ls-pil ls-pil-jingga" href={tautanLatihan()}>{t('latihan.beri_aku_soal')}</a></div>
        ) : (
          <>
            <section className="ls-bagian" aria-labelledby="pf-j-minggu">
              <div className="ls-kepala"><h2 id="pf-j-minggu">{t('profil.minggu_ini')} <span className="ls-label"><Ikon nama="gembok" ukuran={13} />{t('profil.hanya_kamu')}</span></h2><p className="ls-sub">{t('profil.dibanding_minggu_lalu')}</p></div>
              <MingguIni minggu={rekap.mingguIni} />
            </section>
            <PencapaianProfil rekor={rekap.rekorPribadi} lencana={rekap.lencana} porsi={porsi} />
            <section className="ls-bagian pf-dua">
              <div><div className="ls-kepala"><h2>{t('profil.level')}</h2><button type="button" className="ls-tautan" onClick={() => setDialog('level')}>{t('profil.cara_kerja_level')}</button></div>
                <KartuLevel indeksLevel={indeksLevel} ringkasan={ringkasan} /></div>
              <div><div className="ls-kepala"><h2>{t('profil.kecakapan')}</h2><button type="button" className="ls-tautan" onClick={() => setDialog('nilai')}>{t('profil.cara_menilai')}</button></div>
                <KartuKecakapan kecakapan={rekap.kecakapan} kolomTersulit={rekap.kolomTersulit} /></div>
            </section>
            <BagianPenguasaan ringkasan={ringkasan} rekor={rekap.rekap.rekor} />
            <section className="ls-bagian pf-dua">
              <div><div className="ls-kepala"><h2>{t('profil.hasil_soal_hitung')}</h2></div><HasilPerTingkat perTingkat={rekap.rekap.perTingkat} /></div>
              <div><div className="ls-kepala"><h2>{t('profil.hari_berlatih')}</h2></div><KalenderBerlatih perHari={rekap.rekap.perHari} hariIni={rekap.mingguIni.hariIni} /></div>
            </section>
            <section className="ls-bagian" aria-labelledby="pf-j-sekitar">
              <div className="ls-kepala"><h2 id="pf-j-sekitar">{t('profil.sekitar_judul')} <span className="ls-label"><Ikon nama="gembok" ukuran={13} />{t('profil.hanya_kamu')}</span></h2>
                {profil?.ikutPapanPeringkat && <button type="button" className="ls-tautan" onClick={() => void aturPapan(false)}>{t('profil.sembunyikan_namaku')}</button>}</div>
              <KartuSekitar baris={sekitar} ikutPapan={!!profil?.ikutPapanPeringkat} saatAtur={ikut => void aturPapan(ikut)} />
            </section>
          </>
        ))}
      </div>
      {dialog === 'edit' && <DialogEditProfil sesi={sesi} repo={repo} profil={profil} saatTutup={() => setDialog(null)} saatTersimpan={baru => { setProfil(baru); setDialog(null); }} />}
      {dialog === 'bagikan' && <DialogBagikanProfil sesi={sesi} repo={repo} profil={profilAwal(sesi, profil)} ringkasan={ringkasan} soalSelesai={jumlahSelesai}
        saatTutup={() => setDialog(null)} saatBerubah={setProfil} />}
      {dialog === 'level' && <DialogInfoLevel indeksLevel={indeksLevel} saatTutup={() => setDialog(null)} />}
      {dialog === 'nilai' && <DialogCaraNilai saatTutup={() => setDialog(null)} />}
    </main>
  );
}
