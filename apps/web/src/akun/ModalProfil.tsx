// Profil untuk papan peringkat (spec tahap 5 "Web"): nama tampilan, ikut papan (opt-in, UU PDP), avatar, unduh data dan hapus akun,
// zona waktu batas hari. Dibaca & disimpan langsung ke server (tidak lewat antrean). Belum pernah diatur → nama depan
// dari Google, tidak ikut papan, zona waktu perangkat bila termasuk pilihan, selain itu WIB.

import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { GALAT_AKUN_PENULIS, type Profil, type Sesi } from '@waris/data';
import { kabarkanIzinKonteks } from '../amin/sumberAmin';
import { pushDidukung } from '../notifikasi/perangkat';
import { tautanAmin, tautanPrivasi } from '../rute';
import { t } from '../terjemah';
import { DialogKonfirmasi } from '../ui/Dialog';
import { useKembalikanFokus } from '../ui/fokus';
import { VERSI_KEBIJAKAN_PRIVASI } from './persetujuan';
import { aturSimpanRiwayatDiAkun, simpanRiwayatDiAkun } from './antrean';
import { keluarDanBersihkan } from './sinkron';
import { DaftarTautanDibagikan } from './TautanDibagikanSaya';
import { DaftarPerangkat } from './PerangkatSaya';
import { DialogEditProfil } from './DialogEditProfil';
import { Ikon } from '../ui/Ikon';
import type { RepoAkun } from './sinkron';

const PANJANG_NAMA_MAKS = 40;
const ZONA_INDONESIA = ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'];

interface Props {
  sesi: Sesi;
  repo: RepoAkun;
  saatTutup: () => void;
  saatTersimpan: (profil: Profil) => void;
}

