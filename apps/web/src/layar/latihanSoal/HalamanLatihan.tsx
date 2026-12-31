// Layar Latihan (`#/latihan`, spec 2026-12-13 §4): hero "Beri aku soal" + kotak nomor soal, Lanjutkan (soal hitung terputus),
// daftar 15 bab dengan tingkat penguasaan. Satu pintu memulai latihan: dialog Beri aku soal. Soal dibuka lewat `saatKerjakan`
// (kalkulator mode Belajar), kuis lewat alamat paketnya.
// Lanjutkan memuat soal hitung dan sesi kuis terputus. Akun: tingkat bab digabung dengan rekap server (useRekapServer).
// Soal hari ini (T7) di atas Lanjutkan, hanya untuk yang sudah pernah menyelesaikan soal.

import { useEffect, useMemo, useRef, useState } from 'react';
import { PENDEK_MODUL, type SoalHitung } from '@waris/content';
import type { Sesi } from '@waris/data';
import { ATURAN_TINGKAT_BAB } from '@waris/latihan';
import { cariSoal } from '../../bank/soalBank';
import { muatBankSoal } from '../../bank/klienBank';
import { bacaSemuaIsianSoal, hapusIsianSoal, simpanIsianSoal, type IsianSoal } from '../../isianSoal';
import { daftarModul, daftarPelajaran } from '../../konten/sumber';
import type { Kasus } from '../../kasus';
import { bacaAktivitas } from '../../preferensi';
import { bacaProgresLatihan } from '../../progres';
import { tautanRiwayatLatihan } from '../../rute';
import { useCahayaIkutKursor } from '../../ui/sorotan';
import type { RepoAkun } from '../../akun/sinkron';
import { t } from '../../terjemah';
import { soalTerputus } from '../belajar/statusSoal';
import { babSedangDipelajari } from './babSedang';
import { BarisBab } from './BarisBab';
import { KartuLanjut } from './KartuLanjut';
import { kolomLanjutDariSoal } from './kolomLanjut';
import { KotakNomorSoal } from './KotakNomorSoal';
import { MeterBab } from './MeterBab';
import { artiTingkatBab, namaTingkatBab } from './teksTingkat';
import { bacaPenguasaanPerangkat } from './penguasaanPerangkat';
import { gabungDenganServer } from './penguasaanAkun';
import { useMulaiLatihan } from './useMulaiLatihan';
import { KartuLanjutUjian } from './KartuLanjutUjian';
import { bacaUjianBerjalan } from '../../ujianHitung';
import { ujianAkun } from '../../ujian/server';
import { selaraskanUjian } from '../../ujian/selaraskan';
import { KartuLanjutKuis } from './KartuLanjutKuis';
import { bacaSesiKuisTertunda, hapusSesiKuisTertunda, simpanSesiKuisTertunda, type SesiKuisTertunda } from './sesiKuisLokal';
import { useRekapServer } from './useDataAkun';
import { KartuSoalHariIni } from './KartuSoalHariIni';
import { useSoalHariIni } from './useSoalHariIni';

/** USULAN spec 2026-12-13 §4 butir 2: paling banyak 6 kartu Lanjutkan; sisanya di Riwayat (saringan Belum selesai). */
const KARTU_LANJUT_MAKS = 6;

interface Props {
  kasusSekarang: Kasus | null;
  /** Akun: tingkat bab dibaca juga dari server. Tamu: kosong. */
  sesi?: Sesi | null | undefined;
  repo?: RepoAkun | null | undefined;
  saatKerjakan: (soal: SoalHitung) => void;
  /** Disuntik uji; bawaan = klien bank. */
  muatBank?: typeof muatBankSoal;
  /** Disuntik uji supaya "sekarang" tetap. */
  sekarang?: () => number;
}

