// Satu jawaban AMIN: teks → kartu contoh → Dalilnya → kotak ahli → satu tujuan → lanjutan → kaki (bukan fatwa · biaya · jempol).
// Spec AMIN 3.3. Teks jawaban ditampilkan apa adanya sebagai teks (server sudah memeriksa: tanpa URL/HTML).

import type { JawabanAmin as Jawaban, KodeAhli, Lanjutan, TabelContoh, TujuanAmin } from '@waris/data';
import type { KunciAhliWaris } from '@waris/engine';
import { jenisDari } from '../checklist';
import { LABEL_SEHARI } from '../konten/ahliWaris';
import { Ikon, type NamaIkon } from '../ui/Ikon';
import { t } from '../terjemah';
import { labelTujuan, tautanTujuan } from './tujuan';
import { RUJUKAN } from '@waris/content';
import { judulDalil } from '../konten/judulDalil';

interface Props {
  jawaban: Jawaban;
  nilai: 1 | -1 | null;
  /** Tanpa ini (percakapan lama, belum masuk) tautan lanjutan tidak tampil. */
  saatLanjutan?: ((lanjutan: Lanjutan) => void) | undefined;
  saatNilai?: ((nilai: 1 | -1 | null) => void) | undefined;
  saatBukaContoh?: ((contoh: TabelContoh) => void) | undefined;
  saatIzinKonteks?: (() => void) | undefined;
}

export function JawabanAmin({ jawaban, nilai, saatLanjutan, saatNilai, saatBukaContoh, saatIzinKonteks }: Props) {
  const { contoh, dalil, tujuan, lanjutan, perluAhli } = jawaban;
  return (
    <div className="amin-jawab">
      {jawaban.jawaban.split(/\n{2,}/).map((paragraf, urutan) => <p key={urutan}>{paragraf}</p>)}
      {contoh && <KartuContoh contoh={contoh} />}
      {dalil.length > 0 && (
        <details className="amin-dalil">
          <summary><Ikon nama="rujukan" ukuran={16} />{t('amin.dalilnya')}</summary>
          {dalil.map((butir, urutan) => (
            <div key={urutan}>
              {butir.kutipan && <p className="amin-dalil-ar" lang="ar" dir="rtl">{butir.kutipan}</p>}
              <p className="amin-dalil-terjemah">{judulDalil(RUJUKAN.find(rujukan => rujukan.klaim === butir.klaim) ?? { kode: '', klaim: butir.klaim })}</p>
              <p className="amin-dalil-sumber">{butir.sumber}</p>
            </div>
          ))}
        </details>
      )}
      {perluAhli && <KotakAhli kode={perluAhli} />}
      {tujuan && <Tujuan tujuan={tujuan} contoh={contoh} saatBukaContoh={saatBukaContoh} saatIzinKonteks={saatIzinKonteks} />}
      {saatLanjutan && lanjutan.length > 0 && (
        <div className="amin-lanjutan">
          {lanjutan.map(isi => <button key={isi} type="button" className="amin-tautan" onClick={() => saatLanjutan(isi)}>{labelLanjutan(isi)}</button>)}
        </div>
      )}
      <div className="amin-kaki">
        <span>{jawaban.cakupan === 'waris' ? t('amin.kaki_waris', { biaya: jawaban.biaya }) : t('amin.kaki_biaya', { biaya: jawaban.biaya })}</span>
        {saatNilai && (
          <span className="amin-nilai">
            <Jempol ikon="suka" label={t('amin.membantu')} aktif={nilai === 1} saatKlik={() => saatNilai(nilai === 1 ? null : 1)} />
            <Jempol ikon="taksuka" label={t('amin.kurang_membantu')} aktif={nilai === -1} saatKlik={() => saatNilai(nilai === -1 ? null : -1)} />
          </span>
        )}
      </div>
    </div>
  );
}

function Jempol({ ikon, label, aktif, saatKlik }: { ikon: NamaIkon; label: string; aktif: boolean; saatKlik: () => void }) {
  return <button type="button" className="amin-jempol" aria-label={label} aria-pressed={aktif} onClick={saatKlik}><Ikon nama={ikon} ukuran={18} /></button>;
}

