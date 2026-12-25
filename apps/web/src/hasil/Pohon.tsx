// Pohon keluarga di kanvas hasil: node per orang (warna kelompok, gelap = almarhum, merah bergaris = terhalang,
// garis putus = tidak mewarisi),
// garis menikah (mendatar + lingkaran) dan garis keturunan (turun), diukur dari posisi node sesungguhnya.
// Saat langkah perhitungan diputar: panah sebab-akibat berlabel (mis. "menghalangi") digambar di atas node,
// hajb tampil sebagai bagian semula yang dicoret lalu diganti, dan keterangan warna sorotan tampil di pojok.
// Aliran harta (hanya CSS, urutan = urutan penerima di ringkasan): garis tergambar, bagian tiba satu per satu.
// Mode fokus membangun tabel bertahap: node menampilkan pecahan fardh dulu, saham/nominal baru di hasil akhir.

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { GrafKeluarga, IdOrang, StatusOrang } from '@waris/engine';
import { buatSebutSimpul } from '../checklist';
import { formatRupiah, namaOrang } from '../format';
import { keteranganMeninggal, type WaktuMeninggal } from '../penandaMeninggal';
import { AvatarOrang } from './AvatarOrang';
import { warnaOrang } from './warnaOrang';
import type { BentukPecahan, RingkasanHasil } from './ringkasan';
import { pecahanTeks } from './ringkasan';
import { LegendaSorot, useAtributOrang, useSorot } from './sorot';
import { jalurDariRuas, susunBingkai, susunGaris, type Bingkai } from './garisPohon';
import { kelompokSaudara } from './saudara';
import { BATAS_PER_BARIS, jumlahPerBaris, tataLetak, type TataLetak } from './tataLetak';
import { angka, panah, t } from '../terjemah';
import { sebutanAlmarhum } from '../keadaanOrang';

/** Avatar di kotak pohon; hanya tampil di pohon bergaya kaca (hero dan layar penuh), disembunyikan CSS di tempat lain. */
const UKURAN_AVATAR_NODE = 30;

interface Props {
  graf: GrafKeluarga;
  ringkasan: RingkasanHasil;
  urutanWafat: IdOrang[];
  bentuk: BentukPecahan;
  sedangMenebak: boolean;
  sembunyiNominal: boolean;
  saatPilih: (id: IdOrang) => void;
  /** Putar aliran harta: garis tergambar, lalu bagian tiba di tiap penerima. Kunci komponen berubah = putar ulang. */
  aliran?: boolean;
  /** Tombol kecil di bawah node orang itu (mis. tambah anak); tanpa ini pohon baca saja. */
  aksiNode?: (id: IdOrang) => ReactNode;
  /** Tahun meninggal bila diketahui; tanpa ini keterangan hanya "lebih dulu"/"sesudah almarhum". */
  tahunWafat?: (id: IdOrang) => number | undefined;
  /** Waktu meninggal menurut kasus (bersamaan, urutan terlupa, sesudah, lebih dulu); tanpa ini dianggap sebelum/sesudah menurut urutan wafat. */
  waktuMeninggal?: (id: IdOrang) => WaktuMeninggal | null;
}

export type PropsPohon = Props;

export function Pohon(props: Props) {
  const { graf, saatPilih, aliran } = props;
  const isiNode = useIsiNodeHasil(props);
  const { langkah } = useSorot();
  return <PohonDasar graf={graf} isiNode={isiNode} saatPilih={saatPilih} redup={!!langkah && langkah.peran.size > 0} aliran={!!aliran && !langkah} />;
}

