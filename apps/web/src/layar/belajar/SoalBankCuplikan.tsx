// Cuplikan enam soal acak dari bank yang cocok dengan pilihan sekarang: bukti nyata bahwa bank berisi kasus yang beragam.
// Isi soal (susunan ahli waris, topik) tetap rahasia sampai dikerjakan, sama seperti soal kurasi: kartu hanya kode dan tingkat.
// Tiap kartu langsung membuka soalnya; "Acak lagi" mengambil jendela soal lain.

import type { SoalHitung } from '@waris/content';
import { TEKS_TINGKAT } from '../AwalHitung';
import { t } from '../../terjemah';
import { TombolBukaKasus } from './TombolBukaKasus';
import type { Kasus } from '../../kasus';

interface Props {
  daftar: SoalHitung[];
  kasusSekarang: Kasus | null;
  saatKerjakan: (soal: SoalHitung) => void;
  saatAcakLagi: () => void;
}

export function SoalBankCuplikan({ daftar, kasusSekarang, saatKerjakan, saatAcakLagi }: Props) {
  if (daftar.length === 0) return null;
  return (
    <div className="cuplikan-bank">
      <div className="kepala-cuplikan">
        <p className="keterangan-bank">{t('latihan.bank_cuplikan')}</p>
        <button type="button" className="tautan-teks" onClick={saatAcakLagi}>{t('latihan.bank_acak_lagi')}</button>
      </div>
      <ul className="kartu-bank-baris">
        {daftar.map(soal => (
          <li key={soal.kode}>
            <TombolBukaKasus kasusSekarang={kasusSekarang} saatBuka={() => saatKerjakan(soal)} varian="ghost" kelas="kartu-bank">
              <span className="kode-bank">{soal.kode}</span>
              <span className={`tingkat tingkat-${soal.tingkat}`}>{TEKS_TINGKAT()[soal.tingkat]}</span>
            </TombolBukaKasus>
          </li>
        ))}
      </ul>
    </div>
  );
}
