// Kuis konsep: satu sesi paket (daftar paketnya ada di PapanKuis.tsx).
// Sesi: layar awal (mode latihan = jawaban tepat langsung muncul, mode ujian = muncul di akhir; di mode ujian jawaban
// masih bisa diganti dan soal sebelumnya dibuka lagi sampai diselesaikan) → soal satu per satu →
// hasil: skor lalu pembahasan tiap soal. Keluar di tengah sesi ditanya dulu (usePenjaga).
// Mode ujian diberi batas waktu (lihat durasiUjian); waktu habis = jawaban otomatis dikumpulkan, yang kosong dihitung salah.

import { putar } from '../../suara';
import { useEffect, useRef, useState } from 'react';
import { indeksPilihanBerkode, JUDUL_BAB, kodePilihan, MODUL_DARI_BAB_KB, type SoalHitung, type SoalKuis } from '@waris/content';
import { daftarSoalKuis } from '../../konten/sumber';
import { kodeJawaban } from '../../jawabanKuis';
import { bacaPilihan, catatAktivitas, simpanPilihan } from '../../preferensi';
import { bacaRekorPaket, catatLatihan, simpanSkorPaket } from '../../progres';
import { tautanLatihan, tautanRiwayatLatihan } from '../../rute';
import { capaianKuis, persenBulat, predikatDari, type Capaian } from '../../skorKuis';
import { teksPredikat, teksTarget } from './teksSkor';
import type { Sesi } from '@waris/data';
import type { RepoAkun } from '../../akun/sinkron';
import { Ikon } from '../../ui/Ikon';
import { usePenjaga } from '../../ui/Penjaga';
import { hurufPilihan, KartuSoalKuis, PembahasanTambahan, type ModePembahasan } from './KartuSoalKuis';
import { Sebaris } from './Sebaris';
import { bacaPaketCampur, soalKuisCampur } from '../latihanSoal/paketKuis';
import { bacaSesiKuisSelesai, bacaSesiKuisTertunda, catatSesiKuisSelesai, hapusSesiKuisTertunda, simpanSesiKuisTertunda } from '../latihanSoal/sesiKuisLokal';
import { angka, t } from '../../terjemah';
import { idAcak } from '../../idAcak';

/** Kelompokkan per bab KB, urut nomor bab. */
export function perBab<T extends { bab: number }>(daftar: T[]): Array<[number, T[]]> {
  return [...new Set(daftar.map(soal => soal.bab))].sort((a, b) => a - b)
    .map(bab => [bab, daftar.filter(soal => soal.bab === bab)]);
}

/** Satu sumber urutan soal hitung: dipakai daftar Latihan dan "Soal berikutnya" di hero soal. */
export const urutanSoalHitung = (daftar: SoalHitung[]): SoalHitung[] => perBab(daftar).flatMap(([, isi]) => isi);

export const JUMLAH_SOAL_ACAK = 10;
export const PAKET_ACAK = 'acak';
export const kodePaketBab = (bab: number) => `bab-${bab}`;
const KUNCI_MODE = 'mode-pembahasan';

/** Patokan 5 soal = 3 menit (36 detik per soal), dibulatkan ke kelipatan 30 detik supaya angkanya enak dibaca. */
const DETIK_PER_SOAL = 36;
const KELIPATAN_DETIK = 30;
export const durasiUjian = (jumlahSoal: number) =>
  Math.max(KELIPATAN_DETIK, Math.round((jumlahSoal * DETIK_PER_SOAL) / KELIPATAN_DETIK) * KELIPATAN_DETIK);
const formatDurasi = (detik: number) => {
  const menit = Math.floor(detik / 60);
  const sisa = detik % 60;
  return [menit > 0 ? t('latihan.jumlah_menit', { jumlah: menit }) : '', sisa > 0 ? t('latihan.jumlah_detik', { jumlah: sisa }) : ''].filter(Boolean).join(' ');
};
const jamDigital = (detik: number) => angka(`${Math.floor(detik / 60)}:${String(detik % 60).padStart(2, '0')}`);
const DETIK_PERINGATAN = 30;
/** Pembaca layar hanya diberi tahu saat waktu melewati ambang ini, bukan tiap detik (WCAG 4.1.3). */
const AMBANG_PENGUMUMAN_DETIK = [60, 30, 10];
/** WCAG 2.2.1 (Timing Adjustable): sebelum waktu habis pengguna bisa memperpanjang dengan satu aksi, paling sedikit 10 kali.
 * Tautan muncul sejak ambang pengumuman pertama (60 detik), lebih dari 20 detik yang diminta WCAG. */
