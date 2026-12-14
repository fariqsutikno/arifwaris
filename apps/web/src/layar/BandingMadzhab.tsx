// Panel "Kata madzhab lain": kasus yang sama dihitung di keempat madzhab, hanya orang yang bagiannya berbeda yang
// ditampilkan. Judul kolom menjadikan madzhab itu hasil utama. Inline (mode Belajar, setelah jawaban dibuka) tidak
// dirender bila ada hasil yang bukan OK atau tidak ada yang berbeda; ModalBandingMadzhab (kartu di Hasil, semua mode)
// menjelaskan kedua keadaan itu.

import { useMemo } from 'react';
import type { Ruleset } from '@waris/engine';
import { formatRupiah } from '../format';
import { jalankan } from '@waris/latihan';
import type { Kasus } from '../kasus';
import { pecahanTeks, ringkas } from '../hasil/ringkasan';
import { t } from '../terjemah';
import { namaMadzhab } from './DialogMadzhab';

const DAFTAR_MADZHAB: Ruleset[] = ['syafii', 'hanbali', 'hanafi', 'maliki'];

interface Baris { id: string; nama: string; bagian: string[]; nominal: bigint[] }
type Banding = { status: 'berbeda'; baris: Baris[] } | { status: 'sama' } | { status: 'takLengkap' };

function hitungBanding(kasus: Kasus): Banding {
  const perMadzhab = DAFTAR_MADZHAB.map(madzhab => {
    const tampil = jalankan({ ...kasus, madzhab });
    if (tampil.jenis !== 'biasa' || tampil.hasil.status !== 'OK') return null;
    const { penerima, penyebut } = ringkas(kasus, tampil);
    return penerima.map(orang => ({ ...orang, bagian: pecahanTeks(orang.saham, penyebut, 'sederhana') }));
  });
  if (perMadzhab.some(penerima => penerima === null)) return { status: 'takLengkap' };
  const nama = new Map<string, string>();
  for (const penerima of perMadzhab) for (const orang of penerima ?? []) nama.set(orang.id, orang.nama);
  // Beda dinilai dari bagian (pecahan), bukan nominal, supaya tetap terbaca saat harta belum diisi.
  const baris = [...nama].map(([id, namaOrang]) => ({
    id, nama: namaOrang,
    bagian: perMadzhab.map(penerima => penerima?.find(orang => orang.id === id)?.bagian ?? '0'),
    nominal: perMadzhab.map(penerima => penerima?.find(orang => orang.id === id)?.nominal ?? 0n),
  })).filter(satu => satu.bagian.some(nilai => nilai !== satu.bagian[0]));
  return baris.length > 0 ? { status: 'berbeda', baris } : { status: 'sama' };
}

interface Props { kasus: Kasus; aktif: Ruleset; saatPilih: (ruleset: Ruleset) => void; sembunyiNominal: boolean }

export function BandingMadzhab({ kasus, aktif, saatPilih, sembunyiNominal }: Props) {
  const banding = useMemo(() => hitungBanding(kasus), [kasus]);
  if (banding.status !== 'berbeda') return null;
  return <TabelBanding baris={banding.baris} aktif={aktif} saatPilih={saatPilih} sembunyiNominal={sembunyiNominal} />;
}

/** Dialog dari kartu "Bandingkan madzhab" di Hasil: tabel bila ada beda, kalau tidak, alasan tabelnya kosong. */
export function ModalBandingMadzhab({ kasus, aktif, saatPilih, sembunyiNominal, saatTutup }: Props & { saatTutup: () => void }) {
  const banding = useMemo(() => hitungBanding(kasus), [kasus]);
  return (
    <div className="modal-latar" onClick={event => { if (event.target === event.currentTarget) saatTutup(); }}>
      <div className="modal-orang" role="dialog" aria-modal="true" aria-label={t('hitung.banding_madzhab_judul')} onKeyDown={event => { if (event.key === 'Escape') saatTutup(); }}>
        <div className="isi-modal">
          {banding.status === 'berbeda'
            ? <TabelBanding baris={banding.baris} aktif={aktif} saatPilih={saatPilih} sembunyiNominal={sembunyiNominal} />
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

function TabelBanding({ baris, aktif, saatPilih, sembunyiNominal }: Omit<Props, 'kasus'> & { baris: Baris[] }) {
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
                    {nilai === 0n && bagian[indeks] === '0' ? '—' : sembunyiNominal ? bagian[indeks] : formatRupiah(nilai)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="catatan-madzhab">{t('hitung.banding_madzhab_sumber_kitab')}</p>
    </section>
  );
}
