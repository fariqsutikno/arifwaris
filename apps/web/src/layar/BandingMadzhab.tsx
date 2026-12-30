// Panel "Kata madzhab lain": kasus yang sama dihitung di keempat madzhab, hanya orang yang bagiannya berbeda yang
// ditampilkan. Judul kolom menjadikan madzhab itu hasil utama. Inline (mode Belajar, setelah jawaban dibuka) tidak
// dirender bila ada hasil yang bukan OK atau tidak ada yang berbeda; ModalBandingMadzhab (kartu di Hasil, semua mode)
// menjelaskan kedua keadaan itu.

import { useMemo } from 'react';
import type { Ruleset } from '@waris/engine';
import { formatRupiah } from '../format';
import { kurangKarenaMazhab } from '../isian/pertanyaan';
import { jalankan } from '@waris/latihan';
import type { Kasus } from '../kasus';
import { pecahanTeks, ringkas } from '../hasil/ringkasan';
import { bahasaArab, t } from '../terjemah';
import { namaMadzhab } from './DialogMadzhab';

const DAFTAR_MADZHAB: Ruleset[] = ['syafii', 'hanbali', 'hanafi', 'maliki'];

interface Baris { id: string; nama: string; bagian: string[]; nominal: bigint[] }
// belumDidukung: madzhab yang tidak menghasilkan OK; kolomnya diisi "Belum didukung", bukan membatalkan tabel.
// perluData (bagian dari belumDidukung): madzhab yang bisa menghitung, tetapi masih perlu jawaban tambahan.
type Banding = { status: 'berbeda'; baris: Baris[]; belumDidukung: Ruleset[]; perluData: Ruleset[] } | { status: 'sama' } | { status: 'takLengkap' };

function hitungBanding(kasus: Kasus): Banding {
  const perluData = DAFTAR_MADZHAB.filter(madzhab => kurangKarenaMazhab({ ...kasus, madzhab }).length > 0);
  const perMadzhab = DAFTAR_MADZHAB.map(madzhab => {
    if (perluData.includes(madzhab)) return null;
    const tampil = jalankan({ ...kasus, madzhab });
    if (tampil.jenis !== 'biasa' || tampil.hasil.status !== 'OK') return null;
    const { penerima, penyebut } = ringkas(kasus, tampil);
    return penerima.map(orang => ({ ...orang, bagian: pecahanTeks(orang.saham, penyebut, 'sederhana') }));
  });
  const belumDidukung = DAFTAR_MADZHAB.filter((_, indeks) => perMadzhab[indeks] === null);
  // Satu kolom OK pun cukup (kasus radd: hanya Syafi'i terisi); takLengkap hanya bila tak ada yang OK.
  if (belumDidukung.length === DAFTAR_MADZHAB.length) return { status: 'takLengkap' };
  const nama = new Map<string, string>();
  for (const penerima of perMadzhab) for (const orang of penerima ?? []) nama.set(orang.id, orang.nama);
  // Beda dinilai dari bagian (pecahan), bukan nominal, supaya tetap terbaca saat harta belum diisi.
  const semuaBaris = [...nama].map(([id, namaOrang]) => ({
    id, nama: namaOrang,
    bagian: perMadzhab.map(penerima => penerima?.find(orang => orang.id === id)?.bagian ?? '0'),
    nominal: perMadzhab.map(penerima => penerima?.find(orang => orang.id === id)?.nominal ?? 0n),
  }));
  // Kolom tak didukung tidak ikut dibandingkan; bila ada, semua penerima tetap ditampilkan.
  if (belumDidukung.length > 0) return { status: 'berbeda', baris: semuaBaris, belumDidukung, perluData };
  const baris = semuaBaris.filter(satu => satu.bagian.some(nilai => nilai !== satu.bagian[0]));
  return baris.length > 0 ? { status: 'berbeda', baris, belumDidukung, perluData } : { status: 'sama' };
}

interface Props { kasus: Kasus; aktif: Ruleset; saatPilih: (ruleset: Ruleset) => void; sembunyiNominal: boolean }

