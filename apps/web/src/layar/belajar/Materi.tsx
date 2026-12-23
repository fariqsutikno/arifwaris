// Satu pelajaran, tata letak e-learning: sidebar (progres + daftar modul & pelajaran) di kiri, isi di kanan.
// Di HP sidebar jadi laci dari kanan, dibuka lewat tombol yang menempel di tepi layar.
// Isi = blok Markdown terbatas dari packages/content: teks, tabel, video YouTube, contoh kasus dihitung engine,
// dan kuis cek pemahaman. Pelajaran selesai saat pembaca menekan "Berikutnya" di bawah isi, atau "Selesai" di pelajaran terakhir
// (keputusan pemilik 2026-12-23); menggulir, sidebar, dan "Sebelumnya" tidak menandai. Navigasi bawah: Sebelumnya · Beranda belajar · Berikutnya.

import { useEffect, useMemo, useRef, useState } from 'react';
import { nomorBagian, type Blok, type ContohKasus, type Pelajaran, type Potongan } from '@waris/content';
import { bacaKasusMateri } from '../../konten/materiSementara';
import { cariPelajaran, daftarModul, daftarPelajaran, daftarSoalKuis } from '../../konten/sumber';
import { TabelFaraidh } from '../../hasil/TabelFaraidh';
import { Pohon } from '../../hasil/Pohon';
import { PratinjauPohon } from '../../hasil/PratinjauPohon';
import { PenyediaSorot } from '../../hasil/sorot';
import { ringkas } from '../../hasil/ringkasan';
import { TabelKemungkinan, TabelPerHarta, TabelSkenarioGharqa } from '../../hasil/Ditahan';
import { TabelMunasakhatKitab } from '../../hasil/Munasakhat';
import { rantaiMunasakhat } from '../../hasil/munasakhat';
import { lengkapiPenerimaMunasakhat } from '../../hasil/penerimaMunasakhat';
import { jalankan, type HasilOk, kasusDariSoal } from '@waris/latihan';
import type { Kasus } from '../../kasus';
import { catatAktivitas } from '../../preferensi';
import { bacaPelajaranSelesai, tandaiPelajaranSelesai } from '../../progres';
import { tautanBelajar, tautanContoh } from '../../rute';
import { KartuSoalKuis } from './KartuSoalKuis';
import { angka, panah, panahMundur, t } from '../../terjemah';
import { JudulBagianKonteks, Sebaris } from './Sebaris';
import { TombolBukaKasus } from './TombolBukaKasus';
import { Bagikan } from '../../ui/Bagikan';
import { Ikon } from '../../ui/Ikon';
import { Laci } from '../../ui/Laci';
import { ambilBagian, BilahBaca, idBagian, nomorTampil, RailIsi, useBacaan } from './DaftarIsi';
import { Alur, Ayat, Bandingan, CaraBerpikir, Dasar, Ingat, Lipat, Matriks, Peta, Tebak } from './blok/BlokIsi';
import { labelKunci } from './blok/hitungContoh';
import { namaMadzhab } from '../DialogMadzhab';
import { Peraga } from './blok/Peraga';
import { Simulasi } from './blok/Simulasi';
import { pelajaranPratinjau } from './pratinjauMateri';
import { TombolKembali } from '../../ui/TombolKembali';

