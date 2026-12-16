// Edit profil (spec §9.3, mockup `gambarEdit`): foto (Google/inisial), nama lengkap, julukan, nama pengguna, peran, institusi, bio.
// "Siapa yang bisa melihat profilmu": memilih publik pertama kali mencatat persetujuan (P7). Disimpan langsung ke server lewat `simpanProfil`.

import { useEffect, useState } from 'react';
import { PERAN_PROFIL, type PeranProfil, type Profil, type Sesi } from '@waris/data';
import { namaPeran } from '../layar/profil/KepalaProfil';
import { PersetujuanPublik } from '../layar/profil/PersetujuanPublik';
import { alamatProfilPublik } from '../domainPublik';
import { VERSI_KEBIJAKAN_PRIVASI } from './persetujuan';
import { t } from '../terjemah';
import { DialogInfo } from '../ui/DialogInfo';
import type { RepoAkun } from './sinkron';

export const POLA_NAMA_PENGGUNA = /^[a-z0-9._]{3,30}$/;
const PANJANG_NAMA_LENGKAP_MAKS = 60;
const PANJANG_JULUKAN_MAKS = 20;
const PANJANG_INSTITUSI_MAKS = 80;
export const PANJANG_BIO_MAKS = 160;

interface Props { sesi: Sesi; repo: RepoAkun; profil: Profil | null; saatTutup: () => void; saatTersimpan: (profil: Profil) => void }

/** Profil bawaan untuk pengguna yang belum punya baris profil (julukan = nama depan). */
export const profilAwal = (sesi: Sesi, profil: Profil | null): Profil =>
  profil ?? { namaTampilan: (sesi.nama ?? '').trim().split(/\s+/)[0] || t('akun.pengguna'), ikutPapanPeringkat: false, tampilkanAvatar: false, zonaWaktu: 'Asia/Jakarta' };

