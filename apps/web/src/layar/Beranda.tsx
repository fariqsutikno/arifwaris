// Beranda gaya Logivo: hero gelap berisi contoh hitungan hidup (ContohHidup) dengan dua ajakan, lalu satu baris "Lanjutkan"
// (kasus, belajar, soal) dari data perangkat ini, FAQ, pintu ke referensi, dan tautan ke halaman Tentang.
// Semua angka dari penyimpanan lokal; bila kosong, tampil ajakan memulai, bukan angka nol yang menggantung.

import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { hitungSoalDikerjakan } from '../bank/dikerjakanBank';
import { formatAngka } from './belajar/formatJumlah';
import { daftarFaq, daftarPelajaran, daftarSoalHitung } from '../konten/sumber';
import { bacaSemuaIsianSoal, hitungTerisi } from '../isianSoal';
import { judulSoalTampil } from './belajar/judulSoal';
import { namaTingkatSoal } from './latihanSoal/teksTingkat';
import { soalTerputus } from './belajar/statusSoal';
import type { EntriFaq, SoalHitung } from '@waris/content';
import type { Kasus } from '../kasus';
import { bacaAktivitas } from '../preferensi';
import { bacaPelajaranSelesai, bacaProgresLatihan } from '../progres';
import { bacaRiwayat, ringkasKasus, type EntriRiwayat } from '../riwayat';
import { TAUTAN_KALKULATOR, tautanBelajar, tautanFaq, tautanTanyaJawab, tautanGlosarium, tautanLatihan, tautanRujukan } from '../rute';
import { Ikon } from '../ui/Ikon';
import { pisahKataAkhir, useCahayaIkutKursor } from '../ui/sorotan';
import type { Sesi } from '@waris/data';
import { BlokMateri } from './malas';
import { ContohHidup } from './beranda/ContohHidup';
import { JalurPelajaran, PeragaKasus, PohonContoh, TabelKosong } from './beranda/Peraga';
import { KartuStreak, SapaHP } from './beranda/SapaHP';
import { angka, NAMA_APLIKASI, panah, t } from '../terjemah';
import { VERSI_APLIKASI } from '../versi';
import { hapusDataPerangkat, modeUji } from '../modeUji';

const JUMLAH_TANYA = 3;
interface PropsBeranda {
  kasusTerakhir: Kasus | null;
  saatKeHitung: () => void;
  saatCoba: (kasus: Kasus) => void;
  /** Membuka soal terputus lewat panel "Lanjutkan soal". */
  saatKerjakanSoal?: ((soal: SoalHitung) => void) | undefined;
  sesi?: Sesi | null;
  /** Ada hanya bila akun tersedia (env Supabase terisi). */
  saatMasuk?: (() => void) | undefined;
}

