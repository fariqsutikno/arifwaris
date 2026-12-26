// Pohon Hasil, berbentuk sama dengan pohon isian (tata letak dan kotaknya). Menerima graf + ringkasan seperti <Pohon/>;
// isi tiap kotak tetap dari Pohon.tsx. Tidak ada kotak lipatan: semua yang diisi pengguna, termasuk semua penerima, tergambar.

import { useMemo, useRef, type CSSProperties } from 'react';
import type { IdOrang } from '@waris/engine';
import { namaOrang } from '../format';
import { lipatYangWafat, tataPohon } from '../isian/pohon/tata';
import { lambangDari } from '../isian/sebutan';
import { Bagan, KotakOrang, LEBAR_LAYAR_HP, ukurKotak, type Bentuk, type IsiKotak } from '../layar/keluarga/PohonKeluarga';
import { t } from '../terjemah';
import { useUkuranLayar } from './PohonLayarPenuh';
import { LapisanPanah, useIsiNodeHasil, type IsiNode, type PropsPohon } from './Pohon';
import { LegendaSorot, useAtributOrang, useSorot } from './sorot';

/** Lebih lebar dari kotak isian: rupiah miliaran harus muat sebaris. */
export const BENTUK_HASIL: Bentuk = { lebar: 150, ruang: 132, lambangSebaris: 24, tepi: 8 };

export function PohonHasil(props: PropsPohon) {
  const { graf, ringkasan, saatPilih, aliran, sedangMenebak } = props;
  const isiNode = useIsiNodeHasil(props);
  const atribut = useAtributOrang();
  const { langkah } = useSorot();
  const wadah = useRef<HTMLDivElement>(null);
  useUkuranLayar();
  const lebarMaks = window.innerWidth <= LEBAR_LAYAR_HP ? 0 : Infinity;
  // Orang buatan sistem di atas orang tua tidak digambar, sama dengan pohon isian, supaya bentuk keluarganya tidak berubah.
  const susunan = useMemo(() => lipatYangWafat(graf, () => false).graf, [graf]);
  const tanpaNama = useMemo(() => ({ ...graf, orang: Object.fromEntries(Object.entries(graf.orang).map(([id, { nama: _nama, ...orang }]) => [id, orang])) }), [graf]);
  // Seperti isian: nama besar, hubungannya di bawah.
  const namaKotak = (id: IdOrang, node: IsiNode): Pick<IsiKotak, 'judul' | 'hubungan'> => {
    const { nama } = graf.orang[id]!;
    return nama && id !== graf.idPewaris ? { judul: nama, hubungan: namaOrang(tanpaNama, ringkasan.statusOrang, id) } : { judul: node.nama, hubungan: '' };
  };
  const keKotak = (id: IdOrang, node: IsiNode): IsiKotak => ({
    warna: warnaKotak(node, sedangMenebak), ...namaKotak(id, node), keadaan: node.peran, isi: node.isi,
    // Penghubung tidak punya penjelasan untuk dibuka.
    ...(node.kelas === 'penghubung' ? {} : { label: '', petunjuk: t('hitung.pohon.petunjuk_lihat_penjelasan') }),
  });
  // Ukuran dari keadaan akhir, supaya pohon tidak melompat saat langkah diputar.
  const ukuran = ukurKotak(Object.keys(susunan.orang).map(id => {
    const node = isiNode(id, null);
    const { judul, hubungan } = namaKotak(id, node);
    return { judul, kecil: [hubungan, node.peran, ...(node.teks ?? [])].filter(Boolean) };
  }), BENTUK_HASIL);
  const tata = useMemo(() => tataPohon(susunan, ukuran, lebarMaks), [susunan, ukuran.lebar, ukuran.tinggi, lebarMaks]);
  const redup = !!langkah && langkah.peran.size > 0;
  return (
    <div className={['pohon-baru pohon-hasil', redup && 'redup', aliran && !langkah && 'aliran'].filter(Boolean).join(' ')}>
      {redup && <LegendaSorot />}
      <div className="bidang-pohon" ref={wadah}>
        <Bagan tata={tata} sempit kotak={id => {
          const node = isiNode(id);
          const { 'data-orang': _id, ...pemicu } = atribut(id);
          return <>
            <KotakOrang id={id} kelamin={lambangDari(graf.orang[id]!)} isi={keKotak(id, node)} saatPilih={saatPilih}
              atribut={{ ...pemicu, ...(node.urut !== undefined && { style: { '--urut': Math.min(node.urut, 8) } as CSSProperties }) }} />
            {node.aksi}
          </>;
        }} />
        <LapisanPanah wadah={wadah} />
      </div>
    </div>
  );
}

function warnaKotak({ kelas, tambahan }: IsiNode, sedangMenebak: boolean): string {
  // Saat menebak, kotak tidak boleh membedakan penerima, yang terhalang, dan yang tidak mewarisi.
  if (sedangMenebak && (kelas === 'putus' || kelas.startsWith('g-'))) return 'tidak-dapat';
  if (kelas === 'almarhum' || kelas === 'terhalang' || kelas === 'putus') return kelas;
  if (kelas === 'meninggal' || tambahan === 'meninggal') return 'wafat';
  return kelas === 'penghubung' ? 'penghubung' : 'dapat';
}
