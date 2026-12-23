// Awal Lab: tempat perjalanan kalkulator dimulai. Hero (Lanjutkan kasus terakhir, hanya bila ada), lalu satu lembar Kasus
// baru (dari nol, susunan mirip, berkas), Kasusmu, dan strip Latihan. Skenario baru langsung ke wizard dalam mode Hitung kasus.
// Strip Latihan hanya menampilkan kode dan tingkat soal (isi soal rahasia sebelum dikerjakan); soal tinggal di Latihan.

import { useEffect, useMemo, useRef, useState } from 'react';
import { type SoalHitung, type Tingkat } from '@waris/content';
import type { RepositoriBagikan } from '@waris/data';
import { muatBankSoal } from '../bank/klienBank';
import { cariSoal } from '../bank/soalBank';
import { daftarPelajaran } from '../konten/sumber';
import { TEKS_HITUNG } from '../konten/umum';
import { dariBerkas, type Kasus } from '../kasus';
import type { Aksi } from '../keadaan';
import { bacaSemuaIsianSoal, hitungTerisi } from '../isianSoal';
import { bacaAktivitas } from '../preferensi';
import { bacaProgresLatihan } from '../progres';
import type { EntriRiwayat } from '../riwayat';
import { tautanLatihan } from '../rute';
import { useCahayaIkutKursor } from '../ui/sorotan';
import { DaftarKasus } from './lab/DaftarKasus';
import { HeroLab } from './lab/HeroLab';
import { MulaiCepat } from './lab/MulaiCepat';
import { t } from '../terjemah';
import { soalTerputus } from './belajar/statusSoal';
import { babSedangDipelajari } from './latihanSoal/babSedang';
import { bacaPenguasaanPerangkat } from './latihanSoal/penguasaanPerangkat';
import { useMulaiLatihan } from './latihanSoal/useMulaiLatihan';

export const TEKS_TINGKAT = (): Record<Tingkat, string> => ({ dasar: t('hitung.dasar'), menengah: t('hitung.menengah'), sulit: t('hitung.sulit') });

interface Props {
  kasusTersimpan: Kasus | null;
  kirim: (aksi: Aksi) => void;
  saatLanjut: (kasus: Kasus) => void;
  saatBukaRiwayat: (entri: EntriRiwayat) => void;
  saatImpor: (kasus: Kasus) => void;
  saatKerjakanSoal: (soal: SoalHitung) => void;
  /** Buka wizard dengan kasus yang ahli warisnya sudah terisi (mulai cepat). */
  saatMulaiDari: (kasus: Kasus) => void;
  /** Hanya ada saat masuk akun: dipakai menghentikan tautan bagikan saat kasus dihapus. */
  bagikan?: Pick<RepositoriBagikan, 'berhenti'> | undefined;
}

/** Kasus terbesar yang wajar hanya puluhan KB; lebih dari ini pasti bukan berkas kasus. */
const BATAS_BERKAS_BYTE = 2 * 1024 * 1024;

