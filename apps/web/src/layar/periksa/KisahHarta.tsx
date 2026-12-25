// "Kisah harta {X}" di Periksa (spec kanvas 7.3): linimasa kematian sebelum pemilik, babak per almarhum dengan jeda waktu dan
// benang "harta masih belum dibagi", penutup "Hari ini", lalu catatan khusus. Hanya fakta isian. Babak yang sedang disunting
// bisa dikontrol dari luar (Ubah dipandu membukanya); tanpa prop, komponen mengurusnya sendiri.

import { useEffect, useState } from 'react';
import { metodeGharqa, type IdOrang, type KeadaanGharqa, type Ruleset } from '@waris/engine';
import type { Kasus, Peristiwa, TanggalKira } from '../../kasus';
import type { Aksi } from '../../keadaan';
import { namaSingkat } from '../../keadaanOrang';
import { berhartaBersamaan } from '../../keadaanDasar';
import { gabung } from '../../isian/sebutan';
import { babakKisah, catatanKhusus, type CatatanKhusus, hidupSekarang, jedaTahun, kematianSebelum } from '../../kisah';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { gulirKe } from '../keluarga/gulir';
import { FormPeristiwa } from './FormPeristiwa';
import { BabakKisah } from './BabakKisah';

interface Props {
  kasus: Kasus; ubah: (f: (k: Kasus) => Kasus) => void; kirim: (aksi: Aksi) => void;
  babakDisunting?: IdOrang | null; saatSunting?: (id: IdOrang | null) => void;
  peristiwaTerbuka?: boolean; saatPeristiwa?: (buka: boolean) => void;
}

export function KisahHarta({ kasus, ubah, kirim, babakDisunting, saatSunting, peristiwaTerbuka, saatPeristiwa }: Props) {
  const [dalam, setDalam] = useState<IdOrang | null>(null);
  const disunting = babakDisunting !== undefined ? babakDisunting : dalam;
  const sunting = (id: IdOrang | null) => (saatSunting ? saatSunting(id) : setDalam(id));
  const [formDalam, setFormDalam] = useState(false);
  const formBuka = peristiwaTerbuka ?? formDalam;
  const bukaForm = (buka: boolean) => (saatPeristiwa ? saatPeristiwa(buka) : setFormDalam(buka));
  useEffect(() => { if (disunting) gulirKe(document.getElementById(`babak-${disunting}`)); }, [disunting]);
  const nama = (id: IdOrang) => namaSingkat(kasus, id);
  const pemilik = nama(kasus.graf.idPewaris);
  const babak = babakKisah(kasus);
  const harta = t('hitung.periksa.harta_belum_dibagi', { nama: pemilik });
  const tahunWafat = (id: IdOrang): TanggalKira | undefined => kasus.waktu?.[id]?.wafat;
  const hidup = hidupSekarang(kasus).map(nama).join(', ');
  // Harta yang wafat bersamaan ikut dibagi di Hasil, untuk keluarganya sendiri [R13-10].
  const pemilikLain = berhartaBersamaan(kasus).map(nama);
  return (
    <section className="kartu tumpuk" aria-labelledby="judul-kisah">
      <h2 id="judul-kisah" className="judul-bagian-kecil">{t('hitung.periksa.kisah_judul', { nama: pemilik })}</h2>
      <div className="linimasa" role="list">
        {kematianSebelum(kasus).map(id => (
          <div key={id} className="jeda sebelum"><div><small>{labelSebelum(tahunWafat(id), pemilik)}</small>{t('hitung.periksa.sebelum_pemilik', { nama: nama(id) })}</div></div>
        ))}
        {babak.map((satu, indeks) => (
          <div key={satu.idMayit} className="langkah-kisah" role="listitem">
            {indeks > 0 && <Jeda kata={kataJeda(jedaTahun(babak[indeks - 1]!.tahun, satu.tahun))} harta={harta} />}
            <BabakKisah kasus={kasus} babak={satu} ubah={ubah} kirim={kirim} terbuka={disunting === satu.idMayit}
              saatBuka={() => sunting(satu.idMayit)} saatTutup={() => sunting(null)} />
            {satu.peristiwaSesudah.map((peristiwa, urutan) => (
              <div key={urutan} className="peristiwa"><Ikon nama="tambah" ukuran={15} />
                <div><small>{t('hitung.periksa.label_sesudah', { nama: nama(satu.idMayit) })}</small>{kalimatPeristiwa(kasus, peristiwa)}</div></div>
            ))}
          </div>
        ))}
        <Jeda kata={t('hitung.periksa.sampai_hari_ini')} harta={harta} />
        <article className="babak kini" aria-label={t('hitung.periksa.hari_ini')}>
          <div className="babak-kepala"><div>
            <div className="penanda-kini">{t('hitung.periksa.hari_ini')}</div>
            <div className="judul-babak">{t('hitung.periksa.yang_masih_hidup')}</div>
          </div></div>
          <p>{kalimatHariIni(hidup, pemilik, pemilikLain)}</p>
        </article>
      </div>
      {formBuka ? <FormPeristiwa kasus={kasus} ubah={ubah} saatTutup={() => bukaForm(false)} /> : (
        <button type="button" className="aksi-teks" onClick={() => bukaForm(true)}><Ikon nama="tambah" ukuran={15} />{t('hitung.periksa.tambah_peristiwa')}</button>
      )}
      {catatanKhusus(kasus).map(catatan => <p key={`${catatan.jenis}:${catatan.orang.join()}`} className="kecil redup">{kalimatCatatan(kasus, catatan)}</p>)}
      {pemilikLain.length === 0 && <p className="kecil redup">{t('hitung.periksa.catatan_harta', { nama: pemilik })}</p>}
    </section>
  );
}

