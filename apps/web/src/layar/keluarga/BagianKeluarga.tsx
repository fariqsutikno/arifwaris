// Isi kartu bagian keluarga (spec kanvas 5.2): penghitung dan baris orang menurut jenis bagian. Menerima Kasus + bagian;
// menyerahkan Kasus lewat ubah(). Hanya memanggil fungsi murni (isianBagian, keadaanBaris); siapa yang ditanya sudah
// diputuskan kelompok.ts. `ya` = bagian ber-Ya/Tidak sudah dijawab Ya, jadi isinya boleh tampil.

import { useId, useState } from 'react';
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { HUBUNGAN, HUBUNGAN_DZAWIL_ARHAM, type KunciHubungan } from '../../hubunganPohon';
import type { Kasus } from '../../kasus';
import { daftarAnakPewaris, isiBarisTetap, jawabAnakBersama, kunciBagian, orangDenganKunci, slotTetap, tandaiAnakBersama, tambahDzawilArham } from '../../isianBagian';
import { pilihanKeadaan } from '../../keadaanBaris';
import { namaSingkat } from '../../keadaanOrang';
import { anggotaBagian, bagianDijawab, daftarBagian, KUNCI_PER_KELOMPOK, orangDiBaris, type Bagian } from '../../kelompok';
import { judulPendek } from '../../ringkasanBagian';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { DialogTambahHubungan } from '../wizard/DialogTambahHubungan';
import { PertanyaanHamil } from '../keadaan/PertanyaanHamil';
import { CatatanBelumDidukung } from './CatatanBelumDidukung';
import { BagianHalLain } from './BagianHalLain';
import { BagianKamu } from './BagianKamu';
import { BagianUrutan } from './BagianUrutan';
import { BarisOrang, BingungMemilih, LABEL_KEADAAN, namaPeran } from './BarisOrang';
import { PenghitungOrang } from './PenghitungOrang';

interface Props {
  kasus: Kasus; bagian: Bagian; ubah: (f: (k: Kasus) => Kasus) => void;
  tandaiKurang: boolean; disorot: IdOrang | null; ya?: boolean;
  /** Membuka kartu tempat pertanyaan lanjutan (hilang, cerai) diubah (LAB-049). */
  keLanjutan?: () => void;
}

/** Dilihat dari kakek, saudara laki-lakinya adalah paman pewaris [R03-2]; baris ini memakai sebutan paman, bukan saudara. */
export const SEBUTAN_SAUDARA_KAKEK: Partial<Record<KunciAhliWaris, () => string>> = {
  SAUDARA_KANDUNG: () => t('hitung.kanvas.baris_paman_kandung_ayah'),
  SAUDARA_SEBAPAK: () => t('hitung.kanvas.baris_paman_sebapak_ayah'),
};

