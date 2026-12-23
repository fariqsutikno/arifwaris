// Panel "Soal acak dari bank" di tab Soal hitung: angka stok bank, satu ubin per modul (stok, yang sudah kamu kerjakan,
// pilihan kesulitan, tombol Acak soal), dan cuplikan soal nyata. Soal diambil dari bank generator (daring); bila bank tak
// terjangkau, pesannya jelas. Soal yang keluar langsung dibuka di kalkulator mode Belajar.

import { useEffect, useState } from 'react';
import type { SoalHitung, Tingkat } from '@waris/content';
import type { RingkasanBank } from '@waris/data';
import { akunLokal } from '../../akun/antrean';
import { cariCuplikanBank, cariSoalBank } from '../../bank/cariSoalBank';
import { hitungDikerjakanBank } from '../../bank/dikerjakanBank';
import { muatBankSoal } from '../../bank/klienBank';
import { daftarModul } from '../../konten/sumber';
import type { Kasus } from '../../kasus';
import { bacaProgresLatihan } from '../../progres';
import { Ikon } from '../../ui/Ikon';
import { t } from '../../terjemah';
import { SoalBankCuplikan } from './SoalBankCuplikan';
import { SoalBankRingkasan } from './SoalBankRingkasan';
import { UbinModulBank } from './UbinModulBank';

/** Modul yang punya soal bank (tingkatModul.ts); modul 12 (dzawil arham) tanpa tabel isian, 1-2 dan 8, 15 tanpa soal hitung bank. */
const MODUL_BANK = [3, 4, 5, 6, 7, 9, 10, 11, 13, 14];
const SEMUA_MODUL = 0;

type Status = 'diam' | 'tidakTerhubung' | 'tidakAda';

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
  const [status, setStatus] = useState<Status>('diam');
  const [sedangMencari, setSedangMencari] = useState<number | null>(null);
  const [ringkasan, setRingkasan] = useState<RingkasanBank | null>(null);
  const [cuplikan, setCuplikan] = useState<SoalHitung[]>([]);
  const [putaranCuplikan, setPutaranCuplikan] = useState(0);
  const [dikerjakan] = useState(() => hitungDikerjakanBank(bacaProgresLatihan('hitung')));
  const judulModul = new Map(daftarModul().map(isi => [isi.nomor, isi.judul]));

  // Angka stok dibaca sekali; gagal atau kosong = panel tampil tanpa angka (bukan galat).
  useEffect(() => {
    let batal = false;
    void muatBank().then(bank => bank?.ringkasan()).then(isi => { if (!batal && isi) setRingkasan(isi); }).catch(() => {});
    return () => { batal = true; };
  }, [muatBank]);

  useEffect(() => {
    let batal = false;
    void muatBank()
      .then(bank => (bank ? cariCuplikanBank(bank, {}, `${buatBenih()}#cuplikan${putaranCuplikan}`) : []))
      .then(daftar => { if (!batal) setCuplikan(daftar); })
      .catch(() => { if (!batal) setCuplikan([]); });
    return () => { batal = true; };
    // buatBenih sengaja tidak jadi pemicu: bawaannya berubah tiap render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [muatBank, putaranCuplikan]);

  const acak = async (modul: number, tingkat: Tingkat | '') => {
    setSedangMencari(modul);
    try {
      const bank = await muatBank();
      if (!bank) return setStatus('tidakTerhubung');
      const soal = await cariSoalBank(bank, { tingkat: tingkat || undefined, modul: modul === SEMUA_MODUL ? undefined : modul }, buatBenih());
      if (!soal) return setStatus('tidakAda');
      setStatus('diam');
      saatKerjakan(soal);
    } catch {
      setStatus('tidakTerhubung');
    } finally {
      setSedangMencari(null);
    }
  };

  return (
    <section className="soal-bank" aria-labelledby="judul-bank">
      <h2 id="judul-bank"><Ikon nama="acak" ukuran={20} />{t('latihan.bank_judul')}</h2>
      <SoalBankRingkasan ringkasan={ringkasan} />
      <ul className="ubin-bank">
        {[SEMUA_MODUL, ...MODUL_BANK].map(modul => (
          <li key={modul}>
            <UbinModulBank judul={modul === SEMUA_MODUL ? t('latihan.bank_semua_modul') : judulModul.get(modul) ?? String(modul)}
              stokTingkat={modul === SEMUA_MODUL ? ringkasan?.perTingkat : ringkasan?.perModulTingkat[modul]}
              dikerjakan={modul === SEMUA_MODUL ? dikerjakan.total : dikerjakan.perModul[modul] ?? 0}
              sedangMencari={sedangMencari === modul} kasusSekarang={kasusSekarang} saatAcak={tingkat => void acak(modul, tingkat)} />
          </li>
        ))}
      </ul>
      <p className="status-bank" role="status">
        {status === 'tidakTerhubung' ? t('latihan.bank_tidak_terhubung') : status === 'tidakAda' ? t('latihan.bank_tidak_ada_cocok') : ''}
      </p>
      <SoalBankCuplikan daftar={cuplikan} kasusSekarang={kasusSekarang} saatKerjakan={saatKerjakan}
        saatAcakLagi={() => setPutaranCuplikan(putaran => putaran + 1)} />
    </section>
  );
}
