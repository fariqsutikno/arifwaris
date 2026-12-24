// Pengaturan akun `#/pengaturan` (keputusan pemilik 2026-12-23): halaman, bukan dialog, dikelompokkan menurut tujuan pengguna.
// Tiap sakelar langsung disimpan ke server (tanpa tombol Simpan); gagal → keadaan dibaca ulang dari server dan pesannya tampil.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { GALAT_AKUN_PENULIS, type Profil, type Sesi } from '@waris/data';
import { aturSimpanRiwayatDiAkun, simpanRiwayatDiAkun } from '../../akun/antrean';
import { DialogEditProfil } from '../../akun/DialogEditProfil';
import { DaftarPerangkat } from '../../akun/PerangkatSaya';
import { VERSI_KEBIJAKAN_PRIVASI } from '../../akun/persetujuan';
import { keluarDanBersihkan, type RepoAkun } from '../../akun/sinkron';
import { DaftarTautanDibagikan } from '../../akun/TautanDibagikanSaya';
import { kabarkanIzinKonteks } from '../../amin/sumberAmin';
import { pushDidukung } from '../../notifikasi/perangkat';
import { tautanAmin, tautanPrivasi } from '../../rute';
import { t } from '../../terjemah';
import { DialogKonfirmasi } from '../../ui/Dialog';
import { HeroMini } from '../../ui/Hero';
import { Ikon } from '../../ui/Ikon';
import { Toast, type IsiToast } from '../../ui/Toast';

const PANJANG_NAMA_MAKS = 40;
const ZONA_INDONESIA = ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'];

type Selesai = Promise<void>;
type Galat = 'muat' | 'simpan' | 'unduh' | 'hapus' | 'penulis';
const TEKS_GALAT = (): Record<Galat, string> => ({
  muat: t('akun.profil_gagal_dimuat'), simpan: t('akun.pilihan_gagal_disimpan'), unduh: t('akun.unduh_data_gagal'),
  hapus: t('akun.hapus_akun_gagal'), penulis: t('akun.hapus_akun_penulis'),
});

export function HalamanPengaturan({ sesi, repo, masuk }: { sesi: Sesi | null; repo: RepoAkun | null; masuk?: (() => void) | undefined }) {
  return (
    <main className="halaman-beranda halaman-materi">
      <HeroMini judul={t('profil.pengaturan_akun')} keterangan={sesi && repo ? t('profil.atur_ket') : t('profil.atur_tamu')} ikon="profil" />
      <div className="isi-atur">
        {sesi && repo ? <IsiPengaturan sesi={sesi} repo={repo} />
          : masuk && <button type="button" className="aw-btn aw-btn-primary" onClick={masuk}>{t('umum.masuk_dengan_google')}</button>}
      </div>
    </main>
  );
}

