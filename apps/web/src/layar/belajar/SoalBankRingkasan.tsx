// Bagian atas panel bank soal: angka total (naik dari nol) dan batang sebaran tingkat. Angka datang dari tabel ringkasan;
// tanpa ringkasan (belum diisi / bank tak terjangkau) bagian ini tidak dirender, supaya tidak ada klaim jumlah yang tak bisa dibuktikan.

import { useEffect, useState } from 'react';
import type { Tingkat } from '@waris/content';
import type { RingkasanBank } from '@waris/data';
import { t } from '../../terjemah';
import { formatAngka } from './formatJumlah';

const SEMUA_TINGKAT: Tingkat[] = ['dasar', 'menengah', 'sulit'];
const DURASI_NAIK_MS = 1100;

/** Angka naik dari nol ke target; langsung ke target bila pengguna meminta gerak dikurangi. */
function useAngkaNaik(target: number): number {
  const [tampil, setTampil] = useState(0);
  useEffect(() => {
    if (target === 0 || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setTampil(target); return; }
    const mulai = performance.now();
    let bingkai = requestAnimationFrame(function langkah(sekarang) {
      const porsi = Math.min((sekarang - mulai) / DURASI_NAIK_MS, 1);
      setTampil(Math.round(target * (1 - (1 - porsi) ** 3)));
      if (porsi < 1) bingkai = requestAnimationFrame(langkah);
    });
    return () => cancelAnimationFrame(bingkai);
  }, [target]);
  return tampil;
}

export function SoalBankRingkasan({ ringkasan }: { ringkasan: RingkasanBank | null }) {
  const total = ringkasan?.total ?? 0;
  const tampil = useAngkaNaik(total);
  if (!ringkasan || total === 0) return null;
  return (
    <div className="angka-bank">
      <b>{formatAngka(tampil)}</b>
      <small>{t('latihan.bank_jumlah_soal')}</small>
      <div className="batang-bank" role="img" aria-label={t('latihan.bank_sebaran_tingkat')}>
        {SEMUA_TINGKAT.map(isi => <i key={isi} className={`tingkat-${isi}`} style={{ width: `${ringkasan.perTingkat[isi] / total * 100}%` }} />)}
      </div>
    </div>
  );
}
