// "Minggu ini" (hanya pemilik) dan "Rekor pribadi" (spec §9.1 butir 2–3): angka dari `rekap_profil_saya`, selisih terhadap pekan lalu,
// tujuh kotak hari (kotak terakhir = hari ini). Tidak menghitung apa pun sendiri kecuali selisih dan susunan kotak.

import type { RekapProfilSaya } from '@waris/data';
import { PENDEK_MODUL } from '@waris/content';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { teksMenitDetik } from '../latihanSoal/waktuAktif';
import { selisihMinggu, urutanHariMinggu } from './profil';

const HURUF_HARI = () => [t('profil.huruf_senin'), t('profil.huruf_selasa'), t('profil.huruf_rabu'), t('profil.huruf_kamis'), t('profil.huruf_jumat'), t('profil.huruf_sabtu'), t('profil.huruf_minggu')];
const NAMA_HARI = () => [t('profil.hari_senin'), t('profil.hari_selasa'), t('profil.hari_rabu'), t('profil.hari_kamis'), t('profil.hari_jumat'), t('profil.hari_sabtu'), t('profil.hari_minggu')];

function Beda({ ini, lalu, satuan }: { ini: number; lalu: number | null; satuan: string }) {
  const { arah, selisih } = selisihMinggu(ini, lalu);
  if (arah === 'belum') return <span className="pf-beda sama">{t('profil.belum_ada_pembanding')}</span>;
  if (arah === 'sama') return <span className="pf-beda sama">{t('profil.sama_seperti_minggu_lalu')}</span>;
  return (
    <span className={`pf-beda ${arah}`} title={t('profil.minggu_lalu_title', { nilai: lalu!, satuan })}>
      <Ikon nama={arah === 'naik' ? 'naik' : 'turun'} ukuran={14} />{selisih} {satuan}
      <span className="pf-sr">{arah === 'naik' ? t('profil.lebih_banyak') : t('profil.lebih_sedikit')}</span>
    </span>
  );
}

export function MingguIni({ minggu }: { minggu: RekapProfilSaya['mingguIni'] }) {
  const kotak = urutanHariMinggu(minggu.hariIni, minggu.hari);
  const hariBerlatih = kotak.filter(isi => isi.berlatih).length;
  const termasukHariIni = kotak.at(-1)!.berlatih;
  const kolom = (label: string, angkaTampil: string | number, satuan: string, bawah: React.ReactNode) => (
    <div className="pf-mi"><span className="pf-mi-label">{label}</span><span className="pf-mi-angka"><b>{angkaTampil}</b> {satuan}</span><span className="pf-mi-bawah">{bawah}</span></div>
  );
  return (
    <div className="ls-kartu pf-minggu">
      {kolom(t('profil.soal_dikerjakan'), minggu.soal, t('profil.satuan_soal'), <Beda ini={minggu.soal} lalu={minggu.soalLalu} satuan={t('profil.satuan_soal')} />)}
      {kolom(t('profil.benar_tanpa_petunjuk'), minggu.persenMandiri ?? '–', minggu.persenMandiri === null ? '' : '%',
        minggu.persenMandiri === null ? null : <Beda ini={minggu.persenMandiri} lalu={minggu.persenMandiriLalu} satuan={t('profil.satuan_poin')} />)}
      {kolom(t('profil.xp_didapat'), minggu.xp, t('profil.satuan_xp'), <Beda ini={minggu.xp} lalu={minggu.xpLalu} satuan={t('profil.satuan_xp')} />)}
      {kolom(t('profil.hari_berlatih'), hariBerlatih, t('profil.dari_7_hari'),
        <span className="pf-pekan" role="img" aria-label={termasukHariIni ? t('profil.berlatih_n_dari_7_hari_ini', { jumlah: hariBerlatih }) : t('profil.berlatih_n_dari_7', { jumlah: hariBerlatih })}>
          {kotak.map(isi => (
            <span key={isi.tanggal} className={`${isi.berlatih ? 'on' : ''}${isi.hariIni ? ' kini' : ''}`}
              title={`${NAMA_HARI()[isi.hariKe]}${isi.berlatih ? `: ${t('profil.berlatih')}` : ''}`}><i />{HURUF_HARI()[isi.hariKe]}</span>
          ))}
        </span>)}
    </div>
  );
}

export function RekorPribadi({ rekor }: { rekor: RekapProfilSaya['rekorPribadi'] }) {
  const sel = (ikon: 'kalender' | 'kilat' | 'benar', angkaTampil: string, label: string) => (
    <div><span className="pf-rp-ikon"><Ikon nama={ikon} ukuran={20} /></span><div><b>{angkaTampil}</b><span>{label}</span></div></div>
  );
  const sulit = rekor.sulitTercepat;
  return (
    <div className="ls-kartu pf-rekor-pribadi">
      {sel('kalender', t('profil.n_hari', { jumlah: rekor.streakTerpanjang }), t('profil.berlatih_berturut_terpanjang'))}
      {sel('kilat', sulit ? teksMenitDetik(sulit.detik) : '–', sulit ? t('profil.sulit_tercepat_bab', { bab: PENDEK_MODUL[sulit.modul] ?? '' }) : t('profil.sulit_tercepat'))}
      {sel('benar', t('profil.n_kali', { jumlah: rekor.kuisPenuh }), t('profil.kuis_bab_100'))}
    </div>
  );
}
