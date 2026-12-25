// Isian uang: prefix "Rp" di dalam kotak, titik ribuan langsung muncul saat mengetik, teks yang akan mengubah angka diam-diam (desimal, minus, huruf, >15 angka) ditolak dengan pesan.
// Nilai diserahkan sebagai bigint; kursor dijaga tetap setelah digit yang sama supaya mengetik di tengah tidak melompat.

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { lupakanTeguran } from '../../ui/tahanIsian';
import { InfoTip } from '../../ui/Tooltip';
import { angkaLatin, t } from '../../terjemah';
import { MAKS_DIGIT_UANG, normalkanTempelan, pisahTitik, uraiRupiah, type SebabTolak } from './bacaRupiah';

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
  // `teks` = draf yang ditampilkan apa adanya: yang ditolak, berkoma, atau bertitik ketikan sendiri. Kalau dibuang dari
  // kotak, ketikan berikutnya menyambung ke angka lama ("1500,50" jadi 150.050). `nilai` dan `nol` (Rp 0 dinyatakan)
  // = yang tersimpan saat catatan dibuat.
  const [catatan, setCatatan] = useState<{ teks?: string; sebab?: SebabTolak; bertitik?: boolean; nilai: bigint; nol: boolean }>();
  const nol = !!tampilkanNol;
  // Diatur dari luar (Tambah cepat, Kosongkan, "tidak punya harta"): draf dan pesannya basi.
  if (catatan && (catatan.nilai !== nilai || catatan.nol !== nol)) setCatatan(undefined);
  const draf = catatan?.teks;
  const ditampilkan = draf ?? (nol && nilai === 0n ? '0' : teksRibuan(nilai));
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
        <input id={id} ref={isian} inputMode="numeric" autoComplete="off" placeholder="0" value={ditampilkan}
          onBlur={() => setCatatan(lama => {
            const sebab = lama?.sebab ?? (lama?.bertitik && lama.teks && !pisahTitik(lama.teks).sah ? 'sen' : undefined);
            return lama && sebab && { sebab, nilai: lama.nilai, nol: lama.nol };
          })}
          {...(pesanGalat ? { 'aria-invalid': true } : {})}
          {...(pesanGalat || keterangan ? { 'aria-describedby': [pesanGalat && `${id}-galat`, keterangan && `${id}-ket`].filter(Boolean).join(' ') } : {})}
          data-tahan={catatan?.sebab ? true : undefined}
          onChange={event => {
            lupakanTeguran(event.target);
            const { selectionStart } = event.target;
            const value = angkaLatin(event.target.value);
            const { inputType = '', data } = event.nativeEvent as InputEvent;
            // Selain diketik atau dihapus (tempel, seret-lepas, ganti otomatis), teksnya datang sudah utuh. Komposisi = ketikan papan ketik HP.
            const ditempel = inputType !== 'insertText' && inputType !== 'insertCompositionText' && !inputType.startsWith('delete');
            const diurai = uraiRupiah(ditempel ? normalkanTempelan(value) : value);
            // Menghapus dari angka yang titiknya sudah benar = menghapus dari angka terformat [T271]. Panjang teks saja
            // tidak cukup: menimpa pilihan juga memendekkannya.
            const menghapusDariSah = inputType.startsWith('delete') && !catatan?.sebab && pisahTitik(ditampilkan).sah;
            const bertitik = jumlahTitik(value) > 0 && !menghapusDariSah
              && (ditempel || !!data?.includes('.') || !!catatan?.bertitik || jumlahTitik(value) > jumlahTitik(ditampilkan));
            if (typeof diurai === 'string') return setCatatan({ teks: value, sebab: diurai, bertitik, nilai, nol });
            const titik = bertitik ? pisahTitik(value) : undefined;
            const diterima = titik ? titik.nilai : diurai;
            const kosong = !/\d/.test(value);
            const baru = { nilai: diterima, nol: tampilkanNol !== undefined && !kosong && diterima === 0n };
            // Tempelan sudah utuh, jadi langsung diformat (dan ditegur bila titiknya tidak membentuk ribuan).
            const masihDiketik = !ditempel && (bertitik || value.includes(',') || (kosong && value !== ''));
            setCatatan(masihDiketik ? { teks: value, bertitik, ...baru } : titik && !titik.sah ? { sebab: 'sen', ...baru } : undefined);
            if (!masihDiketik) digitSebelumKursor.current = value.slice(0, selectionStart ?? value.length).replace(/\D/g, '').length;
            saatUbah(diterima, kosong);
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
    case 'sen': return t('hitung.isian_uang.tanpa_sen');
    case 'panjang': return t('hitung.isian_uang.terlalu_panjang', { maks: String(MAKS_DIGIT_UANG) });
  }
}

/** Titik milik angkanya; titik pada "Rp." tidak dihitung. */
const jumlahTitik = (teks: string): number => teks.replace(/^\s*rp\.?/i, '').split('.').length - 1;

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