function kalimatHariIni(daftar: string, pemilik: string, pemilikLain: string[]): string {
  if (pemilikLain.length === 0) return t('hitung.periksa.hari_ini_isi', { daftar, pemilik });
  if (pemilikLain.length === 1) return t('hitung.periksa.hari_ini_isi_bersamaan', { daftar, pemilik, lain: pemilikLain[0]! });
  const semua = `${[pemilik, ...pemilikLain.slice(0, -1)].join(', ')},${t('umum.dan')}${pemilikLain.at(-1)}`;
  return t('hitung.periksa.hari_ini_isi_berharta_banyak', { daftar, pemilik: semua });
}

const labelSebelum = (tahun: TanggalKira | undefined, pemilik: string) =>
  tahun ? t('hitung.periksa.sebelum_label_tahun', { tahun: tahun.tahun, pemilik }) : t('hitung.periksa.sebelum_label', { pemilik });

const kataJeda = (tahun: number | null) => tahun === null ? t('hitung.periksa.jeda_tanpa_tahun') : t('hitung.periksa.jeda_tahun', { n: tahun });

function Jeda({ kata, harta }: { kata: string; harta: string }) {
  return <div className="jeda">{kata} <span className="harta"><Ikon nama="rumah" ukuran={13} />{harta}</span></div>;
}

function kalimatCatatan(kasus: Kasus, { jenis, orang, keadaan }: CatatanKhusus): string {
  const daftar = gabung(orang.map(id => namaSingkat(kasus, id)));
  const nama = daftar;
  switch (jenis) {
    case 'bersamaan': return kalimatBersamaan(keadaan, daftar);
    case 'bersamaBelakangan': return kalimatBelakangan(kasus.madzhab ?? 'syafii', keadaan!, daftar);
    case 'hilang': return t('hitung.cerita.hilang', { nama });
    case 'janin': return t('hitung.penutup.status_dalam_kandungan');
    default: return t('hitung.cerita.sesudah_dibagi', { nama });
  }
}

// Almarhum sesudah pewaris yang satu kejadian: "tidak saling mewarisi" hanya bila metode mazhabnya memang memisah [R13-10].
function kalimatBelakangan(mazhab: Ruleset, keadaan: KeadaanGharqa, daftar: string): string {
  if (metodeGharqa(mazhab, keadaan).metode !== 'terpisah') return kalimatBersamaan(keadaan, daftar);
  return keadaan === 'serentak' ? t('hitung.cerita.bersamaan_belakangan', { daftar }) : t('hitung.cerita.urutan_tak_diketahui_belakangan', { daftar });
}

// Keadaan 13d.2 menentukan apa yang diketahui pengguna tentang urutan wafat; kalimat Periksa menyebutnya apa adanya.
function kalimatBersamaan(keadaan: KeadaanGharqa | undefined, daftar: string): string {
  if (keadaan === 'terlupakan') return t('hitung.cerita.urutan_terlupa', { daftar });
  if (keadaan === 'berurutanTakDiketahui' || keadaan === 'tidakDiketahui') return t('hitung.cerita.siapa_dulu_tak_diketahui', { daftar });
  return t('hitung.cerita.bersamaan', { daftar });
}

function kalimatPeristiwa(kasus: Kasus, peristiwa: Peristiwa): string {
  const nama = namaSingkat(kasus, peristiwa.idOrang);
  if (peristiwa.jenis === 'lahir') return t('hitung.periksa.peristiwa_baris_lahir', { nama });
  const pasangan = namaSingkat(kasus, peristiwa.idPasangan);
  return peristiwa.jenis === 'nikah' ? t('hitung.periksa.peristiwa_baris_nikah', { nama, pasangan })
    : t('hitung.periksa.peristiwa_baris_cerai', { nama, pasangan });
}
