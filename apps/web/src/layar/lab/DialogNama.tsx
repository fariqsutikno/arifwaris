// Dialog "Beri nama kasus": dipakai tombol Simpan di Hasil dan "Ganti nama" di Lab. Terisi nama saat ini; Simpan
// mengirim nama yang sudah dipangkas (nama kosong ditangani tersimpan.ts: kembali ke ringkasan otomatis).

import { useEffect, useId, useRef, useState } from 'react';
import { jebakTab, useKembalikanFokus } from '../../ui/fokus';
import { createPortal } from 'react-dom';
import { BATAS_JUDUL } from '../../tersimpan';
import { Tombol } from '../../ui/komponen';
import { t } from '../../terjemah';

interface Props { judulAwal: string; saatSimpan: (nama: string) => void; saatBatal: () => void }

export function DialogNama({ judulAwal, saatSimpan, saatBatal }: Props) {
  useKembalikanFokus(saatBatal);
  const id = useId();
  const [nama, setNama] = useState(judulAwal);
  const isian = useRef<HTMLInputElement>(null);
  useEffect(() => { isian.current?.select(); }, []);
  // Portal ke body: kartu Kasusmu ber-transform memerangkap dialog fixed (VIS-001).
  return createPortal(
    <div className="konfirmasi" role="dialog" aria-modal="true" aria-labelledby={`${id}-judul`}
      onKeyDown={event => { if (event.key === 'Escape') saatBatal(); jebakTab(event); }}>
      <form className="konfirmasi-isi" onSubmit={event => { event.preventDefault(); saatSimpan(nama.trim()); }}>
        <h2 id={`${id}-judul`}>{t('hitung.lab_beri_nama')}</h2>
        <label className="isian">
          <span>{t('hitung.lab_nama_kasus')}</span>
          <input ref={isian} value={nama} maxLength={BATAS_JUDUL} placeholder={t('hitung.lab_nama_contoh')} autoComplete="off"
            onChange={event => setNama(event.target.value)} />
        </label>
        <small className="redup">{t('hitung.lab_nama_petunjuk', { jumlah: String(nama.length), batas: String(BATAS_JUDUL) })}</small>
        <div className="aksi-konfirmasi">
          <Tombol type="button" varian="secondary" onClick={saatBatal}>{t('umum.batal')}</Tombol>
          <Tombol type="submit">{t('umum.simpan')}</Tombol>
        </div>
      </form>
    </div>,
    document.body,
  );
}
