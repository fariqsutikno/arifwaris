// Header global: logo, menu utama (Beranda · Belajar · ArifLab · Latihan · Rujukan), streak, lonceng, akun. Bahasa, suara, dan
// tur ada di menu akun (keputusan pemilik 2026-12-23). "Reset skenario" ada di
// hero wizard dan kaki Hasil. Di HP menu utama pindah ke nav bawah.
// Tidak memuat tombol simpan (spec: Navigasi global).

import { useEffect, type ReactNode } from 'react';
import { Logo } from '../ui/komponen';
import { Ikon, type NamaIkon } from '../ui/Ikon';
import { pulihkanPosisiMuatUlang } from '../muatUlang';
import { TAUTAN_BERANDA, TAUTAN_KALKULATOR, tautanBelajar, tautanLatihan, tautanRujukan, type Rute } from '../rute';
import { NAMA_LAB, t } from '../terjemah';

interface Props {
  halaman: Rute['halaman'];
  /** Soal Latihan dikerjakan di kalkulator: yang menyala menu Latihan, bukan Lab Hitung (VIS-015). */
  soalLatihan?: boolean;
  saatKeHitung: () => void;
  akun: ReactNode;
}

export function Kepala({ halaman, soalLatihan = false, saatKeHitung, akun }: Props) {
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
      </header>
      <nav aria-label={t('umum.menu_bawah')} className="nav-bawah">{tautanMenu('nav-bawah-item', true)}</nav>
    </>
  );
}
