// Soal hitung mode Ujian (spec model percobaan 1.1): semua kolom diisi tanpa umpan dan tanpa petunjuk, lalu Kirim sekali.
//   Menerima: tabel soal (satu; gharqa: satu per harta sesudah keputusannya dikunci), penanda waktu habis dari bar kerja.
//   Memutuskan: kapan boleh kirim (kotak kosong ditanya dulu; waktu habis langsung terkirim) dan nilainya lewat putusanUjian.
//   Menyerahkan: satu PercobaanTabel aksi 'kirim' ke Hasil; sesudah itu tabel menampilkan kunci dan sel yang salah.

import { useEffect, useRef, useState } from 'react';
import { nilaiSemuaKolom, putusanUjian, type HasilKolom, type IsianTabel, type Jangkar, type KeputusanGharqa, type PercobaanTabel, type TabelSoal } from '@waris/latihan';
import { bacaIsianSoal, simpanKeputusanGharqa } from '../isianSoal';
import { t } from '../terjemah';
import { DialogKonfirmasi } from '../ui/Dialog';
import { labelKeputusan, PILIHAN_KEPUTUSAN } from './GharqaLatihan';
import { selTertutupTerhalang, TabelLatihan } from './TabelLatihan';
import { Tebal } from './Tebal';

const ISIAN_KOSONG: IsianTabel = { kepala: {}, sel: {} };

export interface BagianUjian {
  /** Mayit pemilik harta (gharqa); soal bertabel tunggal memakai ''. */
  mayit: string;
  tabel: TabelSoal;
  jangkar: Jangkar | null;
  /** Kunci isian tersimpan di perangkat. */
  kodeIsian: string;
}

export interface NilaiUjian { benar: number; total: number; benarSemua: boolean }

interface Props {
  bagian: readonly BagianUjian[];
  /** Hanya gharqa: keputusan yang benar; dikunci sekali sebelum tabelnya terbuka. */
  keputusanSoal: KeputusanGharqa | null;
  kodeSoal: string;
  revisiSoal: string;
  namaDari: (id: string) => string;
  waktuHabis: boolean;
  /** Sudah dikirim: tabel menampilkan kunci. */
  terbuka: boolean;
  /** `percobaan` null = waktu habis sebelum keputusan gharqa dipilih, jadi tidak ada jawaban untuk dikirim. */
  saatKirim: (percobaan: PercobaanTabel | null, nilai: NilaiUjian) => void;
}

