// Beranda Belajar: satu aksi utama (lanjutkan pelajaran), lalu 15 modul dalam empat tahap (modul yang sedang dikerjakan
// terbuka), ajakan mencoba soal, dan pintu cari tahu. Jejak terakhir dan reset progres paling bawah, ringkas.

import { daftarCheatsheet, daftarModul, daftarPelajaran } from '../../konten/sumber';
import { hitungSoalDikerjakan } from '../../bank/dikerjakanBank';
import { useEffect, useRef, useState } from 'react';
import { JUMLAH_MODUL, type Modul } from '@waris/content';
import { bacaAktivitas, hapusAktivitas, type Aktivitas } from '../../preferensi';
import { bacaPelajaranSelesai, bacaProgresLatihan, bacaSkorPaket, resetProgresBelajar } from '../../progres';
import { DialogKonfirmasi } from '../../ui/Dialog';
import { waktuRelatif } from '../../riwayat';
import { tautanBelajar, tautanFaq, tautanGlosarium, tautanLatihan, tautanRujukan, tautanTanyaJawab } from '../../rute';
import { angka, bahasaArab, panah, t } from '../../terjemah';
import { Ikon, type NamaIkon } from '../../ui/Ikon';
import { pisahKataAkhir, useCahayaIkutKursor } from '../../ui/sorotan';

const TAHAP = [
  { judul: t('belajar.tahap_dasar'), ringkas: t('belajar.tahap_dasar_ringkas'), modul: [1, 2] },
  { judul: t('belajar.tahap_berapa'), ringkas: t('belajar.tahap_berapa_ringkas'), modul: [3, 4, 5] },
  { judul: t('belajar.tahap_hitung'), ringkas: t('belajar.tahap_hitung_ringkas'), modul: [6, 7, 8] },
  { judul: t('belajar.tahap_khusus'), ringkas: t('belajar.tahap_khusus_ringkas'), modul: [9, 10, 11, 12, 13, 14, 15] },
];
const adaMateri = (nomor: number) => daftarPelajaran().some(pelajaran => pelajaran.modul === nomor);
const modulTersedia = daftarModul().filter(modul => adaMateri(modul.nomor));
const modulMenyusul = daftarModul().filter(modul => !adaMateri(modul.nomor));

