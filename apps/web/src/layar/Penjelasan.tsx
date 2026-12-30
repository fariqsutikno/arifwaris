// Penjelasan: Bab dari packages/explain → baris poin. Istilah fikih jadi tooltip buatan sendiri (glosarium bab 15),
// rujukan jadi isi kotak "Kenapa begitu?" dari packages/content. Kode rujukan (R01-4, ...) tidak pernah tampil mentah.

import { t } from '../terjemah';
import { Fragment } from 'react';
import type { IdOrang, LangkahJejak } from '@waris/engine';
import { dalilUntuk } from '@waris/content';
import { jelaskan, jelaskanGharqa, jelaskanMunasakhat, jelaskanTaqdir, type BabPenjelasan, type BarisPenjelasan } from '@waris/explain';
import type { HasilTampil } from '@waris/latihan';
import type { Kasus } from '../kasus';
import { tautanRujukan } from '../rute';
import { Istilah } from '../ui/Tooltip';
import type { Bahasa } from '../preferensi';
import { opsiNarasi } from '../konten/kamusNarasi';
import { judulDalil } from '../konten/judulDalil';

const HURUF_ARAB = /[\u0600-\u06FF]/;

/** `awalanBaris` = pembeda tiap baris bila babnya dicampur (rincian orang): satu orang bisa muncul di beberapa mas'alah, kemungkinan, atau harta. */
export interface BabBerjudul { judulBagian?: string; awalanBaris?: string; bab: BabPenjelasan }

/** Bahasa 'ar' → penjelasan gaya kitab berbahasa Arab; munasakhat belum punya versi Arab, tetap Indonesia. */
/** `jejakTambahan` = langkah jejak yang bukan milik engine utama (SISA_HAK, hanya bila kasus punya sudahDiterima); hanya untuk kasus biasa. */
export function daftarBabDari(kasus: Kasus, tampil: HasilTampil, bahasa: Bahasa = 'id', jejakTambahan: LangkahJejak[] = []): BabBerjudul[] {
  if (tampil.jenis === 'biasa' && tampil.hasil.status === 'OK') {
    return jelaskan({ ...tampil.hasil, jejak: [...tampil.hasil.jejak, ...jejakTambahan] }, kasus.graf, { bahasa: bahasa === 'ar' ? 'ar' : 'id', ...opsiNarasi(kasus.graf) }).daftarBab.map(bab => ({ bab }));
  }
  if (tampil.jenis === 'munasakhat' && tampil.hasil.status === 'OK') {
    return jelaskanMunasakhat(tampil.hasil, kasus.graf, opsiNarasi(kasus.graf)).daftarBagian
      .flatMap(bagian => bagian.daftarBab.map(bab => ({ judulBagian: bagian.judul, awalanBaris: `${bagian.judul}: `, bab })));
  }
  if ((tampil.jenis === 'taqdir' || tampil.jenis === 'menunggu') && tampil.hasil.status === 'OK') {
    return jelaskanTaqdir(tampil.hasil, kasus.graf, opsiNarasi(kasus.graf)).daftarBagian
      .flatMap(bagian => bagian.daftarBab.map(bab => ({ judulBagian: bagian.judul, awalanBaris: `${bab.judulLepas ?? bab.judul} · `, bab })));
  }
  if (tampil.jenis === 'gharqa' && (tampil.hasil.status === 'OK' || tampil.hasil.status === 'MAUQUF') && kasus.gharqa) {
    // Ditahan: "Harta X" berulang di tiap skenario urutan (bagian sesudah pembukaan), jadi urutannya ikut disebut.
    const berskenario = tampil.hasil.status === 'MAUQUF';
    return jelaskanGharqa(tampil.hasil, kasus.graf, kasus.gharqa.keadaan, opsiNarasi(kasus.graf)).daftarBagian
      .flatMap((bagian, urutan) => bagian.daftarBab.map(bab => ({ judulBagian: bagian.judul,
        awalanBaris: berskenario && urutan > 0 ? `${bagian.judul}, ${bab.judul} · ` : `${bab.judul} · `, bab })));
  }
  return [];
}

/** Orang yang disebut di satu baris/bab: dipakai untuk menyorot mereka di kanvas. */
export const orangDisebut = (daftarBaris: BarisPenjelasan[]): IdOrang[] =>
  [...new Set(daftarBaris.flatMap(baris => baris.daftarPotongan.flatMap(potongan => (potongan.jenis === 'orang' ? potongan.daftarIdOrang : []))))];

export function Baris({ baris }: { baris: BarisPenjelasan }) {
  const arab = baris.daftarPotongan.some(potongan => potongan.jenis === 'teks' && HURUF_ARAB.test(potongan.teks));
  return (
    <span {...(arab ? { lang: 'ar', dir: 'rtl', className: 'narasi-arab' } : {})}>
      {baris.daftarPotongan.map((potongan, indeks) => {
        if (potongan.jenis === 'istilah') {
          return <Istilah key={indeks} id={potongan.istilah}>{potongan.teks}</Istilah>;
        }
        if (potongan.jenis === 'orang') return <b key={indeks}>{potongan.teks}</b>;
        return <Fragment key={indeks}>{potongan.teks}</Fragment>;
      })}
    </span>
  );
}

/** HSL-176: judul R05-3 berisi tiga istilah Arab; arti awamnya ditulis di sebelahnya. */
const KODE_URUTAN_ARAH = 'R05-3';

/**
 * Dalil ditulis formal: klaim, sumber, teks ayat bila ada, dan peringatan status. Tanpa kode rujukan.
 * Di halaman Rujukan klaim sudah jadi judul dan tautan ke dirinya sendiri tidak perlu.
 */
export function Dalil({ daftarKode, diHalamanRujukan }: { daftarKode: string[]; diHalamanRujukan?: boolean }) {
  const { daftarEntri, catatan } = dalilUntuk(daftarKode);
  const isi = (entri: (typeof daftarEntri)[number]) => (
    <>
      {entri.sumber && <p className="sumber-dalil">{entri.sumber}</p>}
      {entri.ayat.filter(ayat => ayat.teks).map(ayat => <q key={ayat.label}>{ayat.teks} ({ayat.label})</q>)}
      {entri.peringatan.map(peringatan => <p key={peringatan} className="peringatan-dalil">{peringatan}</p>)}
    </>
  );
  return (
    <div className="dalil">
      {/* Di Hitung tiap dalil dilipat per klaim, supaya deretan dalil yang panjang tetap bisa dipindai. */}
      {daftarEntri.map(entri => diHalamanRujukan ? <div key={entri.kode}>{isi(entri)}</div> : (
        <details key={entri.kode} className="lipat-dalil">
          <summary>{judulDalil(entri)}{entri.kode === KODE_URUTAN_ARAH && <small className="arti-awam-dalil"> ({t('hitung.dalil.arti_jihah_darajah_quwwah')})</small>}</summary>
          <div className="isi-dalil">
            {isi(entri)}
            <a className="tautan-kecil" href={tautanRujukan(entri.kode)}>{t('rujukan.lihat_di_halaman_rujukan')}</a>
          </div>
        </details>
      ))}
      {catatan.map(teks => <p key={teks} className="peringatan-dalil">{teks}</p>)}
    </div>
  );
}