const labelLanjutan = (lanjutan: Lanjutan): string =>
  lanjutan === 'lebih_rinci' ? t('amin.lebih_rinci') : lanjutan === 'beri_contoh' ? t('amin.beri_contoh') : t('amin.contoh_lain');

const labelMadzhab = (madzhab: TabelContoh['madzhab']): string =>
  madzhab === 'SYF' ? t('amin.madzhab_syf') : madzhab === 'HNB' ? t('amin.madzhab_hnb') : madzhab === 'HNF' ? t('amin.madzhab_hnf') : t('amin.madzhab_mlk');

// Server mengirim bagian apa adanya dari engine ('1/6 + Ashabah'); kata Ashabah dari diksi, pecahan tetap.
const teksBagian = (bagian: string | null): string => (bagian ?? '').split(' + ').map(potong => (potong === 'Ashabah' ? t('hitung.ashabah') : potong)).join(' + ');

export function KartuContoh({ contoh }: { contoh: TabelContoh }) {
  return (
    <div className="amin-contoh">
      <div className="amin-contoh-kepala"><span className="amin-contoh-cap"><Ikon nama="hitung" ukuran={16} />{t('amin.dihitung')}</span><span>{labelMadzhab(contoh.madzhab)}</span></div>
      <table>
        <tbody>
          {contoh.baris.map(baris => {
            const nama = labelPeran(baris.kunci);
            const mewarisi = baris.status === 'mewarisi';
            return (
              <tr key={`${baris.kunci}|${baris.status}`} className={mewarisi ? undefined : 'gugur'}>
                <td>{baris.jumlah > 1 ? `${baris.jumlah} ${nama.toLowerCase()}` : nama}</td>
                <td>{mewarisi ? teksBagian(baris.bagian) : baris.status === 'mahjub' ? t('amin.status_mahjub') : t('amin.status_mamnu')}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const labelPeran = (kunci: string): string => LABEL_SEHARI[kunci as KunciAhliWaris] ?? jenisDari(kunci as KunciAhliWaris)?.label ?? kunci;


function Tujuan({ tujuan, contoh, saatBukaContoh, saatIzinKonteks }: { tujuan: TujuanAmin; contoh: TabelContoh | null } & Pick<Props, 'saatBukaContoh' | 'saatIzinKonteks'>) {
  const isi = <><Ikon nama="buka" ukuran={16} />{tujuan.id === 'lab' && contoh ? t('amin.buka_lab_baru') : labelTujuan(tujuan)}</>;
  if (tujuan.id === 'lab' && contoh && saatBukaContoh) return <div className="amin-tujuan"><button type="button" className="amin-tautan" onClick={() => saatBukaContoh(contoh)}>{isi}</button></div>;
  if (tujuan.id === 'izin-konteks') return saatIzinKonteks ? <div className="amin-tujuan"><button type="button" className="amin-tautan" onClick={saatIzinKonteks}>{isi}</button></div> : null;
  const tautan = tautanTujuan(tujuan);
  return tautan ? <div className="amin-tujuan"><a className="amin-tautan" href={tautan}>{isi}</a></div> : null;
}

/** Kotak yang ditambahkan server (bukan ditulis AI): kalimat per kode + arahan tempat bertanya (spec 8a). */
function KotakAhli({ kode }: { kode: KodeAhli }) {
  return (
    <div className="amin-sistem amin-kuning">
      <h3><Ikon nama="timbang" ukuran={18} />{t('amin.ahli_judul')}</h3>
      <p>{t('amin.ahli_awal')} {kalimatAhli(kode)} {t('amin.ahli_akhir')}</p>
      <p>{t('amin.ahli_tempat')}</p>
    </div>
  );
}

function kalimatAhli(kode: KodeAhli): string {
  switch (kode) {
    case 'sengketa': return t('amin.ahli_sengketa');
    case 'harta_sudah_dibagi': return t('amin.ahli_harta_sudah_dibagi');
    case 'wasiat_hibah': return t('amin.ahli_wasiat_hibah');
    case 'utang': return t('amin.ahli_utang');
    case 'luar_negeri': return t('amin.ahli_luar_negeri');
    case 'beda_agama': return t('amin.ahli_beda_agama');
    case 'lainnya': return t('amin.ahli_lainnya');
  }
}
