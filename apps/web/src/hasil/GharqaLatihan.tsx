// Soal gharqa (spec B7, mockup tab Gharqa): langkah keputusan dulu, lalu satu tabel biasa per harta.
//   Menerima: SoalGharqa dari @waris/latihan, jangkar tiap tabel (dipilih Hasil), aksi ke kartu induk.
//   Memutuskan: keputusan dinilai dulu; tabel baru muncul bila keputusan benar dan harta ada (ditahan: tanpa angka).
//   Menyerahkan: SATU rangkaian percobaan ke Hasil: benarSemua hanya bila keputusan dan semua tabel benar (XP sekali).
//   Tangga bantuan hanya di tabel harta; langkah keputusan (3 pilihan) tetap tanpa bantuan. Isian tiap tabel harta tersimpan per soal.

import { useRef, useState } from 'react';
import { t } from '../terjemah';
import type { IsianGharqa, IsianTabel, Jangkar, KeputusanGharqa, PercobaanTabel, SoalGharqa } from '@waris/latihan';
import { TabelLatihan, type BantuanTabel } from './TabelLatihan';
import { Tebal } from './Tebal';
import { bacaIsianSoal, hapusIsianSoal, simpanKeputusanGharqa } from '../isianSoal';

export const PILIHAN_KEPUTUSAN: KeputusanGharqa[] = ['terakhirMewarisi', 'tidakSalingMewarisi', 'ditahan'];
const KOSONG: IsianTabel = { kepala: {}, sel: {} };

interface Props {
  soal: SoalGharqa;
  namaDari: (id: string) => string;
  jangkar: Array<Jangkar | null>;
  /** Soal sudah selesai (benar seluruhnya atau kolom-kolomnya dibuka). */
  terbuka: boolean;
  saatPercobaan: (percobaan: PercobaanTabel) => void;
  bantuan?: BantuanTabel | undefined;
  /** Isian tiap tabel harta tersimpan di `${kodeSoal}:${mayit}`; Kosongkan memulai percobaan baru (induk mengacak jangkar). */
  kodeSoal?: string | undefined;
  revisiSoal?: string | undefined;
  saatKosongkan?: (() => void) | undefined;
}

export const labelKeputusan = (keputusan: KeputusanGharqa) => ({
  terakhirMewarisi: t('hitung.gharqa.yang_terakhir_mewarisi'),
  tidakSalingMewarisi: t('hitung.gharqa.tidak_saling_mewarisi'),
  ditahan: t('hitung.gharqa.ditahan_sampai_jelas'),
})[keputusan];

