// Halaman bab (`#/latihan/bab/<n>`, spec 2026-12-13 §7, mockup `halamanBab`): status bab, syarat naik tingkat dengan tombol Kerjakan
// langsung, catatan di bab ini (soal hitung per tingkat + kuis bab), dan riwayat bab. Tingkat dan hitungan: tamu dari perangkat,
// akun dari server (gabungDenganServer). Isi soal tetap rahasia: hanya nomor, bab, tingkat.

import { useEffect, useMemo, useRef, useState } from 'react';
import { PENDEK_MODUL, type SoalHitung, type Tingkat } from '@waris/content';
import type { Sesi } from '@waris/data';
import { syaratNaik, syaratTerpenuhi, tingkatOtomatis, type NaikKe, type RekapBab, type Syarat } from '@waris/latihan';
import type { RepoAkun } from '../../akun/sinkron';
import { muatBankSoal } from '../../bank/klienBank';
import { daftarModul, daftarPelajaran } from '../../konten/sumber';
import type { Kasus } from '../../kasus';
import { JUMLAH_MODUL } from '@waris/content';
import { tautanBelajar, tautanLatihan, tautanRiwayatLatihan } from '../../rute';
import { Ikon } from '../../ui/Ikon';
import { useCahayaIkutKursor } from '../../ui/sorotan';
import { predikatDari } from '../../skorKuis';
import { teksPredikat } from '../belajar/teksSkor';
import { angka, t } from '../../terjemah';
import { catatanBab, soalTerakhirBab, type CatatanTingkat } from './catatanBab';
import { KotakNomorSoal } from './KotakNomorSoal';
import { MeterBab } from './MeterBab';
import { gabungDenganServer } from './penguasaanAkun';
import { bacaPenguasaanPerangkat } from './penguasaanPerangkat';
import { paketKuis } from './paketKuis';
import { gabungRiwayat, saringRiwayat, SARINGAN_AWAL } from './riwayat';
import { bacaRiwayatPerangkat } from './riwayatPerangkat';
import { TabelRiwayat } from './TabelRiwayat';
import { artiTingkatBab, namaTingkatBab, namaTingkatSoal } from './teksTingkat';
import { teksKapan } from './teksWaktu';
import { useRekapServer, useRiwayatServer } from './useDataAkun';
import { useMulaiLatihan } from './useMulaiLatihan';
import { teksMenitDetik } from './waktuAktif';

/** Mockup `TITIK_MAKS`: target sebanyak ini atau kurang digambar sebagai titik, lebih dari itu sebagai garis + angka. */
const TITIK_MAKS = 5;
const RIWAYAT_DI_BAB = 5;
const HALAMAN_RIWAYAT_SERVER = 30;
const TINGKAT_TERTINGGI = 4;

interface Props {
  bab: number;
  kasusSekarang: Kasus | null;
  sesi?: Sesi | null | undefined;
  repo?: RepoAkun | null | undefined;
  saatKerjakan: (soal: SoalHitung) => void;
  muatBank?: typeof muatBankSoal;
  sekarang?: () => number;
}

