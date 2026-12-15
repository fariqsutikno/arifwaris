// Melengkapi daftar penerima munasakhat dengan hal yang hanya terlihat bila dua mayit dibaca bersama: peran lain orang itu
// di mas'alah mayit berikutnya (PRK-002) dan asal angka bagian dari dua mayit (PRK-012). Hanya penamaan dan rangkaian angka
// engine; tidak ada angka atau aturan baru. Diterapkan di layar Hasil sesudah ringkas().

import type { GrafKeluarga, IdOrang, LangkahJejak } from '@waris/engine';
import type { HasilMunasakhatOk } from '@waris/latihan';
import { labelDari, namaOrang } from '../format';
import { t } from '../terjemah';
import type { RingkasanHasil } from './ringkasan';

type JejakGabung = Extract<LangkahJejak, { jenis: 'MUNASAKHAT' }>;

export function lengkapiPenerimaMunasakhat(ringkasan: RingkasanHasil, graf: GrafKeluarga, hasil: HasilMunasakhatOk): RingkasanHasil {
  const { statusOrang } = ringkasan;
  const namaMayit = (id: IdOrang) => graf.orang[id]?.nama || namaOrang(graf, statusOrang, id);
  const gabungAkhir = hasil.jejak.find((langkah): langkah is JejakGabung => langkah.jenis === 'MUNASAKHAT' && langkah.mayit === hasil.daftarLangkah.at(-1)!.mayit);
  return {
    ...ringkasan,
    penerima: ringkasan.penerima.map(orang => {
      // "Istri 1 (juga Ibu dari Budi)": hubungan orang itu ke mayit berikutnya berbeda dari hubungannya ke mayit pertama.
      const peranLain = hasil.daftarLangkah.slice(1).flatMap(({ mayit, hasil: hasilMayit }) => {
        const menerima = hasilMayit.tabel.baris.some(baris => (baris.perOrang[orang.id]?.saham ?? 0n) > 0n);
        const label = labelDari(hasilMayit.statusOrang[orang.id]);
        return menerima && label !== labelDari(statusOrang[orang.id]) ? [t('hasil.munasakhat.peran_lain', { peran: label, mayit: namaMayit(mayit) })] : [];
      });
      // [R12-2] bagian dari dua sumber: lama (sebelum × pengali jami'ah lama) + baru (dari mayit × pengali saham) = saham akhir.
      const dua = gabungAkhir?.rincian[orang.id];
      const rincian = dua && dua.sebelum > 0n && dua.dariMayit > 0n
        ? t('hasil.munasakhat.rincian_bagian', { saham: orang.saham, jamiah: hasil.jamiah, lama: dua.sebelum * gabungAkhir!.wafqMasalah, baru: dua.dariMayit * gabungAkhir!.wafqSaham, mayit: namaMayit(gabungAkhir!.mayit) })
        : undefined;
      const keterangan = [...new Set(peranLain), ...keadaanKhusus(graf, orang.id)];
      return { ...orang, nama: keterangan.length ? `${orang.nama} (${keterangan.join('; ')})` : orang.nama, ...(rincian && { rincian }) };
    }),
  };
}

/** Khuntsa, janin, dan mafqud tampil sebagai "Anak laki-laki" biasa bila tak ditandai (PRK-002). */
function keadaanKhusus(graf: GrafKeluarga, id: IdOrang): string[] {
  const orang = graf.orang[id];
  if (!orang) return [];
  if (orang.khuntsa) return [t('hasil.munasakhat.status_khuntsa')];
  if (orang.statusHidup === 'dalamKandungan') return [t('hasil.munasakhat.status_janin')];
  return orang.statusHidup === 'mafqud' ? [t('hasil.munasakhat.status_mafqud')] : [];
}