export function Materi({ slug }: { slug: string }) {
  const pelajaran = cariPelajaran(slug) ?? pelajaranPratinjau(slug);
  const banner = useRef<HTMLElement>(null);
  const artikel = useRef<HTMLElement>(null);
  const bagian = useMemo(() => pelajaran ? ambilBagian(pelajaran.blok) : [], [pelajaran]);
  const posisi = useBacaan(bagian, artikel, banner);
  // Dinaikkan saat pelajaran ditandai selesai supaya progres di sidebar langsung ikut berubah.
  const [, setVersiProgres] = useState(0);

  // Latar krem dan nav menyatu dengan hero, sama dengan Beranda dan Belajar (CSS body.layar-beranda).
  // Hanya bila pelajarannya ada: halaman "tidak ditemukan" tidak punya banner gelap, nav putihnya akan tak terbaca di latar krem.
  const ada = pelajaran !== undefined;
  useEffect(() => {
    if (!ada) return;
    document.body.classList.add('layar-beranda');
    return () => document.body.classList.remove('layar-beranda');
  }, [ada]);

  useEffect(() => {
    if (!pelajaran) return;
    catatAktivitas({ jenis: 'pelajaran', kode: pelajaran.slug, judul: pelajaran.judul, waktu: Date.now() });
  }, [pelajaran]);

  if (!pelajaran) {
    return <main className="halaman tumpuk"><a href={tautanBelajar()}>{panahMundur()} {t('umum.belajar')}</a><p role="alert">{t('belajar.pelajaran_ini_tidak_ditemukan')}</p></main>;
  }
  const indeks = daftarPelajaran().indexOf(pelajaran);
  // Prasyarat hanya saran, bukan gerbang; yang belum ditandai selesai disebut supaya pelajar tahu urutannya (BLJ-006).
  const prasyaratBelum = (pelajaran.prasyarat ?? []).filter(slugLain => !bacaPelajaranSelesai().has(slugLain) && cariPelajaran(slugLain));
  const sebelumnya = daftarPelajaran()[indeks - 1];
  const berikutnya = daftarPelajaran()[indeks + 1];
  const modul = daftarModul().find(modulIni => modulIni.nomor === pelajaran.modul);
  // Nomor bagian (2, 2b) dari satu fungsi yang sama dengan pemeriksa materi; jadi jangkar dan label judul.
  const nomorJudul = new Map(nomorBagian(pelajaran.blok).map(bagian => [bagian.indeksBlok, bagian.nomor]));
  const tandaiSelesai = () => { tandaiPelajaranSelesai(pelajaran.slug); setVersiProgres(versi => versi + 1); };
  const nomorSoal = nomorUrutSoal(pelajaran.blok);
  const judulTabel = judulTiapTabel(pelajaran.blok);
  const judulBagian = new Map(nomorBagian(pelajaran.blok).map(bagian => [bagian.nomor, bagian.judul.map(potongan => ('teks' in potongan ? potongan.teks ?? '' : '')).join('')]));

  return (
    <JudulBagianKonteks.Provider value={judulBagian}>
    <div className="halaman-beranda halaman-materi">
      <header className="hero-materi" ref={banner}>
        <div className="baris-hero-materi">
          <TombolKembali href={tautanBelajar()} />
          <Bagikan judul={pelajaran.judul} tautan={window.location.hash} />
        </div>
        <p className="label-langkah">{t('belajar.modul_nomor_judul_pelajaran_indeks_dari', { nomor: pelajaran.modul, judul: modul?.judul ?? '', indeks: indeks + 1, total: daftarPelajaran().length })}</p>
        <h1>{pelajaran.judul}</h1>
        <p className="lead">{pelajaran.tujuan}</p>
        {prasyaratBelum.length > 0 && (
          <p className="meta-materi">{t('belajar.sebaiknya_dibaca_dulu')} <Sebaris isi={prasyaratBelum.map((slugLain): Potongan => ({ jenis: 'tautanPelajaran', slug: slugLain }))} /></p>
        )}
        {pelajaran.durasi && <p className="meta-materi"><Ikon nama="jam" ukuran={16} />{t('belajar.durasi_menit', { menit: angka(String(pelajaran.durasi)) })}</p>}
      </header>
      <div className="tata-materi">
      <BilahBaca judul={pelajaran.judul} bagian={bagian} posisi={posisi} />
      <SidebarMateri key={pelajaran.slug} aktif={pelajaran} />
      <main className="konten-materi tumpuk">
        <article className="isi-materi" ref={artikel}>
          {/* key memuat slug: tanpa itu centangan simulasi dan jawaban tebak terbawa ke pelajaran berikutnya */}
          {pelajaran.blok.map((blok, urutan) => <BlokMateri key={`${pelajaran.slug}-${urutan}`} blok={blok} contoh={{ slug, indeks: urutan }} nomor={nomorJudul.get(urutan)} soal={nomorSoal.get(urutan)} judulTabel={judulTabel.get(urutan)} />)}
          {/* Di akhir, bukan sebelum kalimat pertama: lima tautan pelajaran lain tidak mendorong isi ke bawah lipatan (BLJ-016). */}
          {pelajaran.singgung && pelajaran.singgung.length > 0 && (
            <p className="singgung">{t('belajar.terkait')} <Sebaris isi={pelajaran.singgung.map((slugLain): Potongan => ({ jenis: 'tautanPelajaran', slug: slugLain }))} /></p>
          )}
        </article>
        <nav className="navigasi-materi" aria-label={t('belajar.navigasi_pelajaran')}>
          <TautanNavigasi tujuan={sebelumnya} label={`${panahMundur()} ${t('belajar.sebelumnya')}`} />
          <a className="tautan-aksi" href={tautanBelajar()}><Ikon nama="rumah" /> {t('belajar.beranda_belajar')}</a>
          {berikutnya
            ? <TautanNavigasi tujuan={berikutnya} label={`${t('belajar.berikutnya')} ${panah()}`} utama saatKlik={tandaiSelesai} />
            : <button type="button" className="aw-btn aw-btn-secondary berikutnya" onClick={tandaiSelesai}>{t('belajar.tombol_selesai')}</button>}
        </nav>
        {bacaPelajaranSelesai().has(pelajaran.slug) && <p className="kecil redup"><Ikon nama="benar" ukuran={15} /> {t('belajar.sudah_ditandai_selesai')}</p>}
      </main>
      <RailIsi bagian={bagian} aktif={posisi.aktif} />
      </div>
    </div>
    </JudulBagianKonteks.Provider>
  );
}

