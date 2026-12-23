// Bagian Periksa (langkah 4): kondisi mawani' [SYF] — beda agama, membunuh pewaris [bab 02]. Menerima Kasus; menyerahkan Kasus
// dengan `agama` dan `penyebabWafat` almarhum pertama terisi. Munasakhat, janin, hilang, dan wafat bersamaan ditanyakan di kartu mayit (latihan) atau kanvas (nyata).

import { useState, type ReactNode } from 'react';
import type { IdOrang, Orang } from '@waris/engine';
import { hitungIsian } from '../checklist';
import { aturPenyebabWafat, type Kasus } from '../kasus';
import { labelOrangChecklist } from '../checklist';
import { daftarAlmarhum } from '../keadaanOrang';
import { t } from '../terjemah';

interface Props { kasus: Kasus; ubah: (fungsiUbah: (kasus: Kasus) => Kasus) => void; labelId?: string }

export function LangkahKondisi({ kasus, ubah, labelId = 'pertanyaan-utama' }: Props) {
  // Ahli waris pewaris asal dan tiap mayit munasakhat, masing-masing dinamai relatif ke mayit tempat ia pertama muncul.
  const mayitDari: Record<IdOrang, IdOrang> = {};
  for (const idMayit of daftarAlmarhum(kasus)) {
    for (const idOrang of Object.values(hitungIsian(kasus.graf, idMayit)).flat() as IdOrang[]) {
      if (idOrang !== kasus.graf.idPewaris && !mayitDari[idOrang]) mayitDari[idOrang] = idMayit;
    }
  }
  const semuaAhliWaris = Object.keys(mayitDari);
  const daftarAhliWaris = Object.values(hitungIsian(kasus.graf, kasus.graf.idPewaris)).flat() as IdOrang[];
  const ubahOrang = (idOrang: IdOrang, perubahan: Partial<Orang>) =>
    ubah(k => ({ ...k, graf: { ...k.graf, orang: { ...k.graf.orang, [idOrang]: { ...k.graf.orang[idOrang]!, ...perubahan } } } }));
  const labelDasar = (idOrang: IdOrang) => labelOrangChecklist(kasus.graf, mayitDari[idOrang] ?? kasus.graf.idPewaris, idOrang);
  const label = (idOrang: IdOrang) => {
    const idMayit = mayitDari[idOrang];
    return idMayit && idMayit !== kasus.graf.idPewaris ? t('hitung.orang_ahli_waris_mayit', { orang: labelDasar(idOrang), mayit: labelDasar(idMayit) }) : labelDasar(idOrang);
  };

  const penyebab = kasus.penyebabWafat?.[kasus.graf.idPewaris] ?? [];
  const tandaiPenyebab = (idOrang: IdOrang, terlibat: boolean) => ubah(k => {
    const lainnya = (k.penyebabWafat?.[k.graf.idPewaris] ?? []).filter(id => id !== idOrang);
    return aturPenyebabWafat(k, k.graf.idPewaris, terlibat ? [...lainnya, idOrang] : lainnya);
  });

  const adaTerisi = !!kasus.penyebabWafat || semuaAhliWaris.some(id => kasus.graf.orang[id]!.agama === 'nonIslam');
  const [adaKondisi, setAdaKondisi] = useState(adaTerisi);
  // "Tidak ada" berarti benar-benar tidak ada: kondisi yang sempat dicentang dibersihkan supaya hasil tidak berubah diam-diam.
  const pilihTidakAda = () => {
    setAdaKondisi(false);
    ubah(({ penyebabWafat: _dihapus, ...k }) => ({
      ...k,
      graf: { ...k.graf, orang: Object.fromEntries(Object.entries(k.graf.orang).map(([id, orang]) =>
        [id, id === k.graf.idPewaris ? orang : { ...orang, agama: orang.agama === 'nonIslam' ? 'islam' : orang.agama }])) },
    }));
  };

  return (
    <div className="tumpuk">
      <div className="kartu-pilihan-deret ringkas" role="radiogroup" aria-labelledby={labelId}>
        <button type="button" role="radio" aria-checked={!adaKondisi} className="kartu-pilihan kecil" onClick={pilihTidakAda}>
          <span>{t('umum.tidak_ada')}</span><small>{t('hitung.langsung_lihat_hasil')}</small>
        </button>
        <button type="button" role="radio" aria-checked={adaKondisi} className="kartu-pilihan kecil" onClick={() => setAdaKondisi(true)}>
          <span>{t('umum.ada')}</span><small>{t('hitung.kondisi_ada_ket')}</small>
        </button>
      </div>
      {adaKondisi && <>
      <Kondisi judul={t('hitung.kondisi_agama_judul')} keterangan={t('hitung.kondisi_agama_ket')}
        akibat={t('hitung.kondisi_akibat')} adaPilihan={semuaAhliWaris.some(id => kasus.graf.orang[id]!.agama === 'nonIslam')}>
        {semuaAhliWaris.map(id => (
          <Centang key={id} label={label(id)} tercentang={kasus.graf.orang[id]!.agama === 'nonIslam'}
            saatUbah={tercentang => ubahOrang(id, { agama: tercentang ? 'nonIslam' : 'islam' })} />
        ))}
      </Kondisi>
      <Kondisi judul={t('hitung.kondisi_sebab_judul')} keterangan={t('hitung.kondisi_sebab_ket')}
        akibat={t('hitung.kondisi_akibat')} adaPilihan={daftarAhliWaris.some(id => penyebab.includes(id))}>
        {daftarAhliWaris.map(id => (
          <Centang key={id} label={label(id)} tercentang={penyebab.includes(id)}
            saatUbah={tercentang => tandaiPenyebab(id, tercentang)} />
        ))}
      </Kondisi>
      </>}
    </div>
  );
}

function Kondisi({ judul, keterangan, akibat, adaPilihan, terbukaAwal = false, children }: {
  judul: string; keterangan: string; akibat: string; adaPilihan: boolean; terbukaAwal?: boolean; children: ReactNode;
}) {
  const [terbuka, setTerbuka] = useState(terbukaAwal);
  return (
    <div className={terbuka ? 'kondisi terbuka' : 'kondisi'}>
      <label className="kondisi-kepala">
        <input type="checkbox" checked={terbuka} onChange={event => setTerbuka(event.target.checked)} />
        <span><b>{judul}</b><small>{keterangan}</small><span className="akibat"><em>{t('hitung.akibatnya')}</em> {akibat}</span></span>
      </label>
      {terbuka && <div className="kondisi-isi">{children}{!adaPilihan && <p className="kecil redup" role="status">{t('hitung.kondisi_pilih_orang')}</p>}</div>}
    </div>
  );
}

function Centang({ label, tercentang, saatUbah }: { label: string; tercentang: boolean; saatUbah: (tercentang: boolean) => void }) {
  return (
    <label className="centang">
      <input type="checkbox" checked={tercentang} onChange={event => saatUbah(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}
