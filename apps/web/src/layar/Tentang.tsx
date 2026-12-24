// Halaman Tentang (acuan: docs/design/mockup-tentang.html): apa LabWaris, kenapa dibuat, batasnya, dasar hukumnya,
// cara memeriksanya, dan orang di baliknya. Kerangka halaman hanya menata; semua teks dari diksi `tentang.*`.

import type { ReactNode } from 'react';
import { SISIPAN_KEBIJAKAN } from '../akun/persetujuan';
import { t } from '../terjemah';
import { HeroMini } from '../ui/Hero';
import { Ikon, type NamaIkon } from '../ui/Ikon';

export function Tentang() {
  return (
    <main className="halaman-beranda halaman-materi halaman-tentang">
      <HeroMini judul={t('tentang.judul')} keterangan={t('tentang.lead')} ikon="buku" />
      <div className="isi-tentang">
        <Mengenal />
        <EmpatRuang />
        <KenapaAda />
        <Batas />
        <DasarHukum />
        <TentangKhi />
        <CaraMemeriksa />
        <Tim />
        <section className="hubungi">
          <div><h2>{t('tentang.keliru_judul')}</h2><p>{t('tentang.keliru_isi')}</p></div>
          <a className="aw-btn aw-btn-primary" href={`mailto:${SISIPAN_KEBIJAKAN.email}`}>{t('tentang.hubungi')}</a>
        </section>
      </div>
    </main>
  );
}

const Bagian = ({ judul, buka, children }: { judul: string; buka: string; children: ReactNode }) =>
  <section><h2>{judul}</h2><p className="buka">{buka}</p>{children}</section>;
const Kotak = ({ judul, isi }: { judul: string; isi?: ReactNode }) => <div className="kotak"><b>{judul}</b>{isi && <span>{isi}</span>}</div>;
const Simpul = ({ judul, isi }: { judul: string; isi?: string }) => <div className="simpul-bagan"><b>{judul}</b>{isi && <span>{isi}</span>}</div>;

function Mengenal() {
  const bagian = [
    [t('tentang.contoh_istri'), t('tentang.contoh_istri_bagian')], [t('tentang.contoh_ibu'), t('tentang.contoh_ibu_bagian')],
    [t('tentang.contoh_anak'), t('tentang.contoh_anak_bagian')],
  ];
  return (
    <section className="kenal">
      <div><h2>{t('tentang.kenal_judul')}</h2><p>{t('tentang.kenal_1')}</p><p>{t('tentang.kenal_2')}</p></div>
      <figure className="contoh">
        <Simpul judul={t('tentang.contoh_almarhum')} />
        <div className="tiang" />
        <ul className="cabang">
          {bagian.map(([nama, besar]) => <li key={nama}><div className="kotak"><b>{nama}</b><strong>{besar}</strong></div></li>)}
          <li><div className="kotak tutup"><b>{t('tentang.contoh_saudara')}</b><strong>{t('tentang.contoh_saudara_bagian')}</strong></div></li>
        </ul>
        <figcaption><b>{t('tentang.contoh_tanya')}</b> {t('tentang.contoh_jawab')}</figcaption>
      </figure>
    </section>
  );
}

function EmpatRuang() {
  const ruang: { ikon: NamaIkon; judul: string; isi: string }[] = [
    { ikon: 'pelajaran', judul: t('umum.belajar'), isi: t('tentang.ruang_belajar') },
    { ikon: 'hitung', judul: t('tentang.ruang_lab_judul'), isi: t('tentang.ruang_lab') },
    { ikon: 'pensil', judul: t('umum.latihan'), isi: t('tentang.ruang_latihan') },
    { ikon: 'rujukan', judul: t('umum.rujukan'), isi: t('tentang.ruang_rujukan') },
  ];
  return (
    <Bagian judul={t('tentang.ruang_judul')} buka={t('tentang.ruang_buka')}>
      <ul className="ruang">{ruang.map(({ ikon, judul, isi }) => <li key={judul}><Ikon nama={ikon} ukuran={28} /><b>{judul}</b><p>{isi}</p></li>)}</ul>
    </Bagian>
  );
}

function KenapaAda() {
  const cara = [
    { judul: t('tentang.kitab'), bantu: t('tentang.kitab_bantu'), kurang: t('tentang.kitab_kurang') },
    { judul: t('tentang.kalkulator'), bantu: t('tentang.kalkulator_bantu'), kurang: t('tentang.kalkulator_kurang') },
    { judul: t('tentang.ai'), bantu: t('tentang.ai_bantu'), kurang: t('tentang.ai_kurang') },
  ];
  return (
    <Bagian judul={t('tentang.kenapa_judul')} buka={t('tentang.kenapa_buka')}>
      <ul className="cabang naik rebah">
        {cara.map(({ judul, bantu, kurang }) => (
          <li key={judul}><div className="kotak"><b>{judul}</b>
            <dl>
              <div className="ya"><Ikon nama="benar" /><dt className="hanya-pembaca">{t('tentang.membantu')}</dt><dd>{bantu}</dd></div>
              <div className="belum"><Ikon nama="info" /><dt className="hanya-pembaca">{t('tentang.kurangnya')}</dt><dd>{kurang}</dd></div>
            </dl></div></li>
        ))}
      </ul>
      <div className="tiang" />
      <Simpul judul={t('tentang.labwaris')} isi={t('tentang.kenapa_labwaris')} />
    </Bagian>
  );
}

