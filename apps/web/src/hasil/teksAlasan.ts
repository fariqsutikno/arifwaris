// Kalimat engine untuk PERLU_INPUT dan TIDAK_DIDUKUNG memuat kode bab dan rujukan; awam tidak perlu melihatnya (HSL-011).
// Dua kasus terbanyak disusun ulang dari data terstruktur lewat diksi; sisanya hanya dibersihkan dari kode teknis.

import type { Pertanyaan, Ruleset } from '@waris/engine';
import type { Kasus } from '../kasus';
import { namaSingkat } from '../keadaanOrang';
import type { Aksi } from '../keadaan';
import { tempatOrang } from '../isian/pertanyaan';
import { namaMadzhab } from '../layar/DialogMadzhab';
import { t } from '../terjemah';

const KODE_RADD = 'R09-7';
/** Satu-satunya penolakan berkode ini: kelompok terlupakan [SYF] di tengah rantai (MG2). */
const KODE_TERLUPAKAN_DI_RANTAI = 'R13-10';
const KODE_DZAWIL_ARHAM = /^(R14-|K14-|R09-9$)/;
const POLA_GERBANG = /^Kasus ini menyentuh aturan yang belum dikaji untuk mazhab/;

/** Buang rujukan bab/KB dari kalimat bebas engine: "(bab 2.4)", "(13c.1)", "KB [SYF]", "bab 08". */
export const bersihkanKodeTeknis = (teks: string): string => teks
  .replace(/\s*\((?:syarat \d+, )?bab \d+[a-z]?(?:\.\d+)?\)/g, '')
  .replace(/\s*\(\d+[a-d]\.\d+\)/g, '')
  .replace(/\s*\[(?:SYF|HNB|HNF|MLK|[RK]\d[\w-]*)\]/g, '')
  .replace(/\s+KB(?: bab \d+)?(?: \[[A-Z]{3}\])?/g, '')
  .replace(/\s+→ mafqud/g, '');

export function teksPertanyaan(kasus: Kasus, pertanyaan: Pertanyaan): string {
  const { idOrang, isian } = pertanyaan;
  const orangLain = idOrang && idOrang !== kasus.graf.idPewaris;
  if (orangLain && isian === 'statusHidup') {
    return t('hasil.alasan.tanya_masih_hidup', { nama: namaSingkat(kasus, idOrang), pewaris: namaSingkat(kasus, kasus.graf.idPewaris) });
  }
  if (orangLain && isian === 'agama') return t('hasil.alasan.tanya_agama', { nama: namaSingkat(kasus, idOrang) });
  return bersihkanKodeTeknis(pertanyaan.alasan);
}

export function teksTidakDidukung(hasil: { alasan: string; refs: string[] }, madzhab: Ruleset): string {
  if (hasil.refs.includes(KODE_TERLUPAKAN_DI_RANTAI)) return t('hasil.alasan.terlupakan_di_rantai');
  if (!POLA_GERBANG.test(hasil.alasan)) return bersihkanKodeTeknis(hasil.alasan);
  const nama = namaMadzhab(madzhab);
  if (hasil.refs.includes(KODE_RADD)) return t('hasil.alasan.belum_tersedia_radd', { nama });
  if (hasil.refs.some(kode => KODE_DZAWIL_ARHAM.test(kode))) return t('hasil.alasan.belum_tersedia_dzawil_arham', { nama });
  return t('hasil.alasan.belum_tersedia_umum', { nama });
}

const ISIAN_HARTA = new Set<Pertanyaan['isian']>(['pembulatan', 'hutangKePewaris', 'persetujuanPiutang']);

/** "Ubah data" dari kartu PERLU_INPUT: lompat ke orang yang ditanya (T285); selain itu ke langkah Harta atau awal. */
export function aksiUbahData(kasus: Kasus, pertanyaan: Pertanyaan[] = []): Aksi {
  const orang = pertanyaan.find(p => p.idOrang && p.idOrang !== kasus.graf.idPewaris)?.idOrang;
  if (orang) {
    const tempat = tempatOrang(kasus, orang);
    return { jenis: 'KE_LANGKAH', langkah: 3, fokus: orang, ...(tempat ? { fokusBagian: tempat.idTanya } : {}) };
  }
  return { jenis: 'KE_LANGKAH', langkah: pertanyaan.length && pertanyaan.every(p => ISIAN_HARTA.has(p.isian)) ? 2 : 1 };
}
