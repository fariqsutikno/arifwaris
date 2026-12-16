// Layar Latihan (`#/latihan`, spec 2026-12-13 §4): hero "Beri aku soal" + kotak nomor soal, Lanjutkan (soal hitung terputus),
// daftar 15 bab dengan tingkat penguasaan. Satu pintu memulai latihan: dialog Beri aku soal. Soal dibuka lewat `saatKerjakan`
// (kalkulator mode Belajar), kuis lewat alamat paketnya.
// Lanjutkan memuat soal hitung dan sesi kuis terputus. Akun: tingkat bab digabung dengan rekap server (useRekapServer).
// Menyusul: Soal hari ini (T7).

import { useEffect, useMemo, useRef, useState } from 'react';
import { PENDEK_MODUL, type SoalHitung } from '@waris/content';
import type { Sesi } from '@waris/data';
import { ATURAN_TINGKAT_BAB } from '@waris/latihan';
import { cariSoal } from '../../bank/soalBank';
import { muatBankSoal } from '../../bank/klienBank';
import { bacaSemuaBantuanSoal } from '../../bantuanSoal';
import { bacaSemuaIsianSoal, hapusIsianSoal, simpanIsianSoal, type IsianSoal } from '../../isianSoal';
import { daftarModul, daftarPelajaran } from '../../konten/sumber';
import type { Kasus } from '../../kasus';
import { bacaAktivitas, simpanPilihan } from '../../preferensi';
import { bacaProgresLatihan } from '../../progres';
import { tautanLatihan, tautanRiwayatLatihan } from '../../rute';
import { useCahayaIkutKursor } from '../../ui/sorotan';
import { ambilPesanTitipan, simpanPengaturanKerja, type PengaturanKerja } from './pengaturanKerja';
import { Toast, type IsiToast } from '../../ui/Toast';
import type { RepoAkun } from '../../akun/sinkron';
import { t } from '../../terjemah';
import { KonfirmasiKasusBaru } from '../KonfirmasiKasusBaru';
import { soalTerputus } from '../belajar/statusSoal';
import { babTerpilih, mulaiSoal, type PilihanDialog, type RiwayatPengguna } from './ambilSoal';
import { babSedangDipelajari } from './babSedang';
import { BarisBab } from './BarisBab';
import { DialogBeriSoal } from './DialogBeriSoal';
import { KartuLanjut } from './KartuLanjut';
import { kolomLanjutDariSoal } from './kolomLanjut';
import { KotakNomorSoal } from './KotakNomorSoal';
import { MeterBab } from './MeterBab';
import { artiTingkatBab, namaTingkatBab } from './teksTingkat';
import { paketKuis } from './paketKuis';
import { bacaPenguasaanPerangkat } from './penguasaanPerangkat';
import { gabungDenganServer } from './penguasaanAkun';
import { KartuLanjutKuis } from './KartuLanjutKuis';
import { bacaSesiKuisTertunda, hapusSesiKuisTertunda, simpanSesiKuisTertunda, type SesiKuisTertunda } from './sesiKuisLokal';
import { useRekapServer } from './useDataAkun';

/** USULAN spec 2026-12-13 §4 butir 2: paling banyak 6 kartu Lanjutkan; sisanya di Riwayat (saringan Belum selesai). */
const KARTU_LANJUT_MAKS = 6;
const KUNCI_MODE_PEMBAHASAN = 'mode-pembahasan';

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

function riwayatPengguna(): RiwayatPengguna {
  const progres = bacaProgresLatihan('hitung');
  const bantuan = bacaSemuaBantuanSoal();
  return {
    dilihat: new Set([...Object.keys(progres), ...Object.keys(bacaSemuaIsianSoal())]),
    bermasalah: new Set(Object.keys(progres).filter(kode => bantuan[kode]?.predikat === 'petunjuk' || bantuan[kode]?.predikat === 'dibuka')),
  };
}