const TAMBAHAN_WAKTU_MS = 60_000;
const BATAS_TAMBAH_WAKTU = 10;

/** Fisher–Yates; urutan acak hanya di UI, bukan di engine. */
function kocok(daftar: readonly SoalKuis[], acak: () => number): SoalKuis[] {
  const salinan = [...daftar];
  for (let indeks = salinan.length - 1; indeks > 0; indeks--) {
    const tukar = Math.floor(acak() * (indeks + 1));
    [salinan[indeks], salinan[tukar]] = [salinan[tukar]!, salinan[indeks]!];
  }
  return salinan;
}

export function soalPaket(paket: string, acak: () => number = Math.random): SoalKuis[] {
  if (paket === PAKET_ACAK) return kocok(daftarSoalKuis(), acak).slice(0, JUMLAH_SOAL_ACAK);
  const campur = bacaPaketCampur(paket);
  if (campur) return kocok(soalKuisCampur(campur.babKb), acak).slice(0, campur.jumlah);
  return daftarSoalKuis().filter(soal => kodePaketBab(soal.bab) === paket);
}

const judulPaket = (paket: string) => {
  if (paket === PAKET_ACAK || bacaPaketCampur(paket)) return t('umum.kuis_acak');
  const bab = Number(paket.replace('bab-', ''));
  return judulTopik(bab);
};

/**
 * Judul bab KB tanpa nomor dan tanpa keterangan dalam kurung. Nomor bab KB sengaja tidak ditampilkan supaya tidak
 * tertukar dengan nomor Modul di halaman Belajar (keduanya tidak sepadan satu-satu).
 */
export const judulTopik = (bab: number) => (JUDUL_BAB[bab] ?? '').replace(/\s*\(.*\)\s*$/, '');

type Tahap = 'awal' | 'mengerjakan' | 'hasil';

/** Kuis bab = paket satu bab KB utuh; hanya itu yang punya modul terkunci (spec 2026-12-13 §2.4). */
export const modulTerkunciPaket = (paket: string): number | null => {
  const cocok = /^bab-(\d+)$/.exec(paket);
  return cocok ? MODUL_DARI_BAB_KB[Number(cocok[1])] ?? null : null;
};

/** Kode pilihan untuk disimpan, dan sebaliknya nomor urut dari yang tersimpan. */
const kodeTerpilih = (soal: SoalKuis, indeks: number | undefined): string | null => (indeks === undefined ? null : kodePilihan(soal.pilihan[indeks]!));
const indeksTersimpan = (soal: SoalKuis, tersimpan: unknown): number | undefined => indeksPilihanBerkode(soal, kodeJawaban(soal.kode, tersimpan));

/** Sesi tertunda paket ini yang soalnya masih dikenal; selain itu null (mulai baru). */
function pulihkanSesi(paket: string) {
  const sesi = bacaSesiKuisTertunda().find(lama => lama.paket === paket);
  const semua = daftarSoalKuis();
  const soal = sesi?.kodeSoal.map(kode => semua.find(isi => isi.kode === kode));
  return sesi && soal?.every((isi): isi is SoalKuis => isi !== undefined) ? { sesi, soal } : null;
}

