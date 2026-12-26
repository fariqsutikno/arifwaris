// Satu kartu per almarhum. Kartu yang sedang diisi menampilkan deret pertanyaannya; yang lain menyusut jadi ringkasan
// dengan "Ubah", atau menunggu gilirannya. Menerima Kartu dari daftarKartu; pertanyaan aktif digambar pemanggil.

import type { KeadaanGharqa } from '@waris/engine';
import type { CSSProperties, ReactNode } from 'react';
import { ubahNama } from '../../checklist';
import type { Kasus } from '../../kasus';
import { daftarAlmarhum } from '../../keadaanDasar';
import { tempatOrang, type Kartu, type Pertanyaan } from '../../isian/pertanyaan';
import { sebutan, tampilkan } from '../../isian/sebutan';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { BarisRingkas, DaftarRingkas, JudulBernama } from './BarisJawaban';

interface Props {
  kasus: Kasus; daftarKartu: Kartu[]; nomor: number;
  /** Pertanyaan yang terbuka bila ada di kartu ini. */
  aktif: Pertanyaan | undefined;
  gambarAktif: (p: Pertanyaan) => ReactNode;
  saatUbah: (idTanya: string) => void;
  simpanNama: (kasus: Kasus) => void;
}

export function KartuAlmarhum({ kasus, daftarKartu, nomor, aktif, gambarAktif, saatUbah, simpanNama }: Props) {
  const { milik, daftar } = daftarKartu[nomor]!;
  const M = sebutan(kasus, milik);
  const judul = t('hitung.isian.kartu.judul', { nama: M });
  const sebelumnya = nomor > 0 ? sebutan(kasus, daftarKartu[nomor - 1]!.milik) : '';
  if (!aktif) {
    const beres = daftar.every(p => p.kurang === null);
    // Janin tidak ada di daftar orang pertanyaan mana pun, jadi ditambahkan sendiri di kartu tempat kehamilannya dijawab.
    const janin = Object.values(kasus.graf.orang).filter(o => o.statusHidup === 'dalamKandungan' && tempatOrang(kasus, o.id)?.milik === milik)
      .map(o => ({ ...tampilkan(kasus, o.id), judul: o.idIbu ? t('hitung.isian.ringkas.janin', { ibu: sebutan(kasus, o.idIbu) }) : sebutan(kasus, o.id), asal: '', keadaan: '' }));
    const rincian = [...daftar.flatMap(p => p.rincian ?? []), ...janin];
    return (
      <section className={beres ? 'kartu-almarhum beres' : 'kartu-almarhum menunggu'} aria-label={judul}>
        <span className="cek">{beres ? <Ikon nama="benar" ukuran={15} /> : nomor + 1}</span>
        <div className="isi"><b>{judul}</b>{beres && rincian.length ? <DaftarRingkas orang={rincian} />
          : <span>{beres ? t('hitung.isian.kartu.tanpa_tambahan') : nomor ? t('hitung.isian.kartu.menunggu', { nama: sebelumnya }) : t('hitung.isian.kartu.belum_lengkap')}</span>}</div>
        {beres && <button type="button" className="aksi-teks" aria-label={t('hitung.isian.kartu.ubah', { nama: M })} onClick={() => saatUbah(daftar[0]!.id)}>
          <Ikon nama="pensil" ukuran={15} />{t('hitung.isian.baris.ubah')}</button>}
      </section>
    );
  }
  const idJudul = `judul-${milik}`;
  // -1 = wafat bersamaan dengan almarhum pertama: hartanya sendiri, bukan terusan.
  const giliran = daftarAlmarhum(kasus).indexOf(milik);
  const heading = <h2 id={idJudul}>{judul}</h2>;
  const nama = kasus.graf.orang[milik]!.nama ?? '';
  return (
    <section className="grup" aria-labelledby={idJudul}>
      <div><span className="label">{daftarKartu.length > 1 ? t('hitung.isian.kartu.nomor', { nomor: nomor + 1, total: daftarKartu.length }) : t('hitung.isian.kartu.keluarga')}</span></div>
      {nomor === 0 ? heading : <JudulBernama siapa={M} minta={!nama} nilai={nama} saatIsi={isi => simpanNama({ ...kasus, graf: ubahNama(kasus.graf, milik, isi) })}>{heading}</JudulBernama>}
      {nomor > 0 && <p className="kecil redup sebab-kartu">{giliran < 0 ? sebabDibagiSendiri(kasus.gharqa!.keadaan, M, sebutan(kasus, kasus.graf.idPewaris))
        : giliran === 1 ? t('hitung.isian.kartu.diteruskan', { orang: sebutan(kasus, kasus.graf.idPewaris) }) : t('hitung.isian.kartu.diteruskan_belum_dibagi')}</p>}
      <ul className="deret-tanya">
        {daftar.map(p => {
          const susulan = p.tambahan ? ' susulan' : '';
          const gaya = { '--tingkat': p.tambahan?.tingkat ?? 0 } as CSSProperties;
          if (p === aktif) return <li key={p.id} className={`terbuka${susulan}`} style={gaya}>{gambarAktif(p)}</li>;
          if (p.kurang !== null || p.menunggu) return <li key={p.id} className={`belum${susulan}`} style={gaya}><span className="titik" />{p.teks}</li>;
          return <BarisRingkas key={p.id} label={p.pendek} judul={p.teks} tingkat={p.tambahan?.tingkat ?? 0} saatUbah={() => saatUbah(p.id)}
            isi={p.rincian?.length ? <DaftarRingkas orang={p.rincian} /> : p.ringkas} />;
        })}
      </ul>
    </section>
  );
}

/** Hanya menyebut yang dijawab pengguna tentang urutan wafatnya. */
function sebabDibagiSendiri(keadaan: KeadaanGharqa, orang: string, pertama: string): string {
  if (keadaan === 'serentak') return t('hitung.isian.kartu.wafat_serentak', { orang, pertama });
  if (keadaan === 'terlupakan') return t('hitung.isian.kartu.urutan_terlupa', { orang, pertama });
  return t('hitung.isian.kartu.siapa_dulu_tak_diketahui', { orang, pertama });
}