export function HalamanLatihan({ kasusSekarang, sesi, repo, saatKerjakan, muatBank = muatBankSoal, sekarang = Date.now }: Props) {
  const hero = useRef<HTMLElement>(null);
  useCahayaIkutKursor(hero);
  // Header transparan melayang di atas hero gelap (sama seperti Belajar).
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);

  const [versi, setVersi] = useState(0);
  // Ujian yang sedang berjalan bisa dimulai di perangkat lain.
  useEffect(() => { if (ujianAkun()) void selaraskanUjian().then(() => setVersi(nilai => nilai + 1)).catch(() => undefined); }, []);
  const rekapServer = useRekapServer(sesi, repo);
  const ringkasan = useMemo(() => gabungDenganServer(bacaPenguasaanPerangkat(), rekapServer), [versi, rekapServer]);
  const modulDariSlug = (slug: string) => daftarPelajaran().find(pelajaran => pelajaran.slug === slug)?.modul;
  const babSedang = babSedangDipelajari(bacaAktivitas(), modulDariSlug, ringkasan);
  const judulModul = new Map(daftarModul().map(isi => [isi.nomor, isi.judul]));
  const kosong = ringkasan.every(bab => bab.rekap.soalSelesai === 0 && bab.rekap.kuisDikerjakan === 0);
  const waktuSekarang = sekarang();
  const soalHariIni = useSoalHariIni({ aktif: !kosong, sesi, repo, ringkasan, babSedang, muatBank, sekarang });
  const mulaiLatihan = useMulaiLatihan({ ringkasan, babSedang, kasusSekarang, saatKerjakan, muatBank });

  const isian = bacaSemuaIsianSoal();
  const terputusHitung = soalTerputus(Object.keys(isian).map(cariSoal).filter((soal): soal is SoalHitung => soal !== undefined), bacaProgresLatihan('hitung'), isian);
  const terputusKuis = bacaSesiKuisTertunda();
  const ujianBerjalan = bacaUjianBerjalan();
  // Soal hitung dan sesi kuis bercampur, terbaru dulu.
  const kartuLanjut = [
    ...terputusHitung.map(soal => ({ jenis: 'hitung' as const, soal, waktu: isian[soal.kode]!.diubahPada })),
    ...terputusKuis.map(kuis => ({ jenis: 'kuis' as const, kuis, waktu: kuis.diubahPada })),
  ].sort((a, b) => b.waktu - a.waktu).slice(0, KARTU_LANJUT_MAKS);

  const buang = (soal: SoalHitung) => {
    const simpanan: IsianSoal | undefined = bacaSemuaIsianSoal()[soal.kode];
    hapusIsianSoal(soal.kode);
    setVersi(nilai => nilai + 1);
    mulaiLatihan.tampilkanToast({
      teks: t('latihan.lanjut_dihapus'),
      aksi: { label: t('hasil.simpan.urungkan'), saat: () => {
        if (simpanan) simpanIsianSoal(soal.kode, simpanan.isian, simpanan.jumlahKotak, simpanan.revisi, simpanan.diubahPada);
        mulaiLatihan.tampilkanToast(null);
        setVersi(nilai => nilai + 1);
      } },
    });
  };

  const buangKuis = (kuis: SesiKuisTertunda) => {
    hapusSesiKuisTertunda(kuis.paket);
    setVersi(nilai => nilai + 1);
    mulaiLatihan.tampilkanToast({
      teks: t('latihan.lanjut_dihapus'),
      aksi: { label: t('hasil.simpan.urungkan'), saat: () => { simpanSesiKuisTertunda(kuis); mulaiLatihan.tampilkanToast(null); setVersi(nilai => nilai + 1); } },
    });
  };

  const modulKuisSaja = ringkasan.filter(bab => !bab.rekap.adaSoalHitung && bab.rekap.adaKuis).map(bab => bab.modul);

  return (
    <main className="halaman-beranda halaman-latihan ls-halaman">
      <header className="hero-beranda ls-hero" ref={hero}>
        <div className="ls-hero-isi">
          <h1>{t('umum.latihan')}</h1>
          <p className="lead">{kosong ? t('latihan.hero_lead_pemula') : t('latihan.hero_lead')}</p>
          <div className="ls-aksi-hero"><button type="button" className="ls-pil ls-pil-jingga ls-pil-besar" onClick={() => mulaiLatihan.bukaDialog()}>{t('latihan.beri_aku_soal')}</button></div>
        </div>
        <KotakNomorSoal saatBuka={soal => mulaiLatihan.bukaSoal(soal)} muatBank={muatBank} />
      </header>

      <div className="ls-isi">
        {soalHariIni && (
          <KartuSoalHariIni data={soalHariIni} judulModul={judulModul.get(soalHariIni.modul) ?? PENDEK_MODUL[soalHariIni.modul] ?? ''}
            saatKerjakan={() => {
              const soal = cariSoal(soalHariIni.kode);
              if (soal) mulaiLatihan.bukaSoal(soal); else mulaiLatihan.tampilkanToast({ teks: t('latihan.soal_hari_ini_gagal_buka') });
            }} />
        )}

        {(kartuLanjut.length > 0 || ujianBerjalan) && (
          <section className="ls-bagian" aria-labelledby="ls-judul-lanjut">
            <div className="ls-kepala">
              <h2 id="ls-judul-lanjut">{t('latihan.lanjutkan_judul')}</h2>
              {terputusHitung.length + terputusKuis.length > KARTU_LANJUT_MAKS && <a href={tautanRiwayatLatihan()}>{t('latihan.lanjut_semua_riwayat')}</a>}
            </div>
            <div className="ls-lanjut" style={{ ['--n' as string]: kartuLanjut.length + (ujianBerjalan ? 1 : 0) }}>
              {ujianBerjalan && <KartuLanjutUjian ujian={ujianBerjalan} sekarang={waktuSekarang} />}
              {kartuLanjut.map(kartu => (kartu.jenis === 'kuis'
                ? <KartuLanjutKuis key={`kuis-${kartu.kuis.paket}`} sesi={kartu.kuis} sekarang={waktuSekarang} saatBuang={() => buangKuis(kartu.kuis)} />
                : <KartuLanjut key={kartu.soal.kode} soal={kartu.soal} isian={isian[kartu.soal.kode]!} kolom={kolomLanjutDariSoal(kartu.soal, isian[kartu.soal.kode]!.isian)} sekarang={waktuSekarang} saatLanjut={() => mulaiLatihan.bukaSoal(kartu.soal)} saatBuang={() => buang(kartu.soal)} />))}
            </div>
          </section>
        )}

        <section className="ls-bagian" aria-labelledby="ls-judul-bab">
          <div className="ls-kepala">
            <h2 id="ls-judul-bab">{t('latihan.pilih_bab_judul')}</h2>
            <details className="ls-lipat">
              <summary>{t('latihan.arti_tingkat_ringkas')}</summary>
              <div className="ls-arti">
                {([1, 2, 3, 4] as const).map(tingkat => (
                  <div key={tingkat}><MeterBab tingkat={tingkat} /><b>{namaTingkatBab(tingkat)}</b><p>{artiTingkatBab(tingkat)}</p></div>
                ))}
              </div>
              {modulKuisSaja.length > 0 && (
                <p className="ls-catatan-arti">{t('latihan.arti_bab_kuis_saja', {
                  daftar: modulKuisSaja.join(' dan '), paham: ATURAN_TINGKAT_BAB.kuisUntukPaham, mahir: ATURAN_TINGKAT_BAB.kuisUntukMahir, dikuasai: ATURAN_TINGKAT_BAB.kuisUntukDikuasai,
                })}</p>
              )}
            </details>
          </div>
          <ul className="ls-kartu ls-daftar">
            {ringkasan.map(bab => (
              <BarisBab key={bab.modul} bab={bab} judul={judulModul.get(bab.modul) ?? PENDEK_MODUL[bab.modul] ?? ''} sedangDipelajari={!kosong && bab.modul === babSedang} sekarang={waktuSekarang} />
            ))}
          </ul>
        </section>
      </div>

      {mulaiLatihan.perangkat}
    </main>
  );
}