export function SesiKuis({ paket, lanjut = false }: { paket: string; lanjut?: boolean }) {
  const pulih = useRef(lanjut ? pulihkanSesi(paket) : null).current;
  const [daftarSoal, setDaftarSoal] = useState(() => pulih?.soal ?? soalPaket(paket));
  const [tahap, setTahap] = useState<Tahap>(pulih ? 'mengerjakan' : 'awal');
  const [mode, setMode] = useState<ModePembahasan>(() => pulih?.sesi.mode ?? (bacaPilihan(KUNCI_MODE) === 'akhir' ? 'akhir' : 'langsung'));
  const [idSesi, setIdSesi] = useState(() => pulih?.sesi.idSesi ?? idAcak());
  const [posisi, setPosisi] = useState(pulih?.sesi.posisi ?? 0);
  // Tombol lanjut tidak dimatikan membisu: ditekan sebelum menjawab, ia menjelaskan apa yang kurang (LAT-015).
  const [mintaJawab, setMintaJawab] = useState(false);
  useEffect(() => setMintaJawab(false), [posisi]);
  const posisiAwal = useRef(posisi);
  const pernahPindah = useRef(false);
  if (posisi !== posisiAwal.current) pernahPindah.current = true;
  const [capaian, setCapaian] = useState<Capaian | null>(null);
  // Sesi "ulangi yang salah" hanya melatih; nilai terbaik paket tidak disentuh.
  const [ulangiSalah, setUlangiSalah] = useState(false);
  // Indeks = nomor soal; kosong = belum dijawab.
  const [pilihan, setPilihan] = useState<Array<number | undefined>>(
    () => pulih?.soal.map((soal, urutan) => indeksTersimpan(soal, pulih.sesi.pilihan[urutan])) ?? []);
  const judul = judulPaket(paket);
  // Mode ujian yang dilanjutkan mendapat waktu penuh lagi (USULAN: sisa waktu tidak disimpan).
  const [batasWaktu, setBatasWaktu] = useState<number | null>(() => (pulih?.sesi.mode === 'akhir' ? Date.now() + durasiUjian(pulih.soal.length) * 1000 : null));
  const [kaliTambah, setKaliTambah] = useState(0);
  useEffect(() => setKaliTambah(0), [idSesi, ulangiSalah]);
  const saatWaktuHabis = useRef<() => void>(() => {});
  const sisaDetik = useHitungMundur(tahap === 'mengerjakan' ? batasWaktu : null, () => saatWaktuHabis.current());

  usePenjaga(tahap === 'mengerjakan', {
    berlaku: () => true,
    judul: t('latihan.keluar_dari_kuis'),
    isi: <p>{t('latihan.jawabanmu_di_sesi_ini_terjawab_dari', { terjawab: pilihan.filter(isi => isi !== undefined).length, total: daftarSoal.length })}</p>,
    labelTetap: t('latihan.lanjut_mengerjakan'),
    labelPergi: t('latihan.keluar'),
  });

  // Sesi yang sedang dikerjakan tersimpan di perangkat supaya muncul di kartu Lanjutkan (sesi "ulangi yang salah" tidak).
  useEffect(() => {
    if (tahap !== 'mengerjakan' || ulangiSalah) return;
    simpanSesiKuisTertunda({
      idSesi, paket, modulTerkunci: modulTerkunciPaket(paket), mode, kodeSoal: daftarSoal.map(soal => soal.kode),
      pilihan: daftarSoal.map((soal, urutan) => kodeTerpilih(soal, pilihan[urutan])), posisi, diubahPada: Date.now(),
    });
  }, [tahap, ulangiSalah, idSesi, paket, mode, daftarSoal, pilihan, posisi]);

  if (daftarSoal.length === 0) return <p role="alert">{t('latihan.kuis_ini_tidak_ada')} <a href={tautanLatihan('kuis')}>{t('latihan.kembali_ke_daftar_kuis')}</a></p>;

  const mulai = (modeBaru: ModePembahasan) => {
    simpanPilihan(KUNCI_MODE, modeBaru);
    setMode(modeBaru);
    // Waktu ujian dari paket yang benar-benar dikerjakan, bukan dari daftar sebelumnya (sesudah "ulangi yang belum benar" isinya lebih sedikit).
    const soalBaru = soalPaket(paket);
    setDaftarSoal(soalBaru);
    setPosisi(0);
    setPilihan([]);
    setBatasWaktu(modeBaru === 'akhir' ? Date.now() + durasiUjian(soalBaru.length) * 1000 : null);
    setIdSesi(crypto.randomUUID());
    setUlangiSalah(false);
    setTahap('mengerjakan');
  };

  const mulaiUlangiSalah = () => {
    const salah = daftarSoal.filter((soal, urutan) => pilihan[urutan] !== soal.indeksBenar);
    setDaftarSoal(salah);
    setPosisi(0);
    setPilihan([]);
    setBatasWaktu(mode === 'akhir' ? Date.now() + durasiUjian(salah.length) * 1000 : null);
    setUlangiSalah(true);
    setTahap('mengerjakan');
  };

  const judulTampil = ulangiSalah ? t('latihan.judul_ulangi_yang_salah', { judul }) : judul;
  const ambangTerlewat = sisaDetik === null ? undefined : AMBANG_PENGUMUMAN_DETIK.filter(ambang => sisaDetik <= ambang).pop();
  const penandaWaktu = tahap === 'mengerjakan' && sisaDetik !== null && (
    <>
      <span className={sisaDetik <= DETIK_PERINGATAN ? 'sisa-waktu hampir' : 'sisa-waktu'} role="timer">
        <Ikon nama="jam" ukuran={16} /> {jamDigital(sisaDetik)}
      </span>
      <span className="sembunyi-visual" aria-live="polite" aria-atomic="true">{kaliTambah > 0 && sisaDetik > AMBANG_PENGUMUMAN_DETIK[0]! ? t('latihan.waktu_ditambah') : ambangTerlewat ? t('latihan.waktu_hampir_habis', { durasi: formatDurasi(ambangTerlewat) }) : ''}</span>
      {sisaDetik <= AMBANG_PENGUMUMAN_DETIK[0]! && kaliTambah < BATAS_TAMBAH_WAKTU && (
        <button type="button" className="tautan-aksi" onClick={() => {
          setBatasWaktu(batas => (batas === null ? batas : batas + TAMBAHAN_WAKTU_MS));
          setKaliTambah(kali => kali + 1);
        }}>{t('latihan.tambah_satu_menit')}</button>
      )}
    </>
  );
  const kepala = (
    <div className="bar-ujian">
      <a className="keluar-ujian" href={tautanLatihan('kuis')}><Ikon nama="keluar" ukuran={18} />{t('latihan.keluar')}</a>
      {penandaWaktu}
    </div>
  );

  if (tahap === 'awal') {
    return (
      <Rangka kepala={kepala} hero={<div className="judul-hero-sesi"><h1>{judul}</h1><p>{t('latihan.jumlah_soal', { jumlah: daftarSoal.length })}</p></div>}>
        <div className="awal-ujian">
          <fieldset className="pilihan-mode">
            <legend>{t('latihan.pilih_mode')}</legend>
            <label className={mode === 'langsung' ? 'opsi-mode dipilih' : 'opsi-mode'}>
              <input type="radio" name="mode" checked={mode === 'langsung'} onChange={() => setMode('langsung')} />
              <span className="ikon-mode" aria-hidden="true"><Ikon nama="pensil" ukuran={22} /></span>
              <span className="teks-mode"><b>{t('latihan.mode_latihan')}</b><small>{t('latihan.jawaban_yang_tepat_dan_pembahasannya_muncul')}</small></span>
            </label>
            <label className={mode === 'akhir' ? 'opsi-mode dipilih' : 'opsi-mode'}>
              <input type="radio" name="mode" checked={mode === 'akhir'} onChange={() => setMode('akhir')} />
              <span className="ikon-mode" aria-hidden="true"><Ikon nama="jam" ukuran={22} /></span>
              <span className="teks-mode"><b>{t('latihan.mode_ujian')}</b><small>{t('latihan.waktunya_durasi_jawaban_yang_tepat_baru', { durasi: formatDurasi(durasiUjian(daftarSoal.length)) })}</small></span>
            </label>
          </fieldset>
          <button type="button" className="aw-btn aw-btn-primary tombol-mulai" onClick={() => mulai(mode)}>{t('latihan.mulai_kuis')}</button>
        </div>
      </Rangka>
    );
  }

  if (tahap === 'hasil') return <HasilKuis kepala={kepala} daftarSoal={daftarSoal} pilihan={pilihan} capaian={capaian} ulangiSalah={ulangiSalah} saatUlang={() => mulai(mode)} saatUlangiSalah={mulaiUlangiSalah} />;

  const soal = daftarSoal[posisi]!;
  const sudahDijawab = pilihan[posisi] !== undefined;
  const benarSejauhIni = pilihan.filter((indeks, urutan) => indeks === daftarSoal[urutan]!.indeksBenar).length;
  const jawab = (indeks: number) => {
    const baru = [...pilihan];
    baru[posisi] = indeks;
    setPilihan(baru);
  };
  // Penilaian dicatat saat sesi diselesaikan, karena di mode ujian jawaban masih bisa diganti sampai saat itu.
  const selesaikan = () => {
    putar('selesai', 'belajar');
    // Jawaban membawa sesinya (kejadian kuis server); sesi "ulangi yang salah" hanya melatih, tidak jadi sesi.
    const sesiServer = ulangiSalah ? undefined : { id: idSesi, kodePaket: paket, modulTerkunci: modulTerkunciPaket(paket), jumlahSoal: daftarSoal.length, mode, tutup: true };
    daftarSoal.forEach((soalIni, urutan) => catatLatihan('kuis', soalIni.kode, pilihan[urutan] === soalIni.indeksBenar, kodeTerpilih(soalIni, pilihan[urutan]), sesiServer));
    const skor = `${benarSejauhIni}/${daftarSoal.length}`;
    if (!ulangiSalah) {
      hapusSesiKuisTertunda(paket);
      catatSesiKuisSelesai({
        id: idSesi, paket, modulTerkunci: modulTerkunciPaket(paket), mode, jumlah: daftarSoal.length, benar: benarSejauhIni, selesai: Date.now(),
        jawaban: daftarSoal.map((soalIni, urutan) => ({ kode: soalIni.kode, pilihan: kodeTerpilih(soalIni, pilihan[urutan]) })),
      });
    }
    if (ulangiSalah) {
      setCapaian(null);
    } else {
      // Capaian dihitung sebelum rekor diperbarui, karena yang dibandingkan adalah nilai terbaik sebelum sesi ini.
      setCapaian(paket === PAKET_ACAK ? null : capaianKuis(bacaRekorPaket()[paket]?.terbaik, skor));
      simpanSkorPaket(paket, skor);
      catatAktivitas({ jenis: 'kuis', kode: paket, judul, waktu: Date.now(), hasil: skor });
    }
    setTahap('hasil');
  };
  saatWaktuHabis.current = selesaikan;
  const terakhir = posisi + 1 === daftarSoal.length;

  // Soal yang sudah dijawab boleh dibuka lagi di kedua mode (mode latihan menampilkan pembahasannya lagi); soal berikutnya baru terbuka setelah soal sebelumnya dijawab.
  const bolehLoncat = (urutan: number) => urutan <= posisi || pilihan[urutan - 1] !== undefined;
  const jenisNomor = (urutan: number) => {
    const dipilih = pilihan[urutan];
    if (dipilih === undefined) return undefined;
    if (mode === 'akhir') return 'terjawab';
    return dipilih === daftarSoal[urutan]!.indeksBenar ? 'terjawab benar' : 'terjawab salah';
  };
  return (
    <Rangka kepala={kepala} hero={<>
      <div className="judul-hero-sesi ringkas">
        <h1>{judulTampil}</h1>
        <div className="progres-sesi">
          <span className="angka-progres">{t('umum.soal_nomor_dari_total', { nomor: posisi + 1, total: daftarSoal.length })}</span>
          {mode === 'langsung' && <span className="angka-progres">{t('latihan.benar_jumlah', { jumlah: benarSejauhIni })}</span>}
        </div>
      </div>
      <nav className="nomor-ujian" aria-label={t('latihan.navigasi_soal')}>
          <ol className="kotak-nomor">
            {daftarSoal.map((soalIni, urutan) => {
              const terjawab = pilihan[urutan] !== undefined;
              return (
                <li key={`${soalIni.kode}-${urutan}`}>
                  <button type="button" ref={el => { if (urutan === posisi) el?.scrollIntoView?.({ inline: 'center', block: 'nearest' }); }} className={jenisNomor(urutan)} aria-current={urutan === posisi}
                    aria-label={t('latihan.soal_nomor_status', { nomor: urutan + 1, status: terjawab ? t('latihan.terjawab') : t('latihan.belum_dijawab') })}
                    disabled={!bolehLoncat(urutan)} onClick={() => setPosisi(urutan)}>{angka(String(urutan + 1))}</button>
                </li>
              );
            })}
          </ol>
        </nav>
    </>}>
      <KartuSoalKuis key={`${soal.kode}-${posisi}`} soal={soal} label={t('latihan.soal_nomor', { nomor: posisi + 1 })} sembunyikanLabel mode={mode} saatDijawab={jawab} dipilihAwal={pilihan[posisi]} fokusSaatPasang={pernahPindah.current} />
      <div className="nav-langkah">
        {posisi > 0
          ? <button type="button" className="tautan-aksi" onClick={() => setPosisi(posisi - 1)}>{t('latihan.soal_sebelumnya')}</button>
          : <span />}
        <button type="button" className="aw-btn aw-btn-primary" aria-disabled={!sudahDijawab || undefined} onClick={() => (!sudahDijawab ? setMintaJawab(true) : terakhir ? selesaikan() : setPosisi(posisi + 1))}>
          {terakhir ? (mode === 'akhir' ? t('latihan.selesaikan') : t('hitung.lihat_hasil')) : t('latihan.soal_berikutnya')}
        </button>
      </div>
      {mintaJawab && !sudahDijawab && <p className="kecil redup" role="status">{t('latihan.pilih_jawaban_dulu')}</p>}
    </Rangka>
  );
}

