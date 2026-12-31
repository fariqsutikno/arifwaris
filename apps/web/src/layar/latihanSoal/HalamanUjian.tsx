// Ujian soal hitung (`#/latihan/ujian`): satu paket soal, satu tenggat, satu Kirim. Soal boleh dibuka bolak-balik; isiannya
// tersimpan tiap berubah. Tryout dan ujian khusus akun dan sama-sama diawasi (soal baru terlihat sesudah tombol di layar
// pembuka ditekan); hanya ujian yang berujung hukuman. Tenggat, draf, dan nilai dipegang server. Sesudah dikirim: nilai.

import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { SoalHitung } from '@waris/content';
import { GalatPercobaan, type BalasanUjian, type JenisPelanggaran, type SifatUjian } from '@waris/data';
import { cariSoal } from '../../bank/soalBank';
import { Tebal } from '../../hasil/Tebal';
import { UjianSoal } from '../../hasil/UjianSoal';
import { idAcak } from '../../idAcak';
import { tautanLanjutKuis, tautanLatihan, tautanSoal } from '../../rute';
import { putar } from '../../suara';
import { angka, t } from '../../terjemah';
import { bacaRencanaUjian, bacaUjianHitung, simpanRencanaUjian, simpanUjianHitung, type UjianHitung } from '../../ujianHitung';
import { AjakanMasuk, AturanUjian, BelumTerkirim, CatatanDihentikan, CatatanKepergian, LapisanUjian, NilaiDisiapkan, masukLayarPenuh, PembukaUjian, teksDitangguhkan, teksGagalMulai, useJagaUjian } from '../../ujian/jagaUjian';
import { selaraskanUjian } from '../../ujian/selaraskan';
import { kirimPelanggaran, laporkanPelanggaran, panggilUjian, usePengirimDraf, useUjianAkun } from '../../ujian/server';
import { DialogKonfirmasi } from '../../ui/Dialog';
import { Ikon } from '../../ui/Ikon';
import { usePenjaga } from '../../ui/Penjaga';
import { Toast, type IsiToast } from '../../ui/Toast';
import { Rangka } from '../belajar/KuisKonsep';
import { namaMadzhab } from '../DialogMadzhab';
import { ambilPesanTitipan } from './pengaturanKerja';
import { PohonSoal } from './PohonSoal';
import { SisaWaktu, useHitungMundur } from './SisaWaktu';
import {
  jawabanUjian, mulaiUjianHitungAkun, nilaiSoalUjian, sudahLengkap, susunSoalUjian, terapkanSesiHitung,
} from './soalUjian';
import { namaTingkatSoal } from './teksTingkat';

