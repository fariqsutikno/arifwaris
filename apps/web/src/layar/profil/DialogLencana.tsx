// Dialog lencana (spec 2026-12-13 §9.2; mockup `gambarDaftarLencana` dan `gambarDetailLencana`): dua tampilan dalam satu dialog,
// "Semua lencana" (ubin per kelompok) dan rincian satu lencana (panggung berwarna, misi, porsi pelajar, tangga tingkat).
// Menerima daftar yang sudah disusun `susunLencana`; tidak membaca server. Fokus awal ke judul, Esc menutup, fokus kembali ke pemicu.

import { useEffect, useId, useRef, useState } from 'react';
import { URUTAN_KELOMPOK } from '@waris/latihan';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { bertingkat, type TampilanLencana } from './lencana';
import { KomponenLencana } from './KomponenLencana';
import { namaKelompokLencana, namaTingkatLencana, TEKS_LENCANA } from './teksLencana';

const formatTanggal = (iso: string | undefined) =>
  iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

const statusUbin = (isi: TampilanLencana) =>
  isi.tingkat === 0 ? t('lencana.status_belum') : bertingkat(isi) ? namaTingkatLencana[isi.tingkat - 1]!() : t('lencana.status_didapat');

function LabelLangka({ langka }: { langka: boolean }) { return langka ? <em className="lnc-langka">{t('lencana.langka')}</em> : null; }

function Semua({ daftar, saatPilih }: { daftar: readonly TampilanLencana[]; saatPilih: (kunci: string) => void }) {
  const didapat = daftar.filter(isi => isi.tingkat > 0).length;
  return (
    <>
      <p className="ls-sub">{t('lencana.semua_sub', { didapat, total: daftar.length })}</p>
      {URUTAN_KELOMPOK.map(kelompok => {
        const isi = daftar.filter(lencana => lencana.def.kelompok === kelompok);
        if (isi.length === 0) return null;
        return (
          <section key={kelompok}>
            <h3 className="lnc-grup">{namaKelompokLencana[kelompok]()} <span>{isi.filter(lencana => lencana.tingkat > 0).length}/{isi.length}</span></h3>
            <ul className="lnc-kisi">
              {isi.map(lencana => (
                <li key={lencana.def.kunci}>
                  <button type="button" className="lnc-tombol besar" onClick={() => saatPilih(lencana.def.kunci)}>
                    <KomponenLencana def={lencana.def} tingkat={lencana.tingkat} />
                    <b>{TEKS_LENCANA[lencana.def.kunci].nama()}</b><span>{statusUbin(lencana)}</span><LabelLangka langka={lencana.langka} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}

function pesanMisi(isi: TampilanLencana): string {
  const { misi } = TEKS_LENCANA[isi.def.kunci];
  if (!bertingkat(isi)) return t('lencana.misi_sekali', { misi: misi(isi.def.batas[0]!) });
  const lanjut = isi.def.batas[isi.tingkat];
  if (lanjut === undefined) return t('lencana.semua_tingkat');
  return isi.tingkat > 0 ? t('lencana.misi_berikutnya', { misi: misi(lanjut) }) : t('lencana.misi_awal', { misi: misi(lanjut) });
}

function Rincian({ isi, judulRef }: { isi: TampilanLencana; judulRef: React.RefObject<HTMLHeadingElement> }) {
  const { def } = isi;
  const chip = isi.tingkat > 0 ? t('lencana.chip', { tingkat: statusUbin(isi), tanggal: formatTanggal(isi.tanggal[isi.tingkat - 1]) }) : t('lencana.status_belum');
  const baris = (batas: number, indeks: number) => {
    const kelas = indeks < isi.tingkat ? 'lewat' : indeks === isi.tingkat ? 'kini' : 'kunci';
    return (
      <li key={batas} className={kelas}>
        <KomponenLencana def={def} tingkat={indeks + 1} />
        <div><b>{namaTingkatLencana[indeks]!()}</b><small>{TEKS_LENCANA[def.kunci].misi(batas)}</small>
          {kelas === 'kini' && <div className="lnc-bar kecil" role="img" aria-label={t('lencana.aria_kemajuan', { nilai: isi.nilai, batas })}><i style={{ width: `${Math.min(100, isi.nilai / batas * 100)}%` }} /></div>}</div>
        {kelas === 'lewat' && <span className="lnc-status ok"><Ikon nama="benar" ukuran={14} />{formatTanggal(isi.tanggal[indeks])}</span>}
        {kelas === 'kini' && <span className="lnc-status">{t('lencana.n_lagi', { sisa: batas - isi.nilai })}</span>}
        {kelas === 'kunci' && <span className="lnc-status"><Ikon nama="gembok" ukuran={14} />{t('lencana.terkunci')}</span>}
      </li>
    );
  };
  return (
    <>
      <div className="lnc-panggung" style={{ '--dalam': def.warnaDalam } as React.CSSProperties}>
        <span className="lnc-kilau" aria-hidden="true" />
        <KomponenLencana def={def} tingkat={isi.tingkat} />
        <h2 ref={judulRef} tabIndex={-1}>{TEKS_LENCANA[def.kunci].nama()}</h2>
        <span className={`lnc-chip t${isi.tingkat}`}>{chip}</span>
        <p>{pesanMisi(isi)}</p>
        {isi.persen !== null && <span className="lnc-porsi"><LabelLangka langka={isi.langka} />{t('lencana.porsi', { persen: isi.persen })}</span>}
      </div>
      {bertingkat(isi) && <><h3 className="lnc-judul-tangga">{t('lencana.tingkatan')}</h3><ol className="lnc-tangga">{def.batas.map(baris)}</ol></>}
    </>
  );
}

export function DialogLencana({ daftar, awal, saatTutup }: { daftar: readonly TampilanLencana[]; awal: string | null; saatTutup: () => void }) {
  const [kunci, setKunci] = useState<string | null>(awal);
  const idJudul = useId();
  const judulRef = useRef<HTMLHeadingElement>(null);
  const sebelum = useRef<Element | null>(document.activeElement);
  useEffect(() => { judulRef.current?.focus(); }, [kunci]);
  useEffect(() => { const pemicu = sebelum.current; return () => { if (pemicu instanceof HTMLElement) pemicu.focus(); }; }, []);
  const terpilih = kunci ? daftar.find(isi => isi.def.kunci === kunci) : undefined;
  return (
    <div className="modal-latar" onClick={event => { if (event.target === event.currentTarget) saatTutup(); }}>
      <div className="modal-orang modal-kecil" role="dialog" aria-modal="true" aria-labelledby={terpilih ? undefined : idJudul}
        aria-label={terpilih ? TEKS_LENCANA[terpilih.def.kunci].nama() : undefined} onKeyDown={event => { if (event.key === 'Escape') saatTutup(); }}>
        <header className="kepala-modal netral pf-dialog-kepala">
          {terpilih
            ? <button type="button" className="ls-tautan" onClick={() => setKunci(null)}><Ikon nama="kembali" ukuran={15} /> {t('lencana.semua')}</button>
            : <h2 id={idJudul} ref={judulRef} tabIndex={-1}>{t('lencana.semua')}</h2>}
          <button type="button" className="ls-tutup" aria-label={t('umum.tutup')} onClick={saatTutup}><Ikon nama="salah" ukuran={18} /></button>
        </header>
        <div className="isi-modal tumpuk-rapat">
          {terpilih ? <Rincian isi={terpilih} judulRef={judulRef} /> : <Semua daftar={daftar} saatPilih={setKunci} />}
        </div>
      </div>
    </div>
  );
}
