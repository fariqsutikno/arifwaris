// Satu jawaban AMIN: teks → kartu contoh → Dalilnya → kotak ahli → satu tujuan → lanjutan → kaki (bukan fatwa · biaya · jempol).
// Spec AMIN 3.3. Teks jawaban ditampilkan apa adanya sebagai teks (server sudah memeriksa: tanpa URL/HTML).

import type { JawabanAmin as Jawaban, KodeAhli, Lanjutan, TabelContoh, TujuanAmin } from '@waris/data';
import type { KunciAhliWaris } from '@waris/engine';
import { jenisDari } from '../checklist';
import { LABEL_SEHARI } from '../konten/ahliWaris';
import { Ikon, type NamaIkon } from '../ui/Ikon';
import { t } from '../terjemah';
import { labelTujuan, tautanTujuan } from './tujuan';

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
              <p className="amin-dalil-terjemah">{butir.klaim}</p>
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
                <td>{mewarisi ? baris.bagian : baris.status === 'mahjub' ? t('amin.status_mahjub') : t('amin.status_mamnu')}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const labelPeran = (kunci: string): string => LABEL_SEHARI[kunci as KunciAhliWaris] ?? jenisDari(kunci as KunciAhliWaris)?.label ?? kunci;
