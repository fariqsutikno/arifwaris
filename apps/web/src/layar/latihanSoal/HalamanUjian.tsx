// Ujian soal hitung (`#/latihan/ujian`): satu paket soal, satu tenggat, satu Kirim. Soal boleh dibuka bolak-balik; isiannya
// tersimpan tiap berubah. Tenggat tersimpan di perangkat, jadi memuat ulang atau menutup halaman tidak menambah waktu; ujian yang
// waktunya habis saat halaman tertutup dinilai begitu halaman ini dibuka lagi. Sesudah dikirim halaman yang sama menampilkan nilai.

import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { SoalHitung } from '@waris/content';
import { cariSoal } from '../../bank/soalBank';
import { Tebal } from '../../hasil/Tebal';
import { UjianSoal } from '../../hasil/UjianSoal';
import { tautanLatihan, tautanSoal } from '../../rute';
import { putar } from '../../suara';
import { angka, t } from '../../terjemah';
import { bacaUjianHitung, simpanUjianHitung, TAMBAHAN_WAKTU_MS, type UjianHitung } from '../../ujianHitung';
import { DialogKonfirmasi } from '../../ui/Dialog';
import { Ikon } from '../../ui/Ikon';
import { usePenjaga } from '../../ui/Penjaga';
import { Toast, type IsiToast } from '../../ui/Toast';
import { Rangka } from '../belajar/KuisKonsep';
import { namaMadzhab } from '../DialogMadzhab';
import { ambilPesanTitipan } from './pengaturanKerja';
import { PohonSoal } from './PohonSoal';
import { SisaWaktu, useHitungMundur } from './SisaWaktu';
import { nilaiSoalUjian, selesaikanUjianHitung, sudahLengkap, susunSoalUjian } from './soalUjian';
import { namaTingkatSoal } from './teksTingkat';

export function HalamanUjian() {
  const [ujian, setUjian] = useState(bacaUjianHitung);
  if (!ujian) return <p role="alert">{t('latihan.ujian_tidak_ada')} <a href={tautanLatihan()}>{t('hitung.kembali_ke_daftar_soal')}</a></p>;
  return <LembarUjian ujian={ujian} saatBerubah={setUjian} />;
}

