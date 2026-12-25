// Dialog tambah orang lewat nama hubungan (mertua, menantu, besan, ipar, ...), spec Tahap 4 bagian 3.
// Menerima Kasus + pusat + hubungan; menanyakan jangkar (lewat selesaikanJalur) hanya bila perlu; menyerahkan graf baru.

import { useState, type ReactNode } from 'react';
import type { GrafKeluarga, IdOrang } from '@waris/engine';
import { HUBUNGAN, selesaikanJalur, type KunciHubungan } from '../../hubunganPohon';
import type { Kasus } from '../../kasus';
import type { JalurSaudara } from '../../kerabatPohon';
import { namaSingkat } from '../../keadaanOrang';
import { DialogKonfirmasi } from '../../ui/Dialog';
import { Pilihan } from './DialogTambahOrang';
import { t } from '../../terjemah';

// Kunci t() harus literal (dijaga tes diksi).
const TAUTAN_TAMBAH_DULU = { pasangan: () => t('hitung.pohon.tambah_dulu_pasangan'), anak: () => t('hitung.pohon.tambah_dulu_anak'), saudara: () => t('hitung.pohon.tambah_dulu_saudara') };

interface Props { kasus: Kasus; idPusat: IdOrang; hubungan: KunciHubungan; saatSelesai: (graf: GrafKeluarga) => void; saatBatal: () => void;
  /** Di isian keluarga orangnya sudah punya barisnya sendiri, jadi nama tidak wajib. */
  namaOpsional?: boolean;
  /** Perantara belum ada: tutup dialog ini dan buka dialog tambah perantara itu. */
  saatTambahDulu?: (idOrang: IdOrang, aksi: 'pasangan' | 'anak' | 'saudara') => void;
  /** Isian keluarga mengarahkan ke bagian tempat perantaranya dicatat; null = tidak ada arahan khusus. */
  petunjukKosong?: () => ReactNode }

export function DialogTambahHubungan({ kasus, idPusat, hubungan, saatSelesai, saatBatal, namaOpsional = false, saatTambahDulu, petunjukKosong }: Props) {
  const jalur = HUBUNGAN[hubungan];
  const [nama, setNama] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'L' | 'P' | null>(null);
  const [pilihan, setPilihan] = useState<string[]>([]);
  const [jalurSaudara, setJalurSaudara] = useState<JalurSaudara>('kandung');
  const hasil = selesaikanJalur(kasus.graf, idPusat, hubungan, { jenisKelamin: jenisKelamin ?? undefined, nama, pilihan, jalur: jalurSaudara });
  // Galat "pilih jenis kelamin" tidak ditampilkan: kelompok pilihannya sudah ada di layar yang sama.
  const menungguKelamin = jalur.tanyaKelamin && !jenisKelamin;
  const galat = 'galat' in hasil && !(menungguKelamin && hasil.galat === t('hitung.pohon.kelamin_wajib')) ? hasil.galat : null;
  const wajibNama = jalur.wajibNama && !namaOpsional;
  const bisaSimpan = 'graf' in hasil && !(wajibNama && !nama.trim());
  const jawab = (indeks: number, nilai: string) => setPilihan([...pilihan.slice(0, indeks), nilai]);
  return (
    <DialogKonfirmasi judul={t('hitung.pohon.judul_hubungan', { hubungan: jalur.label, nama: namaSingkat(kasus, idPusat) })} labelLanjut={t('hitung.pohon.simpan')} labelBatal={t('hitung.pohon.batal')}
      pesanKurang={bisaSimpan ? undefined : t('umum.lengkapi_dulu')} saatLanjut={() => { if ('graf' in hasil) saatSelesai(hasil.graf); }} saatBatal={saatBatal}>
      <label className="isian isian-kecil">
        <span>{wajibNama ? t('hitung.pohon.nama_wajib') : t('hitung.pohon.nama_orang_opsional')}</span>
        <input type="text" value={nama} onChange={e => setNama(e.target.value)} autoComplete="off" />
      </label>
      <p className="kecil redup">{t('hitung.pohon.catatan_nama')}</p>
      {jalur.tanyaKelamin && (
        <Pilihan label={t('hitung.pohon.kelamin')} nilai={jenisKelamin} saatPilih={nilai => setJenisKelamin(nilai as 'L' | 'P')}
          daftar={[{ nilai: 'L', label: t('hitung.pohon.laki_laki') }, { nilai: 'P', label: t('hitung.pohon.perempuan') }]} />
      )}
      {'tanyaJalur' in jalur.akhir && (
        <Pilihan label={jalur.perantara[0] === 'ayah' ? t('hitung.pohon.hubungan_dengan_ayah', { nama: namaSingkat(kasus, idPusat) }) : t('hitung.pohon.hubungan_dengan_ibu', { nama: namaSingkat(kasus, idPusat) })} nilai={jalurSaudara} saatPilih={nilai => setJalurSaudara(nilai as JalurSaudara)}
          daftar={[{ nilai: 'kandung', label: t('hitung.pohon.jalur_kandung') }, { nilai: 'sebapak', label: t('hitung.pohon.jalur_sebapak') }, { nilai: 'seibu', label: t('hitung.pohon.jalur_seibu') }]} />
      )}
      {'pertanyaan' in hasil && (
        <Pilihan label={hasil.pertanyaan.judul} nilai={pilihan[hasil.pertanyaan.indeks] ?? null} daftar={hasil.pertanyaan.pilihan}
          saatPilih={nilai => jawab(hasil.pertanyaan.indeks, nilai)} />
      )}
      {('perluDulu' in hasil && petunjukKosong?.()) || (galat && (
        <p role="status">
          {galat}
          {'perluDulu' in hasil && hasil.perluDulu && saatTambahDulu && (
            <> <button type="button" className="tautan-teks" onClick={() => saatTambahDulu(hasil.perluDulu!.idOrang, hasil.perluDulu!.aksi)}>{TAUTAN_TAMBAH_DULU[hasil.perluDulu.aksi]()}</button></>
          )}
        </p>
      ))}
    </DialogKonfirmasi>
  );
}