export function ModalProfil({ sesi, repo, saatTutup, saatTersimpan }: Props) {
  useKembalikanFokus(saatTutup);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [galat, setGalat] = useState<'muat' | 'simpan' | null>(null);
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [ikutAwal, setIkutAwal] = useState(false);
  const [riwayatDiAkun, setRiwayatDiAkun] = useState(simpanRiwayatDiAkun);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
  const [adaPercakapanAmin, setAdaPercakapanAmin] = useState(false);
  // Null = belum pernah memberi izin, jadi tidak ada yang bisa dicabut (izin pertama diminta di panel AMIN). Tidak bergantung pada saklar AMIN.
  const [izinAmin, setIzinAmin] = useState<{ awal: boolean; kini: boolean } | null>(null);
  const [editTerbuka, setEditTerbuka] = useState(false);
  const [galatAkun, setGalatAkun] = useState<'unduh' | 'hapus' | 'penulis' | null>(null);
  useEffect(() => {
    repo.pengguna.bacaProfil()
      .then(tersimpan => { setProfil(tersimpan ?? profilBawaan(sesi)); setIkutAwal(tersimpan?.ikutPapanPeringkat ?? false); })
      .catch(() => setGalat('muat'));
    repo.pengguna.bacaPersetujuan()
      .then(daftar => { const izin = daftar.find(butir => butir.jenis === 'ai_konteks'); if (izin) setIzinAmin({ awal: izin.setuju, kini: izin.setuju }); })
      .catch(() => setGalat('muat'));
    repo.amin?.bacaDaftarPercakapanAmin().then(daftar => setAdaPercakapanAmin(daftar.length > 0), () => undefined);
  }, []);

  const nama = profil?.namaTampilan.trim() ?? '';
  const simpan = async () => {
    if (!profil || !nama) return;
    setSedangSimpan(true);
    try {
      // Pilihan ikut papan dicatat sebagai persetujuan (terekam, bisa ditarik); profil menyusul agar nama dan avatar tersimpan.
      if (profil.ikutPapanPeringkat !== ikutAwal) await repo.pengguna.aturPersetujuan('papan_peringkat', profil.ikutPapanPeringkat, VERSI_KEBIJAKAN_PRIVASI);
      if (izinAmin && izinAmin.kini !== izinAmin.awal) {
        await repo.pengguna.aturPersetujuan('ai_konteks', izinAmin.kini, VERSI_KEBIJAKAN_PRIVASI);
        kabarkanIzinKonteks(izinAmin.kini);
      }
      await repo.pengguna.simpanProfil({ ...profil, namaTampilan: nama });
      saatTersimpan({ ...profil, namaTampilan: nama });
    } catch {
      setGalat('simpan');
      setSedangSimpan(false);
    }
  };
  const unduhData = async () => {
    setGalatAkun(null);
    try {
      const data = await repo.pengguna.unduhDataSaya();
      const tautan = document.createElement('a');
      tautan.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      tautan.download = 'data-arif-waris.json';
      tautan.click();
      URL.revokeObjectURL(tautan.href);
    } catch { setGalatAkun('unduh'); }
  };
  const hapusAkun = async () => {
    setKonfirmasiHapus(false);
    try {
      await repo.pengguna.hapusAkun();
      await keluarDanBersihkan(repo);
      window.location.reload();
    } catch (galatHapus) {
      setGalatAkun(galatHapus instanceof Error && galatHapus.message === GALAT_AKUN_PENULIS ? 'penulis' : 'hapus');
    }
  };
  const ubah = (sebagian: Partial<Profil>) => setProfil(lama => lama && { ...lama, ...sebagian });

  // Lewat portal ke body: dibuka dari dalam .kepala (sticky, lapis sendiri), dialognya tertutup nav bawah dan Simpan tak bisa ditekan.
  return createPortal(
    <div className="modal-latar">
      <div className="modal-orang modal-kecil" role="dialog" aria-modal="true" aria-label={t('profil.pengaturan_akun')}
        onKeyDown={event => { if (event.key === 'Escape') saatTutup(); }}>
        <header className="kepala-modal netral"><div><h2>{t('profil.pengaturan_akun')}</h2></div></header>
        <div className="isi-modal tumpuk-rapat">
          {galat === 'muat' && <p role="alert" className="peringatan-isian">{t('akun.profil_gagal_dimuat')}</p>}
          {profil && (
            <>
              <button type="button" className="ls-tautan pf-set-edit" onClick={() => setEditTerbuka(true)}><Ikon nama="pensil" ukuran={15} />{t('profil.edit_profil')}</button>
              <section className="pf-set"><h3>{t('profil.set_papan')}</h3>
                <label className="isian-centang">
                  <input type="checkbox" checked={profil.ikutPapanPeringkat} onChange={event => ubah({ ikutPapanPeringkat: event.target.checked })} />
                  <span>{t('akun.tampilkan_namaku_di_papan_peringkat')}</span>
                </label></section>
              {pushDidukung() && <section className="pf-set"><h3>{t('profil.set_notifikasi')}</h3>
                <label className="isian-centang">
                  <input type="checkbox" checked={profil.pushStreak ?? true} onChange={event => ubah({ pushStreak: event.target.checked })} />
                  <span>{t('akun.push_streak')}</span>
                </label>
                <label className="isian-centang">
                  <input type="checkbox" checked={profil.pushPeringkat ?? true} onChange={event => ubah({ pushPeringkat: event.target.checked })} />
                  <span>{t('akun.push_peringkat')}</span>
                </label></section>}
              <section className="pf-set">
                <label className="isian-centang">
                  <input type="checkbox" checked={riwayatDiAkun} onChange={event => { aturSimpanRiwayatDiAkun(event.target.checked); setRiwayatDiAkun(event.target.checked); }} />
                  <span>{t('akun.simpan_riwayat_di_akun')}</span>
                </label></section>
              {izinAmin && <section className="pf-set"><h3>{t('amin.nama')}</h3>
                <label className="isian-centang">
                  <input type="checkbox" checked={izinAmin.kini} aria-describedby="ket-izin-amin" onChange={event => setIzinAmin({ ...izinAmin, kini: event.target.checked })} />
                  <span>{t('amin.izin_akun')}</span>
                </label>
                <small id="ket-izin-amin" className="caption-isian">{t('amin.izin_akun_ket')}</small></section>}
              <section className="pf-set"><h3>{t('profil.set_zona')}</h3>
                <label className="isian isian-kecil">
                  <select value={profil.zonaWaktu} aria-label={t('profil.set_zona')} onChange={event => ubah({ zonaWaktu: event.target.value })}>
                    {pilihanZona(profil.zonaWaktu).map(zona => <option key={zona} value={zona}>{labelZona(zona)}</option>)}
                  </select>
                  <small className="caption-isian">{t('akun.hari_berganti_pukul_00_00_di_zona_ini')}</small>
                </label></section>
              {galat === 'simpan' && <p role="alert" className="peringatan-isian">{t('akun.profil_gagal_disimpan')}</p>}
              <DaftarTautanDibagikan repo={repo.bagikan} />
              <DaftarPerangkat repo={repo.pengguna} />
              <section className="pf-set"><h3>{t('profil.set_data')}</h3>
                <ul className="pf-baris-atur">
                  <li><button type="button" onClick={() => void unduhData()}><span><b>{t('akun.unduh_dataku')}</b><small>{t('profil.set_unduh_ket')}</small></span><Ikon nama="kanan" ukuran={16} /></button></li>
                  {adaPercakapanAmin && <li><a href={tautanAmin()} onClick={saatTutup}><span><b>{t('amin.judul_amin')}</b><small>{t('profil.set_amin_ket')}</small></span><Ikon nama="kanan" ukuran={16} /></a></li>}
                  <li><a href={tautanPrivasi()} target="_blank" rel="noreferrer"><span><b>{t('akun.kebijakan_privasi')}</b><small>{t('profil.set_privasi_ket')}</small></span><Ikon nama="kanan" ukuran={16} /></a></li>
                  <li className="bahaya"><button type="button" onClick={() => setKonfirmasiHapus(true)}><span><b>{t('akun.hapus_akun')}</b><small>{t('profil.set_hapus_ket')}</small></span><Ikon nama="kanan" ukuran={16} /></button></li>
                </ul></section>
              {galatAkun === 'unduh' && <p role="alert" className="peringatan-isian">{t('akun.unduh_data_gagal')}</p>}
              {galatAkun === 'hapus' && <p role="alert" className="peringatan-isian">{t('akun.hapus_akun_gagal')}</p>}
              {galatAkun === 'penulis' && <p role="alert" className="peringatan-isian">{t('akun.hapus_akun_penulis')}</p>}
            </>
          )}
        </div>
        <footer className="kaki-modal">
          <button type="button" className="aw-btn aw-btn-ghost aw-btn-sm" onClick={saatTutup}>{t('umum.batal')}</button>
          <span className="pengisi" />
          <button type="button" className="aw-btn aw-btn-primary aw-btn-sm" aria-busy={sedangSimpan}
            onClick={() => void simpan()}>{t('umum.simpan')}</button>
        </footer>
      </div>
      {editTerbuka && profil && <DialogEditProfil sesi={sesi} repo={repo} profil={profil} saatTutup={() => setEditTerbuka(false)} saatTersimpan={baruProfil => { setProfil(baruProfil); setEditTerbuka(false); }} />}
      {konfirmasiHapus && (
        <DialogKonfirmasi judul={t('akun.hapus_akun')} labelLanjut={t('akun.hapus_akun')} bahaya tanpaNonaktif kataKunci={t('akun.hapus_akun_ketik')}
          saatBatal={() => setKonfirmasiHapus(false)} saatLanjut={() => void hapusAkun()}>
          <p>{t('akun.hapus_akun_isi')}</p>
        </DialogKonfirmasi>
      )}
    </div>,
    document.body,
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
