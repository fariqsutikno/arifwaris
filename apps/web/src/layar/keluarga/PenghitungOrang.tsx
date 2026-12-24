// Penghitung "− jumlah +" satu peran di satu bagian (spec kanvas 5.4). Menerima Kasus + bagian + kunci; menyerahkan Kasus.
// + menambah baris kosong yang belum lengkap sampai keadaannya dipilih; − hanya membuang baris kosong terakhir,
// selain itu mengarahkan ke "Hapus" di baris. Barisnya dirender pemanggil lewat BarisOrang.

import { useState } from 'react';
import type { KunciAhliWaris } from '@waris/engine';
import { batasJumlah, daftarInduk, INDUK_BARU_WAFAT, jenisDari } from '../../checklist';
import type { Kasus } from '../../kasus';
import { LABEL_SEHARI, sebutAlmarhum } from '../../konten/ahliWaris';
import { kurangiBarisKosong, tambahBaris } from '../../isianBagian';
import { orangDiBaris, type Bagian } from '../../kelompok';
import { t } from '../../terjemah';
import { PilihInduk } from './PilihInduk';

interface Props { kasus: Kasus; bagian: Bagian; kunci: KunciAhliWaris; label?: string; namaTombol?: string; ubah: (f: (k: Kasus) => Kasus) => void }

export function PenghitungOrang({ kasus, bagian, kunci, label, namaTombol, ubah }: Props) {
  const [pesan, setPesan] = useState<string | null>(null);
  const [idIndukPilihan, setIdIndukPilihan] = useState<string | undefined>(undefined);
  const jenis = jenisDari(kunci);
  // Label tampil boleh berupa pertanyaan (Berapa istri?); tombolnya tetap menyebut perannya.
  const peran = namaTombol ?? sebutAlmarhum(LABEL_SEHARI[kunci] ?? jenis?.label ?? kunci, kasus.graf.orang[bagian.milik]?.jenisKelamin ?? 'L'); // [LAB-005] sebutan terlihat = nama aksesibel
  const nama = label ?? peran;
  const daftarOrang = orangDiBaris(kasus, bagian, kunci);
  const jumlah = daftarOrang.length;
  // Leluhur yang sudah wafat ikut terhitung di baris; tanpa keterangan, angka di sini terbaca sebagai yang masih hidup (saran reviewer W-10).
  const jumlahWafat = daftarOrang.filter(id => kasus.graf.orang[id]?.statusHidup === 'wafat').length;
  const calonInduk = jenis?.kunciInduk ? daftarInduk(kasus.graf, bagian.milik, jenis.kunciInduk) : [];
  const indukTerpilih = idIndukPilihan === INDUK_BARU_WAFAT || (idIndukPilihan && calonInduk.includes(idIndukPilihan))
    ? idIndukPilihan : calonInduk[0] ?? INDUK_BARU_WAFAT;

  const batas = batasJumlah(kunci);
  const penuh = batas !== undefined && jumlah >= batas;
  const tambah = () => {
    if (batas !== undefined && jumlah >= batas) return setPesan(t('hitung.batas_anak', { jumlah: String(batas) }));
    try {
      const baru = tambahBaris(kasus, bagian, kunci, jenis?.kunciInduk ? { idInduk: indukTerpilih } : {});
      setPesan(null);
      ubah(() => baru);
    } catch (galat) {
      setPesan(galat instanceof Error ? galat.message : String(galat));
    }
  };
  const kurangi = () => {
    if (jumlah === 0) return;
    const baru = kurangiBarisKosong(kasus, bagian, kunci);
    if (!baru) return setPesan(t('hitung.kanvas.hapus_lewat_baris'));
    setPesan(null);
    ubah(() => baru);
  };

  return (
    <div className="penghitung">
      <div className="hitung-label">
        <span className="nama-kontrol">{nama}</span>
        {jenis?.kunciInduk && <PilihInduk kunci={kunci} graf={kasus.graf} idMayit={bagian.milik} nilai={indukTerpilih} saatUbah={setIdIndukPilihan} />}
        <span className="hitung" role="group" aria-label={nama}>
          <button type="button" aria-label={t('hitung.kurangi_label', { label: peran })} onClick={kurangi}>−</button>
          <b aria-live="polite">{jumlah}</b>
          <button type="button" aria-label={t('hitung.tambah_label', { label: peran })} aria-disabled={penuh ? true : undefined} onClick={tambah}>+</button>
        </span>
      </div>
      {jumlahWafat > 0 && <p className="kecil redup">{t('hitung.kanvas.jumlah_wafat', { n: jumlahWafat })}</p>}
      {pesan && <p className="kecil redup" role="status">{pesan}</p>}
    </div>
  );
}
