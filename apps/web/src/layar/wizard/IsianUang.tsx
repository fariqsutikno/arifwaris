// Isian uang: prefix "Rp" di dalam kotak, titik ribuan langsung muncul saat mengetik, teks yang akan mengubah angka diam-diam (desimal, minus, huruf, >15 angka) ditolak dengan pesan.
// Nilai diserahkan sebagai bigint; kursor dijaga tetap setelah digit yang sama supaya mengetik di tengah tidak melompat.

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { InfoTip } from '../../ui/Tooltip';
import { angkaLatin, t } from '../../terjemah';
import { MAKS_DIGIT_UANG, normalkanTempelan, uraiRupiah, type SebabTolak } from './bacaRupiah';

const ANGKA_INDONESIA = new Intl.NumberFormat('id-ID');

/** 1500000n → "1.500.000"; 0n → "" supaya isian kosong menampilkan placeholder. */
export const teksRibuan = (nilai: bigint): string => (nilai === 0n ? '' : ANGKA_INDONESIA.format(nilai));

interface Props {
  id: string;
  label: string;
  nilai: bigint;
  /** `kosong` = tak ada angka yang diketik, berbeda dari "0". */
  saatUbah: (nilai: bigint, kosong: boolean) => void;
  /** Rp 0 yang dinyatakan ditulis "0", bukan dibiarkan kosong. */
  tampilkanNol?: boolean;
  keterangan?: ReactNode;
  /** Penjelasan panjang di balik ikon ⓘ di samping label. */
  info?: ReactNode;
  besar?: boolean;
  /** Pesan galat: isian dibingkai merah dan ditandai aria-invalid (dipakai Lanjut yang tertahan). */
  galat?: string | undefined;
  /** Ketukan tambah cepat: kotak berkedip dan label melayang; `kali` bertambah tiap ketukan supaya animasi mengulang. */
  ketukan?: { kali: number; label: string } | undefined;
}

export function IsianUang({ id, label, nilai, saatUbah, keterangan, info, besar, galat, ketukan, tampilkanNol }: Props) {
  const isian = useRef<HTMLInputElement>(null);
  const digitSebelumKursor = useRef<number | null>(null);
  // `teks` = draf yang ditampilkan apa adanya: yang ditolak atau berkoma. Kalau dibuang dari kotak, ketikan berikutnya
  // menyambung ke angka lama ("1500,50" jadi 150.050). `nilai` = yang tersimpan saat catatan dibuat.
  const [catatan, setCatatan] = useState<{ teks?: string; sebab?: SebabTolak; nilai: bigint }>();
  // Nilai diubah dari luar (Tambah cepat, Kosongkan): draf dan pesannya basi.
  if (catatan && catatan.nilai !== nilai) setCatatan(undefined);
  const draf = catatan?.teks;
  // Sebab penolakan menang atas pesan "belum diisi": tanpa itu ketikannya hilang tanpa penjelasan.
  const pesanGalat = catatan?.sebab ? pesanTolak(catatan.sebab) : galat;

  useLayoutEffect(() => {
    const elemen = isian.current;
    if (!elemen || digitSebelumKursor.current === null || document.activeElement !== elemen) return;
    elemen.setSelectionRange(...Array(2).fill(posisiSetelahDigit(elemen.value, digitSebelumKursor.current)) as [number, number]);
    digitSebelumKursor.current = null;
  }, [nilai, draf]);

  return (
    <div className={besar ? 'isian-uang besar' : 'isian-uang'}>
      <div className="label-isian"><label htmlFor={id}>{label}</label>{info && <InfoTip label={t('hitung.tentang_label', { label })}>{info}</InfoTip>}</div>
      <div className={['kotak-uang', pesanGalat && 'galat', ketukan && `kedip-${ketukan.kali % 2}`].filter(Boolean).join(' ')}>
        <span className="prefix-uang" aria-hidden="true">{t('hitung.rp_3')}</span>
        <input id={id} ref={isian} inputMode="numeric" autoComplete="off" placeholder="0" value={draf ?? (tampilkanNol && nilai === 0n ? '0' : teksRibuan(nilai))}
          onBlur={() => setCatatan(lama => lama?.sebab && { sebab: lama.sebab, nilai: lama.nilai })}
          {...(pesanGalat ? { 'aria-invalid': true } : {})}
          {...(pesanGalat || keterangan ? { 'aria-describedby': [pesanGalat && `${id}-galat`, keterangan && `${id}-ket`].filter(Boolean).join(' ') } : {})}
          onChange={event => {
            const { selectionStart } = event.target;
            const value = angkaLatin(event.target.value);
            const ditempel = (event.nativeEvent as InputEvent).inputType === 'insertFromPaste';
            const diterima = uraiRupiah(ditempel ? normalkanTempelan(value) : value);
            if (typeof diterima === 'string') return setCatatan({ teks: value, sebab: diterima, nilai });
            // Tempelan yang sah sudah utuh, jadi langsung diformat.
            const masihDiketik = !ditempel && value.includes(',');
            setCatatan(masihDiketik ? { teks: value, nilai: diterima } : undefined);
            if (!masihDiketik) digitSebelumKursor.current = value.slice(0, selectionStart ?? value.length).replace(/\D/g, '').length;
            saatUbah(diterima, !/\d/.test(value));
          }} />
      </div>
      {ketukan && <span key={ketukan.kali} className="label-melayang" aria-hidden="true">{ketukan.label}</span>}
      {pesanGalat && <p className="pesan-galat" id={`${id}-galat`}>{pesanGalat}</p>}
      {keterangan && <p className="caption-isian" id={`${id}-ket`}>{keterangan}</p>}
    </div>
  );
}

function pesanTolak(sebab: SebabTolak): string {
  switch (sebab) {
    case 'koma': return t('hitung.isian_uang.tanpa_koma');
    case 'huruf': return t('hitung.isian_uang.tanpa_huruf');
    case 'minus': return t('hitung.isian_uang.tanpa_minus');
    case 'panjang': return t('hitung.isian_uang.terlalu_panjang', { maks: String(MAKS_DIGIT_UANG) });
  }
}

/** Posisi kursor di teks berformat tepat setelah digit ke-n. */
function posisiSetelahDigit(teks: string, jumlahDigit: number): number {
  if (jumlahDigit === 0) return 0;
  let dihitung = 0;
  for (let indeks = 0; indeks < teks.length; indeks++) {
    if (/\d/.test(teks[indeks]!)) dihitung++;
    if (dihitung === jumlahDigit) return indeks + 1;
  }
  return teks.length;
}