function IsiPengaturan({ sesi, repo }: { sesi: Sesi; repo: RepoAkun }) {
  const [profil, setProfil] = useState<Profil | null>(null);
  // Null = belum pernah memberi izin, jadi tidak ada yang bisa dicabut (izin pertama diminta di panel AMIN). Tidak bergantung pada saklar AMIN.
  const [izinAmin, setIzinAmin] = useState<boolean | null>(null);
  const [adaPercakapanAmin, setAdaPercakapanAmin] = useState(false);
  const [riwayatDiAkun, setRiwayatDiAkun] = useState(simpanRiwayatDiAkun);
  const [galat, setGalat] = useState<Galat | null>(null);
  const [toast, setToast] = useState<IsiToast | null>(null);
  const [dialog, setDialog] = useState<'edit' | 'hapus' | null>(null);
  const terkini = useRef<Profil | null>(null);
  const antrean = useRef<Selesai>(Promise.resolve());

  const pasangProfil = (baru: Profil) => { terkini.current = baru; setProfil(baru); };
  const muat = async () => {
    pasangProfil(await repo.pengguna.bacaProfil() ?? profilBawaan(sesi));
    setIzinAmin((await repo.pengguna.bacaPersetujuan()).find(butir => butir.jenis === 'ai_konteks')?.setuju ?? null);
  };
  useEffect(() => {
    muat().catch(() => setGalat('muat'));
    repo.amin?.bacaDaftarPercakapanAmin().then(daftar => setAdaPercakapanAmin(daftar.length > 0), () => undefined);
  }, [repo, sesi.userId]);

  // Satu per satu: simpanProfil menulis seluruh profil, jadi dua klik cepat yang tiba terbalik akan saling menimpa.
  const simpan = (kirim: () => Selesai) => {
    setGalat(null);
    antrean.current = antrean.current.then(kirim).then(() => setToast({ teks: t('profil.atur_tersimpan') }))
      .catch(async () => { setGalat('simpan'); await muat().catch(() => undefined); });
  };
  const ubahProfil = (sebagian: Partial<Profil>, sebelum?: () => Selesai) => {
    pasangProfil({ ...terkini.current!, ...sebagian });
    simpan(async () => { await sebelum?.(); await repo.pengguna.simpanProfil(terkini.current!); });
  };
  // Ikut papan dicatat sebagai persetujuan (terekam, bisa ditarik) sebelum profilnya disimpan.
  const aturPapan = (ikut: boolean) =>
    ubahProfil({ ikutPapanPeringkat: ikut }, () => repo.pengguna.aturPersetujuan('papan_peringkat', ikut, VERSI_KEBIJAKAN_PRIVASI));
  const aturAmin = (setuju: boolean) => {
    setIzinAmin(setuju);
    simpan(async () => { await repo.pengguna.aturPersetujuan('ai_konteks', setuju, VERSI_KEBIJAKAN_PRIVASI); kabarkanIzinKonteks(setuju); });
  };
  const aturRiwayat = (simpanDiAkun: boolean) => { aturSimpanRiwayatDiAkun(simpanDiAkun); setRiwayatDiAkun(simpanDiAkun); setToast({ teks: t('profil.atur_tersimpan') }); };

  const unduhData = async () => {
    setGalat(null);
    try {
      const data = await repo.pengguna.unduhDataSaya();
      const tautan = document.createElement('a');
      tautan.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      tautan.download = 'data-arif-waris.json';
      tautan.click();
      URL.revokeObjectURL(tautan.href);
    } catch { setGalat('unduh'); }
  };
  const hapusAkun = async () => {
    setDialog(null);
    try {
      await repo.pengguna.hapusAkun();
      await keluarDanBersihkan(repo);
      window.location.reload();
    } catch (galatHapus) {
      setGalat(galatHapus instanceof Error && galatHapus.message === GALAT_AKUN_PENULIS ? 'penulis' : 'hapus');
    }
  };

  const pesanGalat = galat && <p role="alert" className="peringatan-isian">{TEKS_GALAT()[galat]}</p>;
  if (!profil) return pesanGalat ?? <p role="status">{t('akun.memuat')}</p>;
  return (
    <>
      {pesanGalat}
      <div className="kartu-atur">
        <button type="button" className="baris-atur" onClick={() => setDialog('edit')}>
          <span className="avatar-menu" aria-hidden="true">{profil.namaTampilan.slice(0, 1).toUpperCase()}</span>
          <TeksBaris judul={profil.namaTampilan} keterangan={t('profil.atur_profil_ket')} /><Ikon nama="kanan" ukuran={18} />
        </button>
      </div>
      <Kelompok judul={t('profil.atur_terlihat')}>
        <BarisSakelar judul={t('akun.papan_peringkat')} keterangan={t('profil.atur_papan_ket')} nyala={profil.ikutPapanPeringkat} saatUbah={aturPapan} />
        <DaftarTautanDibagikan repo={repo.bagikan} />
      </Kelompok>
      <Kelompok judul={pushDidukung() ? t('profil.atur_pengingat') : t('profil.atur_waktu')}>
        {pushDidukung() && <>
          <BarisSakelar judul={t('profil.atur_push_streak')} keterangan={t('profil.atur_push_streak_ket')} nyala={profil.pushStreak ?? true} saatUbah={pushStreak => ubahProfil({ pushStreak })} />
          <BarisSakelar judul={t('profil.atur_push_peringkat')} keterangan={t('profil.atur_push_peringkat_ket')} nyala={profil.pushPeringkat ?? true} saatUbah={pushPeringkat => ubahProfil({ pushPeringkat })} />
        </>}
        <label className="baris-atur">
          <TeksBaris judul={t('profil.set_zona')} keterangan={t('akun.hari_berganti_pukul_00_00_di_zona_ini')} />
          <select aria-label={t('profil.set_zona')} value={profil.zonaWaktu} onChange={event => ubahProfil({ zonaWaktu: event.target.value })}>
            {pilihanZona(profil.zonaWaktu).map(zona => <option key={zona} value={zona}>{labelZona(zona)}</option>)}
          </select>
        </label>
      </Kelompok>
      <DaftarPerangkat repo={repo.pengguna} />
      <Kelompok judul={t('profil.atur_data')}>
        <BarisSakelar judul={t('profil.atur_riwayat')} keterangan={t('profil.atur_riwayat_ket')} nyala={riwayatDiAkun} saatUbah={aturRiwayat} />
        {izinAmin !== null && <BarisSakelar judul={t('profil.atur_amin')} keterangan={t('amin.izin_akun_ket')} nyala={izinAmin} saatUbah={aturAmin} />}
        {adaPercakapanAmin && <a className="baris-atur" href={tautanAmin()}><TeksBaris judul={t('amin.judul_amin')} keterangan={t('profil.set_amin_ket')} /><Ikon nama="kanan" ukuran={18} /></a>}
        <button type="button" className="baris-atur" onClick={() => void unduhData()}><TeksBaris judul={t('akun.unduh_dataku')} keterangan={t('profil.set_unduh_ket')} /><Ikon nama="unduh" ukuran={18} /></button>
        <a className="baris-atur" href={tautanPrivasi()}><TeksBaris judul={t('akun.kebijakan_privasi')} keterangan={t('profil.set_privasi_ket')} /><Ikon nama="kanan" ukuran={18} /></a>
      </Kelompok>
      <div className="kartu-atur">
        <button type="button" className="baris-atur bahaya" onClick={() => setDialog('hapus')}><TeksBaris judul={t('akun.hapus_akun')} keterangan={t('profil.set_hapus_ket')} /><Ikon nama="kanan" ukuran={18} /></button>
      </div>
      <Toast isi={toast} saatHilang={() => setToast(null)} />
      {dialog === 'edit' && <DialogEditProfil sesi={sesi} repo={repo} profil={profil} saatTutup={() => setDialog(null)}
        saatTersimpan={baru => { pasangProfil(baru); setDialog(null); }} />}
      {dialog === 'hapus' && (
        <DialogKonfirmasi judul={t('akun.hapus_akun')} labelLanjut={t('akun.hapus_akun')} bahaya tanpaNonaktif kataKunci={t('akun.hapus_akun_ketik')}
          saatBatal={() => setDialog(null)} saatLanjut={() => void hapusAkun()}>
          <p>{t('akun.hapus_akun_isi')}</p>
        </DialogKonfirmasi>
      )}
    </>
  );
}

