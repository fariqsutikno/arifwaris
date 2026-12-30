// Mode "Langkah demi langkah" (lapisan penuh): kepala (tahap, judul, Teks | Sinema, Lainnya, tutup), badan (satu dari dua
// tampilan), bar bawah (ruas tahap, Kembali, Lanjut). Posisi = satu indeks datar atas linimasa dari packages/explain, jadi pindah
// tampilan tidak menggeser posisi. Sinema memutar otomatis dengan suara (narasiSuara.ts); bar bawah memudar saat diputar dan diam.
// Menggantikan modal lama FokusLangkah (docs/design/rencana-integrasi-langkah-demi-langkah.md bagian 4).

import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { useKembalikanFokus } from '../ui/fokus';
import { createPortal } from 'react-dom';
import { keTeksBiasa, type Langkah, type Linimasa } from '@waris/explain';
import { Ikon } from '../ui/Ikon';
import { lamaTerbangMs } from './terbangAngka';
import { lamaBacaMs, ucapkan, useAdaSuaraIndonesia, type Ucapan } from './narasiSuara';
import { tutupRupiah } from './tutupRupiah';
import { TabelLangkah } from './TabelLangkah';
import { DialogKonfirmasi } from '../ui/Dialog';
import { TampilanSinema } from './TampilanSinema';
import { TampilanTeks } from './TampilanTeks';
import type { RingkasanHasil } from './ringkasan';
import { sorotKetukan, type DataPeran } from './ketukan';
import { useSorot, type SorotLangkah } from './sorot';
import { bisaMerekam, mulaiRekam, taksiranMb, unduhVideo, namaBerkasRekaman, type Rekaman } from './rekamVideo';
import { babakDi, selSampai, urutanLinimasa, visualTerakhir, type PeragaBabak } from './urutanLinimasa';
import { bacaMentah, simpanMentah } from '../penyimpanan';
import { angka, t } from '../terjemah';
import { PohonPas } from './PanelPohon';
import { suaraAktif } from '../tampilan';

interface Props {
  linimasa: Linimasa;
  babak: PeragaBabak[];
  ringkasanAkhir: RingkasanHasil;
  dataPeran: DataPeran;
  sembunyiNominal: boolean;
  pohon: ReactNode;
  saatTutup: () => void;
}

type Tampilan = 'teks' | 'sinema';
const KUNCI_TAMPILAN = 'arif-waris:langkah-tampilan';
const KUNCI_KECEPATAN = 'arif-waris:langkah-kecepatan';
const KECEPATAN = [1, 1.25, 1.5, 0.75, 0.5] as const; // HSL-120: 0,5x untuk langkah berangka padat
/** Setelah satu langkah selesai dibacakan, jeda sebentar sebelum langkah berikutnya. */
const JEDA_ANTAR_LANGKAH_MS = 700;
const DIAM_SEBELUM_MEMUDAR_MS = 3000;

/** Lama satu adegan tanpa suara: cukup untuk membaca narasi dan papan, dan angka sempat terbang ke tabel (HSL-120). */
const lamaAdegan = (langkah: Langkah, kecepatan: number): number => Math.max(
  lamaBacaMs(keTeksBiasa(langkah.narasi), kecepatan),
  lamaBacaMs(keTeksBiasa(langkah.papan), kecepatan),
  lamaTerbangMs(langkah.sel?.length ?? 0) / kecepatan,
);

