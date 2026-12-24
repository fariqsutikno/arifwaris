// Hasil soal hitung per tingkat dan Hari berlatih (spec §9.1 butir 5): bar porsi tanpa petunjuk / dengan petunjuk / lihat jawaban, dan
// kalender 12 minggu. Data dari `rekap_latihan` (perTingkat, perHari); susunan kalender dari `gridKalender` (murni).

import type { RekapLatihanServer } from '@waris/data';
import { t } from '../../terjemah';
import { namaTingkatSoal } from '../latihanSoal/teksTingkat';
import { gridKalender } from './profil';

const URUTAN = ['dasar', 'menengah', 'sulit'] as const;
const JENIS_HASIL = [
  { kunci: 'mandiri', warna: 'var(--ls-ok)' }, { kunci: 'petunjuk', warna: 'var(--hasil-petunjuk)' }, { kunci: 'dibuka', warna: 'var(--danger)' },
] as const;
const namaHasil = (kunci: (typeof JENIS_HASIL)[number]['kunci']) => ({ mandiri: t('profil.hasil_tanpa_petunjuk'), petunjuk: t('profil.hasil_dengan_petunjuk'), dibuka: t('profil.hasil_lihat_jawaban') })[kunci];

export function HasilPerTingkat({ perTingkat }: { perTingkat: RekapLatihanServer['perTingkat'] }) {
  return (
    <div className="ls-kartu pf-per-tingkat">
      {URUTAN.map(tingkat => {
        const isi = perTingkat.find(baris => baris.tingkat === tingkat) ?? { mandiri: 0, petunjuk: 0, dibuka: 0 };
        const total = isi.mandiri + isi.petunjuk + isi.dibuka;
        return (
          <div key={tingkat} className="pf-pt-baris">
            <div className="pf-pt-atas"><b>{namaTingkatSoal(tingkat)}</b><span>{t('profil.n_soal', { jumlah: total })}</span></div>
            {total > 0 ? (
              <>
                <div className="pf-porsi" aria-hidden="true">{JENIS_HASIL.map(jenis => isi[jenis.kunci] > 0 && <i key={jenis.kunci} style={{ flex: isi[jenis.kunci], background: jenis.warna }} />)}</div>
                <p>{JENIS_HASIL.filter(jenis => isi[jenis.kunci] > 0).map(jenis => <span key={jenis.kunci}><em style={{ background: jenis.warna }} /><b>{isi[jenis.kunci]}</b> {namaHasil(jenis.kunci)}</span>)}</p>
              </>
            ) : <p className="ls-sub">{t('profil.belum_ada_soal_tingkat')}</p>}
          </div>
        );
      })}
    </div>
  );
}

const NAMA_BULAN_PENDEK = () => [t('profil.bln_1'), t('profil.bln_2'), t('profil.bln_3'), t('profil.bln_4'), t('profil.bln_5'), t('profil.bln_6'),
  t('profil.bln_7'), t('profil.bln_8'), t('profil.bln_9'), t('profil.bln_10'), t('profil.bln_11'), t('profil.bln_12')];
const NAMA_HARI_BARIS = () => [t('profil.hr_senin'), '', t('profil.hr_rabu'), '', t('profil.hr_jumat'), '', t('profil.hr_minggu')];
const LEGENDA = [0, 1, 2, 3] as const;

export function KalenderBerlatih({ perHari, hariIni }: { perHari: RekapLatihanServer['perHari']; hariIni: string }) {
  const grid = gridKalender(hariIni, perHari);
  const bulan = NAMA_BULAN_PENDEK();
  return (
    <div className="ls-kartu pf-kalender">
      <div className="pf-kal-bungkus">
        <div className="pf-kal" role="img" aria-label={t('profil.kalender_aria', { soal: grid.totalSoal, hari: grid.totalHari })}>
          {grid.bulan.map(isi => <span key={isi.kolom} className="pf-bln" style={{ gridColumn: isi.kolom + 2 }}>{bulan[isi.nomor - 1]}</span>)}
          {NAMA_HARI_BARIS().map((nama, baris) => <span key={baris} className="pf-hr" style={{ gridRow: baris + 2 }}>{nama}</span>)}
          {grid.sel.map((sel, urut) => (
            <i key={sel.tanggal} className={`${sel.depan ? 'depan' : `a${sel.warna}`}`}
              style={{ gridColumn: Math.floor(urut / 7) + 2, gridRow: (urut % 7) + 2 }} title={sel.depan ? undefined : t('profil.kal_sel_title', { tanggal: sel.tanggal, jumlah: sel.jumlah })} />
          ))}
        </div>
      </div>
      <p className="pf-kal-ket"><b>{t('profil.kal_ringkas', { soal: grid.totalSoal, hari: grid.totalHari })}</b>
        <span className="pf-kal-legenda" aria-hidden="true">{t('profil.sedikit')}{LEGENDA.map(warna => <i key={warna} className={`a${warna}`} />)}{t('profil.banyak')}</span></p>
    </div>
  );
}
