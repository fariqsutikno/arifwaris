// Kartu Kecakapan (spec §9.7, mockup `kartuKecakapan`) dan dialog Cara menilai. Menerima status 0–3 per dimensi dari `kecakapan_pengguna`
// (dihitung server oleh `profilKecakapan`); Penalaran tidak dirender sampai ada soalnya. Kotak Tips (hanya pemilik) dari kolom tersulit
// server + konten `TIPS_KOLOM`; tanpa entri atau tanpa kesalahan tidak dirender.

import { TIPS_KOLOM } from '@waris/content';
import type { RekapProfilSaya } from '@waris/data';
import { tautanBabLatihan } from '../../rute';
import { ATURAN_KECAKAPAN } from '@waris/latihan';
import { t } from '../../terjemah';
import { DialogInfo } from '../../ui/DialogInfo';
import { Ikon } from '../../ui/Ikon';
import { PopoverJangkar } from '../../ui/PopoverJangkar';

const DIMENSI = ['kaidah', 'hisab', 'prosedur', 'kelancaran'] as const;
const nama = (dimensi: (typeof DIMENSI)[number]) => ({ kaidah: t('profil.kc_kaidah'), hisab: t('profil.kc_hisab'), prosedur: t('profil.kc_prosedur'), kelancaran: t('profil.kc_kelancaran') })[dimensi];
const info = (dimensi: (typeof DIMENSI)[number]) => ({ kaidah: t('profil.kc_info_kaidah'), hisab: t('profil.kc_info_hisab'), prosedur: t('profil.kc_info_prosedur'), kelancaran: t('profil.kc_info_kelancaran') })[dimensi];
const status = (nilai: 0 | 1 | 2 | 3) => [t('profil.kc_status_0'), t('profil.kc_status_1'), t('profil.kc_status_2'), t('profil.kc_status_3')][nilai]!;
const TITIK = [1, 2, 3] as const;

export function KartuKecakapan({ kecakapan, kolomTersulit = null }: { kecakapan: RekapProfilSaya['kecakapan']; kolomTersulit?: string | null }) {
  const tips = kolomTersulit ? TIPS_KOLOM[kolomTersulit] : undefined;
  return (
    <div className="ls-kartu pf-kecakapan">
      <ul>
        {DIMENSI.map(dimensi => {
          const isi = kecakapan.find(baris => baris.dimensi === dimensi) ?? { status: 0 as const, jumlahSoal: 0 };
          return (
            <li key={dimensi}>
              <div className="pf-kc-nama"><b>{nama(dimensi)}</b>
                <PopoverJangkar label={t('profil.apa_itu', { nama: nama(dimensi) })} judul={nama(dimensi)}>{info(dimensi)}</PopoverJangkar></div>
              <span className="pf-titik" aria-hidden="true">{TITIK.map(titik => <i key={titik} className={titik <= isi.status ? 'on' : ''} />)}</span>
              <span className={`pf-kc-status${isi.status ? '' : ' belum'}`}>{status(isi.status)}
                {isi.status === 0 && isi.jumlahSoal < ATURAN_KECAKAPAN.soalMin && <small>{t('profil.n_dari_m_soal', { jumlah: isi.jumlahSoal, min: ATURAN_KECAKAPAN.soalMin })}</small>}</span>
            </li>
          );
        })}
      </ul>
      {tips && (
        <div className="pf-tips"><span className="pf-tips-ikon" aria-hidden="true"><Ikon nama="lampu" ukuran={18} /></span>
          <div><b>{tips.judul}</b><p>{tips.teks}</p><a href={tautanBabLatihan(tips.modul)}>{tips.aksi}</a></div></div>
      )}
    </div>
  );
}

export function DialogCaraNilai({ saatTutup }: { saatTutup: () => void }) {
  const butir = [
    { ikon: 'kalender', judul: t('profil.cn_sebulan'), isi: t('profil.cn_sebulan_isi', { hari: ATURAN_KECAKAPAN.rentangHari }) },
    { ikon: 'mata', judul: t('profil.cn_sendiri'), isi: t('profil.cn_sendiri_isi') },
    { ikon: 'target', judul: t('profil.cn_minimal', { jumlah: ATURAN_KECAKAPAN.soalMin }), isi: t('profil.cn_minimal_isi', { jumlah: ATURAN_KECAKAPAN.soalMin }) },
    { ikon: 'naik', judul: t('profil.cn_bertahap'), isi: t('profil.cn_bertahap_isi') },
  ] as const;
  return (
    <DialogInfo judul={t('profil.cara_menilai_kecakapan')} saatTutup={saatTutup}>
      <ul className="pf-aturan">{butir.map(isi => <li key={isi.ikon}><Ikon nama={isi.ikon} ukuran={18} /><span><b>{isi.judul}</b><br />{isi.isi}</span></li>)}</ul>
    </DialogInfo>
  );
}