export function BandingMadzhab({ kasus, aktif, saatPilih, sembunyiNominal }: Props) {
  const banding = useMemo(() => hitungBanding(kasus), [kasus]);
  if (banding.status !== 'berbeda' || banding.belumDidukung.length > 0) return null;
  return <TabelBanding baris={banding.baris} belumDidukung={banding.belumDidukung} perluData={banding.perluData} aktif={aktif} saatPilih={saatPilih} sembunyiNominal={sembunyiNominal} />;
}

/** Dialog dari kartu "Bandingkan madzhab" di Hasil: tabel bila ada beda, kalau tidak, alasan tabelnya kosong. */
export function ModalBandingMadzhab({ kasus, aktif, saatPilih, sembunyiNominal, saatTutup }: Props & { saatTutup: () => void }) {
  const banding = useMemo(() => hitungBanding(kasus), [kasus]);
  return (
    <div className="modal-latar" onClick={event => { if (event.target === event.currentTarget) saatTutup(); }}>
      <div className="modal-orang" role="dialog" aria-modal="true" aria-label={t('hitung.banding_madzhab_judul')} onKeyDown={event => { if (event.key === 'Escape') saatTutup(); }}>
        <div className="isi-modal">
          {banding.status === 'berbeda'
            ? <TabelBanding baris={banding.baris} belumDidukung={banding.belumDidukung} perluData={banding.perluData} aktif={aktif} saatPilih={saatPilih} sembunyiNominal={sembunyiNominal} />
            : <><h2>{t('hitung.banding_madzhab_judul')}</h2>
              <p>{banding.status === 'sama' ? t('hitung.banding_madzhab_sama') : t('hitung.banding_madzhab_tak_lengkap')}</p></>}
        </div>
        <footer className="kaki-modal">
          <span className="pengisi" />
          <button type="button" className="aw-btn aw-btn-primary aw-btn-sm" onClick={saatTutup}>{t('umum.selesai_2')}</button>
        </footer>
      </div>
    </div>
  );
}

function TabelBanding({ baris, belumDidukung, perluData, aktif, saatPilih, sembunyiNominal }: Omit<Props, 'kasus'> & { baris: Baris[]; belumDidukung: Ruleset[]; perluData: Ruleset[] }) {
  const takBisa = belumDidukung.filter(ruleset => !perluData.includes(ruleset));
  const sebut = (daftar: Ruleset[]) => new Intl.ListFormat(bahasaArab() ? 'ar' : 'id').format(daftar.map(namaMadzhab));
  return (
    <section className="kartu-sisi banding-madzhab" aria-labelledby="judul-banding-madzhab">
      <h2 id="judul-banding-madzhab">{t('hitung.banding_madzhab_judul')}</h2>
      <div className="gulir-banding">
        <table>
          <thead>
            <tr>
              <th scope="col">{t('hitung.banding_madzhab_orang')}</th>
              {DAFTAR_MADZHAB.map(ruleset => (
                <th key={ruleset} scope="col" className={ruleset === aktif ? 'aktif' : undefined}>
                  <button type="button" className="tautan-aksi" onClick={() => saatPilih(ruleset)}>{namaMadzhab(ruleset)}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {baris.map(({ id, nama, nominal, bagian }) => (
              <tr key={id}>
                <th scope="row">{nama}</th>
                {nominal.map((nilai, indeks) => (
                  <td key={DAFTAR_MADZHAB[indeks]} className={DAFTAR_MADZHAB[indeks] === aktif ? 'aktif' : undefined}>
                    {perluData.includes(DAFTAR_MADZHAB[indeks]!) ? t('hitung.banding_madzhab_perlu_data') : belumDidukung.includes(DAFTAR_MADZHAB[indeks]!) ? t('hitung.banding_madzhab_belum_didukung')
                      : nilai === 0n && bagian[indeks] === '0' ? '—' : sembunyiNominal ? bagian[indeks] : formatRupiah(nilai)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {takBisa.length > 0 && <p className="catatan-madzhab">{t('hitung.banding_madzhab_sebagian', { daftar: sebut(takBisa) })}</p>}
      {perluData.length > 0 && <p className="catatan-madzhab">{t('hitung.banding_madzhab_sebagian_perlu_data', { daftar: sebut(perluData) })}</p>}
      <p className="catatan-madzhab">{t('hitung.banding_madzhab_sumber_kitab')}</p>
    </section>
  );
}
