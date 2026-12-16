// Kartu Kecakapan (spec §9.7, mockup `kartuKecakapan`) dan dialog Cara menilai. Menerima status 0–3 per dimensi dari `kecakapan_pengguna`
// (dihitung server oleh `profilKecakapan`); Penalaran tidak dirender sampai ada soalnya. Kotak Tips menunggu konten tim pemilik
// (`tipsKolom`) dan agregat kolom salah dari server: belum dirender (lihat catatan T4).

import type { RekapProfilSaya } from '@waris/data';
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

export function KartuKecakapan({ kecakapan }: { kecakapan: RekapProfilSaya['kecakapan'] }) {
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