export function GharqaLatihan({ soal, namaDari, jangkar, terbuka, saatPercobaan, bantuan, kodeSoal, revisiSoal, saatKosongkan }: Props) {
  // Hanya keputusan yang benar dan meneruskan ke tabel yang disimpan; yang salah atau ditahan sudah selesai sebagai percobaan.
  const [dipilih, setDipilih] = useState<KeputusanGharqa | null>(() =>
    (kodeSoal && bacaIsianSoal(kodeSoal, revisiSoal)?.keputusan === soal.keputusan && soal.harta.length > 0 ? soal.keputusan : null));
  const hartaBenar = useRef(new Map<string, boolean>());
  // Isian terakhir tiap harta: server menilai keputusan dan semua tabel dari satu kiriman.
  const isianHarta = useRef(new Map<string, IsianGharqa['harta'][number]>());
  const kirimanGharqa = (pilihan: KeputusanGharqa): IsianGharqa => ({ keputusan: pilihan, harta: [...isianHarta.current.values()] });
  const keputusan = terbuka ? soal.keputusan : dipilih;
  const keputusanBenar = keputusan === soal.keputusan;

  const pilih = (pilihan: KeputusanGharqa) => {
    setDipilih(pilihan);
    if (kodeSoal && pilihan === soal.keputusan && soal.harta.length > 0) simpanKeputusanGharqa(kodeSoal, pilihan, revisiSoal);
    // Keputusan yang meneruskan ke tabel baru dilaporkan setelah tabel selesai; selebihnya (salah, atau ditahan) selesai di sini.
    if (pilihan !== soal.keputusan || soal.harta.length === 0) {
      saatPercobaan({ mode: 'latihan', aksi: 'periksa', isian: KOSONG, jangkar: null, gharqa: { keputusan: pilihan, harta: [] }, hasilKolom: [], benarSemua: pilihan === soal.keputusan });
    }
  };
  const kosongkan = () => { setDipilih(null); if (kodeSoal) hapusIsianSoal(kodeSoal); hartaBenar.current.clear(); isianHarta.current.clear(); };
  const saatPercobaanHarta = (mayit: string) => (percobaan: PercobaanTabel) => {
    hartaBenar.current.set(mayit, percobaan.benarSemua);
    isianHarta.current.set(mayit, { mayit, isian: percobaan.isian, jangkar: percobaan.jangkar });
    saatPercobaan({ ...percobaan, gharqa: kirimanGharqa(soal.keputusan), benarSemua: soal.harta.every(harta => hartaBenar.current.get(harta.mayit)) });
  };

  const umpan = !keputusan || terbuka ? null
    : !keputusanBenar ? { gaya: 'salah', teks: t('hitung.gharqa.umpan_salah') }
    : { gaya: 'benar', teks: soal.harta.length > 0 ? t('hitung.gharqa.umpan_benar_tabel') : t('hitung.gharqa.umpan_benar_ditahan') };

  return (
    <div className="tata-tabel-latihan">
      <section className="ubin-h tabel-latihan" aria-labelledby="judul-langkah-gharqa">
        <h2 id="judul-langkah-gharqa">{t('hitung.gharqa.langkah_pertama')}</h2>
        <p className="sub">{t('hitung.gharqa.pertanyaan')}</p>
        <div className="chip-orang" role="group" aria-labelledby="judul-langkah-gharqa">
          {PILIHAN_KEPUTUSAN.map(pilihan => (
            <button key={pilihan} type="button" aria-pressed={keputusan === pilihan} disabled={terbuka || (keputusanBenar && !!dipilih)} onClick={() => pilih(pilihan)}>{labelKeputusan(pilihan)}</button>
          ))}
        </div>
        {umpan && <div className={`umpan-tabel ${umpan.gaya}`} role="status">{umpan.teks}</div>}
        {!terbuka && !(keputusanBenar && dipilih) && (
          <div className="aksi-tabel">
            <button type="button" className="tautan-aksi" onClick={kosongkan}>{t('hitung.kosongkan')}</button>
          </div>
        )}
      </section>
      <section className="ubin-h cara-mengisi" aria-labelledby="judul-cara-gharqa">
        <h2 id="judul-cara-gharqa">{t('hitung.tabel.cara_mengisi')}</h2>
        <ol><li><Tebal teks={t('hitung.gharqa.cara_1')} /></li><li><Tebal teks={t('hitung.gharqa.cara_2')} /></li></ol>
      </section>
      {keputusanBenar && soal.harta.map((harta, indeks) => (
        <div key={harta.mayit} className="tata-tabel-latihan">
          <h3 className="judul-panel">{t('hitung.gharqa.harta_nama', { nama: namaDari(harta.mayit) })}</h3>
          <TabelLatihan tabel={harta.tabel} namaDari={namaDari} mode="latihan" jangkar={jangkar[indeks] ?? null} terbuka={terbuka} tanpaCara={indeks > 0}
            bantuan={bantuan} kodeSoal={kodeSoal ? `${kodeSoal}:${harta.mayit}` : undefined} revisiSoal={revisiSoal} saatKosongkan={saatKosongkan}
            saatPercobaan={saatPercobaanHarta(harta.mayit)} />
        </div>
      ))}
    </div>
  );
}