/** Isi tiap kotak pohon Hasil, dipakai juga PohonHasil. `sorot` null = keadaan akhir, di luar langkah yang sedang diputar. */
export function useIsiNodeHasil({ graf, ringkasan, urutanWafat, bentuk, sedangMenebak, sembunyiNominal, aksiNode, tahunWafat, waktuMeninggal }: Props) {
  const penerima = new Map(ringkasan.penerima.map(orang => [orang.id, orang]));
  const urutan = new Map(ringkasan.penerima.map((orang, indeks) => [orang.id, indeks]));
  const terhalang = new Map(ringkasan.terhalang.map(orang => [orang.id, orang]));
  const ditahan = new Set((ringkasan.ditahan?.orang ?? []).map(orang => orang.id));
  const { langkah } = useSorot();
  const sebut = buatSebutSimpul(graf);
  const isiNodeDasar = (id: IdOrang, sorot: typeof langkah): IsiNode => {
    const orang = graf.orang[id]!;
    const almarhum = id === graf.idPewaris || urutanWafat.includes(id);
    const dapat = penerima.get(id);
    const halang = terhalang.get(id);
    const nama = id === graf.idPewaris ? orang.nama ?? sebutanAlmarhum(graf) : namaOrang(graf, ringkasan.statusOrang, id);
    // C5-2/C5-3: simpul penghubung disebut menurut hubungannya; yang meninggal bergaris abu dengan keterangan, bukan pucat atau dicoret.
    if (orang.penghubung) return { kelas: 'penghubung', tambahan: 'meninggal', peran: keteranganMeninggal('lebihDulu', tahunWafat?.(id)), nama: sebut(id) };
    if (id === graf.idPewaris) return { kelas: 'almarhum', peran: orang.nama ? sebutanAlmarhum(graf) : '', nama };
    if (almarhum) return { kelas: 'meninggal', peran: keteranganMeninggal(waktuMeninggal?.(id) ?? 'sesudah', tahunWafat?.(id)), nama };
    if (orang.statusHidup === 'wafat') return { kelas: 'meninggal', peran: keteranganMeninggal(waktuMeninggal?.(id) ?? 'lebihDulu', tahunWafat?.(id)), nama };
    if (sedangMenebak) return { kelas: dapat || halang ? `g-${(dapat ?? halang)!.kelompok}` : 'putus', peran: '', nama };
    const ubah = sorot?.ubah?.get(id);
    if (ubah) return { kelas: dapat ? `g-${dapat.kelompok}` : 'terhalang', peran: '', nama, isi: <UbahNode key={sorot!.ketukan} ubah={ubah} /> };
    if (dapat && sorot?.kolomTerbuka && !sorot.kolomTerbuka.has('perOrang')) {
      const bagianTerbuka = sorot.kolomTerbuka.has('bagian') && (sorot.kolom !== 'bagian' || !sorot.terungkap || sorot.terungkap.has(id));
      return { kelas: `g-${dapat.kelompok}`, peran: '', nama, isi: <span className="dapat-node"><span className="frac">{bagianTerbuka ? bagianFardh(dapat) : '?'}</span></span> };
    }
    if (dapat) return {
      kelas: `g-${dapat.kelompok}`, peran: '', nama, urut: urutan.get(id)!,
      teks: [pecahanTeks(dapat.saham, ringkasan.penyebut, bentuk), sembunyiNominal ? t('hitung.rp') : formatRupiah(dapat.nominal)],
      isi: <span className="dapat-node"><span className="frac">{pecahanTeks(dapat.saham, ringkasan.penyebut, bentuk)}</span>
        <span className="angka">{sembunyiNominal ? t('hitung.rp') : formatRupiah(dapat.nominal)}</span></span>,
    };
    const alasan = (teks: string) => ({ teks: [teks], isi: <span className="alasan-node">{teks}</span> });
    if (ditahan.has(id)) return { kelas: 'putus', peran: '', nama, ...alasan(t('hitung.pohon.ditahan')) };
    if (halang) return { kelas: 'terhalang', peran: t('hitung.terhalang'), nama, ...alasan(halang.alasan) };
    return { kelas: 'putus', peran: '', nama, ...alasan(alasanTidakMewarisi(ringkasan.statusOrang[id])) };
  };
  return (id: IdOrang, sorot = langkah): IsiNode => {
    const aksi = aksiNode?.(id);
    const dasar = { ...isiNodeDasar(id, sorot), warna: warnaOrang(ringkasan, id) };
    // HSL-143: penghubung dibuat sistem untuk menyambung generasi; pohon tak menyatakan fakta yang tak diberikan pengguna, jadi bukan "meninggal sebelum almarhum".
    if (graf.orang[id]?.penghubung && !tahunWafat?.(id)) return { ...dasar, tambahan: '', peran: t('hitung.pohon.penghubung_tak_disebut'), ...(aksi && { aksi }) };
    return aksi ? { ...dasar, aksi } : dasar;
  };
}

/** HSL-146: simpul bergaris putus menyebut alasannya bila engine memberi: talak ba'in [R02-3], atau dzawil arham yang kalah dari ahli waris pokok [R14-1..R14-5]. */
export function alasanTidakMewarisi(status: StatusOrang | undefined): string {
  if (status?.jenis !== 'bukanAhliWaris') return t('hitung.tidak_mewarisi');
  if (status.rujukanAturan === 'R02-3') return t('hitung.pohon.alasan_talak_bain');
  return status.alasan === 'dzawil arham' ? t('hitung.pohon.alasan_dzawil_arham') : t('hitung.tidak_mewarisi');
}