export function LangkahDemiLangkah({ linimasa: linimasaAsli, babak, ringkasanAkhir, dataPeran, sembunyiNominal, pohon, saatTutup }: Props) {
  useKembalikanFokus(saatTutup);
  const wadah = useRef<HTMLDivElement>(null);
  const linimasa = useMemo(() => (sembunyiNominal ? tutupRupiah(linimasaAsli) : linimasaAsli), [linimasaAsli, sembunyiNominal]);
  const urutan = useMemo(() => urutanLinimasa(linimasa), [linimasa]);
  // HSL-137: peta sekali per linimasa, bukan findIndex tiap ruas tiap render.
  const nomorDatarLangkah = useMemo(() => new Map(urutan.map((satu, nomor) => [`${satu.tahap}:${satu.langkah}`, nomor])), [urutan]);
  const [indeks, setIndeks] = useState(0);
  const [semua, setSemua] = useState(false);
  const [lainnyaTerbuka, setLainnyaTerbuka] = useState(false);
  const [tampilan, setTampilan] = useState<Tampilan>(() => (bacaMentah(KUNCI_TAMPILAN) === 'sinema' ? 'sinema' : 'teks'));
  const [bermain, setBermain] = useState(false);
  const [kecepatan, setKecepatan] = useState<(typeof KECEPATAN)[number]>(() => KECEPATAN.find(nilai => String(nilai) === bacaMentah(KUNCI_KECEPATAN)) ?? 1); // HSL-073
  const [suaraNyala, setSuaraNyala] = useState(() => suaraAktif('hitung')); // HSL-056: ikut pengaturan suara global; tombol di Lainnya hanya menimpa untuk sesi ini
  const [diam, setDiam] = useState(false);
  const pohonPas = <PohonPas pohon={pohon} />;
  const [lapisan, setLapisan] = useState<'pohon' | 'tabel' | null>(null);
  const [merekam, setMerekam] = useState(false);
  const [menungguRekam, setMenungguRekam] = useState(false);
  const [konfirmasiBuang, setKonfirmasiBuang] = useState(false);
  // HSL-109, HSL-111: pesan rekam tampil di badan dialog (panel Lainnya sudah tertutup saat rekam dimulai).
  const [pesanRekam, setPesanRekam] = useState<'gagal' | 'ditolak' | 'dihentikan' | null>(null);
  const [sudahDiputar, setSudahDiputar] = useState(false);
  const terpasang = useRef(true);
  const rekaman = useRef<Rekaman | null>(null);
  const adaSuara = useAdaSuaraIndonesia();
  const { setLangkah } = useSorot();
  const sinema = tampilan === 'sinema';
  const lamaRekamMs = useMemo(() => urutan.reduce((jumlah, satu) => jumlah
    + lamaAdegan(linimasa.tahap[satu.tahap]!.langkah[satu.langkah]!, kecepatan) + JEDA_ANTAR_LANGKAH_MS / kecepatan, 0), [urutan, linimasa, kecepatan]);
  const posisi = urutan[indeks]!;
  const tahap = linimasa.tahap[posisi.tahap]!;
  const terakhir = indeks === urutan.length - 1;
  const nomorBabak = babakDi(linimasa, urutan, indeks);

  useEffect(() => {
    // HSL-096: fokus awal di aksi yang diharapkan Spasi/Enter (Putar di Sinema, Lanjut di Teks), bukan Tutup yang menutup layar tanpa pesan.
    wadah.current?.querySelector<HTMLButtonElement>(sinema ? '.tombol-putar' : '.aw-btn-primary')?.focus();
  }, []);

  // Pohon menyorot orang menurut visual pohon terakhir; PeranPohon memakai nama yang sama dengan PeranSorot.
  // Bagian dan rupiah di pohon baru tampil setelah kolomnya terisi di tabel (HSL-053): jawaban tak boleh mendahului pertanyaannya.
  useEffect(() => {
    const pohonTerakhir = visualTerakhir(linimasa, urutan, semua ? urutan.length - 1 : indeks, 'pohon');
    // Linimasa tanpa tabel (dzawil arham, taqdir, gharqa) tak pernah "membuka kolom": di langkah terakhir pohon memakai keadaan akhir.
    const sudahTuntas = semua || (linimasa.tabel.length === 0 && indeks === urutan.length - 1);
    const kolomTerbuka = sudahTuntas ? undefined : kolomPohonTerbuka(linimasa, urutan, indeks);
    setLangkah({ peran: new Map(Object.entries(pohonTerakhir?.sorot ?? {})), kolom: undefined, panah: pohonTerakhir ? panahLangkah(linimasa, urutan[indeks]!, dataPeran, indeks) : [], ketukan: indeks, ...(kolomTerbuka && { kolomTerbuka }) });
  }, [linimasa, urutan, indeks, semua, dataPeran, setLangkah]);
  useEffect(() => () => setLangkah(null), [setLangkah]);

  const ucapanDitahan = useRef<{ indeks: number; kecepatan: number; ucapan: Ucapan } | null>(null);
  const bermainKini = useRef(bermain); bermainKini.current = bermain;
  const indeksKini = useRef(indeks); indeksKini.current = indeks;
  const kecepatanKini = useRef(kecepatan); kecepatanKini.current = kecepatan;
  // Pindah langkah/keluar dari Sinema: ucapan yang masih ditahan harus dihentikan.
  useEffect(() => () => ucapanDitahan.current?.ucapan(), []);
  useEffect(() => { if (ucapanDitahan.current && (ucapanDitahan.current.indeks !== indeks || !sinema)) { ucapanDitahan.current.ucapan(); ucapanDitahan.current = null; } }, [indeks, sinema]);

  // Putar otomatis: bacakan narasi (atau tunggu lama baca bila tak ada suara Indonesia), jeda, lanjut ke langkah berikut.
  useEffect(() => {
    // HSL-098: film berhenti selama panel Lainnya atau lapisan Pohon/Tabel terbuka, lanjut (dari awal langkah itu) saat ditutup.
    if (!sinema || !bermain || lainnyaTerbuka || lapisan) return;
    const teks = keTeksBiasa(linimasa.tahap[posisi.tahap]!.langkah[posisi.langkah]!.narasi);
    let jedaBerikut = 0;
    const lanjutkan = () => {
      jedaBerikut = window.setTimeout(() => (terakhir ? setBermain(false) : setIndeks(nilai => nilai + 1)), JEDA_ANTAR_LANGKAH_MS / kecepatan);
    };
    let batalUcap: Ucapan | undefined;
    let tungguBaca = 0;
    // HSL-077: Jeda lalu Putar di langkah yang sama meneruskan ucapan dari titik berhenti, bukan mengulang dari awal.
    const ditahan = ucapanDitahan.current;
    ucapanDitahan.current = null;
    const bolehBersuara = suaraNyala && adaSuara && !merekam;
    if (ditahan && ditahan.indeks === indeks && ditahan.kecepatan === kecepatan && bolehBersuara) { batalUcap = ditahan.ucapan; batalUcap.lanjut(); }
    else {
      // Suara dimatikan atau mulai merekam selama jeda: ucapan ditahan tak boleh diteruskan.
      ditahan?.ucapan();
      // Rekaman bisu (tangkapan tab tak membawa suara), jadi saat merekam tak ada narasi yang diucapkan; lama tiap langkah = lama baca.
      if (bolehBersuara) batalUcap = ucapkan(teks, kecepatan, lanjutkan);
      else tungguBaca = window.setTimeout(lanjutkan, lamaAdegan(linimasa.tahap[posisi.tahap]!.langkah[posisi.langkah]!, kecepatan));
    }
    return () => {
      window.clearTimeout(tungguBaca); window.clearTimeout(jedaBerikut);
      // Hanya menekan Jeda (langkah, kecepatan, dan sumber suara tetap) yang menahan ucapan, dan hanya bila belum tuntas (sudah di jeda antar-langkah: tak ada yang ditahan).
      if (batalUcap?.masihBerjalan() && !bermainKini.current && indeksKini.current === indeks && kecepatanKini.current === kecepatan) { batalUcap.jeda(); ucapanDitahan.current = { indeks, kecepatan, ucapan: batalUcap }; }
      else batalUcap?.();
    };
  }, [sinema, bermain, indeks, kecepatan, suaraNyala, adaSuara, merekam, lainnyaTerbuka, lapisan, linimasa, posisi.tahap, posisi.langkah, terakhir]);

  // HSL-124: melangkah manual (Lanjut, Kembali, panah, lompat tahap) juga dibacakan bila suara nyala; saat memutar, efek di atas yang mengucap.
  const sudahMelangkah = useRef(false);
  useEffect(() => {
    if (!sudahMelangkah.current) { sudahMelangkah.current = true; return; }
    if (!sinema || bermain || merekam || !suaraNyala || !adaSuara) return;
    return ucapkan(keTeksBiasa(linimasa.tahap[posisi.tahap]!.langkah[posisi.langkah]!.narasi), kecepatan, () => undefined);
  }, [indeks]); // eslint-disable-line react-hooks/exhaustive-deps

  // HSL-136: tab di latar tak boleh terus bersuara; merekam dikecualikan (tangkapan tab tetap berjalan sampai selesai).
  useEffect(() => {
    const jedaBilaTersembunyi = () => { if (document.hidden && !rekaman.current) setBermain(false); };
    document.addEventListener('visibilitychange', jedaBilaTersembunyi);
    return () => document.removeEventListener('visibilitychange', jedaBilaTersembunyi);
  }, []);

  // Bar bawah memudar setelah diam, hanya saat diputar; gerak atau ketukan memunculkannya lagi.
  useEffect(() => {
    if (!sinema || !bermain || lainnyaTerbuka) { setDiam(false); return; }
    const mulai = () => window.setTimeout(() => setDiam(true), DIAM_SEBELUM_MEMUDAR_MS);
    let waktu = mulai();
    const bangun = () => { setDiam(false); window.clearTimeout(waktu); waktu = mulai(); };
    const akar = wadah.current;
    akar?.addEventListener('pointermove', bangun);
    akar?.addEventListener('pointerdown', bangun);
    akar?.addEventListener('keydown', bangun);
    return () => { window.clearTimeout(waktu); akar?.removeEventListener('pointermove', bangun); akar?.removeEventListener('pointerdown', bangun); akar?.removeEventListener('keydown', bangun); };
  }, [sinema, bermain, lainnyaTerbuka]);

  // Rekam: sinema diputar dari awal; rekaman berhenti sendiri di akhir lalu mengunduh .webm. Menutup mode menghentikan tangkapan.
  const mulaiMerekam = () => { setLainnyaTerbuka(false); setPesanRekam(null); pilihTampilan('sinema'); setIndeks(0); setMenungguRekam(true); }; // HSL-126: bingkai pertama = langkah 1, bukan posisi terakhir
  // Tangkapan dimulai setelah sinema benar-benar tampil (elemen bingkai ada).
  useEffect(() => {
    if (!menungguRekam || !sinema) return;
    setMenungguRekam(false);
    const bingkai = wadah.current?.querySelector<HTMLElement>('.sinema-isi');
    if (!bingkai) return;
    const dihentikanPeramban = () => { setBermain(false); setPesanRekam('dihentikan'); void akhiriRekamanTerbaru.current(); };
    mulaiRekam(bingkai, dihentikanPeramban).then(berjalan => {
      // HSL-110: dialog sudah ditutup selagi menunggu izin; tangkapan yang baru jadi harus langsung dilepas.
      if (!terpasang.current) { void berjalan.berhenti(); return; }
      rekaman.current = berjalan; setMerekam(true); setBermain(true);
    }, galat => { if (terpasang.current) setPesanRekam(galat instanceof DOMException && galat.name === 'NotAllowedError' ? 'ditolak' : 'gagal'); }); // HSL-171
  }, [menungguRekam, sinema]);
  const akhiriRekaman = async () => {
    const berjalan = rekaman.current;
    rekaman.current = null; setMerekam(false);
    if (berjalan) unduhVideo(await berjalan.berhenti(), namaBerkasRekaman(new Date()));
  };
  const akhiriRekamanTerbaru = useRef(akhiriRekaman);
  akhiriRekamanTerbaru.current = akhiriRekaman;
  // HSL-167: hasil berubah di latar (mis. ganti madzhab): film diawali ulang dari langkah 1, rekaman yang berjalan diakhiri, supaya tak loncat atau campur dua hasil.
  const linimasaTerakhir = useRef(linimasaAsli);
  useEffect(() => {
    if (linimasaTerakhir.current === linimasaAsli) return;
    linimasaTerakhir.current = linimasaAsli;
    setIndeks(0); setBermain(false); setSemua(false);
    if (rekaman.current) void akhiriRekamanTerbaru.current();
  }, [linimasaAsli]);
  useEffect(() => { if (merekam && terakhir && !bermain) void akhiriRekaman(); }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { terpasang.current = false; void rekaman.current?.berhenti(); }, []);
  useEffect(() => { if (bermain) setSudahDiputar(true); }, [bermain]);

  const pilihTampilan = (baru: Tampilan) => {
    setTampilan(baru); setSemua(false); setBermain(false);
    simpanMentah(KUNCI_TAMPILAN, baru);
  };
  const gantiSuara = () => setSuaraNyala(!suaraNyala);
  const gantiKecepatan = () => {
    const baru = KECEPATAN[(KECEPATAN.indexOf(kecepatan) + 1) % KECEPATAN.length]!;
    setKecepatan(baru);
    simpanMentah(KUNCI_KECEPATAN, String(baru));
  };
  // HSL-070: Putar di langkah terakhir memutar ulang dari awal, bukan mengulang satu kalimat.
  const alihPutar = () => { if (!bermain && terakhir) setIndeks(0); setBermain(!bermain); };
  // HSL-074: menutup di tengah rekaman membuang rekaman, jadi ditanya dulu; "Berhenti dan simpan" ada di bilah kontrol.
  const tutup = () => (rekaman.current ? setKonfirmasiBuang(true) : saatTutup());
  const maju = () => { if (terakhir) tutup(); else setIndeks(indeks + 1); };
  const mundur = () => setIndeks(Math.max(0, indeks - 1));
  const keTahap = (nomorTahap: number) => {
    const tujuan = urutan.findIndex(satu => satu.tahap === nomorTahap);
    if (tujuan >= 0) setIndeks(tujuan); // HSL-112: tahap tanpa langkah tak punya tujuan
    setSemua(false);
    setLainnyaTerbuka(false);
  };
  // HSL-123: ketuk ruas = langkah terdekat di ruas itu (posisi ketukan), bukan selalu awal tahap; Enter/Spasi (tanpa posisi) tetap ke awal tahap.
  const keRuas = (nomorTahap: number, event: MouseEvent<HTMLButtonElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const jumlah = linimasa.tahap[nomorTahap]!.langkah.length;
    const urut = width > 0 && event.clientX > 0 ? Math.min(jumlah - 1, Math.max(0, Math.floor(((event.clientX - left) / width) * jumlah))) : 0;
    setIndeks(nomorDatarLangkah.get(`${nomorTahap}:${urut}`) ?? 0);
    setSemua(false);
    setLainnyaTerbuka(false);
  };
  // Di `document` (bukan akar dialog) agar Esc dan panah tetap bekerja walau fokus jatuh di luar; Tab dijebak di dalam dialog (WCAG 2.4.3).
  const saatKunci = (event: KeyboardEvent) => {
    const dibelakangPanel = lainnyaTerbuka || !!lapisan;
    const diTombol = event.target instanceof HTMLElement && !!event.target.closest('button, a, input, select, textarea');
    if (event.key === ' ' && sinema && !semua && !dibelakangPanel && !diTombol) { event.preventDefault(); alihPutar(); }
    else if (event.key === 'Escape') { if (document.querySelector('.modal-latar, .konfirmasi')) return; /* modal di atas pembahasan menutup dirinya dulu (HSL-177) */ if (lapisan) setLapisan(null); else if (lainnyaTerbuka) setLainnyaTerbuka(false); else tutup(); }
    else if (dibelakangPanel && event.key.startsWith('Arrow')) return;
    else if (event.key === 'ArrowRight' && !semua) { if (!terakhir) maju(); } // HSL-070: panah tak menutup dialog di langkah terakhir
    else if (event.key === 'ArrowLeft' && !semua) mundur();
    else if ((event.key === 'Home' || event.key === 'End') && !semua && !diTombol) { event.preventDefault(); setIndeks(event.key === 'Home' ? 0 : urutan.length - 1); } // HSL-116
    else if (event.key === 'Tab') jebakTab(event, wadah.current);
  };
  const saatKunciTerbaru = useRef(saatKunci);
  saatKunciTerbaru.current = saatKunci;
  useEffect(() => {
    const dengar = (event: KeyboardEvent) => saatKunciTerbaru.current(event);
    document.addEventListener('keydown', dengar);
    return () => document.removeEventListener('keydown', dengar);
  }, []);

  return createPortal(
    <div className={['langkah-demi-langkah', sinema && 'sinema', diam && 'diam', merekam && 'merekam'].filter(Boolean).join(' ')} role="dialog" aria-modal="true" aria-label={t('hasil.langkah_demi_langkah')} ref={wadah} style={{ '--kecepatan': kecepatan } as CSSProperties}>
      <header className="kepala-ldl">
        <div className="judul-ldl">
          <p>{semua ? t('langkah.semua_tahap')
            : `${t('langkah.tahap_dari', { nomor: angka(String(posisi.tahap + 1)), total: angka(String(linimasa.tahap.length)) })} · ${t('langkah.langkah_dari', { nomor: angka(String(indeks + 1)), total: angka(String(urutan.length)) })}`}</p>
          <h1>{semua ? t('langkah.judul_semua') : tahap.judul}</h1>
        </div>
        <div className="pilih-tampilan" role="group" aria-label={t('langkah.tampilan')}>
          <button type="button" aria-pressed={!sinema} onClick={() => pilihTampilan('teks')}>{t('langkah.teks')}</button>
          <button type="button" aria-pressed={sinema} onClick={() => pilihTampilan('sinema')}>{t('langkah.sinema')}</button>
        </div>
        {/* HSL-078: "Baca semuanya" cukup satu ketuk dari kepala, bukan dua ketuk lewat Lainnya. */}
        {!sinema && !semua && <button type="button" className="tautan-ldl" onClick={() => setSemua(true)}>{t('langkah.tampilkan_semua')}</button>}
        <button type="button" className="tombol-lainnya" aria-label={t('langkah.lainnya')} title={t('langkah.lainnya')} onClick={() => setLainnyaTerbuka(true)} aria-haspopup="dialog"><Ikon nama="lainnya" /><span>{t('langkah.lainnya')}</span></button>
        <button type="button" className="tutup-ldl" data-tutup onClick={tutup} aria-label={t('umum.tutup')} title={t('umum.tutup')}><Ikon nama="salah" ukuran={22} /></button>
      </header>
      {pesanRekam && <p className="catatan-rekam" role="alert">{pesanRekam === 'gagal' ? t('langkah.rekam_gagal') : pesanRekam === 'ditolak' ? t('langkah.rekam_ditolak') : t('langkah.rekam_dihentikan')}</p>}
      <div className="badan-ldl">
        {sinema
          ? <TampilanSinema linimasa={linimasa} urutan={urutan} indeks={indeks} babak={babak} ringkasanAkhir={ringkasanAkhir} sembunyiNominal={sembunyiNominal} pohon={pohonPas} kecepatan={kecepatan} />
          : <TampilanTeks linimasa={linimasa} urutan={urutan} indeks={indeks} semua={semua} babak={babak} ringkasanAkhir={ringkasanAkhir} sembunyiNominal={sembunyiNominal} pohon={pohonPas} />}
      </div>
      <footer className="bawah-ldl">
        {sinema && !sudahDiputar && !semua && <p className="petunjuk-putar">{t('langkah.petunjuk_putar')}</p>}
        {semua ? (
          <div className="kontrol-ldl"><button type="button" className="tautan-ldl" onClick={() => setSemua(false)}>{t('langkah.satu_per_satu')}</button></div>
        ) : (
          <div className="kontrol-ldl">
            <button type="button" className="tautan-ldl" aria-disabled={indeks === 0} onClick={mundur}>{t('umum.kembali')}</button>
            {sinema && (
              <button type="button" className="tombol-putar" onClick={alihPutar}
                title={bermain ? t('langkah.jeda_otomatis') : t('langkah.putar_otomatis')}
                aria-label={bermain ? t('langkah.jeda_otomatis') : t('langkah.putar_otomatis')}><Ikon nama={bermain ? 'jeda' : 'putar'} /><span aria-hidden="true">{bermain ? t('langkah.jeda_label') : t('langkah.putar_label')}</span></button>
            )}
            {sinema && <span className="kontrol-putar-ldl">
              {adaSuara && <button type="button" className="tombol-bilah" aria-pressed={suaraNyala} aria-label={t('langkah.suara_nama')} title={suaraNyala ? t('langkah.suara_nyala') : t('langkah.suara_mati')} onClick={gantiSuara}><Ikon nama="suara" ukuran={20} /></button>}
              <button type="button" className="tombol-bilah" aria-label={t('langkah.kecepatan', { kali: angka(String(kecepatan)) })} title={t('langkah.kecepatan', { kali: angka(String(kecepatan)) })} onClick={gantiKecepatan}>{angka(String(kecepatan))}×</button>
            </span>}
            {merekam && <button type="button" className="tautan-ldl" onClick={() => { setBermain(false); void akhiriRekaman(); }}>{t('langkah.rekam_berhenti')}</button>}
            <button type="button" className="aw-btn aw-btn-primary" onClick={maju}>{terakhir ? t('langkah.selesai') : t('umum.lanjut')}</button>
          </div>
        )}
        <div className="kemajuan-ldl">
          {linimasa.tahap.map((satu, nomor) => satu.langkah.length > 0 && (
            <button key={nomor} type="button" className="ruas" style={{ flex: satu.langkah.length }} onClick={event => keRuas(nomor, event)} title={satu.judul}
              aria-label={`${t('langkah.tahap_dari', { nomor: angka(String(nomor + 1)), total: angka(String(linimasa.tahap.length)) })}: ${satu.judul}`}>
              {satu.langkah.map((_, langkah) => {
                const nomorDatar = nomorDatarLangkah.get(`${nomor}:${langkah}`)!;
                return <i key={langkah} className={nomorDatar < indeks ? 'lewat' : nomorDatar === indeks ? 'kini' : undefined} />;
              })}
            </button>
          ))}
        </div>
      </footer>
      {lapisan && (
        <div className="lapisan-ldl" role="dialog" aria-label={lapisan === 'pohon' ? t('langkah.pohon_keluarga') : t('langkah.tabel_faraidh')}>
          <div className="atas-lainnya"><b>{lapisan === 'pohon' ? t('langkah.pohon_keluarga') : t('langkah.tabel_faraidh')}</b><button type="button" className="tautan-ldl" onClick={() => setLapisan(null)}>{t('umum.tutup')}</button></div>
          {lapisan === 'pohon' ? pohonPas : (
            <div className="wadah-tabel"><TabelLangkah kolom={linimasa.tabel[nomorBabak]!} hasil={babak[nomorBabak]!.hasil} ringkasan={babak[nomorBabak]!.ringkasan} sembunyiNominal={sembunyiNominal} {...selSampai(linimasa, urutan, indeks, nomorBabak)} kini={new Set()} /></div>
          )}
        </div>
      )}
      {konfirmasiBuang && (
        <DialogKonfirmasi judul={t('langkah.buang_rekaman_judul')} labelLanjut={t('langkah.buang_rekaman_lanjut')} bahaya saatBatal={() => setKonfirmasiBuang(false)}
          saatLanjut={() => { setKonfirmasiBuang(false); saatTutup(); }}>
          <p>{t('langkah.buang_rekaman_isi')}</p>
        </DialogKonfirmasi>
      )}
      {lainnyaTerbuka && (
        <div className="lainnya-ldl" role="dialog" aria-label={t('langkah.lainnya')}>
          <div className="atas-lainnya"><b>{t('langkah.lainnya')}</b><button type="button" className="tautan-ldl" onClick={() => setLainnyaTerbuka(false)}>{t('umum.tutup')}</button></div>
          <p className="sub-lainnya">{t('langkah.lompat_ke_tahap')}</p>
          <div className="tahapan-lainnya">
            {linimasa.tahap.map((satu, nomor) => satu.langkah.length > 0 && (
              <button key={nomor} type="button" aria-current={!semua && nomor === posisi.tahap} onClick={() => keTahap(nomor)}>{angka(String(nomor + 1))}. {satu.judul}</button>
            ))}
          </div>
          {!bisaMerekam() && <p className="catatan-lainnya">{t('langkah.rekam_tak_tersedia')}</p>} {/* HSL-173 */}
          {bisaMerekam() && <button type="button" className="baris-lainnya" onClick={mulaiMerekam}>{t('langkah.rekam')}<small>{t('langkah.rekam_taksiran', { menit: angka(String(Math.max(1, Math.round(lamaRekamMs / 60_000)))), mb: angka(String(taksiranMb(lamaRekamMs))) })}</small></button>}
          {sinema && <>
            <button type="button" className="baris-lainnya" onClick={gantiKecepatan}>{t('langkah.kecepatan', { kali: angka(String(kecepatan)) })}</button>
            <button type="button" className="baris-lainnya" aria-pressed={suaraNyala} aria-label={t('langkah.suara_nama')} onClick={gantiSuara}>{!adaSuara ? t('langkah.suara_tidak_tersedia') : suaraNyala ? t('langkah.suara_nyala') : t('langkah.suara_mati')}</button>
            {!adaSuara && <p className="catatan-lainnya">{t('langkah.suara_tak_ada')}</p>}
            <button type="button" className="baris-lainnya" onClick={() => { setLapisan('pohon'); setLainnyaTerbuka(false); }}>{t('langkah.lihat_pohon')}</button>
            {babak.length > 0 && <button type="button" className="baris-lainnya" onClick={() => { setLapisan('tabel'); setLainnyaTerbuka(false); }}>{t('langkah.lihat_tabel')}</button>}
          </>}
        </div>
      )}
    </div>,
    document.body,
  );
}

