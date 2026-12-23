// Profil orang lain `/@nama` (spec 2026-12-13 §9.5). Memuat lewat `bacaProfilPublik` (RPC `profil_publik`, boleh tanpa login).
// Profil pribadi dan nama yang tidak ada memberi layar yang sama persis, supaya nama pengguna tidak bisa ditebak keberadaannya.

import { useEffect, useState } from 'react';
import type { PorsiLencanaServer, ProfilPublik } from '@waris/data';
import type { RepoAkun } from '../../akun/sinkron';
import { TAUTAN_BERANDA } from '../../rute';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { TampilanPengunjung } from './TampilanPengunjung';

type Keadaan = { status: 'memuat' } | { status: 'gagal' } | { status: 'tidak-ada' } | { status: 'ada'; data: ProfilPublik; porsi: PorsiLencanaServer | null };

/** Tanggal lokal pengunjung (YYYY-MM-DD) untuk menaruh hari ini di kalender. */
const hariIniLokal = (): string => new Date().toLocaleDateString('sv-SE');

export function HalamanProfilPublik({ nama, repo }: { nama: string; repo: RepoAkun | null }) {
  const [keadaan, setKeadaan] = useState<Keadaan>({ status: 'memuat' });
  useEffect(() => {
    if (!repo) { setKeadaan({ status: 'tidak-ada' }); return; }
    let hidup = true;
    setKeadaan({ status: 'memuat' });
    Promise.all([repo.bagikan.bacaProfilPublik(nama), repo.bagikan.bacaPorsiLencana().catch(() => null)])
      .then(([data, porsi]) => { if (hidup) setKeadaan(data ? { status: 'ada', data, porsi } : { status: 'tidak-ada' }); })
      .catch(() => { if (hidup) setKeadaan({ status: 'gagal' }); });
    return () => { hidup = false; };
  }, [nama, repo]);

  if (keadaan.status === 'ada') return <TampilanPengunjung data={keadaan.data} porsi={keadaan.porsi} hariIni={hariIniLokal()} />;
  return (
    <main className="halaman-beranda halaman-latihan ls-halaman"><div className="ls-isi">
      {keadaan.status === 'memuat' && <p className="ls-sub" role="status">{t('bagikan.memuat')}</p>}
      {keadaan.status === 'gagal' && <p role="alert" className="peringatan-isian">{t('profil.gagal_dimuat')}</p>}
      {keadaan.status === 'tidak-ada' && (
        <div className="ls-kartu pf-kosong"><span className="pf-kosong-ikon"><Ikon nama="profil" ukuran={30} /></span>
          <h1>{t('profil.tidak_tersedia_judul')}</h1><p>{t('profil.tidak_tersedia_isi')}</p>
          <a className="ls-tautan" href={TAUTAN_BERANDA}>{t('bagikan.ke_beranda')}</a></div>
      )}
    </div></main>
  );
}