export function AwalHitung({ kasusTersimpan, kirim, saatLanjut, saatBukaRiwayat, saatImpor, saatKerjakanSoal, saatMulaiDari, bagikan }: Props) {
  const inputFile = useRef<HTMLInputElement>(null);
  const [pesan, setPesan] = useState<string | null>(null);
  const saatPilihFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > BATAS_BERKAS_BYTE) return setPesan(t('hitung.berkas_terlalu_besar'));
    const hasil = dariBerkas(await file.text());
    if (hasil.berhasil) { setPesan(null); saatImpor(hasil.kasus); }
    else setPesan(hasil.pesan);
  };
  // Kasus yang sedang ada sudah tercatat di riwayat, jadi aman ditinggal tanpa dialog.
  const mulaiBaru = () => {
    if (kasusTersimpan) kirim({ jenis: 'ULANGI' });
    kirim({ jenis: 'PILIH_TUJUAN', tujuan: 'hitung' });
    kirim({ jenis: 'MULAI' });
  };
  // Sama seperti mulaiBaru, tetapi wizard dibuka dengan ahli waris susunan terisi (belum lengkap → langkah pertama yang kosong).
  const mulaiDariSusunan = (kasus: Kasus) => {
    if (kasusTersimpan) kirim({ jenis: 'ULANGI' });
    kirim({ jenis: 'PILIH_TUJUAN', tujuan: 'hitung' });
    saatMulaiDari(kasus);
  };
  // Penanda halaman: latar krem dan nav menyatu dengan hero gelap (CSS body.layar-beranda), sama dengan Beranda dan Belajar.
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);
  const hero = useRef<HTMLElement>(null);
  useCahayaIkutKursor(hero);
  return (
    <main className="halaman-beranda halaman-lab">
      <header className="hero-beranda lab-hero" ref={hero}>
        <div>
          <h1>{TEKS_HITUNG.judul}</h1>
          <p className="lead">{t('hitung.lab_lead')}</p>
        </div>
        <HeroLab kasusTerakhir={kasusTersimpan} saatLanjut={() => kasusTersimpan && saatLanjut(kasusTersimpan)} />
      </header>

      <div className="tata-beranda">
        <MulaiCepat saatPilih={mulaiDariSusunan} saatDariNol={mulaiBaru} adaKasusBerjalan={!!kasusTersimpan} saatImpor={() => inputFile.current?.click()} pesanImpor={pesan} />
        <DaftarKasus kasusSekarang={kasusTersimpan} saatBuka={saatBukaRiwayat} ringkas bagikan={bagikan} />
        <StripLatihan kasusSekarang={kasusTersimpan} saatKerjakan={saatKerjakanSoal} />
        <input ref={inputFile} type="file" accept="application/json,.json" hidden onChange={event => { void saatPilihFile(event.target.files?.[0]); event.target.value = ''; }} />
      </div>
    </main>
  );
}

/** Ada soal terputus → lanjutkan yang terakhir diubah; selain itu ajakan minta soal. */
function StripLatihan({ kasusSekarang, saatKerjakan }: { kasusSekarang: Kasus | null; saatKerjakan: (soal: SoalHitung) => void }) {
  const ringkasan = useMemo(() => bacaPenguasaanPerangkat(), []);
  const modulDariSlug = (slug: string) => daftarPelajaran().find(pelajaran => pelajaran.slug === slug)?.modul;
  const babSedang = babSedangDipelajari(bacaAktivitas(), modulDariSlug, ringkasan);
  const latihan = useMulaiLatihan({ ringkasan, babSedang, kasusSekarang, saatKerjakan, muatBank: muatBankSoal });
  const isian = bacaSemuaIsianSoal();
  const [soal] = soalTerputus(Object.keys(isian).map(cariSoal).filter((satu): satu is SoalHitung => satu !== undefined), bacaProgresLatihan('hitung'), isian);
  const total = soal ? isian[soal.kode]!.jumlahKotak : 0;
  return (
    <section className="bagian-lab lab-latih" aria-labelledby="judul-lab-latih">
      <div className="lab-latih-teks">
        <h2 id="judul-lab-latih">{soal ? t('hitung.lab_soal_belum_selesai', { kode: soal.kode }) : t('hitung.lab_mau_latihan')}</h2>
        <p>{!soal ? t('hitung.lab_mau_latihan_ket')
          // Isian lama tanpa jumlah kotak: tingkatnya saja.
          : total > 0 ? t('hitung.lab_soal_terisi', { tingkat: TEKS_TINGKAT()[soal.tingkat].toLowerCase(), terisi: hitungTerisi(isian[soal.kode]!.isian), total })
          : t('hitung.lab_soal_tingkat', { tingkat: TEKS_TINGKAT()[soal.tingkat].toLowerCase() })}</p>
      </div>
      <button type="button" className="lab-pil" onClick={() => (soal ? latihan.bukaSoal(soal) : latihan.bukaDialog())}>{soal ? t('hitung.lab_lanjutkan_soal') : t('latihan.beri_aku_soal')}</button>
      {soal
        ? <button type="button" className="tautan-aksi" onClick={() => latihan.bukaDialog()}>{t('hitung.lab_soal_lain')}</button>
        : <a className="tautan-aksi" href={tautanLatihan()}>{t('hitung.lab_buka_latihan')}</a>}
      {latihan.perangkat}
    </section>
  );
}
