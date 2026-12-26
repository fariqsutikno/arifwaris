// Tampilan Sinema: satu langkah = satu adegan. Panggung memuat visual terakhir tahap itu (harta, pohon, kotak) dan, bila langkah
// mengisi sel, tabel bertahap di bawahnya; papan memuat kalimat langkah. Takarir hanya tampil bila berbeda dari papan.
// Angka terbang dari papan (atau keterangan kotak) ke sel yang terisi.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { keTeksBiasa, type Linimasa } from '@waris/explain';
import { Baris } from '../layar/Penjelasan';
import { useGerakDikurangi } from '../tampilan';
import { HartaTabel, KotakHarta } from './KotakHarta';
import { MejaTaqdir } from './MejaTaqdir';
import { TabelLangkah } from './TabelLangkah';
import { terbangkanAngka } from './terbangAngka';
import { babakDi, selSampai, visualTerakhir, type PeragaBabak, type Posisi } from './urutanLinimasa';
import type { RingkasanHasil } from './ringkasan';
import { useSorot, type PeranSorot, type SorotLangkah } from './sorot';

interface Props {
  linimasa: Linimasa;
  urutan: Posisi[];
  indeks: number;
  babak: PeragaBabak[];
  ringkasanAkhir: RingkasanHasil;
  sembunyiNominal: boolean;
  pohon: ReactNode;
  kecepatan: number;
}

export function TampilanSinema({ linimasa, urutan, indeks, babak, ringkasanAkhir, sembunyiNominal, pohon, kecepatan }: Props) {
  const panggung = useRef<HTMLElement>(null);
  const gerakKurang = useGerakDikurangi();
  const posisi = urutan[indeks]!;
  const langkah = linimasa.tahap[posisi.tahap]!.langkah[posisi.langkah]!;
  const tahap = linimasa.tahap[posisi.tahap]!;
  const nomorBabak = babakDi(linimasa, urutan, indeks);
  const { terbuka, kini } = useMemo(() => selSampai(linimasa, urutan, indeks, nomorBabak), [linimasa, urutan, indeks, nomorBabak]);
  const ringkasanTahap = tahap.babak === undefined ? ringkasanAkhir : babak[tahap.babak]!.ringkasan;
  const harta = visualTerakhir(linimasa, urutan, indeks, 'harta', true);
  const kotak = visualTerakhir(linimasa, urutan, indeks, 'kotak', true);
  const meja = visualTerakhir(linimasa, urutan, indeks, 'meja', true);
  // Adegan penutup memuat tabel babak terakhir apa adanya (nama, bagian, Rp): jawaban "siapa dapat berapa" tak boleh hanya kalimat pecahan.
  const adeganPenutup = indeks === urutan.length - 1 && babak.length > 0;
  const adaTabel = (!!langkah.sel && tahap.babak !== undefined) || adeganPenutup;
  const pohonAktif = !harta && !kotak && !meja && !adaTabel && !langkah.sel && visualTerakhir(linimasa, urutan, indeks, 'pohon', true);
  const papan = keTeksBiasa(langkah.papan), takarir = keTeksBiasa(langkah.narasi);
  const papanLama = usePapanLama(langkah.papan, indeks, gerakKurang, kecepatan);

  useLayoutEffect(() => {
    const akar = panggung.current;
    if (!akar) return;
    // Di layar sempit tabel menggulir ke samping; bawa kolom yang sedang terisi ke tengah pandangan (HSL-048).
    const kolomAktif = akar.querySelector<HTMLElement>('th.aktif');
    const gulir = kolomAktif?.closest<HTMLElement>('.wadah-tabel');
    if (kolomAktif && gulir) gulir.scrollLeft += kolomAktif.getBoundingClientRect().left - gulir.getBoundingClientRect().left - (gulir.clientWidth - kolomAktif.offsetWidth) / 2;
    const sel = [...akar.querySelectorAll<HTMLElement>('td.kini > span:not(.rahasia)')];
    const keteranganKotak = [...akar.querySelectorAll<HTMLElement>('.ket-kotak span[data-orang]')];
    const papanEl = akar.querySelector<HTMLElement>('.papan-sinema');
    return terbangkanAngka(sel.map(sasaran => {
      const id = sasaran.closest('td')?.dataset.orang ?? '';
      return { sumber: keteranganKotak.find(span => span.dataset.orang!.split(' ').includes(id)) ?? papanEl, sasaran };
    }), gerakKurang, kecepatan);
  }, [indeks, gerakKurang]); // eslint-disable-line react-hooks/exhaustive-deps -- ganti kecepatan tak boleh mengulang penerbangan

  return (
    <div className="sinema-isi">
      <section className="panggung" ref={panggung}>
        <div className="visual-sinema" key={`tahap-${posisi.tahap}`}>
          {meja && <MejaTaqdir visual={meja} ringkasan={ringkasanAkhir} sebutan={tahap.nama ?? linimasa.nama} />}
          {harta && <HartaTabel baris={harta.baris} sembunyiNominal={sembunyiNominal} />}
          {kotak && <div className={adaTabel ? 'kotak-mini' : undefined}><KotakHarta visual={kotak} ringkasan={ringkasanTahap} sebutan={tahap.babak === undefined ? (tahap.nama ?? linimasa.nama) : undefined} /></div>}
          {pohonAktif && <PohonMuat indeks={indeks}>{pohon}</PohonMuat>}
          {adaTabel && (
            <div className="wadah-tabel">
              <TabelLangkah kolom={linimasa.tabel[nomorBabak]!} hasil={babak[nomorBabak]!.hasil} ringkasan={babak[nomorBabak]!.ringkasan} sembunyiNominal={sembunyiNominal} terbuka={terbuka} kini={kini} />
            </div>
          )}
        </div>
        {/* Wadah live tetap; hanya isinya yang berganti, supaya pembaca layar membacakannya (HSL-063). */}
        <div className="tumpuk-papan">
          {papanLama && <p className="papan-sinema papan-lama" aria-hidden="true"><Baris baris={papanLama} /></p>}
          <div className="live-sinema" aria-live="polite" aria-atomic="true"><p className="papan-sinema" key={`langkah-${indeks}`}><Baris baris={langkah.papan} /></p></div>
        </div>
      </section>
      {/* Slot takarir selalu ada (kosong bila sama dengan papan) supaya panggung dan papan tak bergeser antar-langkah (HSL-101). */}
      <p className="takarir">{takarir !== papan && takarir}</p>
    </div>
  );
}

