// Panel "Soal acak dari bank" di tab Soal hitung: angka stok bank, penyaring tingkat dan modul, cuplikan soal nyata, lalu mulai.
// Soal diambil dari bank generator (daring); bila bank tak terjangkau, pesannya jelas dan soal kurasi di daftar bawah tetap
// bisa dikerjakan. Satu aksi utama (tombol Mulai); soal yang keluar langsung dibuka di kalkulator mode Belajar.

import { useEffect, useState } from 'react';
import type { SoalHitung, Tingkat } from '@waris/content';
import type { RingkasanBank } from '@waris/data';
import { akunLokal } from '../../akun/antrean';
import { cariCuplikanBank, cariSoalBank } from '../../bank/cariSoalBank';
import { muatBankSoal } from '../../bank/klienBank';
import type { Kasus } from '../../kasus';
import { Ikon } from '../../ui/Ikon';
import { t } from '../../terjemah';
import { SoalBankCuplikan } from './SoalBankCuplikan';
import { SoalBankRingkasan } from './SoalBankRingkasan';
import { TombolBukaKasus } from './TombolBukaKasus';

type Status = 'diam' | 'mencari' | 'tidakTerhubung' | 'tidakAda';

interface Props {
  kasusSekarang: Kasus | null;
  saatKerjakan: (soal: SoalHitung) => void;
  /** Disuntik uji; bawaan = klien bank (Supabase, atau sampel memori di pengembangan lokal). */
  muatBank?: typeof muatBankSoal;
  /** Benih pencarian: turunan pengguna + waktu supaya tiap tekan menghasilkan soal lain; kelas kelak memakai benih tugas. */
  buatBenih?: () => string;
}

const benihBawaan = () => `${akunLokal() ?? 'tamu'}:${Date.now()}`;

export function SoalBank({ kasusSekarang, saatKerjakan, muatBank = muatBankSoal, buatBenih = benihBawaan }: Props) {
  const [tingkat, setTingkat] = useState<Tingkat | ''>('');
  const [modul, setModul] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>('diam');
  const [ringkasan, setRingkasan] = useState<RingkasanBank | null>(null);
  const [cuplikan, setCuplikan] = useState<SoalHitung[]>([]);
  const [putaranCuplikan, setPutaranCuplikan] = useState(0);
  const pilihan = { tingkat: tingkat || undefined, modul: modul ?? undefined };

  // Angka stok dibaca sekali; gagal atau kosong = panel tampil tanpa angka (bukan galat).
  useEffect(() => {
    let batal = false;
    void muatBank().then(bank => bank?.ringkasan()).then(isi => { if (!batal && isi) setRingkasan(isi); }).catch(() => {});
    return () => { batal = true; };
  }, [muatBank]);

  // Cuplikan ikut pilihan; hasil basi (pilihan sudah berganti) dibuang.
  useEffect(() => {
    let batal = false;
    void muatBank()
      .then(bank => (bank ? cariCuplikanBank(bank, pilihan, `${buatBenih()}#cuplikan${putaranCuplikan}`) : []))
      .then(daftar => { if (!batal) setCuplikan(daftar); })
      .catch(() => { if (!batal) setCuplikan([]); });
    return () => { batal = true; };
    // buatBenih sengaja tidak jadi pemicu: bawaannya berubah tiap render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [muatBank, tingkat, modul, putaranCuplikan]);

  const mulai = async () => {
    setStatus('mencari');
    try {
      const bank = await muatBank();
      if (!bank) return setStatus('tidakTerhubung');
      const soal = await cariSoalBank(bank, pilihan, buatBenih());
      if (!soal) return setStatus('tidakAda');
      setStatus('diam');
      saatKerjakan(soal);
    } catch {
      setStatus('tidakTerhubung');
    }
  };

  return (
    <section className="soal-bank" aria-labelledby="judul-bank">
      <h2 id="judul-bank"><Ikon nama="acak" ukuran={20} />{t('latihan.bank_judul')}</h2>
      <SoalBankRingkasan ringkasan={ringkasan} tingkat={tingkat} modul={modul} saatTingkat={setTingkat} saatModul={setModul} />
      <SoalBankCuplikan daftar={cuplikan} kasusSekarang={kasusSekarang} saatKerjakan={saatKerjakan}
        saatAcakLagi={() => setPutaranCuplikan(putaran => putaran + 1)} />
      <TombolBukaKasus kasusSekarang={kasusSekarang} saatBuka={() => void mulai()} varian="primary">{status === 'mencari' ? t('latihan.bank_mencari') : t('latihan.bank_mulai')}</TombolBukaKasus>
      <p className="status-bank" role="status">
        {status === 'tidakTerhubung' ? t('latihan.bank_tidak_terhubung') : status === 'tidakAda' ? t('latihan.bank_tidak_ada_cocok') : ''}
      </p>
    </section>
  );
}