export function HalamanUjian() {
  const akun = useUjianAkun();
  const [ujian, setUjian] = useState(bacaUjianHitung);
  const [rencana, setRencana] = useState(bacaRencanaUjian);
  const [memuat, setMemuat] = useState(akun);
  const [disetujui, setDisetujui] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);
  const [tangguh, setTangguh] = useState<string | null>(null);
  const [kuisBerjalan, setKuisBerjalan] = useState<string | null>(null);
  const idBaru = useRef(idAcak());
  const sedangMulai = useRef(false);

  const selaraskan = () => selaraskanUjian().then(({ sesi, ditangguhkanSampai }) => {
    setUjian(bacaUjianHitung());
    setTangguh(ditangguhkanSampai);
    if (sesi?.jenis === 'kuis' && !sesi.selesaiPada) setKuisBerjalan(sesi.kodePaket);
  });
  // Server belum terjangkau: salinan di perangkat tetap bisa diisi, dan memulai akan menjelaskan sendiri.
  useEffect(() => { if (akun) void selaraskan().catch(() => undefined).finally(() => setMemuat(false)); }, [akun]); // eslint-disable-line react-hooks/exhaustive-deps

  const mulai = async (sifat: SifatUjian) => {
    if (!rencana || sedangMulai.current) return;
    sedangMulai.current = true;
    masukLayarPenuh();
    setPesan(null);
    try {
      await mulaiUjianHitungAkun(idBaru.current, { ...rencana, sifat });
      simpanRencanaUjian(null);
      setRencana(null);
      setDisetujui(true);
      setUjian(bacaUjianHitung());
    } catch (galat) {
      if (galat instanceof GalatPercobaan && galat.ditangguhkanSampai) setTangguh(galat.ditangguhkanSampai);
      else setPesan(teksGagalMulai(galat));
      if (galat instanceof GalatPercobaan && galat.kode === 'SESI_MASIH_BERJALAN') await selaraskan().catch(() => undefined);
    } finally {
      sedangMulai.current = false;
    }
  };

  const berjalan = !!ujian && ujian.selesaiPada === undefined;
  const bar = <div className="bar-ujian"><a className="keluar-ujian" href={tautanLatihan()}><Ikon nama="keluar" ukuran={18} />{t('latihan.keluar')}</a></div>;
  if (!akun) return <Rangka kepala={bar} hero={<div className="judul-hero-sesi"><h1>{rencana?.sifat === 'ujian' ? t('latihan.ujian_judul') : t('latihan.tryout_judul')}</h1></div>}><AjakanMasuk /></Rangka>;
  if (memuat) return <p role="status">{t('latihan.ujian_memuat')}</p>;
  if (rencana && !berjalan) {
    // Akun yang ditangguhkan ditawari tryout.
    const sifat: SifatUjian = tangguh ? 'tryout' : rencana.sifat;
    return (
      <Rangka kepala={bar}
        hero={<div className="judul-hero-sesi"><h1>{sifat === 'ujian' ? t('latihan.ujian_judul') : t('latihan.tryout_judul')}</h1>
          <p>{t('latihan.ujian_ringkas', { jumlah: rencana.soal.length, menit: rencana.soal.length * rencana.menitPerSoal })}</p></div>}>
        <PembukaUjian label={sifat === 'ujian' ? t('latihan.ujian_mulai') : t('latihan.tryout_mulai')} saatMulai={() => void mulai(sifat)}>
          {rencana.sifat === 'ujian' && tangguh && <p className="umpan-tabel kurang" role="alert">{teksDitangguhkan(tangguh)}</p>}
          <AturanUjian sifat={sifat} />
          {pesan && <p className="umpan-tabel kurang" role="alert">{pesan}</p>}
          {kuisBerjalan && <a className="tautan-aksi" href={tautanLanjutKuis(kuisBerjalan)}>{t('latihan.ujian_ke_kuis')}</a>}
        </PembukaUjian>
      </Rangka>
    );
  }
  if (!ujian) return <p role="alert">{t('latihan.ujian_tidak_ada')} <a href={tautanLatihan()}>{t('hitung.kembali_ke_daftar_soal')}</a></p>;
  return <LembarUjian key={ujian.id} ujian={ujian} saatBerubah={setUjian} disetujui={disetujui} saatSetuju={() => { masukLayarPenuh(); setDisetujui(true); }} />;
}

