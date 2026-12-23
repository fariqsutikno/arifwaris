// Dialog sekali setelah masuk (dan tiap versi kebijakan naik): ringkasan + tautan kebijakan lengkap; aksi utama Setuju.
// Dua centang terpisah dan wajib (SEC-027): syarat layanan + pernyataan usia (dicatat 'usia_18'), dan izin pemrosesan data
// sesuai kebijakan privasi (dicatat 'kebijakan_privasi').
// Tidak setuju = keluar dari akun; kalkulator dan belajar tanpa akun tetap jalan.

import { useState } from 'react';
import { mulaiSinkron, type RepoAkun } from './sinkron';
import { VERSI_KEBIJAKAN_PRIVASI } from './persetujuan';
import { tautanPrivasi, tautanSyarat } from '../rute';
import { t } from '../terjemah';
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
      <div className="modal-orang modal-kecil" role="dialog" aria-modal="true" aria-label={t('privasi.dialog_judul')}>
        <header className="kepala-modal netral"><div><h2>{t('privasi.dialog_judul')}</h2></div></header>
        <div className="isi-modal tumpuk-rapat">
          <p>{t('privasi.dialog_ringkas')}</p>
          {versiBaru && <>
            <p>{t('privasi.berubah_judul', { versi: VERSI_KEBIJAKAN_PRIVASI })}</p>
            <ul><li>{t('privasi.berubah_1')}</li><li>{t('privasi.berubah_2')}</li><li>{t('privasi.berubah_3')}</li><li>{t('privasi.berubah_4')}</li><li>{t('privasi.berubah_5')}</li></ul>
          </>}
          <p><a className="tautan-teks" href={tautanPrivasi()} target="_blank" rel="noreferrer">{t('privasi.baca_lengkap')}</a>{' '}
            <a className="tautan-teks" href={tautanSyarat()} target="_blank" rel="noreferrer">{t('syarat.baca_lengkap')}</a></p>
          <label className="centang">
            <input type="checkbox" checked={sudahDewasa} onChange={e => { setSudahDewasa(e.target.checked); setUsiaKosong(false); }} />
            <span>{t('privasi.usia_18')}</span>
          </label>
          <label className="centang">
            <input type="checkbox" checked={izinData} onChange={e => { setIzinData(e.target.checked); setUsiaKosong(false); }} />
            <span>{t('privasi.centang_data')}</span>
          </label>
          {usiaKosong && <p role="alert" className="peringatan-isian">{t('privasi.usia_18_wajib')}</p>}
          {galat && <p role="alert" className="peringatan-isian">{t('akun.profil_gagal_disimpan')}</p>}
        </div>
        <footer className="kaki-modal">
          <button type="button" className="tautan-teks" onClick={saatKeluar}>{t('privasi.menolak_keluar')}</button>
          <span className="pengisi" />
          <Tombol varian="primary" kecil disabled={sedangSimpan} onClick={() => void setuju()}>{t('privasi.setuju')}</Tombol>
        </footer>
      </div>
    </div>
  );
}