/** Lama silang-pudar papan pada kecepatan 1: sama dengan animasi muncul-papan di CSS (yang ikut `--kecepatan`). */
const PUDAR_PAPAN_MS = 200;
type BarisPapan = Parameters<typeof Baris>[0]['baris'];

/** Papan langkah sebelumnya, ditahan sebentar supaya memudar saat papan baru muncul (silang-pudar). Tanpa gerak: tidak ada. */
function usePapanLama(papanKini: BarisPapan, indeks: number, gerakKurang: boolean, kecepatan: number): BarisPapan | null {
  const sebelumnya = useRef({ papan: papanKini, indeks });
  const [lama, setLama] = useState<BarisPapan | null>(null);
  useLayoutEffect(() => {
    const { papan, indeks: indeksLama } = sebelumnya.current;
    sebelumnya.current = { papan: papanKini, indeks };
    if (gerakKurang || indeks === indeksLama) return;
    setLama(papan);
    const pewaktu = setTimeout(() => setLama(null), PUDAR_PAPAN_MS / kecepatan);
    return () => clearTimeout(pewaktu);
  }, [indeks]);   // eslint-disable-line react-hooks/exhaustive-deps -- hanya berpindah langkah yang memicu
  return lama;
}

/** Geseran gulir minimum agar `orang` masuk ke `bidang`; 0 bila sudah terlihat seluruhnya. */
export function geseranKeOrang(orang: DOMRect, bidang: DOMRect): { x: number; y: number } {
  const sumbu = (awalOrang: number, akhirOrang: number, awalBidang: number, akhirBidang: number) =>
    awalOrang < awalBidang ? awalOrang - awalBidang : akhirOrang > akhirBidang ? Math.min(akhirOrang - akhirBidang, awalOrang - awalBidang) : 0;
  return { x: sumbu(orang.left, orang.right, bidang.left, bidang.right), y: sumbu(orang.top, orang.bottom, bidang.top, bidang.bottom) };
}

/** Peran yang menjadi pokok sebuah langkah, yang paling utama dulu: yang dibahas nasibnya, baru penyebabnya. */
const URUTAN_POKOK: PeranSorot[] = ['mahjub', 'bukan', 'fardh', 'ashabah', 'dzawilArham', 'ahliWaris', 'penyebab', 'pewaris'];

const bungkus = (daftar: Element[]) => {
  const kotak = daftar.map(orang => orang.getBoundingClientRect());
  return { left: Math.min(...kotak.map(k => k.left)), top: Math.min(...kotak.map(k => k.top)), right: Math.max(...kotak.map(k => k.right)), bottom: Math.max(...kotak.map(k => k.bottom)) };
};

/** Semua yang tersorot bila muat di pandangan; bila tidak, kedua ujung panahnya, lalu peran pokoknya; bila masih tidak,
 * satu orang: yang ditunjuk panah, atau yang pertama dari peran pokok. */