export function Beranda({ kasusTerakhir, saatKeHitung, saatCoba, saatKerjakanSoal, sesi = null, saatMasuk }: PropsBeranda) {
  const selesai = bacaPelajaranSelesai();
  const jumlahSelesai = daftarPelajaran().filter(pelajaran => selesai.has(pelajaran.slug)).length;
  const berikutnya = daftarPelajaran().find(pelajaran => !selesai.has(pelajaran.slug));
  const soalSelesai = hitungSoalDikerjakan(bacaProgresLatihan('hitung'));
  const isianSoal = bacaSemuaIsianSoal();
  const soalTerputusTerbaru = soalTerputus(daftarSoalHitung(), bacaProgresLatihan('hitung'), isianSoal)[0];
  const kuisTerakhir = bacaAktivitas().find(aktivitas => aktivitas.jenis === 'kuis');
  // Tanpa kasus yang sedang dimuat (misal sesudah reset), tetap tunjukkan entri riwayat terbaru,
  // supaya Beranda tidak bilang "belum ada" sementara Riwayat berisi.
  const entri = kasusTerakhir ? null : entriTerbaru();
  const terakhir = kasusTerakhir ? ringkasKasus(kasusTerakhir) : entri;
  const kasusKartu = kasusTerakhir ?? entri?.kasus;
  const adaKegiatanBelajar = jumlahSelesai > 0 || soalSelesai > 0 || !!terakhir;
  // Penanda halaman: latar sage, bingkai krem, nav menyatu dengan hero (CSS body.layar-beranda).
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);
  const [judulAwal, kataTekanan] = pisahKataAkhir(t('beranda.waris_itu_gampang_asal_tahu_urutannya'));
  const hero = useRef<HTMLElement>(null);
  useCahayaIkutKursor(hero);
  const totalPelajaran = daftarPelajaran().length;
  const isianTerputus = soalTerputusTerbaru && isianSoal[soalTerputusTerbaru.kode]!;
  const belumApaApa = !adaKegiatanBelajar && !isianTerputus && !kuisTerakhir;
  const faq = daftarFaq().slice(0, JUMLAH_TANYA);

  // Tiga kartu "Lanjutkan"; tiap kartu memilih sendiri antara versi pengguna baru dan versi yang kembali.
  const kartuKasus: KartuLanjutan = {
    ...(terakhir
      ? { judul: terakhir.judul, keterangan: t('beranda.kasus_terakhir_keterangan', { keterangan: terakhir.keterangan }), aksi: t('beranda.lanjutkan_kasus') }
      : { judul: t('beranda.punya_kasus_sendiri'), keterangan: t('beranda.isi_keluarga_dan_hartanya'), aksi: t('beranda.mulai_hitung') }),
    tautan: TAUTAN_KALKULATOR, saatKlik: saatKeHitung,
    peraga: kasusKartu ? <PeragaKasus kasus={kasusKartu} lengkap={terakhir?.lengkap ?? false} /> : <PohonContoh />,
  };
  const kartuBelajar: KartuLanjutan = {
    ...(!berikutnya ? { judul: t('beranda.semua_pelajaran_sudah_selesai'), keterangan: t('hitung.selesai_total_pelajaran', { selesai: jumlahSelesai, total: totalPelajaran }), aksi: t('beranda.lihat_materi') }
      : jumlahSelesai === 0 ? { judul: t('beranda.belajar_dari_awal'), keterangan: t('beranda.pelajaran_pertama_judul', { judul: berikutnya.judul }), aksi: t('beranda.mulai_belajar') }
      : { judul: berikutnya.judul, keterangan: t('beranda.pelajaran_berikutnya_progres', { selesai: angka(String(jumlahSelesai)), total: angka(String(totalPelajaran)) }), aksi: t('beranda.lanjutkan_belajar') }),
    tautan: tautanBelajar(berikutnya?.slug),
    peraga: berikutnya && <JalurPelajaran berikutnya={berikutnya.slug} selesai={selesai} />,
  };
  // Soal yang belum dikerjakan hanya boleh tampil sebagai kode dan tingkat (susunan dan topiknya rahasia).
  const kartuSoal: KartuLanjutan = soalTerputusTerbaru && isianTerputus && saatKerjakanSoal ? {
    judul: judulSoalTampil(soalTerputusTerbaru, false),
    keterangan: t('beranda.tingkat_terisi', { tingkat: namaTingkatSoal(soalTerputusTerbaru.tingkat), terisi: angka(String(hitungTerisi(isianTerputus.isian))), total: angka(String(isianTerputus.jumlahKotak)) }),
    aksi: t('beranda.lanjutkan_soal'), saatKlik: () => saatKerjakanSoal(soalTerputusTerbaru),
    peraga: <TabelKosong terisi={hitungTerisi(isianTerputus.isian)} total={isianTerputus.jumlahKotak} />,
  } : soalSelesai > 0 || kuisTerakhir ? {
    judul: t('hitung.jumlah_soal_hitung_dikerjakan', { jumlah: angka(formatAngka(soalSelesai)) }),
    keterangan: kuisTerakhir ? t('hitung.kuis_terakhir_judul_skor_skor', { judul: kuisTerakhir.judul, skor: kuisTerakhir.hasil ?? '' }) : t('beranda.belum_ada_kuis_yang_dikerjakan'),
    aksi: t('beranda.lanjutkan_latihan'), tautan: tautanLatihan(), peraga: <TabelKosong />,
  } : { judul: t('beranda.coba_satu_soal'), keterangan: t('beranda.kami_pilihkan_untuk_pemula'), aksi: t('latihan.beri_aku_soal'), tautan: tautanLatihan(), peraga: <TabelKosong /> };

  return (
    <main className="halaman-beranda br-halaman">
      <header className="hero-beranda" ref={hero}>
        <div className="sapa-beranda">
          <h1>{judulAwal} <span className="tekanan">{kataTekanan}</span></h1>
          <p className="lead">{t('beranda.hitung_pembagian_warisan_menurut_madzhab_syafi')}</p>
          <div className="aksi-hero">
            <a className="pil-hero pil-terang" href={TAUTAN_KALKULATOR} onClick={saatKeHitung}><Ikon nama="hitung" ukuran={18} />{t('beranda.coba_di_ariflab')}</a>
            <a className="tautan-lanjut" href={berikutnya ? tautanBelajar(berikutnya.slug) : tautanBelajar()}>{jumlahSelesai === 0 ? t('beranda.mulai_belajar') : t('beranda.lanjut_belajar')}<span className="panah-kecil" aria-hidden="true">{panah()}</span></a>
          </div>
        </div>
        <SapaHP sesi={sesi} tawarkanNama={adaKegiatanBelajar} />
        <h2 className="judul-contoh-hp">{t('beranda.contoh_judul')}</h2>
        <ContohHidup saatCoba={saatCoba} />
      </header>

      <div className="tata-beranda">
        <section className="br-bagian" aria-labelledby="judul-lanjutkan">
          <h2 id="judul-lanjutkan" className="judul-bagian">{belumApaApa ? t('beranda.mulai_dari_mana') : t('beranda.lanjutkan')}</h2>
          <div className="br-lanjut">{[kartuKasus, kartuBelajar, kartuSoal].map(kartu => <Kartu key={kartu.aksi} {...kartu} />)}</div>
        </section>
        <KartuStreak sesi={sesi} saatMasuk={saatMasuk} adaKegiatanBelajar={adaKegiatanBelajar} />
        {faq.length > 0 && (
          <section className="br-bagian" aria-labelledby="judul-tanya">
            <div className="br-kepala">
              <h2 id="judul-tanya" className="judul-bagian">{t('beranda.sering_ditanyakan')}</h2>
              <a className="tautan-cari" href={tautanFaq()}>{t('hitung.semua_pertanyaan')}</a>
            </div>
            <div className="br-lembar">
              {faq.map(entri => <TanyaLipat key={entri.id} entri={entri} kasusSekarang={kasusTerakhir} saatCoba={saatCoba} />)}
            </div>
          </section>
        )}
        <nav className="cari-tahu" aria-labelledby="judul-cari">
          <p id="judul-cari" className="label-langkah">{t('beranda.cari_tahu')}</p>
          <a className="tautan-cari" href={tautanGlosarium()}><Ikon nama="glosarium" ukuran={20} />{t('umum.glosarium')}</a>
          <a className="tautan-cari" href={tautanRujukan()}><Ikon nama="rujukan" ukuran={20} />{t('umum.rujukan')}</a>
          <a className="tautan-cari" href={tautanTanyaJawab()}><Ikon nama="tanya" ukuran={20} />{t('umum.tanya_jawab')}</a>
        </nav>
      </div>

      <footer className="br-tentang">
        <p>{t('beranda.tentang_ringkas')}</p>
        <p className="versi-aplikasi">v{VERSI_APLIKASI}{modeUji() && <> · <button type="button" className="tautan-aksi" onClick={hapusDataPerangkat}>{t('beranda.hapus_data_perangkat')}</button></>}</p>
      </footer>
    </main>
  );
}