function LembarUjian({ ujian, saatBerubah, disetujui, saatSetuju }: {
  ujian: UjianHitung; saatBerubah: (ujian: UjianHitung | null) => void; disetujui: boolean; saatSetuju: () => void;
}) {
  const [posisi, setPosisi] = useState(0);
  const [versiIsian, isianBerubah] = useReducer((versi: number) => versi + 1, 0);
  const [tanyaKosong, setTanyaKosong] = useState(false);
  const [toast, setToast] = useState<IsiToast | null>(() => { const teks = ambilPesanTitipan(); return teks ? { teks } : null; });
  const judul = useRef<HTMLHeadingElement>(null);
  const selesai = ujian.selesaiPada !== undefined;

  const daftarSoal = useMemo(() => ujian.soal.map(({ kode }) => susunSoalUjian(kode, ujian.id)), [ujian.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const lengkap = useMemo(() => daftarSoal.map(soal => !soal || sudahLengkap(soal)), [daftarSoal, versiIsian]);
  const penilaian = useMemo(() => (selesai ? daftarSoal.map(soal => soal && nilaiSoalUjian(soal)) : null), [daftarSoal, selesai]);

  const { sifat } = ujian;
  const hukuman = sifat === 'ujian';
  const [sedangKirim, setSedangKirim] = useState(false);
  const [gagalKirim, setGagalKirim] = useState(false);
  // Naik saat isian ditimpa draf server, supaya tabel dipasang ulang.
  const [versiServer, gantiVersiServer] = useReducer((versi: number) => versi + 1, 0);

  const terima = (balasan: BalasanUjian | null) => {
    if (!balasan) return;
    terapkanSesiHitung(balasan);
    saatBerubah(bacaUjianHitung());
    if (balasan.sesi?.selesaiPada) {
      setPosisi(0);
      putar('selesai', 'belajar');
    }
  };
  const tandaiBelumTerkirim = (ubah: (lama: string[]) => string[]) => {
    const tersimpan = bacaUjianHitung();
    if (tersimpan?.id === ujian.id && tersimpan.selesaiPada === undefined) simpanUjianHitung({ ...tersimpan, belumTerkirim: ubah(tersimpan.belumTerkirim ?? []) });
  };
  const tolakKeputusanGanda = async (galat: unknown) => {
    if (!(galat instanceof GalatPercobaan) || galat.kode !== 'KEPUTUSAN_TERKUNCI') return false;
    tandaiBelumTerkirim(() => []);
    await selaraskanUjian();
    saatBerubah(bacaUjianHitung());
    gantiVersiServer();
    return true;
  };
  const jadwalkanDraf = usePengirimDraf(!selesai, async () => {
    terima(await kirimPelanggaran());
    const kode = bacaUjianHitung()?.belumTerkirim ?? [];
    if (kode.length === 0) return;
    const jawaban = jawabanUjian(ujian.id, kode);
    try {
      terima(await panggilUjian({ aksi: 'simpan', id: ujian.id, jawaban }));
    } catch (galat) {
      if (await tolakKeputusanGanda(galat)) return;
      throw galat;
    }
    const kini = jawabanUjian(ujian.id, kode);
    tandaiBelumTerkirim(lama => lama.filter(satu => JSON.stringify(kini[satu]) !== JSON.stringify(jawaban[satu])));
  });
  const saatIsian = () => {
    isianBerubah();
    const kode = ujian.soal[posisi]!.kode;
    tandaiBelumTerkirim(lama => [...lama.filter(satu => satu !== kode), kode]);
    jadwalkanDraf();
  };

  const kirim = async () => {
    setTanyaKosong(false);
    setSedangKirim(true);
    try {
      // Pelanggaran yang menunggu dikirim dulu: yang kelima menutup ujian sebelum jawaban ini dinilai.
      terima(await kirimPelanggaran());
      terima(await panggilUjian({ aksi: 'kirim', id: ujian.id, jawaban: jawabanUjian(ujian.id, ujian.soal.map(satu => satu.kode)) }));
      setGagalKirim(false);
    } catch (galat) {
      if (galat instanceof GalatPercobaan && galat.kode === 'SESI_TIDAK_ADA') {
        await selaraskanUjian().catch(() => undefined);
        saatBerubah(bacaUjianHitung());
      } else if (!(await tolakKeputusanGanda(galat).catch(() => false))) setGagalKirim(true);
    } finally {
      setSedangKirim(false);
    }
  };

  const jaga = useJagaUjian(ujian.id, !selesai, ujian.pelanggaran ?? 0, (jenis: JenisPelanggaran, detik) => {
    if (hukuman) return void laporkanPelanggaran(ujian.id, jenis, detik).then(terima).catch(() => undefined);
    const kini = bacaUjianHitung();
    if (kini?.id !== ujian.id) return;
    simpanUjianHitung({ ...kini, pelanggaran: (kini.pelanggaran ?? 0) + 1 });
    saatBerubah(bacaUjianHitung());
  });
  const saatWaktuHabis = useRef(kirim);
  saatWaktuHabis.current = kirim;
  const sisaDetik = useHitungMundur(selesai ? null : ujian.batasPada, () => saatWaktuHabis.current());
  const tambahMenit = () => {
    void panggilUjian({ aksi: 'tambah', id: ujian.id, urutan: ujian.kaliTambah + 1 }).then(terima)
      .catch(() => setToast({ teks: t('latihan.ujian_tambah_gagal') }));
  };
  // Server menutup sesi tetapi nilainya belum jadi: jangan tampilkan hitungan perangkat sebagai nilai.
  const disiapkan = selesai && !ujian.hasil;
  const muatNilai = () => void panggilUjian({ aksi: 'keadaan' }).then(terima).catch(() => undefined);

  // Pindah soal atau selesai: pembaca layar dan papan ketik ikut ke judulnya.
  const pertama = useRef(true);
  useEffect(() => {
    if (pertama.current) { pertama.current = false; return; }
    judul.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [posisi, selesai]);

  const tertahan = !disetujui && !selesai;
  usePenjaga(!selesai, {
    berlaku: () => true,
    judul: hukuman ? t('latihan.ujian_keluar_judul') : t('latihan.tryout_keluar_judul'), isi: <p>{t('latihan.ujian_keluar_isi')}</p>,
    labelTetap: t('latihan.lanjut_mengerjakan'), labelPergi: t('latihan.keluar'),
  });

  const soal = daftarSoal[posisi];
  const dataSoal: SoalHitung | undefined = cariSoal(ujian.soal[posisi]!.kode);
  const terakhir = posisi + 1 === ujian.soal.length;
  const belumLengkap = lengkap.flatMap((sudah, urutan) => (sudah ? [] : [urutan + 1]));
  // Nilai server yang resmi; hitungan perangkat hanya untuk menandai sel.
  const nilaiSoal = (urutan: number) => ujian.hasil?.[ujian.soal[urutan]!.kode] ?? penilaian?.[urutan];
  const jumlahNilai = (ambil: (nilai: NonNullable<ReturnType<typeof nilaiSoal>>) => number) =>
    ujian.soal.reduce((jumlah, _, urutan) => { const nilai = nilaiSoal(urutan); return jumlah + (nilai ? ambil(nilai) : 0); }, 0);
  const statusSoal = (urutan: number): string => {
    if (penilaian && !disiapkan) return nilaiSoal(urutan)?.benarSemua ? t('latihan.benar') : t('latihan.salah');
    return lengkap[urutan] ? t('latihan.ujian_lengkap') : t('latihan.ujian_belum_lengkap');
  };
  const kelasNomor = (urutan: number) => {
    if (penilaian && !disiapkan) return nilaiSoal(urutan)?.benarSemua ? 'terjawab benar' : 'terjawab salah';
    return lengkap[urutan] ? 'terjawab' : undefined;
  };
  const madzhab = soal?.kasus.madzhab ?? 'syafii';

  return (
    <Rangka kelasIsi="tata-hasil lembar-ujian" kepala={
      <div className="bar-ujian">
        <a className="keluar-ujian" href={tautanLatihan()}><Ikon nama="keluar" ukuran={18} />{t('latihan.keluar')}</a>
        {sisaDetik !== null && <SisaWaktu sisaDetik={sisaDetik} kaliTambah={ujian.kaliTambah} saatTambah={tambahMenit} />}
      </div>
    } hero={<>
      <div className="judul-hero-sesi berjalan">
        <h1 ref={judul} tabIndex={-1}>{penilaian && !disiapkan
          ? t('latihan.ujian_skor', { benar: jumlahNilai(nilai => Number(nilai.benarSemua)), total: ujian.soal.length })
          : hukuman ? t('latihan.ujian_judul') : t('latihan.tryout_judul')}</h1>
        {ujian.olehWaktu && <p>{t('hitung.ujian.waktu_habis')}</p>}
        {penilaian && !disiapkan && <p><Tebal teks={t('hitung.ujian.nilai_kolom', {
          benar: jumlahNilai(nilai => nilai.benar), total: jumlahNilai(nilai => nilai.total),
        })} /></p>}
        <p>{t('umum.soal_nomor_dari_total', { nomor: posisi + 1, total: ujian.soal.length })}{dataSoal && ` · ${namaTingkatSoal(dataSoal.tingkat)}`}{madzhab !== 'syafii' && ` · ${namaMadzhab(madzhab)}`}</p>
      </div>
      {!tertahan ? ujian.soal.length > 1 && (
        <nav className="nomor-ujian" aria-label={t('latihan.navigasi_soal')}>
          <ol className="kotak-nomor">
            {ujian.soal.map(({ kode }, urutan) => (
              <li key={kode}>
                <button type="button" className={kelasNomor(urutan)} aria-current={urutan === posisi}
                  aria-label={t('latihan.soal_nomor_status', { nomor: urutan + 1, status: statusSoal(urutan) })} onClick={() => setPosisi(urutan)}>{angka(String(urutan + 1))}</button>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
    </>}>
      {gagalKirim && !selesai && <BelumTerkirim sedangKirim={sedangKirim} saatKirim={() => void kirim()} />}
      {ujian.dihentikan && <CatatanDihentikan sampai={ujian.ditangguhkanSampai} />}
      {disiapkan && <NilaiDisiapkan saatCoba={muatNilai} />}
      {selesai && !hukuman && <CatatanKepergian jumlah={ujian.pelanggaran ?? 0} />}
      {tertahan ? <PembukaUjian label={t('latihan.ujian_lanjutkan')} saatMulai={saatSetuju}><AturanUjian sifat={sifat} /></PembukaUjian> : <>
      {soal ? <>
        <PohonSoal key={`pohon-${soal.kode}`} soal={soal} sedangMenebak={!selesai} />
        <UjianSoal key={`${soal.kode}-${selesai}-${versiServer}`} soal={soal} penilaian={(!disiapkan && penilaian?.[posisi]) || null} saatUbah={saatIsian} />
      </> : <p role="alert">{t('latihan.soal_tidak_ditemukan')}</p>}
      <div className="nav-langkah">
        {posisi > 0 ? <button type="button" className="tautan-aksi" onClick={() => setPosisi(posisi - 1)}>{t('latihan.soal_sebelumnya')}</button> : <span />}
        {selesai && soal && <a className="tautan-aksi" href={tautanSoal(soal.kode)}>{t('latihan.ujian_buka_pembahasan')}</a>}
        {!terakhir ? <button type="button" className="aw-btn aw-btn-primary" onClick={() => setPosisi(posisi + 1)}>{t('latihan.soal_berikutnya')}</button>
          : selesai ? <a className="aw-btn aw-btn-primary" href={tautanLatihan()}>{t('hitung.kembali_ke_daftar_soal')}</a>
          : <button type="button" className="aw-btn aw-btn-primary" onClick={() => (belumLengkap.length > 0 ? setTanyaKosong(true) : void kirim())}>{sedangKirim ? t('latihan.ujian_mengirim') : t('hitung.ujian.kirim')}</button>}
      </div>
      </>}
      {tanyaKosong && (
        <DialogKonfirmasi judul={t('hitung.ujian.kosong_judul')} labelBatal={t('hitung.ujian.kosong_batal')} labelLanjut={t('hitung.ujian.kosong_lanjut')}
          saatBatal={() => setTanyaKosong(false)} saatLanjut={() => void kirim()}>
          {ujian.soal.length > 1 && <p>{t('latihan.ujian_soal_belum_lengkap', { daftar: belumLengkap.join(', ') })}</p>}
          <p>{t('hitung.ujian.kosong_isi')}</p>
        </DialogKonfirmasi>
      )}
      <LapisanUjian sifat={sifat} jaga={jaga} />
      <Toast isi={toast} saatHilang={() => setToast(null)} />
    </Rangka>
  );
}
