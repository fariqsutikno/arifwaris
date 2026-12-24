// Panel "Apa yang berubah" di atas hasil: tiap orang yang bagiannya berubah setelah susunan keluarga atau harta diubah.
// Daftarnya dihitung hasil/perubahan.ts; panel ini hanya menuliskannya.
import { formatRupiahRingkas } from '../format';
import { angka, t } from '../terjemah';
import type { PerubahanBagian } from './perubahan';

const rupiahBertanda = (nilai: bigint): string => `${nilai < 0n ? '−' : '+'}${formatRupiahRingkas(nilai < 0n ? -nilai : nilai)}`;

function teksPerubahan(p: PerubahanBagian, tampilkanUang: boolean): string {
  switch (p.jenis) {
    case 'berubah': {
      if (p.lama === p.baru) return t('hasil.perubahan.nominal_saja', { nama: p.nama, bagian: angka(p.baru), uang: rupiahBertanda(p.selisih) });
      const selisih = tampilkanUang && p.selisih !== 0n ? ` (${t('hasil.perubahan.selisih', { uang: rupiahBertanda(p.selisih) })})` : '';
      return `${t('hasil.perubahan.berubah', { nama: p.nama, lama: angka(p.lama), baru: angka(p.baru) })}${selisih}`;
    }
    case 'baru': return t('hasil.perubahan.baru', { nama: p.nama, baru: angka(p.baru) });
    case 'terhalang': return t('hasil.perubahan.terhalang', { nama: p.nama, lama: angka(p.lama), alasan: p.alasan });
    case 'dihapus': return t('hasil.perubahan.dihapus', { nama: p.nama, lama: angka(p.lama) });
  }
}

export function PanelPerubahan({ daftar, tampilkanUang, saatTutup, saatKembali }: { daftar: PerubahanBagian[]; tampilkanUang: boolean; saatTutup: () => void; saatKembali?: (() => void) | undefined }) {
  // Rupiah tersembunyi: orang yang hanya nominalnya berubah tidak punya apa pun untuk ditampilkan.
  const terlihat = tampilkanUang ? daftar : daftar.filter(p => p.jenis !== 'berubah' || p.lama !== p.baru);
  if (terlihat.length === 0) return null;
  return (
    <section className="panel-perubahan" aria-labelledby="judul-perubahan">
      <h2 id="judul-perubahan">{t('hasil.perubahan.judul')}</h2>
      <p>{t('hasil.perubahan.ket')}</p>
      <ul>{terlihat.map(p => <li key={`${p.jenis}-${p.nama}`}>{teksPerubahan(p, tampilkanUang)}</li>)}</ul>
      <p className="aksi-perubahan">
        {saatKembali && <button type="button" className="tautan-aksi" onClick={saatKembali}>{t('hasil.perubahan.kembali')}</button>}
        <button type="button" className="tautan-aksi" onClick={saatTutup}>{t('hasil.perubahan.tutup')}</button>
      </p>
    </section>
  );
}
