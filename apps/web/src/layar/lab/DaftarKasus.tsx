// "Kasusmu": semua kasus pengguna dalam satu daftar (kasusmu.ts). Di Awal Lab (ringkas) hanya beberapa yang terbaru,
// berkas yang saling menumpuk miring dalam satu baris yang bisa digulir, dengan tautan ke halaman penuh. Di halaman penuh:
// kisi berkas, penyaring Semua/Tersimpan/Sementara (hanya bila dua jenis ada), kolom cari bila banyak, dan hapus semua sementara.

import { useState } from 'react';
import type { RepositoriBagikan } from '@waris/data';
import { BATAS_TAMPIL_CARI, cariEntri } from '../../lab';
import type { Kasus } from '../../kasus';
import { bacaKasusKu, hapusSemuaSementara, pulihkanKasus, type CadanganKasus } from '../../kasusmu';
import { HARI_SIMPAN, jumlahRiwayatTakTerbaca, type EntriRiwayat } from '../../riwayat';
import { jumlahTersimpanTakTerbaca } from '../../tersimpan';
import { TAUTAN_KALKULATOR, tautanRiwayat } from '../../rute';
import { DialogKonfirmasi } from '../../ui/Dialog';
import { Toast, type IsiToast } from '../../ui/Toast';
import { BerkasKasus } from './BerkasKasus';
import { angka, t } from '../../terjemah';

const JUMLAH_RINGKAS = 6;
/** Halaman penuh juga mulai dari sejumlah ini supaya layar HP tidak berisi puluhan kartu sekaligus (VIS-016); mencari memunculkan semuanya. */
const JUMLAH_AWAL_PENUH = 6;
type Saring = 'semua' | 'tersimpan' | 'sementara';

interface Props { kasusSekarang: Kasus | null; saatBuka: (entri: EntriRiwayat) => void; ringkas?: boolean; bagikan?: Pick<RepositoriBagikan, 'berhenti'> | undefined }

