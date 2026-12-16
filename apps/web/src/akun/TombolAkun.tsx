// Tombol akun di header (spec akun pengguna "Login"): belum masuk → "Masuk dengan Google"; sudah masuk → tombol berinisial
// email dengan menu Profil, Papan peringkat, dan Keluar. Keluar mengirim perubahan dulu; yang belum terkirim ditanyakan sebelum data perangkat dihapus.
// Tanpa repo (env Supabase kosong) tidak tampil apa pun.

import { useRef, useState } from 'react';
import type { Sesi } from '@waris/data';
import { t } from '../terjemah';
import { DialogKonfirmasi } from '../ui/Dialog';
import { Tombol } from '../ui/komponen';
import { Ikon } from '../ui/Ikon';
import { useTutupDiLuar } from '../ui/tutupDiLuar';
import { tautanPeringkat, tautanProfil } from '../rute';
import { ModalProfil } from './ModalProfil';
import { cabutLangganan } from '../notifikasi/perangkat';
import { keluarDanBersihkan, kirimSebelumKeluar, type RepoAkun } from './sinkron';

export function TombolAkun({ sesi, repo }: { sesi: Sesi | null; repo: RepoAkun | null }) {
  const [galat, setGalat] = useState(false);
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [belumTerkirim, setBelumTerkirim] = useState(0);
  const [profilTerbuka, setProfilTerbuka] = useState(false);
  const akar = useRef<HTMLDivElement>(null);
  useTutupDiLuar(akar, menuTerbuka, () => setMenuTerbuka(false));
  if (!repo) return null;

  const keluar = async () => {
    setBelumTerkirim(0);
    try {
      await cabutLangganan(repo);
      await keluarDanBersihkan(repo);
      window.location.reload();
    } catch {
      setGalat(true);
    }
  };
  const cobaKeluar = async () => {
    setMenuTerbuka(false);
    const sisa = await kirimSebelumKeluar(repo);
    if (sisa > 0) setBelumTerkirim(sisa);
    else await keluar();
  };

  if (!sesi) return (
    <>
      {/* Di HP hanya ikon: header sempit (label tetap dibaca pembaca layar lewat aria-label). */}
      <Tombol varian="secondary" kecil className="tombol-kepala tombol-masuk" aria-label={t('umum.masuk_dengan_google')}
        onClick={() => repo.akun.masukGoogle(window.location.href).catch(() => setGalat(true))}>
        <span className="ikon-masuk"><Ikon nama="profil" ukuran={18} /></span><span className="label-masuk">{t('umum.masuk_dengan_google')}</span>
      </Tombol>
      {galat && <p role="alert" className="pesan-akun">{t('umum.layanan_akun_tidak_tersedia')}</p>}
    </>
  );
  return (
    <div className="menu-akun" ref={akar}>
      <Tombol varian="secondary" kecil className="tombol-kepala" aria-label={sesi.email} aria-haspopup="menu" aria-expanded={menuTerbuka}
        onClick={() => setMenuTerbuka(!menuTerbuka)}>{sesi.email.slice(0, 1).toUpperCase()}</Tombol>
      {menuTerbuka && (
        <div role="menu" className="menu-akun-isi">
          <div className="kepala-menu-akun">
            <span className="avatar-menu" aria-hidden="true">{sesi.email.slice(0, 1).toUpperCase()}</span>
            <span className="email-menu">{sesi.email}</span>
          </div>
          <a className="butir-menu" role="menuitem" href={tautanProfil()} onClick={() => setMenuTerbuka(false)}><Ikon nama="profil" ukuran={18} />{t('akun.profil')}</a>
          <button type="button" role="menuitem" onClick={() => { setMenuTerbuka(false); setProfilTerbuka(true); }}><Ikon nama="daftar" ukuran={18} />{t('profil.pengaturan_akun')}</button>
          <a className="butir-menu" role="menuitem" href={tautanPeringkat()} onClick={() => setMenuTerbuka(false)}><Ikon nama="peringkat" ukuran={18} />{t('akun.papan_peringkat')}</a>
          <button type="button" role="menuitem" className="butir-keluar" onClick={() => void cobaKeluar()}><Ikon nama="keluar" ukuran={18} />{t('umum.keluar')}</button>
        </div>
      )}
      {belumTerkirim > 0 && (
        <DialogKonfirmasi judul={t('umum.keluar')} labelLanjut={t('umum.tetap_keluar')}
          saatBatal={() => setBelumTerkirim(0)} saatLanjut={() => void keluar()}>
          <p>{t('umum.perubahan_belum_terkirim', { jumlah: belumTerkirim })}</p>
        </DialogKonfirmasi>
      )}
      {galat && <p role="alert" className="pesan-akun">{t('umum.gagal_keluar')}</p>}
      {profilTerbuka && <ModalProfil sesi={sesi} repo={repo} saatTutup={() => setProfilTerbuka(false)} saatTersimpan={() => setProfilTerbuka(false)} />}
    </div>
  );
}