/** Panah penyebab → terdampak ("menghalangi", pengurangan bagian) hanya dari baris tahap ahli waris dan bagian; aturannya sama dengan ketukan di panel. */
function panahLangkah(linimasa: Linimasa, posisi: { tahap: number; langkah: number }, dataPeran: DataPeran, indeks: number): SorotLangkah['panah'] {
  const tahap = linimasa.tahap[posisi.tahap]!;
  if (tahap.id !== 'ahliWaris' && tahap.id !== 'bagian') return [];
  const bab = { judul: tahap.judul, kolom: tahap.id === 'ahliWaris' ? 'ahliWaris' as const : 'bagian' as const, daftarBaris: [tahap.langkah[posisi.langkah]!.narasi] };
  return sorotKetukan(bab, 0, dataPeran, indeks).panah;
}

const FOKUSABEL = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Tab dari elemen terakhir kembali ke pertama (dan sebaliknya); fokus yang sudah di luar dialog ditarik masuk. */
function jebakTab(event: KeyboardEvent, akar: HTMLElement | null): void {
  const daftar = [...(akar?.querySelectorAll<HTMLElement>(FOKUSABEL) ?? [])].filter(satu => satu.offsetParent !== null);
  if (daftar.length === 0) return;
  const pertama = daftar[0]!;
  const terakhir = daftar[daftar.length - 1]!;
  const aktif = document.activeElement;
  if (!akar!.contains(aktif)) { event.preventDefault(); (event.shiftKey ? terakhir : pertama).focus(); }
  else if (event.shiftKey && aktif === pertama) { event.preventDefault(); terakhir.focus(); }
  else if (!event.shiftKey && aktif === terakhir) { event.preventDefault(); pertama.focus(); }
}

function kolomPohonTerbuka(linimasa: Linimasa, urutan: ReturnType<typeof urutanLinimasa>, indeks: number): NonNullable<SorotLangkah['kolomTerbuka']> {
  const { terbuka } = selSampai(linimasa, urutan, indeks, babakDi(linimasa, urutan, indeks));
  const kolom = new Set<string>(['ahliWaris']);
  for (const kode of terbuka) kolom.add(kode.split(':')[0]!);
  if (kolom.has('nominal')) kolom.add('perOrang');
  return kolom as NonNullable<SorotLangkah['kolomTerbuka']>;
}
