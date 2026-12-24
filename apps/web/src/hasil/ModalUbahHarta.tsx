// Ubah harta cepat dari layar hasil: hanya nominal harta peninggalan yang diganti. Biaya jenazah, hutang, dan wasiat
// tetap; pratinjau "yang dibagi" dari hitungTirkah engine. Batal = tidak ada yang berubah.

import { useEffect, useRef, useState } from 'react';
import { useKembalikanFokus } from '../ui/fokus';
import { potongTirkah } from '@waris/engine';
import { formatRupiah } from '../format';
import type { Kasus } from '../kasus';
import { CatatanPotongan } from '../layar/wizard/CatatanPotongan';
import { IsianUang } from '../layar/wizard/IsianUang';
import { t } from '../terjemah';

interface Props { kasus: Kasus; saatSimpan: (kotor: bigint) => void; saatTutup: () => void; saatBukaKewajiban: () => void }

export function ModalUbahHarta({ kasus, saatSimpan, saatTutup, saatBukaKewajiban }: Props) {
  useKembalikanFokus(saatTutup);
  const [kotor, setKotor] = useState(kasus.tirkah.kotor);
  const wadah = useRef<HTMLFormElement>(null);
  useEffect(() => { wadah.current?.querySelector<HTMLInputElement>('input')?.focus(); }, []);
  const potongan = potongTirkah({ ...kasus.tirkah, kotor });

  return (
    // Berisian: klik di latar tidak menutup (GAY-054); Enter menyimpan (GAY-055).
    <div className="modal-latar">
      <form className="modal-orang modal-kecil" role="dialog" aria-modal="true" aria-label={t('hitung.ubah_harta_peninggalan')} ref={wadah}
        onSubmit={event => { event.preventDefault(); if (kotor !== 0n) saatSimpan(kotor); }}
        onKeyDown={event => { if (event.key === 'Escape') saatTutup(); }}>
        <header className="kepala-modal netral"><div><h2>{t('hitung.ubah_harta_peninggalan')}</h2></div></header>
        <div className="isi-modal">
          <IsianUang id="ubah-harta" label={t('hitung.harta_peninggalan')} nilai={kotor} saatUbah={setKotor} besar />
          {kasus.rincianHarta && <p className="catatan-info">{t('hitung.rincian_per_jenis_akan_diganti_dengan')}</p>}
          <div className="hitungan-berjalan">
            <div className="potongan"><span>{t('hitung.pengurusan_jenazah')}</span><span>−{formatRupiah(potongan.tajhizTerbayar)}</span></div>
            <div className="potongan"><span>{t('hitung.hutang')}</span><span>−{formatRupiah(potongan.hutangTerbayar)}</span></div>
            <div className="potongan"><span>{t('hitung.wasiat')}</span><span>−{formatRupiah(potongan.wasiatTerbayar)}</span></div>
            <div className="garis-total"><b>{t('hitung.dibagi_ke_ahli_waris')}</b><b className="hitungan-total">{formatRupiah(potongan.bersih)}</b></div>
          </div>
          <p className="caption-isian">
            {t('hitung.biaya_jenazah_hutang_dan_wasiat_tidak')}{' '}
            <button type="button" className="tautan-teks" onClick={saatBukaKewajiban}>{t('hitung.mau_ubah_juga_buka_langkah_kewajiban')}</button>
          </p>
          <CatatanPotongan potongan={potongan} />
        </div>
        <footer className="kaki-modal">
          <button type="button" className="aw-btn aw-btn-secondary aw-btn-sm" onClick={saatTutup}>{t('umum.batal')}</button>
          <span className="pengisi" />
          <button type="submit" className="aw-btn aw-btn-primary aw-btn-sm" disabled={kotor === 0n}>{t('umum.simpan')}</button>
        </footer>
      </form>
    </div>
  );
}