function Kelompok({ judul, children }: { judul: string; children: ReactNode }) {
  return <section className="kelompok-atur"><h2>{judul}</h2><div className="kartu-atur">{children}</div></section>;
}

const TeksBaris = ({ judul, keterangan }: { judul: string; keterangan: string }) => <span className="teks-atur"><b>{judul}</b><small>{keterangan}</small></span>;

function BarisSakelar({ judul, keterangan, nyala, saatUbah }: { judul: string; keterangan: string; nyala: boolean; saatUbah: (nyala: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={nyala} aria-label={judul} className="baris-atur" onClick={() => saatUbah(!nyala)}>
      <TeksBaris judul={judul} keterangan={keterangan} /><span className="rel-atur" aria-hidden="true" />
    </button>
  );
}

function profilBawaan(sesi: Sesi): Profil {
  // Sama dengan nama_bawaan di SQL: bukan awalan email, supaya alamatnya tidak tampil di papan.
  const namaDepan = (sesi.nama ?? '').trim().split(/\s+/)[0] || t('akun.pengguna');
  const zonaPerangkat = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return {
    namaTampilan: namaDepan.slice(0, PANJANG_NAMA_MAKS), ikutPapanPeringkat: false, tampilkanAvatar: false,
    zonaWaktu: ZONA_INDONESIA.includes(zonaPerangkat) ? zonaPerangkat : 'Asia/Jakarta',
  };
}

/** Tiga zona Indonesia, ditambah zona perangkat dan zona tersimpan bila di luar negeri. */
const pilihanZona = (tersimpan: string): string[] =>
  [...new Set([...ZONA_INDONESIA, Intl.DateTimeFormat().resolvedOptions().timeZone, tersimpan])];

function labelZona(zona: string): string {
  switch (zona) {
    case 'Asia/Jakarta': return t('akun.zona_wib');
    case 'Asia/Makassar': return t('akun.zona_wita');
    case 'Asia/Jayapura': return t('akun.zona_wit');
    default: return zona;
  }
}
