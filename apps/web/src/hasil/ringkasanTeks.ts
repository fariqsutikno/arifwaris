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
  // [R09-9] sisa yang keluar dari ahli waris ikut, supaya jumlah barisnya sama dengan harta. Yang ditahan punya baris sendiri.
  const sisaKeluar = ringkasan.daftarSisaKeluar.filter(sisa => !sisa.ditahan).map(sisa => {
    const namaSisa = `${sisa.judul}${sisa.dari ?? ''}`;
    const bagian = sisa.rincian ?? pecahanTeks(sisa.saham, ringkasan.penyebut, bentuk);
    return sembunyiNominal ? t('hasil.ringkasan_teks.baris_tanpa_nominal', { nama: namaSisa, bagian })
      : t('hasil.ringkasan_teks.baris', { nama: namaSisa, bagian, rupiah: uang(sisa.nominal) });
  });
  // Orang yang tidak mendapat bagian ikut disebut, supaya penerima pesan tahu mereka tidak terlewat (HSL-018).
  const terhalang = ringkasan.terhalang.map(orang => t('hasil.ringkasan_teks.baris_terhalang', { nama: orang.nama, alasan: orang.alasan }));
  const pembulatan = ringkasan.sisaPembulatan > 0n && !sembunyiNominal ? [t('hasil.ringkasan_teks.pembulatan', { rupiah: uang(ringkasan.sisaPembulatan) })] : [];
  const ditahan = ringkasan.ditahan && ringkasan.ditahan.nominal > 0n && !sembunyiNominal
    ? [t('hasil.ringkasan_teks.ditahan', { rupiah: uang(ringkasan.ditahan.nominal) })] : [];
  const berlapis = ringkasan.meninggalSebelumDibagi?.length
    ? [t('hasil.ringkasan_teks.meninggal_sebelum_dibagi', { nama: new Intl.ListFormat('id').format(ringkasan.meninggalSebelumDibagi) })] : [];
  return [
    t('hasil.ringkasan_teks.judul', { nama, madzhab: namaMadzhab(kasus.madzhab ?? 'syafii') }),
    sembunyiNominal ? t('hasil.ringkasan_teks.harta_tersembunyi') : teksHarta(ringkasan),
    '',
    ...baris,
    ...sisaKeluar,
    ...terhalang,
    ...ditahan,
    ...pembulatan,
    ...berlapis,
    '',
    ...(jejak ? [t('hasil.ringkasan_teks.jejak', jejak)] : []),
    t('hasil.ringkasan_teks.penutup'),
  ].join('\n');
}

// Harta kotor disebut bila ada yang dipotong, supaya penerima pesan yang tahu angka hartanya tidak bertanya "kok kurang?" (HSL-034).
function teksHarta({ tirkah }: RingkasanHasil): string {
  const potongan = tirkah.kotor - tirkah.bersih;
  return potongan > 0n
    ? t('hasil.ringkasan_teks.harta_dipotong', { rupiah: formatRupiah(tirkah.bersih), kotor: formatRupiah(tirkah.kotor), potongan: formatRupiah(potongan) })
    : t('hasil.ringkasan_teks.harta', { rupiah: formatRupiah(tirkah.bersih) });
}
