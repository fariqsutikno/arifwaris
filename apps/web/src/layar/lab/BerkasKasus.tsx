// Satu kasus: di halaman Kasusmu sebagai berkas berwarna (pohon mini), di Awal Lab sebagai baris. Aksinya sama di
// keduanya: Buka, Simpan (sementara) atau Ganti nama (tersimpan), dan Hapus. Dialog nama dan konfirmasi hapus
// hidup di sini supaya Awal Lab dan halaman Kasusmu memakai perilaku yang sama.

import { useState } from 'react';
import type { RepositoriBagikan } from '@waris/data';
import { sudahDibagikan } from '../../bagikanLokal';
import { keJson, type Kasus } from '../../kasus';
import { hapusKasus, type CadanganKasus, type KasusKu } from '../../kasusmu';
import { waktuRelatif, type EntriRiwayat } from '../../riwayat';
import { simpanKasus, ubahJudul } from '../../tersimpan';
import { DialogKonfirmasi } from '../../ui/Dialog';
import { TombolBukaKasus } from '../belajar/TombolBukaKasus';
import { DialogNama } from './DialogNama';
import { PohonSusunan } from './PohonSusunan';
import { angka, panah, t } from '../../terjemah';

const SKALA_BERKAS = 0.55;

interface Props { kasus: KasusKu; kasusSekarang: Kasus | null; baris: boolean; saatBuka: (entri: EntriRiwayat) => void; saatBerubah: () => void; saatDihapus: (cadangan: CadanganKasus) => void; bagikan?: Pick<RepositoriBagikan, 'berhenti'> | undefined }

export function BerkasKasus({ kasus, kasusSekarang, baris, saatBuka, saatBerubah, saatDihapus, bagikan }: Props) {
  const [dialog, setDialog] = useState<'nama' | 'hapus' | null>(null);
  const tutup = () => setDialog(null);
  const sisaHari = angka(String(kasus.sisaHari));
  const keterangan = `${kasus.keterangan} · ${t('hitung.dibuka_waktu', { waktu: waktuRelatif(kasus.waktu, Date.now()) })}`;
  const labelBuka = kasus.lengkap ? t('hitung.buka') : t('hitung.lanjut');
  const tombolBuka = (
    <TombolBukaKasus kasusSekarang={kasusSekarang && keJson(kasusSekarang) !== keJson(kasus.kasus) ? kasusSekarang : null} saatBuka={() => saatBuka(kasus)}
      namaAksesibel={`${labelBuka} ${kasus.judul}`} {...(baris ? { kelas: 'lab-buka' } : {})}>
      {baris ? panah() : labelBuka}
    </TombolBukaKasus>
  );
  const aksiLain = (
    <>
      <button type="button" className="tautan-aksi" aria-label={`${kasus.tersimpan ? t('hitung.lab_ganti_nama') : t('hitung.lab_simpan')} ${kasus.judul}`} onClick={() => setDialog('nama')}>
        {kasus.tersimpan ? t('hitung.lab_ganti_nama') : t('hitung.lab_simpan')}
      </button>
      <button type="button" className="tautan-aksi" aria-label={t('hitung.hapus_judul', { judul: kasus.judul })} onClick={() => setDialog('hapus')}>{t('umum.hapus')}</button>
    </>
  );
  return (
    <>
      {baris ? (
        <div className="lab-baris lab-kasus">
          <div className="lab-baris-teks"><h3>{kasus.judul}</h3><small>{keterangan}</small></div>
          <span className={kasus.tersimpan ? 'lab-tanda' : 'lab-tanda belum'}>{kasus.tersimpan ? t('hitung.lab_status_tersimpan') : t('hitung.lab_belum_disimpan', { jumlah: sisaHari })}</span>
          {tombolBuka}
          <div className="lab-berkas-aksi">{aksiLain}</div>
        </div>
      ) : (
        <>
          <span className={kasus.tersimpan ? 'lab-status tersimpan' : 'lab-status'}>
            {kasus.tersimpan ? t('hitung.lab_status_tersimpan') : `${t('hitung.lab_status_sementara')} · ${t('hitung.lab_sisa_hari', { jumlah: sisaHari })}`}
          </span>
          {/* Pratinjau saja; teks simpulnya tidak dibacakan sebelum judul kartu (LAB-028). */}
          <div style={{ display: 'contents' }} aria-hidden="true"><PohonSusunan kasus={kasus.kasus} skalaMaks={SKALA_BERKAS} /></div>
          <h3>{kasus.judul}</h3>
          <p className="keterangan">{keterangan}</p>
          <div className="lab-berkas-aksi">{tombolBuka}{aksiLain}</div>
        </>
      )}
      {dialog === 'nama' && (
        <DialogNama judulAwal={kasus.judul} saatBatal={tutup}
          saatSimpan={nama => { if (kasus.tersimpan) ubahJudul(kasus.id, nama); else simpanKasus(kasus.id, kasus.kasus, nama); tutup(); saatBerubah(); }} />
      )}
      {dialog === 'hapus' && (
        <DialogKonfirmasi judul={t('hitung.hapus_kasus_ini')} labelLanjut={t('umum.hapus')} bahaya saatBatal={tutup}
          saatLanjut={() => { const cadangan = hapusKasus(kasus.id, bagikan); tutup(); saatBerubah(); saatDihapus(cadangan); }}>
          {/* Satu janji dengan hapus di Hasil: sama dialognya, sama teksnya, dan sama-sama bisa diurungkan (LAB-103). */}
          <p>{`"${kasus.judul}"`}</p>
          <p>{t('hasil.hapus_kasus.isi')}</p>
          {bagikan && sudahDibagikan(kasus.id) && <p>{t('hitung.hapus_kasus_tautan_dihentikan')}</p>}
        </DialogKonfirmasi>
      )}
    </>
  );
}