export function HalamanLatihan({ kasusSekarang, sesi, repo, saatKerjakan, muatBank = muatBankSoal, sekarang = Date.now }: Props) {
  const hero = useRef<HTMLElement>(null);
  useCahayaIkutKursor(hero);
  // Header transparan melayang di atas hero gelap (sama seperti Belajar).
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);

  const [versi, setVersi] = useState(0);
  const rekapServer = useRekapServer(sesi, repo);
  const ringkasan = useMemo(() => gabungDenganServer(bacaPenguasaanPerangkat(), rekapServer), [versi, rekapServer]);
  const [dialog, setDialog] = useState(false);
  const [toast, setToast] = useState<IsiToast | null>(() => { const teks = ambilPesanTitipan(); return teks ? { teks } : null; });
  const [menunggu, setMenunggu] = useState<SoalHitung | null>(null);
  const [sedangMencari, setSedangMencari] = useState(false);
  const modulDariSlug = (slug: string) => daftarPelajaran().find(pelajaran => pelajaran.slug === slug)?.modul;
  const babSedang = babSedangDipelajari(bacaAktivitas(), modulDariSlug, ringkasan);
  const judulModul = new Map(daftarModul().map(isi => [isi.nomor, isi.judul]));
  const kosong = ringkasan.every(bab => bab.rekap.soalSelesai === 0 && bab.rekap.kuisDikerjakan === 0);
  const waktuSekarang = sekarang();

  const isian = bacaSemuaIsianSoal();
  const terputusHitung = soalTerputus(Object.keys(isian).map(cariSoal).filter((soal): soal is SoalHitung => soal !== undefined), bacaProgresLatihan('hitung'), isian);
  const terputusKuis = bacaSesiKuisTertunda();
  // Soal hitung dan sesi kuis bercampur, terbaru dulu.
  const kartuLanjut = [
    ...terputusHitung.map(soal => ({ jenis: 'hitung' as const, soal, waktu: isian[soal.kode]!.diubahPada })),
    ...terputusKuis.map(kuis => ({ jenis: 'kuis' as const, kuis, waktu: kuis.diubahPada })),
  ].sort((a, b) => b.waktu - a.waktu).slice(0, KARTU_LANJUT_MAKS);

  // Soal yang akan dibuka; bila kalkulator sedang memuat kasus lain, tanya dulu (sama dengan TombolBukaKasus).
  const bukaSoal = (soal: SoalHitung, kerja?: PengaturanKerja) => {
    setDialog(false);
    if (kerja) simpanPengaturanKerja(soal.kode, kerja);
    if (kasusSekarang) { setMenunggu(soal); return; }
    saatKerjakan(soal);
    // Nomor soal diberikan saat soal pertama kali dibuka siapa pun; gagal tidak mengganggu soalnya.
    void muatBank().then(bank => bank?.urutanNomorSoal(soal.kode)).catch(() => {});
  };

  const buang = (soal: SoalHitung) => {
    const simpanan: IsianSoal | undefined = bacaSemuaIsianSoal()[soal.kode];
    hapusIsianSoal(soal.kode);
    setVersi(nilai => nilai + 1);
    setToast({
      teks: t('latihan.lanjut_dihapus'),
      aksi: { label: t('hasil.simpan.urungkan'), saat: () => {
        if (simpanan) simpanIsianSoal(soal.kode, simpanan.isian, simpanan.jumlahKotak, simpanan.revisi, simpanan.diubahPada);
        setToast(null);
        setVersi(nilai => nilai + 1);
      } },
    });
  };

  const buangKuis = (kuis: SesiKuisTertunda) => {
    hapusSesiKuisTertunda(kuis.paket);
    setVersi(nilai => nilai + 1);
    setToast({
      teks: t('latihan.lanjut_dihapus'),
      aksi: { label: t('hasil.simpan.urungkan'), saat: () => { simpanSesiKuisTertunda(kuis); setToast(null); setVersi(nilai => nilai + 1); } },
    });
  };

  const konteks = () => ({ ringkasan, babSedang, riwayat: riwayatPengguna() });

  const mulai = async (pilihan: PilihanDialog) => {
    if (pilihan.jenis === 'kuis') return mulaiKuis(pilihan);
    setSedangMencari(true);
    try {
      const hasil = await mulaiSoal(pilihan, konteks(), await muatBank().catch(() => null), `${Date.now()}`);
      if (hasil.galat) {
        setDialog(false);
        return setToast({ teks: hasil.galat === 'tidakTerhubung' ? t('latihan.bank_tidak_terhubung') : t('latihan.bank_tidak_ada_cocok') });
      }
      if (hasil.catatan) setToast({ teks: hasil.catatan === 'semuaPernahDilihat' ? t('latihan.dlg_semua_pernah_dilihat') : t('latihan.dlg_belum_ada_yang_salah') });
      if (hasil.soal) bukaSoal(hasil.soal, { batasMenit: pilihan.waktu === 'batas' ? pilihan.batasMenit : null, tanpaPetunjuk: pilihan.bantuan === 'tanpa' });
    } finally {
      setSedangMencari(false);
    }
  };

  const mulaiKuis = (pilihan: PilihanDialog) => {
    const paket = paketKuis(babTerpilih(pilihan, konteks()), pilihan.jumlahKuis);
    setDialog(false);
    if (!paket) return setToast({ teks: t('latihan.dlg_tanpa_kuis') });
    simpanPilihan(KUNCI_MODE_PEMBAHASAN, pilihan.modeKuis === 'ujian' ? 'akhir' : 'langsung');
    window.location.hash = tautanLatihan('kuis', paket);
  };

  const modulKuisSaja = ringkasan.filter(bab => !bab.rekap.adaSoalHitung && bab.rekap.adaKuis).map(bab => bab.modul);

  return (
    <main className="halaman-beranda halaman-latihan ls-halaman">
      <header className="hero-beranda ls-hero" ref={hero}>
        <div className="ls-hero-isi">
          <h1>{t('umum.latihan')}</h1>
          <p className="lead">{kosong ? t('latihan.hero_lead_pemula') : t('latihan.hero_lead')}</p>
          <div className="ls-aksi-hero"><button type="button" className="ls-pil ls-pil-jingga ls-pil-besar" onClick={() => setDialog(true)}>{t('latihan.beri_aku_soal')}</button></div>
        </div>
        <KotakNomorSoal saatBuka={soal => bukaSoal(soal)} muatBank={muatBank} />
      </header>

      <div className="ls-isi">
        {kartuLanjut.length > 0 && (
          <section className="ls-bagian" aria-labelledby="ls-judul-lanjut">
            <div className="ls-kepala">
              <h2 id="ls-judul-lanjut">{t('latihan.lanjutkan_judul')}</h2>
              {terputusHitung.length + terputusKuis.length > KARTU_LANJUT_MAKS && <a href={tautanRiwayatLatihan()}>{t('latihan.lanjut_semua_riwayat')}</a>}
            </div>
            <div className="ls-lanjut" style={{ ['--n' as string]: kartuLanjut.length }}>
              {kartuLanjut.map(kartu => (kartu.jenis === 'kuis'
                ? <KartuLanjutKuis key={`kuis-${kartu.kuis.paket}`} sesi={kartu.kuis} sekarang={waktuSekarang} saatBuang={() => buangKuis(kartu.kuis)} />
                : <KartuLanjut key={kartu.soal.kode} soal={kartu.soal} isian={isian[kartu.soal.kode]!} kolom={kolomLanjutDariSoal(kartu.soal, isian[kartu.soal.kode]!.isian)} sekarang={waktuSekarang} saatLanjut={() => bukaSoal(kartu.soal)} saatBuang={() => buang(kartu.soal)} />))}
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

      {dialog && (
        <DialogBeriSoal ringkasan={ringkasan} babSedang={babSedang} riwayat={riwayatPengguna()}
          saatMulai={pilihan => void mulai(pilihan)} saatTutup={() => setDialog(false)} />
      )}
      {sedangMencari && <p className="ls-mencari" role="status">{t('latihan.dlg_mencari')}</p>}
      {menunggu && kasusSekarang && (
        <KonfirmasiKasusBaru kasus={kasusSekarang} judul="Buka kasus ini?" labelLanjut="Buka" saatBatal={() => setMenunggu(null)}
          saatLanjut={() => { const soal = menunggu; setMenunggu(null); saatKerjakan(soal); void muatBank().then(bank => bank?.urutanNomorSoal(soal.kode)).catch(() => {}); }} />
      )}
      <Toast isi={toast} saatHilang={() => setToast(null)} />
    </main>
  );
}
