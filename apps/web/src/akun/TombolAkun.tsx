// Tombol akun di header (spec akun pengguna "Login"): belum masuk → "Masuk dengan Google"; sudah masuk → tombol berinisial
// email dengan menu Profil, Papan peringkat, Pengaturan akun, tampilan (bahasa, suara, gerak, tur), dan Keluar. Keluar mengirim perubahan dulu; yang belum terkirim ditanyakan sebelum data perangkat dihapus.
// Tamu, atau tanpa repo (env Supabase kosong): menunya hanya berisi tampilan.

import { useRef, useState } from 'react';
import type { Sesi } from '@waris/data';
import { t } from '../terjemah';
import { DialogKonfirmasi } from '../ui/Dialog';
import { Tombol } from '../ui/komponen';
import { KontrolTampilan } from '../ui/KontrolTampilan';
import { Ikon } from '../ui/Ikon';
import { useTutupDiLuar } from '../ui/tutupDiLuar';
import { tautanPengaturan, tautanPeringkat, tautanProfil } from '../rute';
import { cabutLangganan } from '../notifikasi/perangkat';
import { keluarDanBersihkan, kirimSebelumKeluar, type RepoAkun } from './sinkron';

export function TombolAkun({ sesi, repo, saatTur }: { sesi: Sesi | null; repo: RepoAkun | null; saatTur?: (() => void) | undefined }) {
  const [galat, setGalat] = useState(false);
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [belumTerkirim, setBelumTerkirim] = useState(0);
  const akar = useRef<HTMLDivElement>(null);
  useTutupDiLuar(akar, menuTerbuka, () => setMenuTerbuka(false));
  const tampilan = <KontrolTampilan saatTur={saatTur && (() => { setMenuTerbuka(false); saatTur(); })} />;

  const keluar = async () => {
    if (!repo) return;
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
    if (!repo) return;
    setMenuTerbuka(false);
    const sisa = await kirimSebelumKeluar(repo);
    if (sisa > 0) setBelumTerkirim(sisa);
    else await keluar();
  };

  if (!sesi || !repo) return (
    <>
      {/* Di HP hanya ikon: header sempit (label tetap dibaca pembaca layar lewat aria-label). */}
      {repo && <Tombol varian="secondary" kecil className="tombol-kepala tombol-masuk" aria-label={t('umum.masuk_dengan_google')}
        onClick={() => repo.akun.masukGoogle(window.location.href).catch(() => setGalat(true))}>
        <span className="ikon-masuk"><Ikon nama="profil" ukuran={18} /></span><span className="label-masuk">{t('umum.masuk_dengan_google')}</span>
      </Tombol>}
      <div className="menu-akun" ref={akar}>
        <button type="button" className="tombol-lonceng" aria-label={t('umum.menu_tampilan')} title={t('umum.menu_tampilan')} aria-expanded={menuTerbuka}
          onClick={() => setMenuTerbuka(!menuTerbuka)}><Ikon nama="lainnya" ukuran={18} /></button>
        {menuTerbuka && <div className="menu-akun-isi">{tampilan}</div>}
      </div>
      {galat && <p role="alert" className="pesan-akun">{t('umum.layanan_akun_tidak_tersedia')}</p>}
    </>
  );
  return (
    <div className="menu-akun" ref={akar}>
      {/* Bukan role=menu: isinya memuat pilihan (select) dan sakelar, jadi cukup tombol yang membuka panel. */}
      <button type="button" className="tombol-avatar" aria-label={t('umum.menu_akun')} title={sesi.email} aria-expanded={menuTerbuka}
        onClick={() => setMenuTerbuka(!menuTerbuka)}>{sesi.email.slice(0, 1).toUpperCase()}</button>
      {menuTerbuka && (
        <div className="menu-akun-isi">
          <div className="kepala-menu-akun">
            <span className="avatar-menu" aria-hidden="true">{sesi.email.slice(0, 1).toUpperCase()}</span>
            <span className="email-menu">{sesi.email}</span>
          </div>
          <a href={tautanProfil()} onClick={() => setMenuTerbuka(false)}><Ikon nama="profil" ukuran={18} />{t('akun.profil')}</a>
          <a href={tautanPeringkat()} onClick={() => setMenuTerbuka(false)}><Ikon nama="peringkat" ukuran={18} />{t('akun.papan_peringkat')}</a>
          <a href={tautanPengaturan()} onClick={() => setMenuTerbuka(false)}><Ikon nama="daftar" ukuran={18} />{t('profil.pengaturan_akun')}</a>
          {tampilan}
          <button type="button" className="butir-keluar" onClick={() => void cobaKeluar()}><Ikon nama="keluar" ukuran={18} />{t('umum.keluar')}</button>
        </div>
      )}
      {belumTerkirim > 0 && (
        <DialogKonfirmasi judul={t('umum.keluar')} labelLanjut={t('umum.tetap_keluar')}
          saatBatal={() => setBelumTerkirim(0)} saatLanjut={() => void keluar()}>
          <p>{t('umum.perubahan_belum_terkirim', { jumlah: belumTerkirim })}</p>
        </DialogKonfirmasi>
      )}
      {galat && <p role="alert" className="pesan-akun">{t('umum.gagal_keluar')}</p>}
    </div>
  );
}