export function HalamanBab({ bab, kasusSekarang, sesi, repo, saatKerjakan, muatBank = muatBankSoal, sekarang = Date.now }: Props) {
  const hero = useRef<HTMLElement>(null);
  useCahayaIkutKursor(hero);
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);

  const rekapServer = useRekapServer(sesi, repo);
  const ringkasan = useMemo(() => gabungDenganServer(bacaPenguasaanPerangkat(), rekapServer), [rekapServer]);
  const server = useRiwayatServer(sesi, repo, HALAMAN_RIWAYAT_SERVER);
  const semuaRiwayat = useMemo(() => gabungRiwayat(bacaRiwayatPerangkat(), server.baris), [server.baris]);
  const mulai = useMulaiLatihan({ ringkasan, babSedang: bab, kasusSekarang, saatKerjakan, muatBank });

  const ini = ringkasan.find(isi => isi.modul === bab)!;
  const judul = daftarModul().find(isi => isi.nomor === bab)?.judul ?? PENDEK_MODUL[bab] ?? '';
  const adaLatihan = ini.rekap.adaSoalHitung || ini.rekap.adaKuis;
  const riwayatBab = saringRiwayat(semuaRiwayat, { ...SARINGAN_AWAL, bab });
  const pernahLatihan = ini.terakhir !== null || riwayatBab.length > 0;
  const waktuSekarang = sekarang();
  const materi = daftarPelajaran().find(pelajaran => pelajaran.modul === bab);

  const kerjakanKuis = () => {
    const paket = paketKuis([bab], 10);
    if (paket) window.location.hash = tautanLatihan('kuis', paket);
  };

  return (
    <main className="halaman-beranda halaman-latihan ls-halaman">
      <header className="hero-beranda ls-hero" ref={hero}>
        <div className="ls-hero-isi">
          <a className="ls-balik" href={tautanLatihan()}><Ikon nama="kembali" ukuran={18} />{t('latihan.bab_semua')}</a>
          <p className="ls-atas">{t('latihan.bab_n_dari', { nomor: bab, total: JUMLAH_MODUL })}</p>
          <h1>{judul}</h1>
          <div className="ls-status-hero">
            {adaLatihan ? <><MeterBab tingkat={ini.tingkat} /><b>{namaTingkatBab(ini.tingkat)}</b></> : <b>{t('latihan.belum_ada_latihan')}</b>}
          </div>
          {pernahLatihan && <FaktaBab bab={bab} rekap={ini.rekap} riwayat={riwayatBab} terakhir={ini.terakhir} sekarang={waktuSekarang} />}
          <div className="ls-aksi-hero">
            {adaLatihan && <button type="button" className="ls-pil ls-pil-jingga ls-pil-besar" onClick={() => mulai.bukaDialog(bab)}>{t('latihan.beri_aku_soal')}</button>}
            <a className="ls-tautan-terang" href={materi ? tautanBelajar(materi.slug) : tautanBelajar()}>{t('latihan.bab_baca_materi')}</a>
          </div>
        </div>
        <KotakNomorSoal saatBuka={soal => mulai.bukaSoal(soal)} muatBank={muatBank} />
      </header>

      <div className="ls-isi">
        {adaLatihan && (
          <section className="ls-bagian" aria-labelledby="ls-judul-menuju">
            <div className="ls-kepala"><h2 id="ls-judul-menuju">{ini.tingkat < TINGKAT_TERTINGGI ? t('latihan.bab_menuju', { tingkat: namaTingkatBab(ini.tingkat + 1) }) : t('latihan.bab_tingkat_penguasaan')}</h2></div>
            <div className="ls-kartu ls-menuju">
              <div className="ls-anak-tangga">
                {([1, 2, 3, 4] as const).map(langkah => (
                  <div key={langkah} className={`ls-langkah-isi${langkah <= ini.tingkat ? ' lewat' : ''}${langkah === ini.tingkat + 1 ? ' kini' : ''}`}>
                    <span className="ls-bulat">{langkah <= ini.tingkat ? <Ikon nama="benar" ukuran={16} /> : langkah}</span>
                    <b>{namaTingkatBab(langkah)}</b>{tingkatLangkahAda(ini.rekap, langkah) && <span>{artiTingkatBab(langkah)}</span>}
                  </div>
                ))}
              </div>
              {ini.tingkat < TINGKAT_TERTINGGI && (
                <div className="ls-syarat">
                  <h3>{t('latihan.bab_perlu')}</h3>
                  <ul>
                    {syaratNaik(ini.rekap, (ini.tingkat + 1) as NaikKe).map(syarat => (
                      <BarisSyarat key={`${syarat.jenis}-${syarat.aksi}`} syarat={syarat} saatKerjakanSoal={tingkat => void mulai.kerjakanTingkat(bab, tingkat)} saatKerjakanKuis={kerjakanKuis} />
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {pernahLatihan && adaLatihan && (
          <section className="ls-bagian" aria-labelledby="ls-judul-catatan">
            <div className="ls-kepala"><h2 id="ls-judul-catatan">{t('latihan.bab_catatan')}</h2></div>
            <div className={`ls-catatan-bab${ini.rekap.adaSoalHitung ? '' : ' satu'}`}>
              {ini.rekap.adaSoalHitung && <KartuCatatanHitung tabel={catatanBab(bab, semuaRiwayat, rekapServer).hitung} />}
              <KartuCatatanKuis terbaik={ini.rekap.kuisTerbaik} jumlah={ini.rekap.kuisDikerjakan} />
            </div>
          </section>
        )}

        <section className="ls-bagian" aria-labelledby="ls-judul-riw-bab">
          <div className="ls-kepala">
            <h2 id="ls-judul-riw-bab">{t('latihan.bab_riwayat_judul')}</h2>
            {riwayatBab.length > RIWAYAT_DI_BAB && <a href={tautanRiwayatLatihan(bab)}>{t('latihan.bab_lihat_semua', { jumlah: riwayatBab.length })}</a>}
          </div>
          <div className="ls-kartu">
            {riwayatBab.length
              ? <TabelRiwayat baris={riwayatBab.slice(0, RIWAYAT_DI_BAB)} tanpaBab sekarang={waktuSekarang} saatBukaSoal={soal => mulai.bukaSoal(soal)} muatBank={muatBank} />
              : <p className="ls-kosong">{t('latihan.bab_riwayat_kosong')}</p>}
          </div>
        </section>
      </div>
      {mulai.perangkat}
    </main>
  );
}

/** Kalimat arti Paham/Mahir/Dikuasai menyebut soal Dasar/Menengah/Sulit; bab yang tidak punya tingkat itu cukup nama dan syaratnya. */
const TINGKAT_SOAL_LANGKAH: Readonly<Record<number, Tingkat>> = { 2: 'dasar', 3: 'menengah', 4: 'sulit' };
const tingkatLangkahAda = (rekap: RekapBab, langkah: number): boolean => {
  const tingkat = TINGKAT_SOAL_LANGKAH[langkah];
  return !tingkat || !rekap.adaSoalHitung || rekap.tingkatSoal.includes(tingkat);
};

function FaktaBab({ bab, rekap, riwayat, terakhir, sekarang }: { bab: number; rekap: Parameters<typeof tingkatOtomatis>[0]; riwayat: ReturnType<typeof saringRiwayat>; terakhir: number | null; sekarang: number }) {
  const berikutnya = rekap.adaSoalHitung ? tingkatOtomatis(rekap) : null;
  const { hasil, tanpaPetunjuk } = soalTerakhirBab(bab, riwayat);
  return (
    <dl className="ls-fakta">
      {berikutnya && <div><dt>{t('latihan.bab_soal_berikutnya')}</dt><dd>{namaTingkatSoal(berikutnya)}</dd></div>}
      {hasil.length > 0 && (
        <div><dt>{t('latihan.bab_n_terakhir', { jumlah: hasil.length })}</dt>
          <dd><span className="ls-bentuk" aria-hidden="true">{hasil.map((isi, urutan) => <i key={urutan} className={`ls-h-${isi}`} />)}</span>{t('latihan.bab_n_tanpa_petunjuk', { jumlah: tanpaPetunjuk })}</dd></div>
      )}
      {terakhir !== null && <div><dt>{t('latihan.bab_terakhir_latihan')}</dt><dd>{teksKapan(terakhir, sekarang)}</dd></div>}
    </dl>
  );
}

function BarisSyarat({ syarat, saatKerjakanSoal, saatKerjakanKuis }: { syarat: Syarat; saatKerjakanSoal: (tingkat: Parameters<typeof namaTingkatSoal>[0]) => void; saatKerjakanKuis: () => void }) {
  const terpenuhi = syaratTerpenuhi(syarat);
  const sisa = syarat.target - syarat.nilai;
  const tingkat = syarat.aksi === 'kuis' ? '' : namaTingkatSoal(syarat.aksi).toLowerCase();
  const tombolKuis = <button type="button" className="ls-pil ls-pil-kecil ls-pil-garis" onClick={saatKerjakanKuis}>{t('latihan.bab_kerjakan_kuis')}</button>;
  let visual: React.ReactNode, teks: string, ket = '', tombol: React.ReactNode;
  if (syarat.jenis === 'nilaiKuis') {
    visual = (
      <div>
        <div className="ls-ambang" role="img" aria-label={t('latihan.bab_kuis_aria', { nilai: syarat.nilai, target: syarat.target })}><i style={{ width: `${syarat.nilai}%` }} /><s style={{ left: `${syarat.target}%` }} /></div>
        <small>{syarat.nilai}% / {syarat.target}%</small>
      </div>
    );
    teks = t('latihan.bab_kuis_min', { target: syarat.target });
    ket = syarat.nilai ? t('latihan.bab_nilai_terbaikmu', { nilai: syarat.nilai }) : t('latihan.bab_kuis_belum');
    tombol = tombolKuis;
  } else {
    visual = syarat.target <= TITIK_MAKS
      ? <div className="ls-titik" role="img" aria-label={t('latihan.bab_dari_aria', { nilai: syarat.nilai, target: syarat.target })}>{Array.from({ length: syarat.target }, (_, urutan) => <i key={urutan} className={urutan < syarat.nilai ? 'on' : ''}>{urutan < syarat.nilai && <Ikon nama="benar" ukuran={13} />}</i>)}</div>
      : <div><div className="ls-ambang" role="img" aria-label={t('latihan.bab_dari_aria', { nilai: syarat.nilai, target: syarat.target })}><i className="ok" style={{ width: `${Math.min(100, (syarat.nilai / syarat.target) * 100)}%` }} /></div><small>{t('latihan.bab_dari_soal', { nilai: syarat.nilai, target: syarat.target })}</small></div>;
    teks = syarat.jenis === 'soal' ? t('latihan.bab_soal_lagi', { sisa, tingkat }) : syarat.jenis === 'apaSaja' ? t('latihan.bab_selesaikan_satu') : t('latihan.bab_kuis_sekali');
    ket = syarat.jenis === 'soal' ? t('latihan.bab_benar_tanpa_petunjuk') : '';
    tombol = syarat.aksi === 'kuis' ? tombolKuis : <button type="button" className="ls-pil ls-pil-kecil ls-pil-garis" onClick={() => saatKerjakanSoal(syarat.aksi as Parameters<typeof namaTingkatSoal>[0])}>{t('latihan.bab_kerjakan')}</button>;
  }
  if (terpenuhi) {
    teks = syarat.jenis === 'nilaiKuis' ? t('latihan.bab_kuis_min', { target: syarat.target }) : t('latihan.bab_soal_tanpa_petunjuk', { tingkat });
    ket = '';
    tombol = <span className="ls-terpenuhi"><Ikon nama="benar" ukuran={16} />{t('latihan.bab_terpenuhi')}</span>;
  }
  return <li className={terpenuhi ? 'ok' : ''}>{visual}<span><b>{teks}</b>{ket && <span className="ls-sub">{ket}</span>}</span>{tombol}</li>;
}

function KartuCatatanHitung({ tabel }: { tabel: CatatanTingkat[] }) {
  return (
    <div className="ls-kartu ls-panel">
      <h3>{t('latihan.bab_kartu_hitung')}</h3>
      <table className="ls-tabel-catat">
        <thead><tr><th>{t('latihan.bab_kol_tingkat')}</th><th>{t('latihan.bab_kol_tanpa')}</th><th>{t('latihan.bab_kol_rekor')}</th><th>{t('latihan.bab_kol_rata')}</th></tr></thead>
        <tbody>
          {tabel.map(baris => (
            <tr key={baris.tingkat}>
              <td>{namaTingkatSoal(baris.tingkat)}</td>
              <td>{baris.dicoba ? <><b>{baris.mandiri}</b> <span className="ls-sub">{t('latihan.bab_k_dari_n', { jumlah: baris.dicoba })}</span></> : <span className="ls-sub">{t('latihan.bab_belum_dicoba')}</span>}</td>
              <td>{baris.waktu ? <b>{teksMenitDetik(baris.waktu.rekor)}</b> : <span className="ls-sub">–</span>}</td>
              <td>{baris.waktu ? <>{teksMenitDetik(baris.waktu.rata)} <span className="ls-sub">{t('latihan.bab_k_dari_n', { jumlah: baris.waktu.dari })}</span></> : <span className="ls-sub">–</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function KartuCatatanKuis({ terbaik, jumlah }: { terbaik: number | null; jumlah: number }) {
  return (
    <div className="ls-kartu ls-panel">
      <h3>{t('latihan.bab_kartu_kuis')}</h3>
      {terbaik === null
        ? <p className="ls-sub">{t('latihan.bab_kuis_belum')}</p>
        : <div>
          <div className="ls-nilai-besar">{angka(String(terbaik))}%<span> {t('latihan.bab_terbaik')}</span></div>
          <p className="ls-sub ls-atas-kecil">{t('latihan.bab_kuis_kali', { predikat: teksPredikat(predikatDari(terbaik)), jumlah })}</p>
        </div>}
    </div>
  );
}

