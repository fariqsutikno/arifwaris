// Langkah 1: jenis kelamin almarhum sebagai pertanyaan utama (dua kartu berikon, tanpa pilihan bawaan);
// nama hanya isian kecil opsional. Mengganti jenis kelamin setelah ada pasangan/anak meminta konfirmasi,
// karena isian ahli waris dan kondisi khusus harus dikosongkan (hubungan keluarganya ikut berubah).

import { useEffect, useRef, useState } from 'react';
import { bolehUbahJenisKelamin } from '@waris/engine';
import type { Kasus, Pintu, TanggalKira } from '../../kasus';
import { namaSingkat } from '../../keadaanOrang';
import { IsianTahun } from '../keluarga/IsianTahun';
import { PertanyaanPintu } from './PertanyaanPintu';
import { BATAS_NAMA_HURUF } from '../../pewaris';
import { t } from '../../terjemah';
import { bacaMentah, simpanMentah } from '../../penyimpanan';

interface Props {
  kasus: Kasus | null;
  saatPilih: (jenisKelamin: 'L' | 'P') => void;
  saatGantiDanKosongkan: (jenisKelamin: 'L' | 'P') => void;
  saatUbahNama: (nama: string) => void;
  saatUbahTahun: (tahun: TanggalKira | undefined) => void;
  saatPilihPintu: (pintu: Pintu) => void;
  tandaiKurang?: boolean;
}

export function LangkahPewaris({ kasus, saatPilih, saatGantiDanKosongkan, saatUbahNama, saatUbahTahun, saatPilihPintu, tandaiKurang = false }: Props) {
  const pewaris = kasus?.graf.orang[kasus.graf.idPewaris];
  const pilihan: Array<['L' | 'P', string, string]> = [['L', t('hitung.laki_laki'), t('hitung.pewaris_laki_ket')], ['P', t('hitung.perempuan'), t('hitung.pewaris_perempuan_ket')]];
  const perluKonfirmasi = !!kasus && !bolehUbahJenisKelamin(kasus.graf, kasus.graf.idPewaris);
  const [tertunda, setTertunda] = useState<'L' | 'P' | null>(null);
  const saatKlik = (jenisKelamin: 'L' | 'P') => {
    if (pewaris?.jenisKelamin === jenisKelamin) return;
    if (perluKonfirmasi) setTertunda(jenisKelamin);
    else saatPilih(jenisKelamin);
  };
  const kelaminKurang = tandaiKurang && !kasus;
  return (
    <>
      <SapaanDuka />
      <div className={kelaminKurang ? 'kartu-pilihan-deret galat' : 'kartu-pilihan-deret'} role="radiogroup" aria-labelledby="pertanyaan-utama"
        {...(kelaminKurang ? { 'aria-invalid': true, 'aria-describedby': 'kelamin-galat', tabIndex: -1 } : {})}>
        {pilihan.map(([jenisKelamin, label, keterangan]) => (
          <button key={jenisKelamin} type="button" role="radio" aria-checked={pewaris?.jenisKelamin === jenisKelamin}
            className={`kartu-pilihan pilih-gender-${jenisKelamin}`} onClick={() => saatKlik(jenisKelamin)}>
            <IkonGender jenisKelamin={jenisKelamin} />
            <span>{label}</span>
            <small>{keterangan}</small>
          </button>
        ))}
      </div>
      {kelaminKurang && <p className="pesan-galat" id="kelamin-galat">{t('hitung.pewaris_kelamin_pilih')}</p>}
      {perluKonfirmasi && <p className="caption-isian">{t('hitung.mengganti_jenis_kelamin_akan_mengosongkan_isian')}</p>}
      {kasus && <IsianNamaAlmarhum nama={pewaris?.nama ?? ''} saatUbah={saatUbahNama} />}
      {kasus?.jenisKasus === 'nyata' && <>
        <IsianTahun label={t('hitung.kanvas.tahun_wafat_tanya', { nama: namaSingkat(kasus, kasus.graf.idPewaris) })} petunjuk={t('hitung.kanvas.boleh_kosong')}
          contoh={t('hitung.kanvas.tahun_contoh')} nilai={kasus.waktu?.[kasus.graf.idPewaris]?.wafat} saatUbah={saatUbahTahun} />
        <PertanyaanPintu nama={namaSingkat(kasus, kasus.graf.idPewaris)} nilai={kasus.pintu} saatPilih={saatPilihPintu} tandai={tandaiKurang && !kasus.pintu} />
      </>}
      {tertunda && (
        <KonfirmasiGanti saatBatal={() => setTertunda(null)} saatLanjut={() => { saatGantiDanKosongkan(tertunda); setTertunda(null); }} />
      )}
    </>
  );
}

const KUNCI_DUKA_DILIHAT = 'arif-waris:duka-dilihat';

/** Sapaan satu kali di kartu pertama wizard (CPY-044): bisa ditutup dan tidak muncul lagi. */
function SapaanDuka() {
  const [terlihat, setTerlihat] = useState(() => bacaMentah(KUNCI_DUKA_DILIHAT) !== '1');
  if (!terlihat) return null;
  return (
    <p className="caption-isian sapaan-duka">
      {t('hitung.sapaan_duka')}{' '}
      <button type="button" className="tautan" onClick={() => { simpanMentah(KUNCI_DUKA_DILIHAT, '1'); setTerlihat(false); }}>{t('umum.tutup')}</button>
    </p>
  );
}

/** Nama almarhum: ditanya di langkah 1 dan diingatkan lagi di awal langkah Keluarga, supaya semua kalimat dan pohon memakai namanya. */
export function IsianNamaAlmarhum({ nama, saatUbah }: { nama: string; saatUbah: (nama: string) => void }) {
  return (
    <label className="isian isian-nama-almarhum"><span>{t('hitung.nama_almarhum_tanya')} <span className="opsional">{t('hitung.boleh_dikosongkan')}</span></span>
      <input value={nama} maxLength={BATAS_NAMA_HURUF} autoComplete="off" onChange={event => saatUbah(event.target.value)} />
    </label>
  );
}

function KonfirmasiGanti({ saatBatal, saatLanjut }: { saatBatal: () => void; saatLanjut: () => void }) {
  const wadah = useRef<HTMLDivElement>(null);
  useEffect(() => { wadah.current?.querySelector<HTMLButtonElement>('[data-batal]')?.focus(); }, []);
  return (
    <div className="konfirmasi" role="alertdialog" aria-modal="true" aria-labelledby="judul-ganti" ref={wadah}
      onKeyDown={event => { if (event.key === 'Escape') saatBatal(); }}>
      <div className="konfirmasi-isi">
        <h2 id="judul-ganti">{t('hitung.ganti_jenis_kelamin_almarhum')}</h2>
        <p>{t('hitung.pasangan_dan_hubungan_keluarga_ikut_berubah')}</p>
        <div className="chip-deret">
          <button type="button" className="aw-btn aw-btn-primary" onClick={saatLanjut}>{t('hitung.ganti_dan_kosongkan')}</button>
          <button type="button" className="aw-btn aw-btn-ghost" data-batal onClick={saatBatal}>{t('umum.batal')}</button>
        </div>
      </div>
    </div>
  );
}

function IkonGender({ jenisKelamin }: { jenisKelamin: 'L' | 'P' }) {
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
      {jenisKelamin === 'L'
        ? <><circle cx="20" cy="28" r="12" /><path d="M29 19l11-11M30 8h10v10" /></>
        : <><circle cx="24" cy="18" r="12" /><path d="M24 30v14M17 38h14" /></>}
    </svg>
  );
}
