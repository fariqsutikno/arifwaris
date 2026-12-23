// Dialog sekali setelah masuk (dan tiap versi kebijakan naik): ringkasan + tautan kebijakan lengkap; aksi utama Setuju.
// Dua centang terpisah dan wajib (SEC-027): syarat layanan + pernyataan usia (dicatat 'usia_18'), dan izin pemrosesan data
// sesuai kebijakan privasi (dicatat 'kebijakan_privasi').
// Tidak setuju = keluar dari akun; kalkulator dan belajar tanpa akun tetap jalan.

import { useState } from 'react';
import { mulaiSinkron, type RepoAkun } from './sinkron';
import { VERSI_KEBIJAKAN_PRIVASI } from './persetujuan';
import { tautanPrivasi, tautanSyarat } from '../rute';
import { t } from '../terjemah';
import { Ikon } from '../ui/Ikon';
import { Tombol } from '../ui/komponen';

interface Props { repo: RepoAkun; versiBaru?: boolean; saatSetuju: () => void; saatKeluar: () => void }

export function DialogPersetujuan({ repo, versiBaru = false, saatSetuju, saatKeluar }: Props) {
  const [galat, setGalat] = useState(false);
  const [sudahDewasa, setSudahDewasa] = useState(false);
  const [izinData, setIzinData] = useState(false);
  const [usiaKosong, setUsiaKosong] = useState(false);
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const setuju = async () => {
    // Tombol tidak dinonaktifkan (audit UX): pesan muncul di bawah centang.
    if (!sudahDewasa || !izinData) return setUsiaKosong(true);
    setSedangSimpan(true);
    try {
      await repo.pengguna.aturPersetujuan('kebijakan_privasi', true, VERSI_KEBIJAKAN_PRIVASI);
      await repo.pengguna.aturPersetujuan('usia_18', true, VERSI_KEBIJAKAN_PRIVASI);
      saatSetuju();
      // Sinkron yang ditahan sejak masuk baru boleh jalan sekarang (SEC-013); daftar yang sudah terbuka segar setelah pindah halaman.
      void mulaiSinkron(repo, () => undefined);
    } catch {
      setGalat(true);
      setSedangSimpan(false);
    }
  };
  return (
    <div className="modal-latar">
      <div className="modal-orang modal-kecil dialog-setuju" role="dialog" aria-modal="true" aria-labelledby="judul-setuju">
        <div className="isi-modal">
          <div><h2 id="judul-setuju">{t('privasi.dialog_judul')}</h2><p className="lead-setuju">{t('privasi.dialog_ringkas')}</p></div>
          <ul className="poin-setuju">
            <li><Ikon nama="unduh" ukuran={22} /><span><b>{t('privasi.poin_simpan')}</b>{t('privasi.poin_simpan_isi')}</span></li>
            <li><Ikon nama="gembok" ukuran={22} /><span><b>{t('privasi.poin_tertutup')}</b>{t('privasi.poin_tertutup_isi')}</span></li>
            <li><Ikon nama="profil" ukuran={22} /><span><b>{t('privasi.poin_milikmu')}</b>{t('privasi.poin_milikmu_isi')}</span></li>
          </ul>
          {versiBaru && <details className="berubah-setuju">
            <summary>{t('privasi.berubah_judul', { versi: VERSI_KEBIJAKAN_PRIVASI })}</summary>
            <ul><li>{t('privasi.berubah_1')}</li><li>{t('privasi.berubah_2')}</li><li>{t('privasi.berubah_3')}</li><li>{t('privasi.berubah_4')}</li><li>{t('privasi.berubah_5')}</li></ul>
          </details>}
          <div>
            <label className="centang">
              <input type="checkbox" checked={sudahDewasa} onChange={e => { setSudahDewasa(e.target.checked); setUsiaKosong(false); }} />
              <span><KalimatBertautan kalimat={t('privasi.usia_18', { syarat: PEMISAH })} nama={t('privasi.nama_syarat')} href={tautanSyarat()} /></span>
            </label>
            <label className="centang">
              <input type="checkbox" checked={izinData} onChange={e => { setIzinData(e.target.checked); setUsiaKosong(false); }} />
              <span><KalimatBertautan kalimat={t('privasi.centang_data', { kebijakan: PEMISAH })} nama={t('privasi.nama_kebijakan')} href={tautanPrivasi()} /></span>
            </label>
          </div>
        </div>
        <footer className="kaki-modal">
          {usiaKosong && <p role="alert" className="peringatan-isian">{t('privasi.usia_18_wajib')}</p>}
          {galat && <p role="alert" className="peringatan-isian">{t('akun.profil_gagal_disimpan')}</p>}
          <Tombol varian="primary" disabled={sedangSimpan} onClick={() => void setuju()}>{t('privasi.setuju')}</Tombol>
          <button type="button" className="tautan-teks" onClick={saatKeluar}>{t('privasi.menolak_keluar')}</button>
        </footer>
      </div>
    </div>
  );
}

const PEMISAH = '\u0000';
/** Kalimat diksi yang satu tempatnya (PEMISAH) diisi tautan. */
function KalimatBertautan({ kalimat, nama, href }: { kalimat: string; nama: string; href: string }) {
  const [depan, belakang] = kalimat.split(PEMISAH);
  return <>{depan}<a href={href} target="_blank" rel="noreferrer">{nama}</a>{belakang}</>;
}
