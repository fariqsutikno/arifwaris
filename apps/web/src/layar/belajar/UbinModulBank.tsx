// Satu ubin modul di panel bank: stok soal modul itu (mengikuti kesulitan yang dipilih), berapa yang sudah kamu kerjakan,
// dan satu aksi utama "Acak soal" yang mengambil soal bank modul itu pada kesulitan terpilih.

import { useState } from 'react';
import type { Tingkat } from '@waris/content';
import type { TingkatBank } from '@waris/data';
import type { Kasus } from '../../kasus';
import { t } from '../../terjemah';
import { TEKS_TINGKAT } from '../AwalHitung';
import { formatAngka, jumlahRingkas } from './formatJumlah';
import { TombolBukaKasus } from './TombolBukaKasus';

const SEMUA_TINGKAT: Tingkat[] = ['dasar', 'menengah', 'sulit'];

interface Props {
  judul: string;
  /** Stok per kesulitan; kosong bila ringkasan bank belum tersedia (ubin tetap bisa mengacak, tanpa angka). */
  stokTingkat: Record<TingkatBank, number> | undefined;
  dikerjakan: number;
  sedangMencari: boolean;
  kasusSekarang: Kasus | null;
  saatAcak: (tingkat: Tingkat | '') => void;
}

export function UbinModulBank({ judul, stokTingkat, dikerjakan, sedangMencari, kasusSekarang, saatAcak }: Props) {
  const [tingkat, setTingkat] = useState<Tingkat | ''>('');
  const stok = stokTingkat && (tingkat ? stokTingkat[tingkat] : SEMUA_TINGKAT.reduce((jumlah, isi) => jumlah + stokTingkat[isi], 0));
  return (
    <div className="ubin-modul">
      <h3>{judul}</h3>
      <p className="stok-ubin">
        {stok !== undefined && <span><b>{jumlahRingkas(stok)}</b> {t('latihan.bank_soal')}</span>}
        <small>{dikerjakan > 0 ? t('latihan.bank_dikerjakan', { jumlah: formatAngka(dikerjakan) }) : t('latihan.bank_belum_dikerjakan')}</small>
      </p>
      <div className="kesulitan-ubin" role="group" aria-label={t('latihan.bank_kesulitan')}>
        <button type="button" aria-pressed={tingkat === ''} onClick={() => setTingkat('')}>{t('latihan.semua')}</button>
        {SEMUA_TINGKAT.map(isi => (
          <button key={isi} type="button" aria-pressed={tingkat === isi} onClick={() => setTingkat(isi)}>{TEKS_TINGKAT()[isi]}</button>
        ))}
      </div>
      <TombolBukaKasus kasusSekarang={kasusSekarang} saatBuka={() => saatAcak(tingkat)} varian="primary">
        {sedangMencari ? t('latihan.bank_mencari') : t('latihan.bank_acak_soal')}
      </TombolBukaKasus>
    </div>
  );
}