function LembarUjian({ ujian, saatBerubah }: { ujian: UjianHitung; saatBerubah: (ujian: UjianHitung | null) => void }) {
  const [posisi, setPosisi] = useState(0);
  const [versiIsian, isianBerubah] = useReducer((versi: number) => versi + 1, 0);
  const [tanyaKosong, setTanyaKosong] = useState(false);
  const [toast, setToast] = useState<IsiToast | null>(() => { const teks = ambilPesanTitipan(); return teks ? { teks } : null; });
  const judul = useRef<HTMLHeadingElement>(null);
  const selesai = ujian.selesaiPada !== undefined;

  const daftarSoal = useMemo(() => ujian.soal.map(({ kode }) => susunSoalUjian(kode, ujian.id)), [ujian.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const lengkap = useMemo(() => daftarSoal.map(soal => !soal || sudahLengkap(soal)), [daftarSoal, versiIsian]);
  const penilaian = useMemo(() => (selesai ? daftarSoal.map(soal => soal && nilaiSoalUjian(soal)) : null), [daftarSoal, selesai]);

  const kirim = (olehWaktu: boolean) => {
    setTanyaKosong(false);
    putar('selesai', 'belajar');
    saatBerubah(selesaikanUjianHitung(olehWaktu));
    setPosisi(0);
  };
  const saatWaktuHabis = useRef(kirim);
  saatWaktuHabis.current = kirim;
  const sisaDetik = useHitungMundur(selesai ? null : ujian.batasPada, () => saatWaktuHabis.current(true));
  const tambahMenit = () => {
    const baru = { ...ujian, batasPada: ujian.batasPada + TAMBAHAN_WAKTU_MS, kaliTambah: ujian.kaliTambah + 1 };
    simpanUjianHitung(baru);
    saatBerubah(baru);
  };

  // Pindah soal atau selesai: pembaca layar dan papan ketik ikut ke judulnya.
  const pertama = useRef(true);
  useEffect(() => {
    if (pertama.current) { pertama.current = false; return; }
    judul.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [posisi, selesai]);

  usePenjaga(!selesai, {
    berlaku: () => true,
    judul: t('latihan.ujian_keluar_judul'), isi: <p>{t('latihan.ujian_keluar_isi')}</p>,
    labelTetap: t('latihan.lanjut_mengerjakan'), labelPergi: t('latihan.keluar'),
  });

  const soal = daftarSoal[posisi];
  const dataSoal: SoalHitung | undefined = cariSoal(ujian.soal[posisi]!.kode);
  const terakhir = posisi + 1 === ujian.soal.length;
  const belumLengkap = lengkap.flatMap((sudah, urutan) => (sudah ? [] : [urutan + 1]));
  const statusSoal = (urutan: number): string => {
    if (penilaian) return penilaian[urutan]?.benarSemua ? t('latihan.benar') : t('latihan.salah');
    return lengkap[urutan] ? t('latihan.ujian_lengkap') : t('latihan.ujian_belum_lengkap');
  };
  const kelasNomor = (urutan: number) => {
    if (penilaian) return penilaian[urutan]?.benarSemua ? 'terjawab benar' : 'terjawab salah';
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
        <h1 ref={judul} tabIndex={-1}>{penilaian
          ? t('latihan.ujian_skor', { benar: penilaian.filter(nilai => nilai?.benarSemua).length, total: ujian.soal.length })
          : t('latihan.ujian_judul')}</h1>
        {ujian.olehWaktu && <p>{t('hitung.ujian.waktu_habis')}</p>}
        {penilaian && <p><Tebal teks={t('hitung.ujian.nilai_kolom', {
          benar: penilaian.reduce((jumlah, nilai) => jumlah + (nilai?.benar ?? 0), 0), total: penilaian.reduce((jumlah, nilai) => jumlah + (nilai?.total ?? 0), 0),
        })} /></p>}
        <p>{t('umum.soal_nomor_dari_total', { nomor: posisi + 1, total: ujian.soal.length })}{dataSoal && ` · ${namaTingkatSoal(dataSoal.tingkat)}`}{madzhab !== 'syafii' && ` · ${namaMadzhab(madzhab)}`}</p>
      </div>
      {ujian.soal.length > 1 && (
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
      )}
    </>}>
      {soal ? <>
        <PohonSoal key={`pohon-${soal.kode}`} soal={soal} sedangMenebak={!selesai} />
        <UjianSoal key={soal.kode} soal={soal} penilaian={penilaian?.[posisi] ?? null} saatUbah={isianBerubah} />
      </> : <p role="alert">{t('latihan.soal_tidak_ditemukan')}</p>}
      <div className="nav-langkah">
        {posisi > 0 ? <button type="button" className="tautan-aksi" onClick={() => setPosisi(posisi - 1)}>{t('latihan.soal_sebelumnya')}</button> : <span />}
        {selesai && soal && <a className="tautan-aksi" href={tautanSoal(soal.kode)}>{t('latihan.ujian_buka_pembahasan')}</a>}
        {!terakhir ? <button type="button" className="aw-btn aw-btn-primary" onClick={() => setPosisi(posisi + 1)}>{t('latihan.soal_berikutnya')}</button>
          : selesai ? <a className="aw-btn aw-btn-primary" href={tautanLatihan()}>{t('hitung.kembali_ke_daftar_soal')}</a>
          : <button type="button" className="aw-btn aw-btn-primary" onClick={() => (belumLengkap.length > 0 ? setTanyaKosong(true) : kirim(false))}>{t('hitung.ujian.kirim')}</button>}
      </div>
      {tanyaKosong && (
        <DialogKonfirmasi judul={t('hitung.ujian.kosong_judul')} labelBatal={t('hitung.ujian.kosong_batal')} labelLanjut={t('hitung.ujian.kosong_lanjut')}
          saatBatal={() => setTanyaKosong(false)} saatLanjut={() => kirim(false)}>
          {ujian.soal.length > 1 && <p>{t('latihan.ujian_soal_belum_lengkap', { daftar: belumLengkap.join(', ') })}</p>}
          <p>{t('hitung.ujian.kosong_isi')}</p>
        </DialogKonfirmasi>
      )}
      <Toast isi={toast} saatHilang={() => setToast(null)} />
    </Rangka>
  );
}
