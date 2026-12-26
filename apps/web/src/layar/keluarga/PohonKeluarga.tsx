// Gambar pohon keluarga: panel samping dan layar penuh. Menerima graf + isi tiap kotak dari pemanggil; memutuskan
// hanya letak, garis, dan kelompok mana yang dilipat. Arti warna, legenda, dan tooltip milik pemanggil.

import { useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import type { GrafKeluarga, IdOrang } from '@waris/engine';
import { PohonLayarPenuh, TooltipOrang, useUkuranLayar } from '../../hasil/PohonLayarPenuh';
import { PratinjauPohon } from '../../hasil/PratinjauPohon';
import { ringkaskanSampaiMuat, type Lipatan } from '../../isian/pohon/ringkas';
import { adalahLipatan, lipatYangWafat, tataPohon, type Tata } from '../../isian/pohon/tata';
import { kapital, kelasLambang, lambangDari, namaKelamin, type Lambang } from '../../isian/sebutan';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { Sebutan } from './BarisJawaban';

/** `label` = nama tombolnya (kosong = dinamai isinya); tanpa label, menekan kotak tidak melakukan apa-apa sehingga ia bukan tombol. */
export interface IsiKotak { warna: string; judul: string; hubungan: string; keadaan: string; label?: string; isi?: ReactNode; /** Dibacakan paling akhir, sesudah kelaminnya. */ petunjuk?: string }

interface Props {
  graf: GrafKeluarga;
  isi: (id: IdOrang) => IsiKotak;
  /** Yang hartanya bisa dipilih tidak pernah dilipat. */
  tetapTampil: (id: IdOrang) => boolean;
  /** Menentukan kakek nenek mana yang boleh dilipat. */
  sudahWafat: (id: IdOrang) => boolean;
  adaBelumLengkap?: (id: IdOrang) => boolean;
  saatPilih?: (id: IdOrang) => void;
  /** `bisaDiklik` = di pohon ini menekan kotaknya membuka isiannya. */
  tooltip?: (id: IdOrang, bisaDiklik: boolean) => ReactNode;
  kepala?: ReactNode;
  legenda?: (tampil: IdOrang[]) => ReactNode;
}

/** Lebar kotak, dan ruang tulisan di dalamnya (px). Di kotak sempit lambangnya sebaris dengan nama, jadi mengurangi baris pertama saja. */
export interface Bentuk { lebar: number; ruang: number; lambangSebaris: number; /** Tambahan tinggi bila isi kotak lebih dari sekadar nama. */ tepi?: number }
const BENTUK_LENGKAP: Bentuk = { lebar: 188, ruang: 129, lambangSebaris: 0 };
const BENTUK_SAMPING: Bentuk = { lebar: 122, ruang: 104, lambangSebaris: 24 };
/** Dipakai bila kotak biasa membuat pohonnya tidak muat di panel. */
const BENTUK_RAPAT: Bentuk = { lebar: 100, ruang: 82, lambangSebaris: 24 };
const HURUF_NAMA = { lebar: 8, tinggi: 17 };
const HURUF_KECIL = { lebar: 6.3, tinggi: 15 };
const TINGGI_KOTAK_MIN = 56;
const RUANG_TEPI_KOTAK = 18;
/** Lebih lebar dari ini, pohon di panel samping mengecil sampai sulit dibaca; anak-cucunya dijadikan daftar ke bawah. */
const LEBAR_MAKS_SAMPING = 430;
/** Lebih tinggi dari ini, ringkasan kasus di bawah pohon terdorong terlalu jauh; kelompoknya mulai dilipat. */
const TINGGI_NYAMAN_SAMPING = 560;
/** Layar penuh: kotaknya boleh diperbesar sampai segini di layar lebar. */
const ZOOM_PENUH_MAKS = 1.5;
const LEBAR_LAJUR_PX = 128;
const TEPI_PENUH_PX = 60;
/** Di bawah ini tulisan kotak sulit dibaca; kerabat jauh dilipat dulu, dan bisa ditampilkan lagi. */
const SKALA_TERBACA = 0.75;
/** Hanya layar selebar HP yang menyusun anak ke bawah. Di layar lebih lebar pohon tetap melebar per generasi; yang tidak muat digeser. */
export const LEBAR_LAYAR_HP = 640;
/** Judul, pilihan harta, dan keterangan warna di layar penuh. */
const TINGGI_KEPALA_PENUH_PX = 220;

const banyakBaris = (teks: string, ruang: number, lebarHuruf: number, terpakai = 0) => {
  let baris = 1;
  let terisi = terpakai;
  for (const kata of teks.split(' ')) {
    const lebar = kata.length * lebarHuruf;
    if (terisi > 0 && terisi + lebar > ruang) { baris++; terisi = 0; }
    // Satu kata yang lebih panjang dari kotaknya dipatahkan di tengah kata.
    const patah = Math.max(0, Math.ceil((terisi + lebar) / ruang) - 1);
    baris += patah;
    terisi += lebar - patah * ruang + lebarHuruf / 2;
  }
  return baris;
};
/** Semua kotak setinggi yang tulisannya paling panjang, supaya seragam dan tidak ada yang sesak. */
export const ukurKotak = (tulisan: Array<{ judul: string; kecil: string[] }>, { lebar, ruang, lambangSebaris, tepi = 0 }: Bentuk) => ({
  lebar, tinggi: Math.max(TINGGI_KOTAK_MIN, ...tulisan.map(({ judul, kecil }) => RUANG_TEPI_KOTAK + tepi + banyakBaris(judul, ruang, HURUF_NAMA.lebar, lambangSebaris) * HURUF_NAMA.tinggi
    + kecil.reduce((n, teks) => n + banyakBaris(teks, ruang, HURUF_KECIL.lebar) * HURUF_KECIL.tinggi, 0))),
});

interface Susunan { graf: GrafKeluarga; terlipat: Map<IdOrang, IdOrang[]>; ringkas: Map<IdOrang, Lipatan>; bentuk: Bentuk; tata: Tata }

export function PohonKeluarga({ graf, isi, tetapTampil, sudahWafat, adaBelumLengkap, saatPilih, tooltip, kepala, legenda }: Props) {
  const [penuh, setPenuh] = useState(false);
  const [ditunjuk, setDitunjuk] = useState<HTMLElement | null>(null);
  const [dibuka, setDibuka] = useState<ReadonlySet<IdOrang>>(new Set());
  const [semua, setSemua] = useState(false);
  const [terakhirDibuka, setTerakhirDibuka] = useState<IdOrang | null>(null);
  const pembuka = useRef<HTMLElement | null>(null);
  const layar = useUkuranLayar();
  /** 0 = belum terukur. */
  const [lebarPanel, setLebarPanel] = useState(0);
  const adaBelum = (kelompok: Lipatan) => !!adaBelumLengkap && kelompok.isi.some(adaBelumLengkap);
  const jangan = (id: IdOrang) => tetapTampil(id) || adalahLipatan(id);

  const ukur = (susunan: GrafKeluarga, terlipat: Map<IdOrang, IdOrang[]>, bentuk: Bentuk, ringkas: Map<IdOrang, Lipatan>) => ukurKotak([
    ...[...ringkas.values()].map(kelompok => ({ judul: kelompok.sebutan, kecil: [...(adaBelum(kelompok) ? [t('hitung.isian.pohon.ada_belum')] : []), t('hitung.isian.pohon.tampilkan')] })),
    ...[...terlipat.values()].map(orang => ({ judul: t('hitung.isian.pohon.kakek_nenek_ke_atas'), kecil: [t('hitung.isian.pohon.jumlah_wafat', { n: orang.length }), t('hitung.isian.pohon.tampilkan')] })),
    ...Object.keys(susunan.orang).filter(id => graf.orang[id]).map(id => {
      const { judul, hubungan, keadaan, warna } = isi(id);
      return { judul, kecil: [hubungan, warna === 'belum' ? '' : keadaan].filter(Boolean) };
    }),
  ], bentuk);

  const samping = useMemo((): Susunan => {
    const lipat = lipatYangWafat(graf, sudahWafat);
    // Selebar apa pohon boleh disusun supaya muat di panel tanpa tulisannya mengecil melewati batas.
    const lebarMuat = lebarPanel ? Math.min(LEBAR_MAKS_SAMPING, lebarPanel / SKALA_TERBACA) : LEBAR_MAKS_SAMPING;
    const coba = (bentuk: Bentuk): Susunan => {
      const susun = (susunan: GrafKeluarga, ringkas: Map<IdOrang, Lipatan>) => tataPohon(susunan, ukur(susunan, lipat.isi, bentuk, ringkas), lebarMuat);
      const hasil = ringkaskanSampaiMuat(lipat.graf, (susunan, ringkas) => { const { lebar, tinggi } = susun(susunan, ringkas); return lebar <= lebarMuat && tinggi <= TINGGI_NYAMAN_SAMPING; }, jangan);
      return { graf: hasil.graf, terlipat: lipat.isi, ringkas: hasil.lipatan, bentuk, tata: susun(hasil.graf, hasil.lipatan) };
    };
    const biasa = coba(BENTUK_SAMPING);
    return biasa.tata.lebar <= lebarMuat ? biasa : coba(BENTUK_RAPAT);
  }, [graf, isi, tetapTampil, sudahWafat, lebarPanel]);

  const lengkap = useMemo((): Susunan | null => {
    if (!penuh) return null;
    const lipat = semua || [...dibuka].some(adalahLipatan) ? { graf, isi: new Map<IdOrang, IdOrang[]>() } : lipatYangWafat(graf, sudahWafat);
    const [lebarLayar, tinggiLayar] = layar.split('x').map(Number) as [number, number];
    // Dipakai susunan pertama yang tampil utuh dengan ukuran asli, atau kalau tidak ada, yang paling besar di layar ini.
    const susun = (susunan: GrafKeluarga, ringkas: Map<IdOrang, Lipatan>) => {
      const kecil = ukur(susunan, lipat.isi, BENTUK_SAMPING, ringkas);
      const pilihan = [
        () => ({ bentuk: BENTUK_LENGKAP, tata: tataPohon(susunan, ukur(susunan, lipat.isi, BENTUK_LENGKAP, ringkas)), tambahan: LEBAR_LAJUR_PX }),
        () => ({ bentuk: BENTUK_SAMPING, tata: tataPohon(susunan, kecil), tambahan: 0 }),
        ...(lebarLayar <= LEBAR_LAYAR_HP ? [() => ({ bentuk: BENTUK_SAMPING, tata: tataPohon(susunan, kecil, 0), tambahan: 0 })] : []),
      ];
      let terbaik: { bentuk: Bentuk; tata: Tata; skala: number } | undefined;
      for (const buat of pilihan) {
        const { bentuk, tata, tambahan } = buat();
        const skala = Math.min(lebarLayar / (tata.lebar + tambahan + TEPI_PENUH_PX), Math.max(1, tinggiLayar - TINGGI_KEPALA_PENUH_PX) / tata.tinggi);
        if (!terbaik || skala > terbaik.skala) terbaik = { bentuk, tata, skala };
        if (skala >= 1) return { bentuk, tata, skala };
      }
      return terbaik!;
    };
    const { graf: susunan, lipatan } = semua ? { graf: lipat.graf, lipatan: new Map<IdOrang, Lipatan>() }
      : ringkaskanSampaiMuat(lipat.graf, (satu, ringkas) => susun(satu, ringkas).skala >= SKALA_TERBACA, jangan, dibuka);
    const { bentuk, tata } = susun(susunan, lipatan);
    return { graf: susunan, terlipat: lipat.isi, ringkas: lipatan, bentuk, tata };
  }, [penuh, graf, isi, tetapTampil, sudahWafat, semua, dibuka, layar]);

  const bukaPenuh = () => { pembuka.current = document.activeElement as HTMLElement | null; setDitunjuk(null); setPenuh(true); };
  const tutupSemua = () => { setSemua(false); setDibuka(new Set()); setTerakhirDibuka(null); };
  // Layar penuh dipasang ulang tiap susunannya berubah, jadi ia tidak tahu lagi siapa yang membukanya.
  const tutupPenuh = () => { flushSync(() => { setPenuh(false); tutupSemua(); }); pembuka.current?.focus(); };
  /** Layar tetap di orang tempat kelompok itu menempel (`RINGKAS:CUCU:<anak>`), atau di almarhum. */
  const bukaKelompok = (id: IdOrang) => { setTerakhirDibuka(graf.orang[id.split(':').at(-1)!]?.id ?? null); setDibuka(new Set([...dibuka, id])); };

  const gambar = (susunan: Susunan, saatLipatan: (id: IdOrang) => void, pilih?: (id: IdOrang) => void) => (
    <Bagan tata={susunan.tata} berlajur={susunan.bentuk === BENTUK_LENGKAP} sempit={susunan.bentuk !== BENTUK_LENGKAP} nama={graf.orang[graf.idPewaris]!.nama || t('hitung.almarhum').toLowerCase()} kotak={id => {
      if (adalahLipatan(id)) {
        return <button type="button" className="simpul lipatan" data-lipatan onClick={() => saatLipatan(id)}><b>{t('hitung.isian.pohon.kakek_nenek_ke_atas')}</b>
          <span>{t('hitung.isian.pohon.jumlah_wafat', { n: susunan.terlipat.get(id)!.length })}</span><span className="buka">{t('hitung.isian.pohon.tampilkan')}</span></button>;
      }
      const kelompok = susunan.ringkas.get(id);
      if (kelompok) {
        return <button type="button" className="simpul lipatan" data-ringkas onClick={() => saatLipatan(id)}><b><Sebutan teks={kelompok.sebutan} /></b>
          {adaBelum(kelompok) && <span>{t('hitung.isian.pohon.ada_belum')}</span>}<span className="buka">{t('hitung.isian.pohon.tampilkan')}</span></button>;
      }
      return <KotakOrang id={id} kelamin={lambangDari(graf.orang[id]!)} isi={isi(id)} saatPilih={pilih} />;
    }} />
  );
  const tampil = (susunan: Susunan) => [...susunan.tata.kotak.keys()].filter(id => graf.orang[id]);
  const adaLipatan = !!lengkap && lengkap.ringkas.size + lengkap.terlipat.size > 0;
  const tunjuk = (sasaran: EventTarget) => setDitunjuk((sasaran as Element).closest<HTMLElement>('[data-orang]'));

  const bisaDiklik = (id: IdOrang) => !!saatPilih && isi(id).label !== undefined;

  return <>
    <div className="panggung-pohon pohon-samping pohon-baru" onPointerLeave={() => setDitunjuk(null)} onClick={() => setDitunjuk(null)}
      onPointerOver={e => { if (e.pointerType !== 'touch') tunjuk(e.target); }} onFocus={e => tunjuk(e.target)} onBlur={() => setDitunjuk(null)}
      onKeyDown={e => { if (e.key === 'Escape' && ditunjuk) { e.stopPropagation(); setDitunjuk(null); } }}>
      {tooltip && ditunjuk?.isConnected && <TooltipOrang dekat={ditunjuk}>{tooltip(ditunjuk.dataset.orang!, bisaDiklik(ditunjuk.dataset.orang!))}</TooltipOrang>}
      {kepala}
      <PratinjauPohon skalaMaks={1} skalaMin={SKALA_TERBACA} interaktif tinggiMaks={Infinity} fokus=".w-almarhum" saatUkurLebar={setLebarPanel}>{gambar(samping, bukaPenuh, saatPilih)}</PratinjauPohon>
      {legenda?.(tampil(samping))}
      <button type="button" className="tautan-teks tautan-pohon-lengkap" onClick={bukaPenuh}>{t('hitung.kanvas.pohon_lengkap')}</button>
    </div>
    {lengkap && createPortal(<div className="pohon-baru"><PohonLayarPenuh key={`${semua}|${[...dibuka].join()}`} fokus={terakhirDibuka ? `[data-orang="${terakhirDibuka}"]` : '.w-almarhum'}
      zoomPasMaks={ZOOM_PENUH_MAKS} zoomPasMin={SKALA_TERBACA} pohon={gambar(lengkap, bukaKelompok)} saatTutup={tutupPenuh} bisaKetukOrang={false} kepala={kepala}
      {...(tooltip ? { penjelasanOrang: (id: IdOrang) => tooltip(id, false) } : {})}
      legenda={<>{legenda?.(tampil(lengkap))}
        {adaLipatan && <button type="button" className="lipat-lagi" onPointerDown={e => e.stopPropagation()} onClick={() => { setTerakhirDibuka(null); setSemua(true); }}>{t('hitung.isian.pohon.tampilkan_semua')}</button>}
        {(semua || dibuka.size > 0) && <button type="button" className="lipat-lagi" onPointerDown={e => e.stopPropagation()} onClick={tutupSemua}><Ikon nama="naik" ukuran={14} />{t('hitung.isian.pohon.sembunyikan_lagi')}</button>}</>} /></div>, document.body)}
  </>;
}

/** Selalu bisa difokus supaya tooltipnya terbaca dengan papan ketik, walaupun bukan tombol. */
export function KotakOrang({ id, kelamin, isi, saatPilih, atribut = {} }: { id: IdOrang; kelamin: Lambang; isi: IsiKotak; saatPilih: ((id: IdOrang) => void) | undefined;
  /** Sorotan dan urutan aliran milik pohon Hasil. */
  atribut?: HTMLAttributes<HTMLElement> }) {
  // Tombol yang dinamai isinya harus mulai dari nama orangnya, jadi kelaminnya dibacakan di akhir.
  const namaDulu = isi.label === '';
  const dalam = <><i className={kelasLambang(kelamin)} {...(namaDulu ? { 'aria-hidden': true } : { role: 'img', 'aria-label': namaKelamin(kelamin) })}>{kelamin}</i>
    <span className="tulisan"><b data-jk={kelamin}><Sebutan teks={isi.judul} /></b>{isi.hubungan && <span className="hubungan"><Sebutan teks={isi.hubungan} /></span>}
      {isi.keadaan && <span className={isi.warna === 'belum' ? 'hanya-pembaca' : 'keadaan'}>{isi.keadaan}</span>}{isi.isi}{namaDulu && <span className="hanya-pembaca">, {namaKelamin(kelamin)}{isi.petunjuk && `. ${isi.petunjuk}`}</span>}</span></>;
  const kelas = ['simpul', `w-${isi.warna}`, atribut.className].filter(Boolean).join(' ');
  return saatPilih && isi.label !== undefined
    ? <button type="button" {...atribut} data-orang={id} className={kelas} aria-label={isi.label ? kapital(isi.label) : undefined} onClick={() => saatPilih(id)}>{dalam}</button>
    : <div {...atribut} data-orang={id} className={kelas} tabIndex={0}>{dalam}</div>;
}

const LAJUR: Record<string, () => string> = {
  '-3': () => t('hitung.isian.pohon.lajur_buyut'), '-2': () => t('hitung.isian.pohon.lajur_kakek_nenek'), '-1': () => t('hitung.isian.pohon.lajur_orang_tua'),
  1: () => t('hitung.isian.pohon.lajur_anak'), 2: () => t('hitung.isian.pohon.lajur_cucu'), 3: () => t('hitung.isian.pohon.lajur_cicit'),
};
const namaLajur = (generasi: number, nama: string) => (generasi === 0 ? t('hitung.isian.pohon.lajur_seangkatan', { nama })
  : LAJUR[generasi]?.() ?? (generasi < 0 ? t('hitung.isian.pohon.lajur_atas_buyut') : t('hitung.isian.pohon.lajur_bawah_cicit')));

/** Garis + kotak pada posisi tetap; `berlajur` = tiap generasi diberi jalur dan namanya. */
export function Bagan({ tata, kotak, nama = '', berlajur = false, sempit }: { berlajur?: boolean; sempit: boolean; tata: Tata; kotak: (id: IdOrang) => ReactNode; nama?: string }) {
  const lajur = berlajur ? LEBAR_LAJUR_PX : 0;
  return (
    <div className={sempit ? 'bagan sempit' : 'bagan'} role="group" aria-label={t('hitung.pohon_keluarga')} style={{ width: tata.lebar + lajur, height: tata.tinggi }}>
      {berlajur && tata.baris.map(({ generasi, y }) => <div key={generasi} className="lajur" style={{ top: y - 10, height: tata.tinggiKotak + 20 }}><span>{namaLajur(generasi, nama)}</span></div>)}
      <svg aria-hidden="true" style={{ left: lajur }} width={tata.lebar} height={tata.tinggi}>
        <path pathLength={1} d={tata.ruas.map(({ titik: [a, b, c, d] }) => `M${a},${b}L${c},${d}`).join('')} />
        {tata.cincin.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={5} />)}
      </svg>
      {[...tata.kotak].map(([id, { x, y, lebar, tinggi }]) => <div key={id} className="tempat" style={{ left: x + lajur, top: y, width: lebar, height: tinggi }}>{kotak(id)}</div>)}
    </div>
  );
}
