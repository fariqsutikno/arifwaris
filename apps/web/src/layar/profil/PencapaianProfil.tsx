// Bagian Pencapaian di profil pemilik dan pengunjung: Lencana di samping Rekor pribadi; tanpa lencana yang didapat, Rekor memakai lebar penuh.

import type { LencanaServer, PorsiLencanaServer, RekapProfilSaya } from '@waris/data';
import { t } from '../../terjemah';
import { RekorPribadi } from './BagianMingguIni';
import { RakLencana } from './RakLencana';

export function PencapaianProfil({ rekor, lencana, porsi }: { rekor: RekapProfilSaya['rekorPribadi']; lencana: LencanaServer; porsi: PorsiLencanaServer | null }) {
  const rekorBagian = (
    <div><div className="ls-kepala"><h2 id="pf-j-rekor">{t('profil.rekor_pribadi')}</h2></div><RekorPribadi rekor={rekor} /></div>
  );
  if (lencana.didapat.length === 0) return <section className="ls-bagian" aria-labelledby="pf-j-rekor">{rekorBagian}</section>;
  return <section className="ls-bagian pf-dua"><RakLencana lencana={lencana} porsi={porsi} />{rekorBagian}</section>;
}