function HasilKuis({ kepala, daftarSoal, pilihan, capaian, ulangiSalah, saatUlang, saatUlangiSalah, tinjau }: {
  kepala: React.ReactNode; daftarSoal: SoalKuis[]; pilihan: Array<number | undefined>; capaian: Capaian | null; ulangiSalah: boolean;
  saatUlang: () => void; saatUlangiSalah: () => void;
  /** Hasil sesi lama dari Riwayat: tanpa tombol ulang; hanya tautan ke kuisnya. */
  tinjau?: { tautanUlang: string };
}) {
  const benar = daftarSoal.filter((soal, urutan) => pilihan[urutan] === soal.indeksBenar).length;
  const persen = persenBulat({ benar, total: daftarSoal.length });
  const tidakDijawab = daftarSoal.filter((_, urutan) => pilihan[urutan] === undefined).length;
  // Fokus ke judul skor supaya pembaca layar langsung membaca hasil (LAT-003).
  const judulSkor = useRef<HTMLHeadingElement>(null);
  useEffect(() => { judulSkor.current?.focus(); }, []);
  return (
    <Rangka kepala={kepala} hero={<div className="judul-hero-sesi"><h1 ref={judulSkor} tabIndex={-1}>{t('latihan.skor')}</h1></div>}>
      <div className="kartu ringkasan-kuis">
        <div>
          <p className="label-langkah">{t('latihan.skor')}</p>
          <p className="skor-besar">{angka(String(benar))}<small>/{angka(String(daftarSoal.length))}</small></p>
        </div>
        <dl className="rincian-skor">
          <div className="skor-benar"><dt>{t('latihan.benar')}</dt><dd>{angka(String(benar))}</dd></div>
          <div className="skor-salah"><dt>{t('latihan.salah')}</dt><dd>{angka(String(daftarSoal.length - benar - tidakDijawab))}</dd></div>
          {tidakDijawab > 0 && <div><dt>{t('latihan.tidak_dijawab')}</dt><dd>{angka(String(tidakDijawab))}</dd></div>}
          <div><dt>{t('latihan.nilai')}</dt><dd>{angka(String(persen))}%</dd></div>
        </dl>
        {capaian && <CapaianKuis capaian={capaian} />}
        {ulangiSalah && <p className="capaian-kuis keterangan">{t('latihan.nilai_terbaik_paket_tidak_berubah')}</p>}
        <div className="aksi-hasil">
          {tinjau
            ? <a className="tautan-aksi" href={tinjau.tautanUlang}>{t('latihan.kerjakan_lagi')}</a>
            : benar < daftarSoal.length
              ? <button type="button" className="aw-btn aw-btn-primary" onClick={saatUlangiSalah}>{t('latihan.ulangi_soal_belum_benar')}</button>
              : <button type="button" className="aw-btn aw-btn-primary" onClick={saatUlang}>{t('latihan.kerjakan_lagi')}</button>}
          {!tinjau && benar < daftarSoal.length && <button type="button" className="tautan-aksi" onClick={saatUlang}>{t('latihan.kerjakan_lagi')}</button>}
          <a className="tautan-aksi" href={tinjau ? tautanRiwayatLatihan() : tautanLatihan('kuis')}>{tinjau ? t('latihan.riw_judul') : t('latihan.pilih_kuis_lain')}</a>
        </div>
      </div>

      <section className="tumpuk-rapat" aria-labelledby="judul-pembahasan">
        <h2 id="judul-pembahasan">{t('hitung.pembahasan')}</h2>
        <ol className="daftar-polos tumpuk-rapat">
          {daftarSoal.map((soal, urutan) => {
            const dipilih = pilihan[urutan];
            const tepat = dipilih === soal.indeksBenar;
            return (
              <li key={soal.kode}>
                <details className={tepat ? 'butir-pembahasan benar' : 'butir-pembahasan salah'} open={!tepat}>
                  <summary>
                    <span className="status-butir"><Ikon nama={tepat ? 'benar' : 'salah'} ukuran={16} />{tepat ? t('latihan.benar') : dipilih === undefined ? t('latihan.tidak_dijawab') : t('latihan.salah')}</span>
                    <span className="soal-butir"><b>{t('latihan.soal_nomor_2', { nomor: urutan + 1 })}</b> <Sebaris isi={soal.pertanyaan} /></span>
                    <Ikon nama="kembali" ukuran={18} />
                  </summary>
                  <div className="isi-butir">
                    <div className={tepat ? 'jawab-butir tepat' : 'jawab-butir salah'}>
                      <span className="label-butir">{t('hitung.jawabanmu')}</span>
                      {dipilih === undefined ? <span>{t('latihan.tidak_dijawab_waktu_habis')}</span>
                        : <span><b>{hurufPilihan(dipilih)}.</b> <Sebaris isi={soal.pilihan[dipilih]!} /></span>}
                    </div>
                    {!tepat && (
                      <div className="jawab-butir tepat">
                        <span className="label-butir">{t('latihan.jawaban_tepat')}</span>
                        <span><b>{hurufPilihan(soal.indeksBenar)}.</b> <Sebaris isi={soal.pilihan[soal.indeksBenar]!} /></span>
                      </div>
                    )}
                    <div className="teks-butir">
                      <span className="label-butir">{t('hitung.pembahasan')}</span>
                      <p><Sebaris isi={soal.pembahasan} /></p>
                      <PembahasanTambahan soal={soal} dipilih={dipilih} />
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      </section>
    </Rangka>
  );
}

/**
 * Hasil satu sesi kuis yang sudah selesai (skor + pembahasan tiap soal), dibuka dari Riwayat. Jawaban dari perangkat bila ada,
 * selain itu dari server (akun). Soal yang tak lagi dikenal dilewati.
 */
export function TinjauSesiKuis({ idSesi, sesi, repo }: { idSesi: string; sesi?: Sesi | null | undefined; repo?: RepoAkun | null | undefined }) {
  const lokal = bacaSesiKuisSelesai().find(isi => isi.id === idSesi);
  const [dariServer, setDariServer] = useState<Array<{ kode: string; pilihan: unknown }> | null>(null);
  const [gagal, setGagal] = useState(false);
  useEffect(() => {
    if (lokal || !sesi || !repo) return;
    let dipakai = true;
    repo.pengguna.bacaJawabanKuis(idSesi).then(baris => { if (dipakai) setDariServer(baris.map(isi => ({ kode: isi.soalKode, pilihan: isi.pilihan }))); })
      .catch(() => { if (dipakai) setGagal(true); });
    return () => { dipakai = false; };
  }, [idSesi, lokal, sesi?.userId, repo]);
  const jawaban = lokal?.jawaban ?? dariServer;
  const semua = daftarSoalKuis();
  const gabung = (jawaban ?? []).flatMap(isi => { const soal = semua.find(lain => lain.kode === isi.kode); return soal ? [{ soal, pilihan: indeksTersimpan(soal, isi.pilihan) }] : []; });
  const kepala = <div className="bar-ujian"><a className="keluar-ujian" href={tautanRiwayatLatihan()}><Ikon nama="kembali" ukuran={18} />{t('latihan.riw_judul')}</a></div>;
  if (gabung.length === 0) {
    return <Rangka kepala={kepala} hero={<div className="judul-hero-sesi"><h1>{t('latihan.skor')}</h1></div>}><p role={gagal || jawaban ? 'alert' : 'status'}>{t('latihan.riw_hasil_tidak_ada')}</p></Rangka>;
  }
  return (
    <HasilKuis kepala={kepala} daftarSoal={gabung.map(isi => isi.soal)} pilihan={gabung.map(isi => isi.pilihan)} capaian={null} ulangiSalah={false}
      saatUlang={() => {}} saatUlangiSalah={() => {}} tinjau={{ tautanUlang: lokal ? tautanLatihan('kuis', lokal.paket) : tautanLatihan() }} />
  );
}

/** Rangka halaman sesi: hero gelap (bar atas, judul/nomor soal) lalu lembar terang berujung membulat yang menimpa hero dan mengisi sisa layar. */
function Rangka({ kepala, hero, children }: { kepala: React.ReactNode; hero: React.ReactNode; children: React.ReactNode }) {
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);
  return (
    <main className="halaman-beranda halaman-sesi">
      <div className="hero-beranda latar-sesi" aria-hidden="true" />
      {kepala}
      <div className="hero-sesi">{hero}</div>
      <div className="lembar-sesi">
        <div className="sesi-kuis ruang-ujian tumpuk">{children}</div>
      </div>
    </main>
  );
}

/** Nilai terbaik di paket ini setelah sesi barusan: apakah naik, dan seberapa jauh lagi ke predikat berikutnya. */
function CapaianKuis({ capaian }: { capaian: Capaian }) {
  const { persenTerbaik, persenSebelumnya, terbaikBaru, predikatNaik } = capaian;
  const target = teksTarget(persenTerbaik);
  return (
    <div className="capaian-kuis">
      <p><b>{t('latihan.nilai_terbaikmu_persen_predikat', { persen: angka(String(persenTerbaik)), predikat: teksPredikat(predikatDari(persenTerbaik)) })}</b></p>
      <p className="keterangan">
        {terbaikBaru
          ? (persenSebelumnya === null ? t('latihan.percobaan_pertama_di_paket_ini') : t('latihan.nilai_terbaik_baru_naik_dari', { persen: angka(String(persenSebelumnya)) }))
          : t('latihan.belum_melampaui_nilai_terbaikmu')}
        {predikatNaik && persenSebelumnya !== null && <> {t('latihan.predikat_naik_ke', { predikat: teksPredikat(predikatNaik) })}</>}
        {target && <> {target}.</>}
      </p>
    </div>
  );
}

/** Sisa detik sampai `batas` (epoch ms), diperbarui tiap seperempat detik; memanggil `saatHabis` sekali saat nol. */
function useHitungMundur(batas: number | null, saatHabis: () => void): number | null {
  const [sekarang, setSekarang] = useState(() => Date.now());
  useEffect(() => {
    if (batas === null) return;
    setSekarang(Date.now());
    const jeda = window.setInterval(() => {
      const kini = Date.now();
      setSekarang(kini);
      if (kini >= batas) { window.clearInterval(jeda); saatHabis(); }
    }, 250);
    return () => window.clearInterval(jeda);
  }, [batas]);
  return batas === null ? null : Math.max(0, Math.ceil((batas - sekarang) / 1000));
}