function TautanNavigasi({ tujuan, label, utama, saatKlik }: { tujuan: Pelajaran | undefined; label: string; utama?: boolean; saatKlik?: () => void }) {
  if (!tujuan) return null;
  return <a className={utama ? 'aw-btn aw-btn-secondary berikutnya' : 'aw-btn aw-btn-secondary'} href={tautanBelajar(tujuan.slug)} title={tujuan.judul} onClick={saatKlik}>{label}</a>;
}

/** Sidebar: progres keseluruhan dan daftar modul; di HP jadi laci (dipasang ulang tiap pindah pelajaran, jadi tertutup lagi). */
function SidebarMateri({ aktif }: { aktif: Pelajaran }) {
  const selesai = bacaPelajaranSelesai();
  const jumlahSelesai = daftarPelajaran().filter(pelajaran => selesai.has(pelajaran.slug)).length;
  const persen = Math.round((jumlahSelesai / daftarPelajaran().length) * 100);
  return (
    <Laci id="daftar-materi" label={t('belajar.daftar_materi')}
      ringkasan={<>{t('belajar.modul_nomor', { nomor: aktif.modul })} · {angka(`${daftarPelajaran().indexOf(aktif) + 1}/${daftarPelajaran().length}`)}<span className="bar-progres" aria-hidden="true"><span style={{ width: `${persen}%` }} /></span></>}
      judul={<>
      <span className="label-langkah">{t('belajar.progres_belajar')}</span>
      <span className="angka-progres">{t('hitung.selesai_total_pelajaran', { selesai: jumlahSelesai, total: daftarPelajaran().length })} · {angka(`${persen}%`)}</span>
      <span className="bar-progres" aria-hidden="true"><span style={{ width: `${persen}%` }} /></span>
    </>}>
        {daftarModul().map(modul => {
          const daftar = daftarPelajaran().filter(pelajaran => pelajaran.modul === modul.nomor);
          if (daftar.length === 0) return <p key={modul.nomor} className="modul-sidebar modul-menyusul judul-modul-sidebar">{angka(String(modul.nomor))}. {modul.judul} · {t('belajar.menyusul')}</p>;
          const beres = daftar.filter(pelajaran => selesai.has(pelajaran.slug)).length;
          // Hanya modul yang sedang dibaca yang terbuka; sisanya ringkas supaya daftar tidak panjang.
          return (
            <details key={modul.nomor} className="modul-sidebar" open={modul.nomor === aktif.modul}>
              <summary className="judul-modul-sidebar"><span>{angka(String(modul.nomor))}. {modul.judul}</span><small>{angka(`${beres}/${daftar.length}`)}</small></summary>
              <ol className="daftar-polos">
                {daftar.map(pelajaran => (
                  <li key={pelajaran.slug}>
                    <a href={tautanBelajar(pelajaran.slug)} aria-current={pelajaran === aktif ? 'page' : undefined}
                      className={selesai.has(pelajaran.slug) ? 'pelajaran-sidebar selesai' : 'pelajaran-sidebar'}>
                      <span className="tanda-pelajaran" aria-label={selesai.has(pelajaran.slug) ? t('belajar.selesai') : undefined}>{selesai.has(pelajaran.slug) ? <Ikon nama="benar" ukuran={14} /> : null}</span>
                      {pelajaran.judul}
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          );
        })}
    </Laci>
  );
}

/** Soal sebaris diberi nomor "Soal n dari total" di seluruh pelajaran. */
/** Tiap tabel dinamai judul terdekat di atasnya (data materi tak punya judul per tabel). */
function judulTiapTabel(daftarBlok: Blok[]): Map<number, Potongan[]> {
  const hasil = new Map<number, Potongan[]>();
  let judul: Potongan[] | undefined;
  daftarBlok.forEach((blok, indeks) => {
    if (blok.jenis === 'judul') judul = blok.isi;
    else if (blok.jenis === 'tabel' && judul) hasil.set(indeks, judul);
  });
  return hasil;
}

function nomorUrutSoal(daftarBlok: Blok[]): Map<number, { nomor: number; total: number }> {
  const indeksSoal = daftarBlok.flatMap((blok, indeks) => (blok.jenis === 'soal' ? [indeks] : []));
  return new Map(indeksSoal.map((indeks, urutan) => [indeks, { nomor: urutan + 1, total: indeksSoal.length }]));
}

interface PropsBlok {
  blok: Blok;
  /** Letak blok di pelajaran; ada = blok kasus menautkan ke contoh jadi di Lab. Blok dalam lipat tidak punya indeks sendiri. */
  contoh?: { slug: string; indeks: number } | undefined;
  /** FAQ dan Tanya Jawab (bukan pelajaran) membuka kasusnya langsung di Hitung; bila kasus lain ada, minta konfirmasi dulu. */
  kasusSekarang?: Kasus | null | undefined;
  saatCoba?: ((kasus: Kasus) => void) | undefined;
  /** Nomor bagian untuk blok judul (2, 2b). */
  nomor?: string | undefined;
  soal?: { nomor: number; total: number } | undefined;
  /** Judul bagian di atas tabel: dibacakan sebagai <caption> (T288). */
  judulTabel?: Potongan[] | undefined;
}

export function BlokMateri({ blok, contoh, kasusSekarang, saatCoba, nomor, soal, judulTabel }: PropsBlok) {
  switch (blok.jenis) {
    case 'judul':
      if (!nomor) return blok.tingkat === 2 ? <h2><Sebaris isi={blok.isi} /></h2> : <h3><Sebaris isi={blok.isi} /></h3>;
      return blok.tingkat === 2
        ? <h2 id={idBagian(nomor)} data-nomor={angka(nomorTampil(nomor))}><Sebaris isi={blok.isi} /></h2>
        : <h3 id={idBagian(nomor)}><span className="sub-nomor">{angka(nomor)}</span><span><Sebaris isi={blok.isi} /></span></h3>;
    case 'paragraf': return <p><Sebaris isi={blok.isi} /></p>;
    case 'catatan': return <aside className="catatan-materi"><Sebaris isi={blok.isi} /></aside>;
    case 'daftar': {
      const Daftar = blok.berurut ? 'ol' : 'ul';
      return <Daftar>{blok.butir.map((butir, urutan) => <li key={urutan}><Sebaris isi={butir} /></li>)}</Daftar>;
    }
    case 'tabel':
      return (
        <div className="wadah-tabel-materi">
          <table className="tabel-materi">
            {judulTabel && <caption className="hanya-pembaca"><Sebaris isi={judulTabel} /></caption>}
            <thead><tr>{blok.kepala.map((sel, urutan) => <th key={urutan} scope="col"><Sebaris isi={sel} /></th>)}</tr></thead>
            <tbody>{blok.baris.map((baris, urutan) => <tr key={urutan}>{baris.map((sel, kolom) => (kolom === 0 ? <th key={kolom} scope="row"><Sebaris isi={sel} /></th> : <td key={kolom}><Sebaris isi={sel} /></td>))}</tr>)}</tbody>
          </table>
        </div>
      );
    case 'kasus': return <ContohDihitung blok={blok} contoh={contoh} kasusSekarang={kasusSekarang} saatCoba={saatCoba} />;
    case 'kasusBerkas': return (
      <section className="contoh-materi">
        {blok.judul && <h3>{blok.judul}</h3>}
        {blok.cerita && <p><Sebaris isi={blok.cerita} /></p>}
        <AngkaContohBerkas berkas={blok.berkas} />
        {contoh && <a className="tautan-aksi" href={tautanContoh(contoh.slug, contoh.indeks)}>{t('belajar.lihat_langkah_lengkapnya_di_lab')}</a>}
      </section>
    );
    case 'videoMenyusul': return null;
    case 'alur': return <Alur blok={blok} />;
    case 'caraBerpikir': return <CaraBerpikir blok={blok} />;
    case 'peraga': return <Peraga blok={blok} />;
    case 'bandingan': return <Bandingan blok={blok} />;
    case 'simulasi': return <Simulasi blok={blok} />;
    case 'peta': return <Peta blok={blok} />;
    case 'ingat': return <Ingat blok={blok} />;
    case 'dasar': return <Dasar blok={blok} />;
    case 'tebak': return <Tebak blok={blok} />;
    case 'ayat': return <Ayat blok={blok} />;
    case 'lipat': return <Lipat blok={blok}>{blok.blok.map((isi, urutan) => <BlokMateri key={urutan} blok={isi} />)}</Lipat>;
    case 'matriks': return <Matriks blok={blok} />;
    case 'soal': return <KartuSoalKuis simpanJawaban soal={blok.soal} label={t('umum.soal_nomor_dari_total', { nomor: soal?.nomor ?? 1, total: soal?.total ?? 1 })} />;
    case 'video': return (
      <figure className="video-materi">
        <iframe src={`https://www.youtube-nocookie.com/embed/${blok.idYoutube}`} title={blok.judul} loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        <figcaption className="keterangan">{blok.judul}</figcaption>
      </figure>
    );
    case 'kuis': return (
      <div className="tumpuk-rapat">
        {blok.daftarKode.map(kode => daftarSoalKuis().find(soal => soal.kode === kode)).filter(soal => soal !== undefined)
          .map((soal, urutan, semua) => <KartuSoalKuis simpanJawaban key={soal.kode} soal={soal} label={t('umum.soal_nomor_dari_total', { nomor: urutan + 1, total: semua.length })} />)}
      </div>
    );
  }
}

/**
 * Angka hasil contoh berkas ditulis di halaman (BLJ-028); dihitung engine, jadi tak bisa menyimpang dari Lab. Bentuk tabel sama dengan layar
 * Hasil (T101c, KB 12.3, 13.0, 13d.2): munasakhat = tabel mas'alah tiap mayit + jami'ah; taqdir = bagian pasti + ditahan;
 * gharqa = satu tabel per harta, atau per kemungkinan urutan bila ditahan.
 */
function AngkaContohBerkas({ berkas }: { berkas: string }) {
  const kasus = useMemo(() => { try { return bacaKasusMateri(berkas); } catch { return undefined; } }, [berkas]);
  const tampil = useMemo(() => (kasus ? jalankan(kasus) : undefined), [kasus]);
  const ringkasan = useMemo(() => {
    if (!kasus || !tampil) return undefined;
    try { return ringkas(kasus, tampil); } catch { return undefined; }
  }, [kasus, tampil]);
  if (!kasus || !tampil || !ringkasan) return null;
  const umum = { graf: kasus.graf, ringkasan, sembunyiNominal: false, saatPilih: () => {} };
  const tabel = tampil.jenis === 'biasa' && tampil.hasil.status === 'OK'
    ? <TabelFaraidh sedangMenebak={false} hasil={tampil.hasil as HasilOk} ringkasan={ringkasan} sembunyiNominal={false} saatPilih={() => {}} ringkasKolomPerOrang />
    : tampil.jenis === 'munasakhat' && tampil.hasil.status === 'OK'
      ? <TabelMunasakhatKitab {...umum} ringkasan={lengkapiPenerimaMunasakhat(ringkasan, kasus.graf, tampil.hasil)}
        rantai={rantaiMunasakhat(tampil.hasil, ringkasan.tirkah.bersih, kasus.satuanPembulatan)} nominal={tampil.hasil.nominal} />
      : ringkasan.taqdir ? <TabelKemungkinan {...umum} />
        : ringkasan.gharqa?.skenario ? <TabelSkenarioGharqa {...umum} />
          : ringkasan.gharqa ? <TabelPerHarta {...umum} daftarHarta={ringkasan.gharqa.harta} /> : null;
  // [R13-19] tata kerja tilad-tharif [HNB] baru bersumber Lahim (sekunder); tabelnya menyebut itu.
  const bersumberSekunder = kasus.madzhab === 'hanbali' && ringkasan.gharqa !== undefined;
  return tabel && <>
    {bersumberSekunder && <p className="catatan-madzhab">{t('hitung.madzhab_sumber_sekunder', { nama: namaMadzhab('hanbali') })}</p>}
    <div className="wadah-tabel">{tabel}</div>
  </>;
}

const TINGGI_POHON_CONTOH = 220;

function ContohDihitung({ blok, contoh, kasusSekarang, saatCoba }: { blok: Extract<Blok, { jenis: 'kasus' }> } & Pick<PropsBlok, 'contoh' | 'kasusSekarang' | 'saatCoba'>) {
  const isiKasus: ContohKasus = blok.kasus;
  const kasus = useMemo(() => kasusDariSoal(isiKasus), [isiKasus]);
  const tampil = useMemo(() => jalankan(kasus), [kasus]);
  const bisaDihitung = tampil.jenis === 'biasa' && tampil.hasil.status === 'OK';
  const ringkasan = useMemo(() => (bisaDihitung ? ringkas(kasus, tampil) : null), [bisaDihitung, kasus, tampil]);
  if (!ringkasan || tampil.jenis !== 'biasa') {
    return <p className="kartu kartu-galat" role="alert">{t('belajar.contoh_ini_tidak_bisa_dihitung_laporkan')}</p>;
  }
  return (
    <figure className="contoh-kasus">
      <figcaption className="label-langkah">{blok.judul ?? t('belajar.dihitung_otomatis')}</figcaption>
      {blok.cerita && <p className="cerita-kasus"><Sebaris isi={blok.cerita} /></p>}
      {/* Pohon hanya-baca (BLJ-036): peraga silsilah di tempat; tabel di bawahnya tetap sumber angka, jadi pohon disembunyikan dari pembaca layar. */}
      <div className="pohon-contoh-materi" aria-hidden="true">
        <PratinjauPohon tinggiMaks={TINGGI_POHON_CONTOH}>
          <PenyediaSorot>
            <Pohon graf={kasus.graf} ringkasan={ringkasan} urutanWafat={[]} bentuk="sederhana" sedangMenebak={false} sembunyiNominal saatPilih={() => {}} />
          </PenyediaSorot>
        </PratinjauPohon>
      </div>
      <div className="wadah-tabel">
        <TabelFaraidh sedangMenebak={false} hasil={tampil.hasil as HasilOk} ringkasan={ringkasan} sembunyiNominal={false} saatPilih={() => {}} ringkasKolomPerOrang />
      </div>
      {blok.keterangan && (
        <ul className="keterangan-kasus">
          {Object.entries(blok.keterangan).map(([kunci, isi]) => <li key={kunci}><b>{labelKunci(kunci)}</b> <Sebaris isi={isi} /></li>)}
        </ul>
      )}
      {contoh
        ? <a className="tautan-aksi" href={tautanContoh(contoh.slug, contoh.indeks)}>{t('belajar.lihat_langkah_lengkapnya_di_lab')}</a>
        : saatCoba && <TombolBukaKasus kasusSekarang={kasusSekarang ?? null} saatBuka={() => saatCoba(kasus)}>{t('belajar.buka_di_hitung')}</TombolBukaKasus>}
    </figure>
  );
}