export function Belajar() {
  // Angka dibaca ulang dari penyimpanan setiap kali ada yang dihapus/di-reset.
  const [, setVersi] = useState(0);
  const [akanDihapus, setAkanDihapus] = useState<Aktivitas | 'semua' | 'reset' | null>(null);
  const jalankanHapus = () => {
    if (akanDihapus === 'reset') resetProgresBelajar();
    else if (akanDihapus === 'semua') hapusAktivitas();
    else if (akanDihapus) hapusAktivitas(akanDihapus);
    setAkanDihapus(null);
    setVersi(versi => versi + 1);
  };
  const selesai = bacaPelajaranSelesai();
  const progresHitung = bacaProgresLatihan('hitung');
  const progresKuis = bacaProgresLatihan('kuis');
  const soalSelesai = hitungSoalDikerjakan(progresHitung);
  const jumlahSelesai = daftarPelajaran().filter(pelajaran => selesai.has(pelajaran.slug)).length;
  const berikutnya = daftarPelajaran().find(pelajaran => !selesai.has(pelajaran.slug));
  const modulKini = daftarModul().find(modul => modul.nomor === berikutnya?.modul);
  const sekelas = daftarPelajaran().filter(pelajaran => pelajaran.modul === berikutnya?.modul);
  const aktivitas = bacaAktivitas().slice(0, JUMLAH_AKTIVITAS);
  const sekarang = Date.now();

  // Penanda halaman: latar krem, nav menyatu dengan hero (CSS body.layar-beranda), sama dengan Beranda.
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);
  const hero = useRef<HTMLElement>(null);
  useCahayaIkutKursor(hero);
  const [judulAwal, kataTekanan] = pisahKataAkhir(t('belajar.pusat_belajar_faraidh'));

  return (
    <main className="halaman-beranda halaman-belajar">
      <header className="hero-beranda hero-pusat" ref={hero}>
        <div className="sapa-pusat">
          <h1>{judulAwal} <span className="tekanan">{kataTekanan}</span></h1>
          <p className="lead">{t('belajar.jumlah_modul_berurutan', { jumlah: angka(String(JUMLAH_MODUL)) })}</p>
        </div>
        <div className="bj-lanjut">
          {berikutnya ? (
            <a className="pil-terang kartu-lanjut-hero" href={tautanBelajar(berikutnya.slug)}>
              <span className="label-langkah">{jumlahSelesai === 0 ? t('belajar.mulai_dari_sini') : t('belajar.lanjutkan_modul', { nomor: angka(String(berikutnya.modul)) })}</span>
              <b>{berikutnya.judul}</b>
              <span className="keterangan">{jumlahSelesai === 0
                ? t('belajar.modul_nomor_judul', { nomor: angka(String(berikutnya.modul)), judul: modulKini?.judul ?? '' })
                : t('belajar.pelajaran_indeks_dari_total', { indeks: angka(String(sekelas.indexOf(berikutnya) + 1)), total: angka(String(sekelas.length)) })}</span>
              <span className="panah-bulat" aria-hidden="true">{panah()}</span>
            </a>
          ) : <p className="pil-terang kartu-lanjut-hero kartu-tuntas"><span className="ikon-tuntas" aria-hidden="true"><Ikon nama="benar" ukuran={22} /></span><b>{t('belajar.semua_pelajaran_sudah_selesai_mantap')}</b></p>}
          {jumlahSelesai > 0 && (
            <div className="bj-maju">
              <span>{t('belajar.selesai_dari_total_pelajaran', { selesai: angka(String(jumlahSelesai)), total: angka(String(daftarPelajaran().length)) })}</span>
              <span className="bar-progres" aria-hidden="true"><span style={{ width: `${(jumlahSelesai / daftarPelajaran().length) * 100}%` }} /></span>
            </div>
          )}
        </div>
      </header>

      <div className="tata-beranda">
        {TAHAP.map((tahap, urutan) => {
          const modulTahap = modulTersedia.filter(modul => tahap.modul.includes(modul.nomor));
          if (modulTahap.length === 0) return null;
          return (
            <section key={tahap.judul} className={`bj-tahap bj-warna-${urutan + 1}`} aria-labelledby={`judul-tahap-${urutan}`}>
              <header>
                <span className="bj-nomor-tahap">{t('belajar.tahap_nomor', { nomor: angka(String(urutan + 1)) })}</span>
                <h2 id={`judul-tahap-${urutan}`} className="judul-bagian">{tahap.judul}</h2>
                <p className="keterangan">{tahap.ringkas}</p>
              </header>
              <div className="br-lembar">
                {modulTahap.map(modul => <BarisModul key={modul.nomor} modul={modul} selesai={selesai} berikutnya={berikutnya?.slug} terbuka={modul.nomor === berikutnya?.modul} />)}
              </div>
            </section>
          );
        })}
        {/* Modul yang belum ada materinya cukup satu baris, bukan deretan kartu abu-abu. */}
        {modulMenyusul.length > 0 && (
          <p className="keterangan bj-menyusul">{t('umum.segera_hadir')}: {modulMenyusul.map(modul => `${angka(String(modul.nomor))}.\u00a0${modul.judul}`).join(' · ')}</p>
        )}

        <section className="bj-uji" aria-labelledby="judul-latihan">
          <h2 id="judul-latihan" className="judul-bagian">{t('belajar.sudah_belajar_coba_soalnya')}</h2>
          <div className="br-lembar">
            <BarisUji tautan={tautanLatihan('hitung')} ikon="hitung" judul={t('umum.soal_hitung')} keterangan={t('belajar.isi_bagian_lalu_kami_periksa')} />
            <BarisUji tautan={tautanLatihan('kuis')} ikon="kuis" judul={t('belajar.kuis_konsep')} keterangan={t('belajar.pilihan_ganda_per_modul_atau_campuran')} />
          </div>
        </section>

        <nav className="cari-tahu" aria-labelledby="judul-cari">
          <h2 id="judul-cari" className="label-langkah">{t('beranda.cari_tahu')}</h2>
          <a className="tautan-cari" href={tautanFaq()}><Ikon nama="tanya" ukuran={20} />{t('umum.faq')}</a>
          <a className="tautan-cari" href={tautanTanyaJawab()}><Ikon nama="tanya" ukuran={20} />{t('umum.tanya_jawab')}</a>
          <a className="tautan-cari" href={tautanGlosarium()}><Ikon nama="glosarium" ukuran={20} />{t('umum.glosarium')}</a>
          <a className="tautan-cari" href={tautanRujukan()}><Ikon nama="rujukan" ukuran={20} />{t('umum.rujukan')}</a>
        </nav>

        {/* Lembar yang belum punya berkas tidak dirender: kartu tanpa isi hanya menambah kebisingan (BLJ-013). */}
        {daftarCheatsheet().some(lembar => lembar.tautan) && (
          <nav className="cari-tahu" aria-labelledby="judul-cheatsheet">
            <h2 id="judul-cheatsheet" className="label-langkah">{t('belajar.cheatsheet')}</h2>
            {daftarCheatsheet().filter(lembar => lembar.tautan).map(lembar => {
              const judul = bahasaArab() && lembar.judulAr ? lembar.judulAr : lembar.judul;
              return <a key={lembar.judul} className="tautan-cari" href={lembar.tautan ?? undefined} target="_blank" rel="noopener"><Ikon nama="unduh" ukuran={20} />{judul}</a>;
            })}
          </nav>
        )}

      {aktivitas.length > 0 && (
        <section className="bj-jejak" aria-labelledby="judul-jejak">
          <h2 id="judul-jejak" className="label-langkah">{t('belajar.terakhir_kamu_buka')}</h2>
          <ul className="daftar-polos">
            {aktivitas.map(isi => (
              <li key={`${isi.jenis}-${isi.kode}`}>
                <a className="tautan-cari" href={tautanAktivitas(isi)}><Ikon nama={IKON[isi.jenis]} ukuran={20} />{isi.judul}</a>
                <span className="keterangan">{LABEL[isi.jenis]}{isi.hasil ? ` · ${t('belajar.skor')} ${angka(isi.hasil)}` : ''} · {waktuRelatif(isi.waktu, sekarang)}</span>
                <button type="button" className="tautan-aksi tautan-bahaya" onClick={() => setAkanDihapus(isi)} aria-label={t('belajar.hapus_judul_dari_riwayat', { judul: isi.judul })}>{t('belajar.hapus_dari_riwayat')}</button>
              </li>
            ))}
          </ul>
          <button type="button" className="tautan-aksi tautan-bahaya" onClick={() => setAkanDihapus('semua')}>{t('belajar.hapus_semua_riwayat_belajar')}</button>
        </section>
      )}

      {(jumlahSelesai > 0 || soalSelesai > 0 || Object.keys(progresKuis).length > 0 || Object.keys(bacaSkorPaket()).length > 0) && (
        <p className="bj-jejak">
          <span className="keterangan">{t('belajar.pelajaran_selesai_soal_hitung_skor_kuis')}</span>
          <button type="button" className="tautan-aksi tautan-bahaya" onClick={() => setAkanDihapus('reset')}>{t('belajar.reset_progres')}</button>
        </p>
      )}
      </div>

      {akanDihapus && (
        <DialogKonfirmasi
          judul={akanDihapus === 'reset' ? t('belajar.reset_semua_progres_belajar') : akanDihapus === 'semua' ? t('belajar.hapus_semua_riwayat_belajar_2') : t('belajar.hapus_dari_riwayat_belajar')}
          labelLanjut={akanDihapus === 'reset' ? t('belajar.reset_progres') : t('umum.hapus')}
          {...(akanDihapus === 'reset' ? { kataKunci: KATA_RESET, bahaya: true } : {})}
          saatBatal={() => setAkanDihapus(null)} saatLanjut={jalankanHapus}>
          <p>
            {akanDihapus === 'reset' ? t('belajar.pelajaran_pelajaran_selesai_soal_soal_hitung', { pelajaran: jumlahSelesai, soal: soalSelesai })
              : akanDihapus === 'semua' ? t('belajar.daftar_terakhir_kamu_buka_akan_dikosongkan')
              : t('belajar.judul_dihapus_dari_daftar_progres_dan', { judul: akanDihapus.judul })}
          </p>
        </DialogKonfirmasi>
      )}
    </main>
  );
}

