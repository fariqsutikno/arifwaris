// Contoh jadi: blok kasus dari pelajaran dibuka di Lab sebagai layar Hasil hanya-baca (tanpa isian, tanpa tebakan).
// Menerima slug pelajaran + indeks blok dari alamat, mengambil kasusnya dari konten (bukan dari URL, jadi tidak bisa disisipi),
// lalu menyerahkannya ke Hasil. Kasus hidup hanya di memori layar ini: tidak menyentuh kasus pengguna, riwayat, atau XP.

import { useState, type ReactNode } from 'react';
import { nomorBagian } from '@waris/content';
import { kasusDariSoal, type Kasus } from '@waris/latihan';
import { bacaKasusMateri } from '../../konten/materiSementara';
import { cariPelajaran } from '../../konten/sumber';
import { rapikanKeadaan } from '../../kasus';
import type { Aksi } from '../../keadaan';
import { tautanBelajar } from '../../rute';
import { panahMundur, t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { Hasil } from '../Hasil';
import { pelajaranPratinjau } from './pratinjauMateri';

export function ContohJadi({ slug, indeks }: { slug: string; indeks: number }) {
  const pelajaran = cariPelajaran(slug) ?? pelajaranPratinjau(slug);
  const blok = pelajaran?.blok[indeks];
  const kasus = blok?.jenis === 'kasus' ? kasusDariSoal(blok.kasus) : blok?.jenis === 'kasusBerkas' ? bacaKasusMateri(blok.berkas) : undefined;
  if (!pelajaran || !kasus) {
    return (
      <main className="halaman tumpuk">
        <section className="kartu tumpuk-rapat pesan-halaman">
          <Ikon nama="info" ukuran={28} />
          <h1>{t('belajar.contoh_tidak_ditemukan_judul')}</h1>
          <p role="alert">{t('belajar.contoh_tidak_ditemukan')}</p>
          <a className="aw-btn aw-btn-primary" href={tautanBelajar()}>{panahMundur()} {t('umum.belajar')}</a>
        </section>
      </main>
    );
  }
  // Bagian disebut dengan judulnya; nomor bagian hanya indeks internal materi (PRK-005).
  const judulBagian = nomorBagian(pelajaran.blok).filter(isi => isi.tingkat === 2 && isi.indeksBlok < indeks).at(-1)?.judul
    .map(potongan => ('teks' in potongan ? potongan.teks ?? '' : '')).join('');
  const nomorPelajaran = `${pelajaran.modul}.${pelajaran.urutan}`;
  const asal = judulBagian ? t('belajar.contoh_dari_pelajaran_judul', { pelajaran: nomorPelajaran, judul: judulBagian }) : t('belajar.contoh_dari_pelajaran', { pelajaran: nomorPelajaran });
  const pita = <>{asal} <a className="tautan-hero" href={tautanBelajar(slug)}>{t('belajar.kembali_ke_pelajaran')}</a></>;
  return <KasusContoh key={`${slug}/${indeks}`} slug={slug} indeks={indeks} awal={kasus} pita={pita} />;
}

function KasusContoh({ slug, indeks, awal, pita }: { slug: string; indeks: number; awal: Kasus; pita: ReactNode }) {
  const [kasus, setKasus] = useState(awal);
  // Pembulatan boleh dimainkan di layar ini; perubahannya tidak disimpan.
  const kirim = (aksi: Aksi) => { if (aksi.jenis === 'UBAH_KASUS') setKasus(rapikanKeadaan(aksi.ubah(kasus))); };
  return <Hasil kasus={kasus} idSesi={`contoh-${slug}-${indeks}`} tujuan={null} kirim={kirim} hanyaBaca pita={pita} />;
}