function sasaranSorot(sorot: Element[], panah: SorotLangkah['panah'], lebar: number, tinggi: number) {
  const milik = (ids: string[]) => sorot.filter(orang => ids.includes(orang.getAttribute('data-orang')!));
  const berpanah = milik(panah.flatMap(([dari, ke]) => [dari, ke]));
  const pokok = URUTAN_POKOK.map(peran => sorot.filter(orang => orang.classList.contains(`sorot-${peran}`))).find(daftar => daftar.length) ?? sorot;
  const terdampak = milik(panah.map(([, ke]) => ke));
  return [sorot, berpanah, pokok].filter(daftar => daftar.length).map(bungkus).find(k => k.right - k.left <= lebar && k.bottom - k.top <= tinggi)
    ?? bungkus((terdampak.length ? terdampak : pokok).slice(0, 1));
}

/** Pusatkan di wadah pohon (dua arah), lalu gulir leluhurnya secukupnya bila masih di luar layar (di HP wadahnya tidak menggulir tegak). */
function gulirKeSorot(wadah: HTMLElement, sorot: Element[], panah: SorotLangkah['panah'], behavior: ScrollBehavior) {
  let { left, top, right, bottom } = sasaranSorot(sorot, panah, wadah.clientWidth, wadah.clientHeight);
  for (let el: HTMLElement | null = wadah; el && el !== document.body; el = el.parentElement) {
    if (el !== wadah && !/auto|scroll/.test(`${getComputedStyle(el).overflowX} ${getComputedStyle(el).overflowY}`) && !el.matches('.visual-sinema')) continue;
    const pandang = el.getBoundingClientRect();
    const { x, y } = el === wadah
      ? { x: (left + right - pandang.left - pandang.right) / 2, y: (top + bottom - pandang.top - pandang.bottom) / 2 }
      : geseranKeOrang({ left, top, right, bottom } as DOMRect, pandang);
    // Yang benar-benar tergeser dibatasi ujung gulirnya; leluhur berikutnya menghitung dari posisi sesudahnya.
    // Dibulatkan: geseran sepersekian piksel membatalkan gulir halus yang sedang berjalan.
    const dx = Math.round(Math.max(-el.scrollLeft, Math.min(x, el.scrollWidth - el.clientWidth - el.scrollLeft)));
    const dy = Math.round(Math.max(-el.scrollTop, Math.min(y, el.scrollHeight - el.clientHeight - el.scrollTop)));
    if (!dx && !dy) continue;
    el.scrollBy({ left: dx, top: dy, behavior });
    left -= dx; right -= dx; top -= dy; bottom -= dy;
  }
}

/** Pohon lebih lebar dari panggung (390 px) dikecilkan sampai muat, bukan dipotong: langkah ini justru menyatakan siapa yang mewarisi (HSL-100). Garis pohon digambar di ruang lokal, jadi ikut mengecil. */
const SKALA_POHON_MINIMUM = 0.5;
export function PohonMuat({ indeks, children }: { indeks: number; children: ReactNode }) {
  const luar = useRef<HTMLDivElement>(null);
  const gerakKurang = useGerakDikurangi();
  const dalam = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const wadah = luar.current, isi = dalam.current;
    if (!wadah || !isi) return;
    const sesuaikan = () => {
      isi.style.transform = ''; wadah.style.height = ''; wadah.style.overflowX = '';
      const lebarAsli = isi.scrollWidth;
      if (!lebarAsli || !wadah.clientWidth) return;
      const skala = Math.max(SKALA_POHON_MINIMUM, Math.min(1, wadah.clientWidth / lebarAsli));
      if (skala === 1) return;
      isi.style.transform = `scale(${skala})`;
      wadah.style.height = `${isi.offsetHeight * skala}px`;
      // Tata letak asli masih selebar isi, jadi bilah gulir mendatar disembunyikan; kecuali pada skala terkecil pun tidak muat.
      if (lebarAsli * skala <= wadah.clientWidth + 1) wadah.style.overflowX = 'hidden';
    };
    sesuaikan();
    window.addEventListener('resize', sesuaikan);
    return () => window.removeEventListener('resize', sesuaikan);
  });
  // Orang yang dibahas langkah ini digeser ke pandangan. Diikutkan `langkah` sorot, bukan hanya `indeks`: sorotnya dipasang
  // LangkahDemiLangkah sesudah indeks berganti.
  const { langkah } = useSorot();
  useEffect(() => {
    const wadah = luar.current;
    if (!wadah) return;
    const geser = () => {
      const sorot = [...wadah.querySelectorAll('.sorot-langkah')];
      if (sorot.length) gulirKeSorot(wadah, sorot, langkah?.panah ?? [], gerakKurang ? 'auto' : 'smooth');
    };
    geser();
    // Selama papan lama memudar tinggi wadah belum tetap, jadi dipusatkan ulang tiap ukurannya berubah.
    if (typeof ResizeObserver === 'undefined') return;
    const amati = new ResizeObserver(geser);
    amati.observe(wadah);
    return () => amati.disconnect();
  }, [indeks, langkah, gerakKurang]);
  return <div className="pohon-sinema" ref={luar}><div className="pohon-sinema-isi" ref={dalam}>{children}</div></div>;
}
