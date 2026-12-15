// Stepper: nama semua langkah + Hasil. Langkah yang sudah boleh dibuka bisa diklik; sisanya nonaktif.

import { useRef } from 'react';
import { LANGKAH_WIZARD } from '../../konten/wizard';
import { Ikon } from '../../ui/Ikon';
import { LANGKAH_HASIL } from './validasi';
import { angka, t } from '../../terjemah';

interface Props { langkahAktif: number; terjauh: number; saatPilih: (langkah: number) => void }

export function Stepper({ langkahAktif, terjauh, saatPilih }: Props) {
  // Centang hanya untuk langkah yang sudah dibuka; kasus baru tidak boleh tampak sudah lewat Periksa (LAB-040).
  const terjauhDibuka = useRef(langkahAktif);
  terjauhDibuka.current = Math.max(terjauhDibuka.current, langkahAktif);
  const daftar = [...LANGKAH_WIZARD.map(teks => teks.nama), t('hitung.hasil')];
  return (
    <nav className="stepper" data-tur="stepper" aria-label={t('hitung.langkah_isian')}>
      {daftar.map((nama, indeks) => {
        const langkah = indeks + 1;
        const adalahAktif = langkah === langkahAktif;
        const sudahLengkap = langkah < terjauh && langkah <= terjauhDibuka.current && !adalahAktif && langkah !== LANGKAH_HASIL;
        return (
          <button key={nama} type="button" className={sudahLengkap ? 'stepper-item kelar' : 'stepper-item'} disabled={langkah > terjauh}
            aria-current={adalahAktif ? 'step' : undefined} onClick={() => saatPilih(langkah)}>
            <b aria-hidden="true">{sudahLengkap ? <Ikon nama="benar" ukuran={16} /> : langkah === LANGKAH_HASIL ? <Ikon nama="peringkat" ukuran={16} /> : angka(String(langkah))}</b><span className="nama-langkah">{nama}</span>
          </button>
        );
      })}
    </nav>
  );
}
