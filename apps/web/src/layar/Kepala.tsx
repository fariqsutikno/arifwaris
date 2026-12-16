// Header global: logo, menu utama (Beranda · Belajar · ArifLab · Latihan · Rujukan) dan tur. "Reset skenario" ada di
// hero wizard dan kaki Hasil. Di HP menu utama pindah ke nav bawah.
// Tidak memuat tombol simpan (spec: Navigasi global).

import { useEffect, type ReactNode } from 'react';
import { Logo, Tombol } from '../ui/komponen';
import { Ikon, type NamaIkon } from '../ui/Ikon';
import { KontrolTampilan } from '../ui/KontrolTampilan';
import { muatUlangDenganPosisi, pulihkanPosisiMuatUlang } from '../muatUlang';
import { DAFTAR_BAHASA, simpanBahasa, useBahasa, type Bahasa } from '../preferensi';
import { TAUTAN_BERANDA, TAUTAN_KALKULATOR, tautanBelajar, tautanLatihan, tautanRujukan, type Rute } from '../rute';
import { NAMA_LAB, t } from '../terjemah';

interface Props {
  halaman: Rute['halaman'];
  /** Soal Latihan dikerjakan di kalkulator: yang menyala menu Latihan, bukan Lab Hitung (VIS-015). */
  soalLatihan?: boolean;
  adaTur: boolean;
  saatKeHitung: () => void;
  saatTur: () => void;
  akun: ReactNode;
}

export function Kepala({ halaman, soalLatihan = false, adaTur, saatKeHitung, saatTur, akun }: Props) {
  const bahasa = useBahasa();
  useEffect(pulihkanPosisiMuatUlang, []);
  const menu: Array<{ label: string; ikon: NamaIkon; tautan: string; aktif: boolean; saatKlik?: () => void }> = [
    { label: t('umum.beranda'), ikon: 'rumah', tautan: TAUTAN_BERANDA, aktif: halaman === 'beranda' },
    { label: t('umum.belajar'), ikon: 'pelajaran', tautan: tautanBelajar(), aktif: ['belajar', 'materi', 'glosarium', 'faq', 'tanya-jawab'].includes(halaman) },
    { label: NAMA_LAB, ikon: 'hitung', tautan: TAUTAN_KALKULATOR, aktif: (halaman === 'kalkulator' && !soalLatihan) || halaman === 'riwayat' || halaman === 'contoh', saatKlik: saatKeHitung },
    { label: t('umum.latihan'), ikon: 'kuis', tautan: tautanLatihan(), aktif: halaman === 'latihan' || (halaman === 'kalkulator' && soalLatihan) },
    { label: t('umum.rujukan'), ikon: 'rujukan', tautan: tautanRujukan(), aktif: halaman === 'rujukan' },
  ];
  const tautanMenu = (kelas: string, denganIkon: boolean) => menu.map(item => (
    <a key={item.label} href={item.tautan} className={kelas} aria-current={item.aktif ? 'page' : undefined}
      onClick={item.saatKlik}>
      {denganIkon && <Ikon nama={item.ikon} ukuran={22} />}{item.label}
    </a>
  ));
  return (
    <>
      {/* Rute memakai hash, jadi tautan #jangkar tak bisa dipakai: tombol memindahkan fokus ke <main>. */}
      <button type="button" className="lewati-ke-isi" onClick={() => {
        const isi = document.querySelector<HTMLElement>('main');
        isi?.setAttribute('tabindex', '-1');
        isi?.focus();
      }}>{t('umum.lewati_ke_isi')}</button>
      <header className="kepala" role="banner">
        <Logo saatKlik={() => { window.location.hash = TAUTAN_BERANDA; }} />
        <nav aria-label={t('umum.menu_utama')} className="kepala-nav">{tautanMenu('kepala-menu', false)}</nav>
        <span className="pengisi" />
        {akun}
        <KontrolTampilan />
        {/* Mode santri: padanan Arab untuk istilah, atau penjelasan berbahasa Arab. */}
        <select className="pilih-bahasa" aria-label={t('umum.bahasa')} value={bahasa} onChange={e => { simpanBahasa(e.target.value as Bahasa); muatUlangDenganPosisi(); }}>
          {DAFTAR_BAHASA.map(pilihan => <option key={pilihan.nilai} value={pilihan.nilai}>{pilihan.nilai === 'ar' ? `${pilihan.label} (${t('umum.terjemah_sebagian')})` : pilihan.label}</option>)}
        </select>
        {/* Di layar sempit hanya ikon (label tetap dibaca pembaca layar lewat aria-label). */}
        {adaTur && <Tombol varian="secondary" kecil className="tombol-kepala tombol-tur" aria-label={t('umum.tur_singkat')} title={t('umum.tur_singkat')} onClick={saatTur}><Ikon nama="tanya" ukuran={18} /><span className="label-lebar">{t('umum.tur_singkat')}</span></Tombol>}
      </header>
      <nav aria-label={t('umum.menu_bawah')} className="nav-bawah">{tautanMenu('nav-bawah-item', true)}</nav>
    </>
  );
}