export function BagianKeluarga({ kasus, bagian, ubah, tandaiKurang, disorot, ya = true, keLanjutan, bukaBagian }: Props & { bukaBagian: (id: string) => void }) {
  const barisDi = (kunci: KunciAhliWaris, sebutan?: string) => orangDiBaris(kasus, bagian, kunci).map(id => (
    <BarisOrang key={id} kasus={kasus} id={id} kunci={kunci} milik={bagian.milik} ubah={ubah} tandaiKurang={tandaiKurang} disorot={id === disorot}
      {...(sebutan ? { sebutan } : {})} {...(keLanjutan ? { keLanjutan } : {})} />
  ));
  const kelompokPeran = (kunci: KunciAhliWaris, label?: string, sebutan?: string) => (
    <div className="kelompok-peran" key={kunci}>
      <PenghitungOrang kasus={kasus} bagian={bagian} kunci={kunci} ubah={ubah} {...(label ? { label } : {})} {...(sebutan ? { namaTombol: sebutan } : {})} />
      {barisDi(kunci, sebutan)}
    </div>
  );
  const bingung = (daftar: KunciAhliWaris[]) => <BingungMemilih daftarKunci={daftar.filter(kunci => orangDenganKunci(kasus, bagian.milik, kunci).length > 0)} />;

  switch (bagian.jenis) {
    case 'pasangan': {
      if (!ya) return null;
      const [kunci] = kunciBagian(kasus, bagian);
      // Perempuan: satu suami, jadi tanpa penghitung; barisnya dibuat saat "Ya" dipilih.
      const banyak = kasus.graf.orang[bagian.milik]?.jenisKelamin === 'L';
      return <>{banyak ? kelompokPeran(kunci!, t('hitung.kanvas.berapa_istri')) : barisDi(kunci!)}{bingung([kunci!])}</>;
    }
    case 'anak':
      return !ya ? null : (
        <>
          {kelompokPeran('ANAK_LK', t('hitung.laki_laki'))}
          {kelompokPeran('ANAK_PR', t('hitung.perempuan'))}
          <PertanyaanHamil kasus={kasus} idMayit={bagian.milik} ubah={ubah} kecuali={orangBerkartu(kasus, bagian.milik)} />
          {bingung(['ANAK_LK', 'ANAK_PR'])}
        </>
      );
    case 'orangTua': case 'kakekNenek':
      return <>{slotTetap(kasus, bagian).map(kunci => <BarisTetap key={kunci} kasus={kasus} bagian={bagian} kunci={kunci} ubah={ubah}
        tandaiKurang={tandaiKurang} disorot={disorot} {...(keLanjutan ? { keLanjutan } : {})} />)}{bingung(slotTetap(kasus, bagian))}</>;
    case 'saudara': case 'jauh': {
      const daftar = KUNCI_PER_KELOMPOK[bagian.jenis] ?? [];
      return !ya ? null : <>{daftar.map(kunci => kelompokPeran(kunci))}{bingung(daftar)}{bagian.jenis === 'jauh' && <CatatanBelumDidukung />}</>;
    }
    case 'saudaraKakek': {
      const daftar = KUNCI_PER_KELOMPOK.saudaraKakek ?? [];
      return !ya ? null : <>{daftar.map(kunci => { const sebutan = SEBUTAN_SAUDARA_KAKEK[kunci]?.(); return kelompokPeran(kunci, sebutan, sebutan); })}{bingung(daftar)}</>;
    }
    case 'dzawilArham': return !ya ? null : <DzawilArham kasus={kasus} bagian={bagian} ubah={ubah} tandaiKurang={tandaiKurang} disorot={disorot} bukaBagian={bukaBagian} />;
    case 'anakBersama': return <AnakBersama kasus={kasus} bagian={bagian} ubah={ubah} />;
    case 'halLain': return <BagianHalLain kasus={kasus} bagian={bagian} ubah={ubah} />;
    case 'urutan': return <BagianUrutan kasus={kasus} bagian={bagian} ubah={ubah} />;
    case 'kamu': return <BagianKamu kasus={kasus} bagian={bagian} ubah={ubah} />;
  }
}

/** Hubungan yang butuh orang perantara: di bagian mana perantaranya dicatat. */
const PERANTARA_KOSONG: Partial<Record<KunciHubungan, { jenis: 'anak' | 'saudara' | 'jauh'; kalimat: () => string }>> = {
  cucu: { jenis: 'anak', kalimat: () => t('hitung.kanvas.catat_dulu_anak') },
  cicit: { jenis: 'anak', kalimat: () => t('hitung.kanvas.catat_dulu_anak') },
  keponakan: { jenis: 'saudara', kalimat: () => t('hitung.kanvas.catat_dulu_saudara') },
  sepupu: { jenis: 'jauh', kalimat: () => t('hitung.kanvas.catat_dulu_paman_bibi') },
};

/** Dzawil arham tidak punya daftar peran tetap: barisnya per orang, ditambah lewat nama hubungan. */
function DzawilArham({ kasus, bagian, ubah, tandaiKurang, disorot, bukaBagian }: Omit<Props, 'ya'> & { bukaBagian: (id: string) => void }) {
  const [daftarTerbuka, setDaftarTerbuka] = useState(false);
  const [hubungan, setHubungan] = useState<KunciHubungan | null>(null);
  const petunjukKosong = (kunci: KunciHubungan) => {
    const petunjuk = PERANTARA_KOSONG[kunci];
    if (!petunjuk) return null;
    const tujuan = daftarBagian(kasus).find(satu => satu.id === `${petunjuk.jenis}:${bagian.milik}`);
    return (
      <>
        <p className="pesan-galat">{petunjuk.kalimat()}</p>
        {tujuan && (
          <button type="button" className="tautan-teks" onClick={() => { setHubungan(null); bukaBagian(tujuan.id); }}>
            {t('hitung.kanvas.buka_bagian', { bagian: judulPendek(kasus, tujuan) })}
          </button>
        )}
      </>
    );
  };
  return (
    <>
      {anggotaBagian(kasus, bagian).map(id => (
        <BarisOrang key={id} kasus={kasus} id={id} milik={bagian.milik} ubah={ubah} tandaiKurang={tandaiKurang} disorot={id === disorot} />
      ))}
      <button type="button" className="aksi-teks" aria-expanded={daftarTerbuka} onClick={() => setDaftarTerbuka(buka => !buka)}>
        <Ikon nama="tambah" ukuran={15} />{t('hitung.kanvas.tambah_dzawil_arham')}
      </button>
      {daftarTerbuka && (
        <ul className="daftar-hubungan" aria-label={t('hitung.pohon.pilih_hubungan')}>
          {HUBUNGAN_DZAWIL_ARHAM.map(kunci => (
            <li key={kunci}><button type="button" className="tautan-teks" onClick={() => { setHubungan(kunci); setDaftarTerbuka(false); }}>{HUBUNGAN[kunci].label}</button></li>
          ))}
        </ul>
      )}
      {hubungan && (
        <DialogTambahHubungan kasus={kasus} idPusat={bagian.milik} hubungan={hubungan} namaOpsional saatBatal={() => setHubungan(null)} petunjukKosong={() => petunjukKosong(hubungan)}
          saatSelesai={graf => { ubah(k => tambahDzawilArham(k, graf)); setHubungan(null); }} />
      )}
    </>
  );
}