function Batas() {
  const didukung = [t('tentang.didukung_1'), t('tentang.didukung_2'), t('tentang.didukung_3'), t('tentang.didukung_4'), t('tentang.didukung_5')];
  const belum = [t('tentang.belum_1'), t('tentang.belum_2'), t('tentang.belum_3'), t('tentang.belum_4'), t('tentang.belum_5'), t('tentang.belum_6'), t('tentang.belum_7')];
  return (
    <section className="batas">
      <h2>{t('tentang.batas_judul')}</h2>
      <p>{t('tentang.batas_isi')}</p>
      <div className="dua-daftar">
        <div className="ya"><h3>{t('tentang.didukung')}</h3><ul>{didukung.map(isi => <li key={isi}><Ikon nama="benar" /><span>{isi}</span></li>)}</ul></div>
        <div className="belum"><h3>{t('tentang.belum')}</h3><ul>{belum.map(isi => <li key={isi}><Ikon nama="info" /><span>{isi}</span></li>)}</ul></div>
      </div>
      <p className="penutup-batas"><Ikon nama="info" /><span>{t('tentang.batas_akhir')}</span></p>
    </section>
  );
}

function DasarHukum() {
  return (
    <Bagian judul={t('tentang.dasar_judul')} buka={t('tentang.dasar_buka')}>
      <p className="lapis">{t('tentang.dalil')}</p>
      <ul className="cabang naik empat-dalil">
        <li><Kotak judul={t('tentang.quran')} isi={t('tentang.quran_isi')} /></li>
        <li><Kotak judul={t('tentang.hadits')} isi={t('tentang.hadits_isi')} /></li>
        <li><Kotak judul={t('tentang.ijma')} isi={t('tentang.ijma_isi')} /></li>
        <li><Kotak judul={t('tentang.atsar')} isi={t('tentang.atsar_isi')} /></li>
      </ul>
      <div className="tiang" />
      <Simpul judul={t('tentang.kitab_fikih')} isi={t('tentang.kitab_fikih_isi')} />
      <div className="tiang" />
      <ul className="cabang mazhab rebah">
        <li><Kotak judul={t('tentang.syafii')} isi={<>{t('tentang.syafii_isi')} <em className="tanda">{t('tentang.bawaan')}</em></>} /></li>
        <li><Kotak judul={t('tentang.hanbali')} isi={t('tentang.hanbali_isi')} /></li>
        <li><Kotak judul={t('tentang.hanafi')} isi={t('tentang.hanafi_isi')} /></li>
        <li><Kotak judul={t('tentang.maliki')} isi={t('tentang.maliki_isi')} /></li>
      </ul>
      <p className="catatan-dasar">{t('tentang.dasar_catatan')}</p>
    </Bagian>
  );
}

function TentangKhi() {
  return (
    <Bagian judul={t('tentang.khi_judul')} buka={t('tentang.khi_buka')}>
      <div className="banding">
        <div><span className="tanda">{t('tentang.fikih')}</span><h3>{t('tentang.fikih_judul')}</h3><p>{t('tentang.fikih_isi')}</p></div>
        <div><span className="tanda">{t('tentang.positif')}</span><h3>{t('tentang.positif_judul')}</h3><p>{t('tentang.positif_isi')}</p></div>
        <p className="rujukan-khi"><b>{t('tentang.khi_rujukan')}</b> {t('tentang.khi_rujukan_isi')}</p>
      </div>
    </Bagian>
  );
}

function CaraMemeriksa() {
  const langkah = [
    [t('tentang.periksa_1'), t('tentang.periksa_1_isi')], [t('tentang.periksa_2'), t('tentang.periksa_2_isi')],
    [t('tentang.periksa_3'), t('tentang.periksa_3_isi')], [t('tentang.periksa_4'), t('tentang.periksa_4_isi')],
  ];
  return (
    <Bagian judul={t('tentang.periksa_judul')} buka={t('tentang.periksa_buka')}>
      <ol className="alur">{langkah.map(([judul, isi]) => <li key={judul}><b>{judul}</b><p>{isi}</p></li>)}</ol>
      <div className="lembar-tentang">
        <table>
          <thead><tr><th scope="col">{t('tentang.tabel_bagian')}</th><th scope="col">{t('tentang.tabel_ai')}</th><th scope="col">{t('tentang.tabel_penentu')}</th></tr></thead>
          <tbody>
            <tr><th scope="row">{t('tentang.materi')}</th><td>{t('tentang.materi_ai')}</td><td>{t('tentang.materi_penentu')}</td></tr>
            <tr><th scope="row">{t('tentang.hitungan')}</th><td>{t('tentang.hitungan_ai')}</td><td>{t('tentang.hitungan_penentu')}</td></tr>
          </tbody>
        </table>
      </div>
    </Bagian>
  );
}

function Tim() {
  const pembina = [t('tentang.yassir'), t('tentang.arif')];
  const pengembang = [
    { nama: t('tentang.fariq'), peran: t('tentang.fariq_peran'), tugas: t('tentang.fariq_tugas') },
    { nama: t('tentang.riyan'), peran: t('tentang.riyan_peran'), tugas: t('tentang.riyan_tugas') },
    { nama: t('tentang.fatih'), peran: t('tentang.fatih_peran'), tugas: t('tentang.fatih_tugas') },
    { nama: t('tentang.ridha'), peran: t('tentang.ridha_peran'), tugas: t('tentang.ridha_tugas') },
  ];
  return (
    <Bagian judul={t('tentang.tim_judul')} buka={t('tentang.tim_buka')}>
      <div className="lembar-tentang tim">
        <h3>{t('tentang.pembina')}</h3>
        <ul>{pembina.map(nama => <li key={nama}><b>{nama}</b><em>{t('tentang.dosen')}</em></li>)}</ul>
        <h3>{t('tentang.pengembang')}</h3>
        <ul>{pengembang.map(({ nama, peran, tugas }) => <li key={nama}><b>{nama}</b><em>{peran}</em><span>{tugas}</span></li>)}</ul>
      </div>
    </Bagian>
  );
}