/** Pertanyaan dijawab di tempat. Isinya baru dimuat saat dibuka supaya unduhan pertama Beranda tetap kecil. */
function TanyaLipat({ entri, kasusSekarang, saatCoba }: { entri: EntriFaq; kasusSekarang: Kasus | null; saatCoba: (kasus: Kasus) => void }) {
  const [pernahDibuka, setPernahDibuka] = useState(false);
  return (
    <details className="br-tanya" onToggle={peristiwa => { if (peristiwa.currentTarget.open) setPernahDibuka(true); }}>
      <summary className="br-baris"><span className="br-isi"><b>{entri.pertanyaan}</b></span><Ikon nama="kanan" ukuran={18} /></summary>
      {pernahDibuka && (
        <div className="isi-materi br-jawaban">
          <Suspense fallback={null}>{entri.jawaban.map((blok, urutan) => <BlokMateri key={urutan} blok={blok} kasusSekarang={kasusSekarang} saatCoba={saatCoba} />)}</Suspense>
        </div>
      )}
    </details>
  );
}

interface KartuLanjutan { judul: string; keterangan: string; aksi: string; tautan?: string; saatKlik?: () => void; peraga?: ReactNode }

// Isi kartu hanya <span>: kartu bisa berupa <button>.
function Kartu({ judul, keterangan, aksi, tautan, saatKlik, peraga }: KartuLanjutan) {
  const isi = <>{peraga}<span className="br-teks"><b>{judul}</b><small>{keterangan}</small><span className="br-aksi">{aksi} <span aria-hidden="true">{panah()}</span></span></span></>;
  return tautan
    ? <a className="br-kartu" href={tautan} onClick={saatKlik}>{isi}</a>
    : <button type="button" className="br-kartu" onClick={saatKlik}>{isi}</button>;
}

const entriTerbaru = () => bacaRiwayat().reduce<EntriRiwayat | null>(
  (terbaru, entri) => (!terbaru || entri.waktu > terbaru.waktu ? entri : terbaru), null);