export function UjianSoal({ bagian, keputusanSoal, kodeSoal, revisiSoal, namaDari, waktuHabis, terbuka, saatKirim }: Props) {
  const isian = useRef(new Map<string, IsianTabel>());
  const [dipilih, setDipilih] = useState<KeputusanGharqa | null>(() => bacaIsianSoal(kodeSoal, revisiSoal)?.keputusan ?? null);
  const [dikunci, setDikunci] = useState(dipilih !== null);
  const [mintaPilih, setMintaPilih] = useState(false);
  const [tanyaKosong, setTanyaKosong] = useState(false);
  const [hasil, setHasil] = useState<{ perBagian: Map<string, HasilKolom[]>; nilai: NilaiUjian; keputusanSalah: boolean; olehWaktu: boolean } | null>(null);
  const sudahKirim = useRef(false);

  const isianBagian = (mayit: string) => isian.current.get(mayit) ?? ISIAN_KOSONG;
  const nilaiBagian = () => new Map(bagian.map(({ mayit, tabel, jangkar }) => [mayit, nilaiSemuaKolom(tabel, isianBagian(mayit), jangkar)]));

  const kirim = (keputusan: KeputusanGharqa | null, olehWaktu = false) => {
    if (sudahKirim.current) return;
    sudahKirim.current = true;
    setTanyaKosong(false);
    const keputusanBenar = keputusan === keputusanSoal;
    const perBagian = keputusanBenar ? nilaiBagian() : new Map<string, HasilKolom[]>();
    const hasilKolom = [...perBagian.values()].flat();
    const { benar } = putusanUjian(hasilKolom);
    const total = bagian.reduce((jumlah, { tabel, jangkar }) => jumlah + nilaiSemuaKolom(tabel, ISIAN_KOSONG, jangkar).length, 0);
    const nilai = { benar, total, benarSemua: keputusanBenar && benar === total };
    setHasil({ perBagian, nilai, keputusanSalah: !keputusanBenar, olehWaktu });
    const dasar = { mode: 'ujian', aksi: 'kirim', hasilKolom, benarSemua: nilai.benarSemua } as const;
    const tunggal = bagian[0];
    if (keputusanSoal === null) saatKirim({ ...dasar, isian: isianBagian(tunggal!.mayit), jangkar: tunggal!.jangkar }, nilai);
    else if (keputusan === null) saatKirim(null, nilai);
    else {
      const harta = keputusanBenar ? bagian.map(({ mayit, jangkar }) => ({ mayit, isian: isianBagian(mayit), jangkar })) : [];
      saatKirim({ ...dasar, isian: ISIAN_KOSONG, jangkar: null, gharqa: { keputusan, harta } }, nilai);
    }
  };

  useEffect(() => { if (waktuHabis) kirim(dipilih, true); }, [waktuHabis]); // eslint-disable-line react-hooks/exhaustive-deps

  const kunciKeputusan = () => {
    if (!dipilih) return setMintaPilih(true);
    setDikunci(true);
    // Keputusan salah atau harta ditahan: tidak ada tabel yang dinilai, jadi ujiannya selesai di sini.
    if (dipilih !== keputusanSoal || bagian.length === 0) return kirim(dipilih);
    simpanKeputusanGharqa(kodeSoal, dipilih, revisiSoal);
  };

  const adaKotakKosong = () => {
    const perBagian = nilaiBagian();
    return bagian.some(({ mayit, tabel }) => perBagian.get(mayit)!.some(kolom =>
      kolom.sel.some(sel => sel.kosong && !selTertutupTerhalang(tabel, isianBagian(mayit), sel.idBaris, kolom.idKolom))));
  };

  const tabelTampil = keputusanSoal === null || terbuka || (dikunci && dipilih === keputusanSoal);
  return (
    <>
      {keputusanSoal !== null && (
        <section className="ubin-h tabel-latihan" aria-labelledby="judul-langkah-gharqa">
          <h2 id="judul-langkah-gharqa">{t('hitung.gharqa.langkah_pertama')}</h2>
          <p className="sub">{t('hitung.gharqa.pertanyaan')} {t('hitung.ujian.keputusan_sekali')}</p>
          <div className="chip-orang" role="group" aria-labelledby="judul-langkah-gharqa">
            {PILIHAN_KEPUTUSAN.map(pilihan => (
              <button key={pilihan} type="button" aria-pressed={(terbuka ? keputusanSoal : dipilih) === pilihan} disabled={terbuka || dikunci}
                onClick={() => { setDipilih(pilihan); setMintaPilih(false); }}>{labelKeputusan(pilihan)}</button>
            ))}
          </div>
          {!terbuka && !dikunci && (
            <div className="aksi-tabel"><button type="button" className="aw-btn aw-btn-primary" onClick={kunciKeputusan}>{t('hitung.ujian.kunci_keputusan')}</button></div>
          )}
          {mintaPilih && <div className="umpan-tabel kurang" role="status">{t('hitung.ujian.pilih_dulu')}</div>}
        </section>
      )}
      {tabelTampil && bagian.map(({ mayit, tabel, jangkar, kodeIsian }, indeks) => (
        <div key={mayit} className="tata-tabel-latihan">
          {keputusanSoal !== null && <h3 className="judul-panel">{t('hitung.gharqa.harta_nama', { nama: namaDari(mayit) })}</h3>}
          <TabelLatihan tabel={tabel} namaDari={namaDari} mode="ujian" jangkar={jangkar} terbuka={terbuka} tanpaCara={indeks > 0}
            kodeSoal={kodeIsian} revisiSoal={revisiSoal} hasilUjian={hasil?.perBagian.get(mayit)}
            saatIsian={baru => isian.current.set(mayit, baru)} />
        </div>
      ))}
      <div className="kirim-ujian">
        {tabelTampil && !terbuka && (
          <button type="button" className="aw-btn aw-btn-primary" onClick={() => (adaKotakKosong() ? setTanyaKosong(true) : kirim(dipilih))}>{t('hitung.ujian.kirim')}</button>
        )}
        {hasil && <div className={`umpan-tabel ${hasil.nilai.benarSemua ? 'benar' : 'salah'}`} role="status"><Tebal teks={teksHasil(hasil)} /></div>}
      </div>
      {tanyaKosong && (
        <DialogKonfirmasi judul={t('hitung.ujian.kosong_judul')} labelBatal={t('hitung.ujian.kosong_batal')} labelLanjut={t('hitung.ujian.kosong_lanjut')}
          saatBatal={() => setTanyaKosong(false)} saatLanjut={() => kirim(dipilih)}>
          <p>{t('hitung.ujian.kosong_isi')}</p>
        </DialogKonfirmasi>
      )}
    </>
  );
}

function teksHasil({ nilai, keputusanSalah, olehWaktu }: { nilai: NilaiUjian; keputusanSalah: boolean; olehWaktu: boolean }): string {
  const isi = keputusanSalah ? t('hitung.ujian.keputusan_salah')
    : nilai.total === 0 ? t('hitung.gharqa.umpan_benar_ditahan')
    : nilai.benarSemua ? t('hitung.ujian.benar_semua')
    : `${t('hitung.ujian.nilai_kolom', { benar: nilai.benar, total: nilai.total })} ${t('hitung.ujian.kotak_merah')}`;
  return olehWaktu ? `${t('hitung.ujian.waktu_habis')} ${isi}` : isi;
}