const JUMLAH_AKTIVITAS = 3;
const KATA_RESET = 'reset progres';
const IKON: Record<Aktivitas['jenis'], NamaIkon> = { pelajaran: 'pelajaran', soal: 'hitung', kuis: 'kuis' };
const LABEL: Record<Aktivitas['jenis'], string> = { pelajaran: t('belajar.pelajaran'), soal: t('umum.soal_hitung'), kuis: t('belajar.kuis') };

function tautanAktivitas(aktivitas: Aktivitas): string {
  if (aktivitas.jenis === 'pelajaran') return tautanBelajar(aktivitas.kode);
  if (aktivitas.jenis === 'kuis') return tautanLatihan('kuis', aktivitas.kode);
  return tautanLatihan('hitung');
}

function BarisModul({ modul, selesai, berikutnya, terbuka }: { modul: Modul; selesai: ReadonlySet<string>; berikutnya: string | undefined; terbuka: boolean }) {
  const daftar = daftarPelajaran().filter(pelajaran => pelajaran.modul === modul.nomor);
  const beres = daftar.filter(pelajaran => selesai.has(pelajaran.slug)).length;
  const tuntas = beres === daftar.length;
  return (
    <details className="bj-modul" name="modul-belajar" open={terbuka}>
      <summary className="br-baris">
        <span className={tuntas ? 'br-bulat bj-beres' : 'br-bulat'} aria-hidden="true">{tuntas ? <Ikon nama="benar" ukuran={18} /> : angka(String(modul.nomor))}</span>
        <span className="br-isi"><b>{modul.judul}</b><small>{modul.ringkas}</small></span>
        <span className="bj-jumlah">{tuntas ? t('belajar.modul_selesai')
          : beres ? t('belajar.beres_dari_total', { selesai: angka(String(beres)), total: angka(String(daftar.length)) })
          : t('belajar.jumlah_pelajaran', { jumlah: angka(String(daftar.length)) })}</span>
        <Ikon nama="kanan" ukuran={18} />
      </summary>
      <ul className="daftar-polos bj-pelajaran">
        {daftar.map(pelajaran => (
          <li key={pelajaran.slug}>
            <a href={tautanBelajar(pelajaran.slug)} className={pelajaran.slug === berikutnya ? 'bj-kini' : undefined}>
              {selesai.has(pelajaran.slug)
                ? <><span className="bj-tanda bj-tanda-beres"><Ikon nama="benar" ukuran={18} /></span><span className="sembunyi-visual">{t('belajar.modul_selesai')}: </span></>
                : <span className="bj-tanda" aria-hidden="true" />}
              {pelajaran.judul}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

function BarisUji({ tautan, ikon, judul, keterangan }: { tautan: string; ikon: NamaIkon; judul: string; keterangan: string }) {
  return (
    <a className="br-baris" href={tautan}>
      <span className="br-bulat" aria-hidden="true"><Ikon nama={ikon} ukuran={20} /></span>
      <span className="br-isi"><b>{judul}</b><small>{keterangan}</small></span>
      <Ikon nama="kanan" ukuran={18} />
    </a>
  );
}