/** Bagian sebelum dijadikan saham: "1/8", "1/6 + sisa", atau "sisa". */
const bagianFardh = ({ fardh, ashabah }: { fardh?: { n: bigint; d: bigint }; ashabah: boolean }) =>
  fardh ? `${angka(`${fardh.n}/${fardh.d}`)}${ashabah ? t('hitung.sisa') : ''}` : t('hitung.sisa_2');

function UbahNode({ ubah }: { ubah: { dari: string; menjadi: string } }) {
  return <span className="ubah-node"><s>{ubah.dari}</s><span aria-hidden="true">{panah()}</span><b>{ubah.menjadi}</b></span>;
}

export interface IsiNode { /** Warna avatar (warnaOrang.ts); tanpa ini warna per nama. */ warna?: string; /** Tulisan di dalam `isi`, untuk memperkirakan tinggi kotak di PohonHasil. */ teks?: string[]; /** Urutan tiba bagian pada aliran harta (indeks penerima); tanpa ini node hanya memudar masuk. */ urut?: number; kelas: string; /** Kelas tambahan yang tidak dipakai logika pohon (mis. gaya menurut keadaan). */ tambahan?: string; peran: string; nama: string; isi?: ReactNode; /** Tombol kecil di pojok node (mis. hapus); node jadi kotak biasa, bukan tombol. */ aksi?: ReactNode; /** Simpul bukan orang (mis. ringkasan saudara): tanpa avatar. */ tanpaAvatar?: boolean }

