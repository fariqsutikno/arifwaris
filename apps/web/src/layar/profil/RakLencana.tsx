// Bagian Lencana di profil (spec 2026-12-13 §9.2, mockup `bagianLencana`): rak maksimal 8 lencana yang didapat (tertinggi dan terbaru dulu),
// kaki dengan bar jumlah dan tautan "Lihat semua lencana". Ketuk lencana = rincian. Tanpa lencana yang didapat, bagian tidak dirender.

import { useState } from 'react';
import type { LencanaServer, PorsiLencanaServer } from '@waris/data';
import { t } from '../../terjemah';
import { DialogLencana } from './DialogLencana';
import { DefinisiLogamLencana, KomponenLencana } from './KomponenLencana';
import { bertingkat, susunLencana, urutRak } from './lencana';
import { namaTingkatLencana, TEKS_LENCANA } from './teksLencana';

export function RakLencana({ lencana, porsi }: { lencana: LencanaServer; porsi: PorsiLencanaServer | null }) {
  const [dialog, setDialog] = useState<{ awal: string | null } | null>(null);
  const daftar = susunLencana(lencana, porsi);
  const rak = urutRak(daftar);
  if (rak.length === 0) return null;
  const jumlahDidapat = daftar.filter(isi => isi.tingkat > 0).length;
  return (
    <div>
      <DefinisiLogamLencana />
      <div className="ls-kepala"><h2>{t('lencana.judul')}</h2></div>
      <div className="ls-kartu lnc-kartu">
        <ul className="lnc-rak">
          {rak.map(isi => {
            const tingkat = bertingkat(isi) ? namaTingkatLencana[isi.tingkat - 1]!() : t('lencana.status_didapat');
            const nama = TEKS_LENCANA[isi.def.kunci].nama();
            return (
              <li key={isi.def.kunci}>
                <button type="button" className="lnc-tombol" data-tip={t('lencana.tooltip', { nama, tingkat })} aria-label={t('lencana.aria_rak', { nama, tingkat })}
                  onClick={() => setDialog({ awal: isi.def.kunci })}><KomponenLencana def={isi.def} tingkat={isi.tingkat} /></button>
              </li>
            );
          })}
        </ul>
        <div className="lnc-kaki">
          <div className="lnc-bar kecil" role="img" aria-label={t('lencana.aria_jumlah', { didapat: jumlahDidapat, total: daftar.length })}><i style={{ width: `${jumlahDidapat / daftar.length * 100}%` }} /></div>
          <span><b>{jumlahDidapat}</b>{t('lencana.dari_total', { total: daftar.length })}</span>
          <button type="button" className="ls-tautan" onClick={() => setDialog({ awal: null })}>{t('lencana.lihat_semua')}</button>
        </div>
      </div>
      {dialog && <DialogLencana daftar={daftar} awal={dialog.awal} saatTutup={() => setDialog(null)} />}
    </div>
  );
}
