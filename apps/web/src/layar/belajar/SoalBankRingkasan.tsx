// Bagian atas panel bank soal: angka total (naik dari nol), batang sebaran tingkat yang juga penyaring, dan chip modul
// berikut stoknya. Angka datang dari tabel ringkasan; tanpa ringkasan (belum diisi / bank tak terjangkau) hanya
// penyaringnya yang tampil, tanpa angka, supaya tidak ada klaim jumlah yang tak bisa dibuktikan.

import { useEffect, useState } from 'react';
import type { Tingkat } from '@waris/content';
import type { RingkasanBank } from '@waris/data';
import { daftarModul } from '../../konten/sumber';
import { Pilihan } from '../../ui/komponen';
import { t } from '../../terjemah';
import { TEKS_TINGKAT } from '../AwalHitung';

const SEMUA_TINGKAT: Tingkat[] = ['dasar', 'menengah', 'sulit'];
/** Modul yang punya soal bank (tingkatModul.ts); modul 12 (dzawil arham) tanpa tabel isian, 1-2 dan 8, 15 tanpa soal hitung bank. */
export const MODUL_BANK = [3, 4, 5, 6, 7, 9, 10, 11, 13, 14];
const DURASI_NAIK_MS = 1100;
const AMBANG_JUTA = 1_000_000;
const AMBANG_RIBU = 1000;

const formatAngka = (angka: number, desimalMaks = 0) => angka.toLocaleString('id-ID', { maximumFractionDigits: desimalMaks });

/** "318 ribu", "1,18 juta"; di bawah seribu apa adanya. */
export function jumlahRingkas(jumlah: number): string {
  if (jumlah >= AMBANG_JUTA) return t('latihan.bank_juta', { angka: formatAngka(jumlah / AMBANG_JUTA, 2) });
  if (jumlah >= AMBANG_RIBU) return t('latihan.bank_ribu', { angka: formatAngka(jumlah / AMBANG_RIBU) });
  return formatAngka(jumlah);
}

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

interface Props {
  ringkasan: RingkasanBank | null;
  tingkat: Tingkat | '';
  modul: number | null;
  saatTingkat: (tingkat: Tingkat | '') => void;
  saatModul: (modul: number | null) => void;
}

export function SoalBankRingkasan({ ringkasan, tingkat, modul, saatTingkat, saatModul }: Props) {
  const judulModul = new Map(daftarModul().map(isi => [isi.nomor, isi.judul]));
  const total = ringkasan?.total ?? 0;
  const tampil = useAngkaNaik(total);
  const jumlahTingkat = (isi: Tingkat) => ringkasan?.perTingkat[isi];
  const stok = (jumlah: number | undefined) => (jumlah === undefined ? null : <small>{jumlahRingkas(jumlah)}</small>);

  return (
    <>
      {total > 0 && (
        <div className="angka-bank">
          <b>{formatAngka(tampil)}</b>
          <small>{t('latihan.bank_jumlah_soal')}</small>
          <div className="batang-bank" role="img" aria-label={t('latihan.bank_sebaran_tingkat')}>
            {SEMUA_TINGKAT.map(isi => <i key={isi} className={`tingkat-${isi}`} style={{ width: `${(jumlahTingkat(isi) ?? 0) / total * 100}%` }} />)}
          </div>
        </div>
      )}
      <div className="chip-bank" role="group" aria-label={t('latihan.tingkat')}>
        <Pilihan terpilih={tingkat === ''} saatKlik={() => saatTingkat('')}>{t('latihan.semua_tingkat')}</Pilihan>
        {SEMUA_TINGKAT.map(isi => (
          <Pilihan key={isi} terpilih={tingkat === isi} saatKlik={() => saatTingkat(isi)}>
            {TEKS_TINGKAT()[isi].replace(/^./, huruf => huruf.toLocaleUpperCase())} {stok(jumlahTingkat(isi))}
          </Pilihan>
        ))}
      </div>
      <div>
        <p className="keterangan-bank">{t('latihan.bank_pilih_modul')}</p>
        <div className="chip-bank" role="group" aria-label={t('latihan.bank_modul')}>
          <Pilihan terpilih={modul === null} saatKlik={() => saatModul(null)}>{t('latihan.bank_semua_modul')}</Pilihan>
          {MODUL_BANK.map(nomor => (
            <Pilihan key={nomor} terpilih={modul === nomor} saatKlik={() => saatModul(nomor)}>
              {judulModul.get(nomor) ?? nomor} {stok(ringkasan?.perModul[nomor])}
            </Pilihan>
          ))}
        </div>
      </div>
    </>
  );
}