/** Tata letak + garis pohon untuk graf apa pun; isi tiap node ditentukan pemanggil. */
export function PohonDasar({ graf, isiNode, saatPilih, redup = false, aliran = false, maksPerBaris = BATAS_PER_BARIS, pilihPenghubung = false, labelPilih, bisaPilih, bingkaiSaudara = true }: {
  graf: GrafKeluarga; isiNode: (id: IdOrang) => IsiNode; saatPilih?: (id: IdOrang) => void; redup?: boolean; aliran?: boolean;
  /** Batas node per baris tampilan; panggung sempit memakai batas lebih kecil. */
  maksPerBaris?: number;
  /** Penghubung (orang tanpa nama buatan sistem) ikut bisa dipilih, mis. untuk diberi nama. */
  pilihPenghubung?: boolean;
  /** Label tombol node bila bisa dipilih; bawaan: "lihat penjelasan". */
  labelPilih?: (nama: string) => string;
  /** Menyaring simpul yang bisa dipilih (bawaan semua); yang tidak lolos tampil sebagai kotak biasa, bukan tombol. */
  bisaPilih?: (id: IdOrang) => boolean;
  /** Bingkai putus-putus berlabel (kandung, seayah, seibu) di sekitar saudara pewaris; mati untuk pohon mungil. */
  bingkaiSaudara?: boolean;
}) {
  const letak = tataLetak(graf);
  const wadah = useRef<HTMLDivElement>(null);
  const garis = useGarisPohon(wadah, letak, bingkaiSaudara ? kelompokSaudara(graf).map(k => ({ label: labelBingkai(k.jenis), anak: k.anak })) : []);
  const atribut = useAtributOrang();
  return (
    <div className="pohon-wadah">
      {redup && <LegendaSorot />}
      <div className={['pohon', redup && 'redup', aliran && 'aliran'].filter(Boolean).join(' ')} ref={wadah} role="group" aria-label={t('hitung.pohon_keluarga')}>
        {garis.bingkai.map(({ kiri, atas, lebar, tinggi, label }, urutan) => (
          <div key={`${kiri}-${atas}-${urutan}`} className="bingkai-saudara" aria-hidden="true" style={{ left: kiri, top: atas, width: lebar, height: tinggi }}>{label && <span>{label}</span>}</div>
        ))}
        <svg className="garis-pohon" aria-hidden="true">
          <path d={garis.jalur} pathLength={1} />
          {garis.cincin.map(([x, y], urutan) => <circle key={`${x}-${y}-${urutan}`} cx={x} cy={y} r={5} />)}
        </svg>
        <LapisanPanah wadah={wadah} />
        {letak.baris.map((baris, indeksBaris) => (
          <div className="pohon-baris" key={indeksBaris} style={lebarMaksBaris(baris.length, maksPerBaris)}>
            {baris.map(id => {
              const node = isiNode(id);
              const { className, ...pemicu } = atribut(id);
              const bisaDipilih = !!saatPilih && (node.kelas !== 'penghubung' || pilihPenghubung) && (bisaPilih?.(id) ?? true);
              if (!bisaDipilih) {
                return (
                  <div key={id} {...pemicu} className={['node-orang', node.kelas, node.tambahan, className].filter(Boolean).join(' ')} style={styleUrut(node)} role="group" aria-label={node.nama}>
                    {node.kelas !== 'penghubung' && !node.tanpaAvatar && <AvatarOrang nama={node.nama} warna={node.warna} ukuran={UKURAN_AVATAR_NODE} />}
                    {node.peran && <span className="peran-node">{node.peran}</span>}
                    <b>{node.nama}</b>
                    {node.isi}
                    {node.aksi}
                  </div>
                );
              }
              const tombolNode = (
                <button key={id} type="button" {...pemicu} className={['node-orang', node.kelas, node.tambahan, className].filter(Boolean).join(' ')} style={styleUrut(node)}
                  {...(labelPilih && { 'aria-label': labelPilih(node.nama) })}
                  onClick={() => saatPilih?.(id)}>
                  {node.kelas !== 'penghubung' && !node.tanpaAvatar && <AvatarOrang nama={node.nama} warna={node.warna} ukuran={UKURAN_AVATAR_NODE} />}
                  {node.peran && <span className="peran-node">{node.peran}</span>}
                  <b>{node.nama}</b>
                  {node.isi}
                  {!labelPilih && <span className="sembunyi-visual">. {t('hitung.pohon.petunjuk_lihat_penjelasan')}</span>}
                </button>
              );
              // Tombol tidak boleh bersarang: aksi diletakkan di samping tombol node.
              return node.aksi ? <div key={id} className="node-dengan-aksi">{tombolNode}{node.aksi}</div> : tombolNode;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Panah sebab-akibat langkah yang sedang diputar, di atas kotak di dalam `wadah` (dicari lewat data-orang). */
export function LapisanPanah({ wadah }: { wadah: React.RefObject<HTMLDivElement> }) {
  const { langkah } = useSorot();
  const panah = usePanahSorot(wadah, langkah?.panah ?? []);
  return <>
    {panah.length > 0 && (
      <svg className="panah-pohon" aria-hidden="true" key={langkah?.ketukan}>
        <defs><marker id="ujung-panah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" /></marker></defs>
        {panah.map(({ jalur }) => <path key={jalur} d={jalur} pathLength={1} markerEnd="url(#ujung-panah)" />)}
      </svg>
    )}
    {/* Beberapa penyebab ke orang yang sama cukup satu label. */}
    {panah.filter((isi, urutan) => panah.findIndex(lain => lain.ke === isi.ke && lain.label === isi.label) === urutan)
      .map(({ jalur, x, y, label }) => <span key={`${langkah?.ketukan}${jalur}`} className="label-panah" style={{ left: x, top: y }}>{label}</span>)}
  </>;
}

/** Satu baris yang melebihi batas dibungkus rata (jumlahPerBaris di tataLetak.ts); lebar maksimumnya dihitung dari lebar node di CSS. */
function lebarMaksBaris(jumlah: number, maks: number): CSSProperties | undefined {
  if (jumlah <= maks) return undefined;
  const perBaris = jumlahPerBaris(jumlah, maks);
  // Lebar dan jarak node adalah variabel CSS (--lebar-node, --jarak-node) supaya konteks sempit (panggung wizard) bisa memperkecilnya.
  return { maxWidth: `calc(${perBaris} * var(--lebar-node) + ${perBaris - 1} * var(--jarak-node))` };
}

const styleUrut = (node: IsiNode): CSSProperties | undefined => (node.urut === undefined ? undefined : ({ '--urut': Math.min(node.urut, 8) } as CSSProperties));

/** Skala tampil elemen (pratinjau dan layar penuh memakai transform: scale): garis digambar di ruang lokal, jadi ukuran layar dibagi skala. */
const skalaTampil = (elemen: HTMLElement) => (elemen.offsetWidth ? elemen.getBoundingClientRect().width / elemen.offsetWidth : 1) || 1;

/** Jalur panah melengkung dari tepi node asal ke tepi node tujuan (+ titik tengah untuk labelnya), diukur ulang tiap daftar panah berubah. */
function usePanahSorot(wadah: React.RefObject<HTMLDivElement>, daftarPanah: Array<[IdOrang, IdOrang, string]>) {
  const [jalur, setJalur] = useState<Array<{ jalur: string; ke: IdOrang; x: number; y: number; label: string }>>([]);
  const kunci = JSON.stringify(daftarPanah);
  useLayoutEffect(() => {
    const elemen = wadah.current;
    if (!elemen || daftarPanah.length === 0) { setJalur([]); return; }
    const dasar = elemen.getBoundingClientRect();
    const skala = skalaTampil(elemen);
    const pusat = (id: IdOrang) => {
      const node = [...elemen.querySelectorAll<HTMLElement>('[data-orang]')].find(isi => isi.dataset.orang === id);
      if (!node) return null;
      const r = node.getBoundingClientRect();
      return { x: ((r.left + r.right) / 2 - dasar.left) / skala, y: ((r.top + r.bottom) / 2 - dasar.top) / skala, rx: r.width / 2 / skala, ry: r.height / 2 / skala };
    };
    setJalur(daftarPanah.flatMap(([dari, ke, label]) => {
      const a = pusat(dari);
      const b = pusat(ke);
      if (!a || !b) return [];
      // Mulai dan berhenti di tepi kotak node (bukan di tengahnya), lalu lengkungkan sedikit supaya tidak menimpa garis keluarga.
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const tepi = (kotak: typeof a, arah: number) => Math.min(kotak.rx / Math.abs(dx || 1e-6), kotak.ry / Math.abs(dy || 1e-6)) * arah;
      const ta = tepi(a, 1);
      const tb = tepi(b, 1);
      const x1 = a.x + dx * ta; const y1 = a.y + dy * ta;
      const x2 = b.x - dx * tb; const y2 = b.y - dy * tb;
      const lengkung = 0.2;
      const cx = (x1 + x2) / 2 - (y2 - y1) * lengkung;
      const cy = (y1 + y2) / 2 + (x2 - x1) * lengkung;
      // Titik tengah kurva kuadrat (t = 0.5) untuk label panah.
      return [{ jalur: `M${x1},${y1}Q${cx},${cy} ${x2},${y2}`, ke, x: (x1 + 2 * cx + x2) / 4, y: (y1 + 2 * cy + y2) / 4, label }];
    }));
  }, [wadah, kunci]);
  return jalur;
}

const labelBingkai = (jenis: 'kandung' | 'sebapak' | 'seibu') =>
  jenis === 'kandung' ? t('hitung.pohon.bingkai_kandung') : jenis === 'sebapak' ? t('hitung.pohon.bingkai_seayah') : t('hitung.pohon.bingkai_seibu');

/** Ukur posisi node lalu susun jalur SVG: garis menikah antar orang tua, batang turun, dan cabang ke tiap anak. */
function useGarisPohon(wadah: React.RefObject<HTMLDivElement>, letak: TataLetak, kelompok: Array<{ label: string; anak: IdOrang[] }>) {
  const [garis, setGaris] = useState<{ jalur: string; cincin: Array<[number, number]>; bingkai: Bingkai[] }>({ jalur: '', cincin: [], bingkai: [] });
  const kunciLetak = JSON.stringify([letak, kelompok]);
  useLayoutEffect(() => {
    const elemen = wadah.current;
    if (!elemen) return;
    const gambar = () => {
      const dasar = elemen.getBoundingClientRect();
      const skala = skalaTampil(elemen);
      const kotak = (id: IdOrang) => {
        const node = elemen.querySelector<HTMLElement>(`[data-orang="${id}"]`);
        if (!node) return null;
        const r = node.getBoundingClientRect();
        return { kiri: (r.left - dasar.left) / skala, kanan: (r.right - dasar.left) / skala, atas: (r.top - dasar.top) / skala, bawah: (r.bottom - dasar.top) / skala,
          tengahX: ((r.left + r.right) / 2 - dasar.left) / skala, tengahY: ((r.top + r.bottom) / 2 - dasar.top) / skala };
      };
      const { ruas, cincin } = susunGaris(kotak, letak);
      setGaris({ jalur: jalurDariRuas(ruas), cincin, bingkai: susunBingkai(kotak, kelompok) });
    };
    gambar();
    const pengamat = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(gambar);
    pengamat?.observe(elemen);
    return () => pengamat?.disconnect();
  }, [wadah, kunciLetak]);
  return garis;
}