/** Baris tetap (Ayah, Ibu, kakek, nenek): sudah ada orangnya → BarisOrang; belum → pilihan keadaan yang membuatnya. */
function BarisTetap({ kasus, bagian, kunci, ubah, tandaiKurang, disorot, keLanjutan }: Omit<Props, 'ya'> & { kunci: KunciAhliWaris }) {
  const [id] = orangDenganKunci(kasus, bagian.milik, kunci);
  const idLabel = useId();
  if (id) return <BarisOrang kasus={kasus} id={id} kunci={kunci} milik={bagian.milik} ubah={ubah} tandaiKurang={tandaiKurang} disorot={id === disorot} bisaHapus={false} {...(keLanjutan ? { keLanjutan } : {})} />;
  const peran = namaPeran(kasus, kunci, bagian.milik);
  return (
    <div className={tandaiKurang ? 'orang kurang' : 'orang'} role="group" aria-label={peran} data-baris-tetap={kunci}
      {...(tandaiKurang ? { 'aria-invalid': true, tabIndex: -1 } : {})}>
      <div className="kol-orang">
        <span className="peran">{peran}</span>
        <span className="keadaan-label" id={idLabel}>{t('hitung.kanvas.keadaan_tanya')}</span>
        <div className="seg" role="radiogroup" aria-labelledby={idLabel}>
          {pilihanKeadaan(kunci).map(nilai => (
            <button key={nilai} type="button" role="radio" aria-checked={false}
              onClick={() => ubah(k => isiBarisTetap(k, bagian, kunci, nilai))}>{LABEL_KEADAAN[nilai]()}</button>
          ))}
        </div>
        {tandaiKurang && <span className="salah">{t('hitung.kanvas.baris_pilih_keadaan')}</span>}
      </div>
    </div>
  );
}

/** "Apakah anak-anak pewaris juga anak {pemilik}?" Ya semuanya, atau centang satu per satu. */
function AnakBersama({ kasus, bagian, ubah }: { kasus: Kasus; bagian: Bagian; ubah: (f: (k: Kasus) => Kasus) => void }) {
  const [tidakSemuaDipilih, setTidakSemuaDipilih] = useState(false);
  const semuaAnak = daftarAnakPewaris(kasus);
  const bersama = anggotaBagian(kasus, bagian);
  const dijawab = bagianDijawab(kasus, bagian);
  const semua = dijawab && semuaAnak.length > 0 && bersama.length === semuaAnak.length && !tidakSemuaDipilih;
  const tidakSemua = (dijawab && !semua) || tidakSemuaDipilih;
  return (
    <>
      <div className="ya-tidak" role="radiogroup" aria-labelledby="judul-bagian-aktif">
        <button type="button" role="radio" aria-checked={semua} onClick={() => { setTidakSemuaDipilih(false); ubah(k => jawabAnakBersama(k, bagian, true)); }}>{t('hitung.kanvas.ya_semuanya')}</button>
        <button type="button" role="radio" aria-checked={tidakSemua} onClick={() => { setTidakSemuaDipilih(true); ubah(k => jawabAnakBersama(k, bagian, false)); }}>{t('hitung.kanvas.tidak_semua')}</button>
      </div>
      {tidakSemua && (
        <ul className="centang-anak" aria-labelledby="judul-bagian-aktif" role="group">
          {semuaAnak.map(id => (
            <li key={id}><label><input type="checkbox" checked={bersama.includes(id)}
              onChange={event => ubah(k => tandaiAnakBersama(k, bagian, id, event.target.checked))} />{namaSingkat(kasus, id)}</label></li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Perempuan yang kartunya tampil di bagian mana pun milik `milik`: hamilnya ditanya di kartu itu, bukan di pertanyaan umum bagian anak. */
const orangBerkartu = (kasus: Kasus, milik: IdOrang): IdOrang[] =>
  daftarBagian(kasus).filter(bagian => bagian.milik === milik).flatMap(bagian => anggotaBagian(kasus, bagian));
