// Teks pesan untuk grup keluarga (lembar Bagikan): menerima ringkasan hasil dari engine, menyerahkan teks siap tempel.
// Fungsi murni; semua kalimat dari templat diksi `hasil.ringkasan_teks.*`. Urutan baris = urutan daftar "Siapa dapat berapa".

import type { BentukPecahan, RingkasanHasil } from './ringkasan';
import { pecahanTeks } from './ringkasan';
import type { Kasus } from '../kasus';
import { formatRupiah } from '../format';
import { namaMadzhab } from '../layar/DialogMadzhab';
import { t } from '../terjemah';
import { sebutanAlmarhum } from '../keadaanOrang';

/** `jejak` (versi aplikasi + tanggal hitung) diberikan pemanggil supaya fungsi ini tetap murni; tanpa itu barisnya tidak muncul. */
interface Opsi { sembunyiNominal: boolean; bentuk: BentukPecahan; jejak?: { aplikasi: string; versi: string; tanggal: string } }

export function susunTeksRingkasan(ringkasan: RingkasanHasil, kasus: Kasus, { sembunyiNominal, bentuk, jejak }: Opsi): string {
  const nama = kasus.graf.orang[kasus.graf.idPewaris]?.nama?.trim() || sebutanAlmarhum(kasus.graf);
  const uang = (nilai: bigint) => formatRupiah(nilai);
  const baris = ringkasan.penerima.map(orang => {
    // Gharqa: daftar memakai rincian per harta sebagai ganti pecahan.
    const bagian = orang.rincian ?? pecahanTeks(orang.saham, ringkasan.penyebut, bentuk);
    return sembunyiNominal ? t('hasil.ringkasan_teks.baris_tanpa_nominal', { nama: orang.nama, bagian })
      : t('hasil.ringkasan_teks.baris', { nama: orang.nama, bagian, rupiah: uang(orang.nominal) });
  });
  const ditahan = ringkasan.ditahan && ringkasan.ditahan.nominal > 0n && !sembunyiNominal
    ? [t('hasil.ringkasan_teks.ditahan', { rupiah: uang(ringkasan.ditahan.nominal) })] : [];
  return [
    t('hasil.ringkasan_teks.judul', { nama, madzhab: namaMadzhab(kasus.madzhab ?? 'syafii') }),
    sembunyiNominal ? t('hasil.ringkasan_teks.harta_tersembunyi') : t('hasil.ringkasan_teks.harta', { rupiah: uang(ringkasan.tirkah.bersih) }),
    '',
    ...baris,
    ...ditahan,
    '',
    ...(jejak ? [t('hasil.ringkasan_teks.jejak', jejak)] : []),
    t('hasil.ringkasan_teks.penutup'),
  ].join('\n');
}