export function DialogEditProfil({ sesi, repo, profil, saatTutup, saatTersimpan }: Props) {
  const awal = profilAwal(sesi, profil);
  const [nilai, setNilai] = useState({
    namaLengkap: awal.namaLengkap ?? sesi.nama ?? '', julukan: awal.namaTampilan, namaPengguna: awal.namaPengguna ?? '',
    peran: awal.peran ?? '', institusi: awal.institusi ?? '', bio: awal.bio ?? '', foto: awal.tampilkanAvatar && !!sesi.avatar,
    publik: !!awal.publik,
  });
  const [setuju, setSetuju] = useState(false);
  const [galat, setGalat] = useState<'pola' | 'dipakai' | 'simpan' | 'setuju' | 'nama' | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const ubah = (sebagian: Partial<typeof nilai>) => { setGalat(null); setNilai(lama => ({ ...lama, ...sebagian })); };
  const nama = nilai.namaPengguna.trim().toLowerCase();
  useEffect(() => { if (nama && !POLA_NAMA_PENGGUNA.test(nama)) setGalat('pola'); }, [nama]);

  const simpan = async () => {
    if (nama && !POLA_NAMA_PENGGUNA.test(nama)) return setGalat('pola');
    const perluSetuju = nilai.publik && !awal.publik;
    if (perluSetuju && !nama) return setGalat('nama');
    if (perluSetuju && !setuju) return setGalat('setuju');
    setMenyimpan(true);
    try {
      if (nama && nama !== awal.namaPengguna && !(await repo.pengguna.namaPenggunaTersedia(nama))) { setMenyimpan(false); return setGalat('dipakai'); }
      const baru: Profil = {
        ...awal, namaTampilan: nilai.julukan.trim() || awal.namaTampilan, tampilkanAvatar: nilai.foto,
        namaLengkap: nilai.namaLengkap.trim() || null, namaPengguna: nama || null, peran: (nilai.peran || null) as PeranProfil | null,
        institusi: nilai.institusi.trim() || null, bio: nilai.bio.trim() || null,
      };
      // Persetujuan dicatat sebelum menyimpan: server menolak publik tanpa persetujuan terakhir = setuju (P7).
      if (perluSetuju) await repo.pengguna.aturPersetujuan('profil_publik', true, VERSI_KEBIJAKAN_PRIVASI);
      const disimpan: Profil = { ...baru, publik: nilai.publik };
      await repo.pengguna.simpanProfil(disimpan);
      saatTersimpan(disimpan);
    } catch { setGalat('simpan'); setMenyimpan(false); }
  };

  return (
    <DialogInfo judul={t('profil.edit_profil')} saatTutup={saatTutup}>
      <fieldset className="pf-foto-pilih"><legend>{t('profil.foto_profil')}</legend>
        <label><input type="radio" name="foto" checked={nilai.foto} disabled={!sesi.avatar} onChange={() => ubah({ foto: true })} />{t('profil.foto_google')}</label>
        <label><input type="radio" name="foto" checked={!nilai.foto} onChange={() => ubah({ foto: false })} />{t('profil.foto_inisial')}</label>
        <small className="caption-isian">{t('profil.foto_dipakai_di')}</small></fieldset>
      <label className="isian isian-kecil"><span>{t('profil.nama_lengkap')}</span>
        <input value={nilai.namaLengkap} maxLength={PANJANG_NAMA_LENGKAP_MAKS} autoComplete="name" onChange={e => ubah({ namaLengkap: e.target.value })} />
        <small className="caption-isian">{t('profil.nama_lengkap_ket')}</small></label>
      <label className="isian isian-kecil"><span>{t('profil.julukan')}</span>
        <input value={nilai.julukan} maxLength={PANJANG_JULUKAN_MAKS} autoComplete="nickname" onChange={e => ubah({ julukan: e.target.value })} />
        <small className="caption-isian">{t('profil.julukan_ket')}</small></label>
      <label className="isian isian-kecil"><span>{t('profil.nama_pengguna')}</span>
        <input value={nilai.namaPengguna} maxLength={30} autoComplete="username" spellCheck={false} aria-invalid={galat === 'pola' || galat === 'dipakai'} onChange={e => ubah({ namaPengguna: e.target.value })} />
        {nama && POLA_NAMA_PENGGUNA.test(nama) && <small className="caption-isian">{t('profil.alamat_profilmu', { tautan: alamatProfilPublik(nama) })}</small>}
        {galat === 'pola' && <small className="isian-salah" role="alert">{t('profil.nama_pengguna_pola')}</small>}
        {galat === 'dipakai' && <small className="isian-salah" role="alert">{t('profil.nama_pengguna_dipakai')}</small>}</label>
      <label className="isian isian-kecil"><span>{t('profil.peran')}</span>
        <select value={nilai.peran} onChange={e => ubah({ peran: e.target.value })}>
          <option value="">{t('profil.peran_kosong')}</option>
          {PERAN_PROFIL.map(peran => <option key={peran} value={peran}>{namaPeran(peran)}</option>)}</select></label>
      <label className="isian isian-kecil"><span>{t('profil.institusi')}</span>
        <input value={nilai.institusi} maxLength={PANJANG_INSTITUSI_MAKS} onChange={e => ubah({ institusi: e.target.value })} /></label>
      <label className="isian isian-kecil"><span>{t('profil.bio')}</span>
        <textarea value={nilai.bio} maxLength={PANJANG_BIO_MAKS} rows={3} onChange={e => ubah({ bio: e.target.value })} />
        <small className="caption-isian">{nilai.bio.length}/{PANJANG_BIO_MAKS}</small></label>
      <fieldset className="pf-foto-pilih"><legend>{t('profil.siapa_melihat')}</legend>
        <label><input type="radio" name="publik" checked={!nilai.publik} onChange={() => ubah({ publik: false })} />{t('profil.hanya_kamu')}</label>
        <small className="caption-isian">{t('profil.lihat_hanya_kamu_ket')}</small>
        <label><input type="radio" name="publik" checked={nilai.publik} onChange={() => ubah({ publik: true })} />{t('profil.lihat_siapa_pun')}</label>
        <small className="caption-isian">{t('profil.lihat_siapa_pun_ket')}</small></fieldset>
      {nilai.publik && !awal.publik && (
        <PersetujuanPublik setuju={setuju} saatUbah={nilaiBaru => { setSetuju(nilaiBaru); setGalat(null); }}
          galat={galat === 'setuju' ? t('profil.publik_setuju_wajib') : galat === 'nama' ? t('profil.publik_perlu_nama') : null} />
      )}
      {galat === 'simpan' && <p role="alert" className="peringatan-isian">{t('akun.profil_gagal_disimpan')}</p>}
      <footer className="kaki-modal">
        <button type="button" className="aw-btn aw-btn-ghost aw-btn-sm" onClick={saatTutup}>{t('umum.batal')}</button>
        <span className="pengisi" />
        <button type="button" className="aw-btn aw-btn-primary aw-btn-sm" onClick={() => void simpan()} aria-busy={menyimpan}>{t('umum.simpan')}</button>
      </footer>
    </DialogInfo>
  );
}