export function DaftarKasus({ kasusSekarang, saatBuka, ringkas = false, bagikan }: Props) {
  const [daftar, setDaftar] = useState(() => bacaKasusKu());
  const [takTerbaca] = useState(() => jumlahRiwayatTakTerbaca() + jumlahTersimpanTakTerbaca());
  const [saring, setSaring] = useState<Saring>('semua');
  const [kata, setKata] = useState('');
  const [hapusSemua, setHapusSemua] = useState(false);
  const [semuaTampil, setSemuaTampil] = useState(false);
  const [toast, setToast] = useState<IsiToast | null>(null);
  const segarkan = () => setDaftar(bacaKasusKu());
  const sesudahDihapus = (cadangan: CadanganKasus) => setToast({ teks: t('hasil.hapus_kasus.toast'), aksi: { label: t('hasil.simpan.urungkan'), saat: () => { setToast(null); pulihkanKasus(cadangan); segarkan(); } } });
  if (daftar.length === 0 && ringkas && !toast) return null;

  const jumlahSementara = daftar.filter(kasus => !kasus.tersimpan).length;
  const adaDuaJenis = jumlahSementara > 0 && jumlahSementara < daftar.length;
  const terpilih = daftar.filter(kasus => saring === 'semua' || (saring === 'tersimpan') === kasus.tersimpan);
  const hasilCari = cariEntri(terpilih, kata);
  const dipangkas = !ringkas && !semuaTampil && !kata && hasilCari.length > JUMLAH_AWAL_PENUH;
  const tampil = ringkas ? daftar.slice(0, JUMLAH_RINGKAS) : dipangkas ? hasilCari.slice(0, JUMLAH_AWAL_PENUH) : hasilCari;
  const berkas = tampil.map((kasus, urutan) => (
    <li key={kasus.id} className={kasus.tersimpan ? 'lab-berkas tersimpan' : 'lab-berkas'} style={{ ['--urut' as string]: urutan }}>
      <BerkasKasus kasus={kasus} kasusSekarang={kasusSekarang} saatBuka={saatBuka} saatBerubah={segarkan} saatDihapus={sesudahDihapus} bagikan={bagikan} />
    </li>
  ));

  return (
    <section className="bagian-lab" aria-labelledby={ringkas ? 'judul-kasusmu' : undefined}>
      {ringkas && (
        <>
          <h2 id="judul-kasusmu" className="judul-bagian">{t('hitung.lab_kasusmu')}</h2>
          <p className="keterangan">{t('hitung.lab_kasusmu_ket', { hari: angka(String(HARI_SIMPAN)) })}</p>
        </>
      )}
      {!ringkas && daftar.length > 0 && (
        <div className="lab-alat">
          {adaDuaJenis && (
            <div className="lab-filter" role="group" aria-label={t('hitung.lab_kasusmu')}>
              {([['semua', t('hitung.lab_filter_semua')], ['tersimpan', t('hitung.lab_status_tersimpan')], ['sementara', t('hitung.lab_status_sementara')]] as const).map(([nilai, label]) => (
                <button key={nilai} type="button" aria-pressed={saring === nilai} onClick={() => setSaring(nilai)}>{label}</button>
              ))}
            </div>
          )}
          {daftar.length > BATAS_TAMPIL_CARI && (
            <label className="isian isian-kecil">
              <span className="sembunyi-visual">{t('hitung.lab_cari')}</span>
              <input type="search" value={kata} placeholder={t('hitung.lab_cari')} aria-label={t('hitung.lab_cari')} onChange={event => setKata(event.target.value)} />
            </label>
          )}
          {jumlahSementara > 0 && <button type="button" className="tautan-aksi" onClick={() => setHapusSemua(true)}>{t('hitung.lab_hapus_semua_sementara')}</button>}
        </div>
      )}
      {daftar.length === 0 && (ringkas
        ? <p className="keterangan">{t('hitung.lab_kasusmu_kosong')}</p>
        : <p className="keterangan">{t('hitung.kasusmu_kosong_ajakan')} <a className="tautan-aksi" href={TAUTAN_KALKULATOR}>{t('hitung.kasusmu_hitung_pertama')}</a></p>)}
      {daftar.length > 0 && tampil.length === 0 && (
        <p className="keterangan">{t('hitung.lab_tidak_ketemu')} <button type="button" className="tautan-aksi" onClick={() => { setKata(''); setSaring('semua'); }}>{t('hitung.lab_tampilkan_semua')}</button></p>
      )}
      {!ringkas && takTerbaca > 0 && <p className="keterangan" role="note">{t('hitung.kasusmu_versi_lain', { jumlah: angka(String(takTerbaca)) })}</p>}
      {berkas.length > 0 && <ul className={ringkas ? 'daftar-polos lab-rak-daftar' : 'daftar-polos lab-berkas-grid'}>{berkas}</ul>}
      {dipangkas && <button type="button" className="tautan-aksi" onClick={() => setSemuaTampil(true)}>{t('hitung.kasusmu_tampilkan_lebih')}</button>}
      {ringkas && daftar.length > JUMLAH_RINGKAS && <a className="tautan-cari" href={tautanRiwayat()}>{t('hitung.lab_lihat_semua', { jumlah: angka(String(daftar.length)) })}</a>}
      {hapusSemua && (
        <DialogKonfirmasi judul={t('hitung.lab_hapus_semua_sementara_judul')} labelLanjut={t('umum.hapus_semua')} saatBatal={() => setHapusSemua(false)}
          saatLanjut={() => { hapusSemuaSementara(); setHapusSemua(false); setSaring('semua'); segarkan(); }}>
          <p>{t('hitung.lab_hapus_semua_sementara_isi', { jumlah: angka(String(jumlahSementara)) })}</p>
        </DialogKonfirmasi>
      )}
      <Toast isi={toast} saatHilang={() => setToast(null)} />
    </section>
  );
}
