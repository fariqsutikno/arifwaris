// Tampilan Sinema: satu langkah = satu adegan. Panggung memuat visual terakhir tahap itu (harta, pohon, kotak) dan, bila langkah
// mengisi sel, tabel bertahap di bawahnya; papan memuat kalimat langkah. Takarir hanya tampil bila berbeda dari papan.
// Angka terbang dari papan (atau keterangan kotak) ke sel yang terisi.

import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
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
}

export function TampilanSinema({ linimasa, urutan, indeks, babak, ringkasanAkhir, sembunyiNominal, pohon }: Props) {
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
    }), gerakKurang);
  }, [indeks, gerakKurang]);

  return (
    <div className="sinema-isi">
      <section className="panggung" ref={panggung}>
        <div className="visual-sinema" key={`tahap-${posisi.tahap}`}>
          {meja && <MejaTaqdir visual={meja} ringkasan={ringkasanAkhir} sebutan={linimasa.nama} />}
          {harta && <HartaTabel baris={harta.baris} sembunyiNominal={sembunyiNominal} />}
          {kotak && <div className={adaTabel ? 'kotak-mini' : undefined}><KotakHarta visual={kotak} ringkasan={ringkasanTahap} sebutan={tahap.babak === undefined ? linimasa.nama : undefined} /></div>}
          {pohonAktif && <PohonMuat>{pohon}</PohonMuat>}
          {adaTabel && (
            <div className="wadah-tabel">
              <TabelLangkah kolom={linimasa.tabel[nomorBabak]!} hasil={babak[nomorBabak]!.hasil} ringkasan={babak[nomorBabak]!.ringkasan} sembunyiNominal={sembunyiNominal} terbuka={terbuka} kini={kini} />
            </div>
          )}
        </div>
        {/* Wadah live tetap; hanya isinya yang berganti, supaya pembaca layar membacakannya (HSL-063). */}
        <div className="live-sinema" aria-live="polite" aria-atomic="true"><p className="papan-sinema" key={`langkah-${indeks}`}><Baris baris={langkah.papan} /></p></div>
      </section>
      {/* Slot takarir selalu ada (kosong bila sama dengan papan) supaya panggung dan papan tak bergeser antar-langkah (HSL-101). */}
      <p className="takarir">{takarir !== papan && takarir}</p>
    </div>
  );
}

/** Pohon lebih lebar dari panggung (390 px) dikecilkan sampai muat, bukan dipotong: langkah ini justru menyatakan siapa yang mewarisi (HSL-100). Garis pohon digambar di ruang lokal, jadi ikut mengecil. */
const SKALA_POHON_MINIMUM = 0.5;
function PohonMuat({ children }: { children: ReactNode }) {
  const luar = useRef<HTMLDivElement>(null);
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
      wadah.style.overflow = 'hidden'; // tata letak asli masih selebar isi; tanpa ini muncul bilah gulir
    };
    sesuaikan();
    window.addEventListener('resize', sesuaikan);
    return () => window.removeEventListener('resize', sesuaikan);
  });
  return <div className="pohon-sinema" ref={luar}><div className="pohon-sinema-isi" ref={dalam}>{children}</div></div>;
}
