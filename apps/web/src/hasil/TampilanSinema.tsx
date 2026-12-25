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
      isi.style.transform = ''; wadah.style.height = ''; wadah.style.overflow = '';
      const lebarAsli = isi.scrollWidth;
      if (!lebarAsli || !wadah.clientWidth) return;
      const skala = Math.max(SKALA_POHON_MINIMUM, Math.min(1, wadah.clientWidth / lebarAsli));
      if (skala === 1) return;
      isi.style.transform = `scale(${skala})`;
      wadah.style.height = `${isi.offsetHeight * skala}px`;
      // Tata letak asli masih selebar isi, jadi bilah gulir disembunyikan; kecuali pada skala terkecil pun tidak muat.
      if (lebarAsli * skala <= wadah.clientWidth + 1) wadah.style.overflow = 'hidden';
    };
    sesuaikan();
    window.addEventListener('resize', sesuaikan);
    return () => window.removeEventListener('resize', sesuaikan);
  });
  // Orang yang dibahas langkah ini (kelas sorot-langkah dipasang sesudah render, jadi diamati) digulirkan ke pandangan hanya bila di luar panggung.
  useEffect(() => {
    const wadah = luar.current;
    const bidang = wadah?.closest<HTMLElement>('.visual-sinema');
    if (!wadah || !bidang) return;
    const gulirKeOrangDibahas = () => {
      const orang = wadah.querySelector('.sorot-langkah');
      if (!orang) return false;
      // Mendatar yang menggulir adalah wadah pohon, tegak yang menggulir adalah bidang visualnya.
      const behavior = gerakKurang ? 'auto' as const : 'smooth' as const;
      const { x } = geseranKeOrang(orang.getBoundingClientRect(), wadah.getBoundingClientRect());
      if (x) wadah.scrollBy({ left: x, behavior });
      const { y } = geseranKeOrang(orang.getBoundingClientRect(), bidang.getBoundingClientRect());
      if (y) bidang.scrollBy({ top: y, behavior });
      return true;
    };
    if (gulirKeOrangDibahas()) return;
    const amati = new MutationObserver(() => { if (gulirKeOrangDibahas()) amati.disconnect(); });
    amati.observe(wadah, { subtree: true, attributes: true, attributeFilter: ['class'] });
    return () => amati.disconnect();
  }, [indeks, gerakKurang]);
  return <div className="pohon-sinema" ref={luar}><div className="pohon-sinema-isi" ref={dalam}>{children}</div></div>;
}
