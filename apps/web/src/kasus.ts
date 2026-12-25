// Sisi web dari Kasus: penyimpanan lokal dan pesan galat berbahasa. Tipe, pembuatan, dan validasi berkas ada di
// @waris/latihan (murni, dipakai juga server); berkas ini meneruskan namanya karena puluhan layar mengimpor dari sini.

import { orangDalamKejadian } from '@waris/engine';
import { bacaBerkasKasus, kasusBaru, keJson, KELOMPOK_CHECKLIST, type GalatKasus, type JenisKasus, type Kasus } from '@waris/latihan';
import { batasJumlah } from './checklist';
import { laporPenyimpananPenuh } from './penyimpanan';
import { t } from './terjemah';

export {
  SATUAN_PEMBULATAN, KATEGORI_HARTA, JENIS_KASUS, PINTU, KELOMPOK, KELOMPOK_CHECKLIST, kasusBaru, keJson, keJsonDibagikan, rapikanKeadaan, aturPenyebabWafat, saringUrutanWafat,
} from '@waris/latihan';
export type {
  Kasus, KategoriHarta, JenisKasus, Pintu, Kelompok, TanggalKira, Peristiwa, HalBelumPasti, GharqaKasus,
} from '@waris/latihan';

/** Kasus nyata yang dibuat pengguna: pertanyaan hamil tiap calon ibu wajib dijawab (LAB-022); kasus lama tanpa `hamilDijawab` tidak ditahan. */
export const kasusBaruBertanyaHamil = (jenisKelamin: 'L' | 'P', jenisKasus: JenisKasus = 'nyata'): Kasus =>
  ({ ...kasusBaru(jenisKelamin, jenisKasus), ...(jenisKasus === 'nyata' ? { hamilDijawab: [] } : {}) });

export const KUNCI_PENYIMPANAN = 'arif-waris:kasus';

export function dariJson(teks: string): { berhasil: true; kasus: Kasus } | { berhasil: false; pesan: string } {
  const hasil = bacaBerkasKasus(teks);
  return hasil.berhasil ? hasil : { berhasil: false, pesan: pesanGalat(hasil.galat) };
}

/**
 * Berkas yang dibuka pengguna lewat "Buka berkas". Berkas yang sudah berisi ahli waris tetapi tanpa jawaban kelompok (dibuat di luar wizard)
 * dianggap sudah dijawab seperti migrasi berkas lama (kecuali dzawil arham, yang belum tentu pernah ditanya), supaya langkah 2-5 tidak terkunci dan jawaban tidak diulang (LAB-092).
 * Hanya di jalur impor: kasus tersimpan yang setengah terisi tidak boleh dianggap selesai.
 */
export function dariBerkas(teks: string): ReturnType<typeof dariJson> {
  const hasil = dariJson(teks);
  if (hasil.berhasil && istriMelebihiBatas(hasil.kasus)) return { berhasil: false, pesan: t('hitung.berkas_istri_melebihi_batas', { batas: batasJumlah('ISTRI')! }) };
  if (!hasil.berhasil || hasil.kasus.kelompokDijawab) return hasil;
  const { graf, urutanWafat } = hasil.kasus;
  const adaAhliWaris = Object.values(graf.orang).some(orang => orang.id !== graf.idPewaris && !orang.penghubung);
  if (!adaAhliWaris) return hasil;
  const kelompokDijawab = Object.fromEntries([graf.idPewaris, ...orangDalamKejadian(urutanWafat)].map(id => [id, [...KELOMPOK_CHECKLIST]]));
  return { berhasil: true, kasus: { ...hasil.kasus, kelompokDijawab } };
}

/** Mesin menolak lebih dari 4 istri yang masih sah [R04-3]; berkas seperti itu ditolak sejak dibuka, bukan baru di Hasil (LAB-091). */
function istriMelebihiBatas({ graf }: Kasus): boolean {
  const istriSah = graf.pernikahan.filter(nikah => nikah.idSuami === graf.idPewaris && nikah.status !== 'talakBain' && graf.orang[nikah.idIstri]?.statusHidup !== 'wafat');
  return istriSah.length > batasJumlah('ISTRI')!;
}

function pesanGalat({ kode, param }: GalatKasus): string {
  switch (kode) {
    case 'VERSI_TIDAK_DIKENAL': return t('hitung.versi_file_tidak_dikenal');
    case 'SATUAN_PEMBULATAN_SALAH': return t('hitung.satuan_pembulatan_harus_1_100_1000');
    case 'DATA_KEADAAN_RUSAK': return t('hitung.data_keadaan_rusak');
    case 'ORANG_WAFAT_DUA_KALI': return t('hitung.orang_tercatat_wafat_dua_kali');
    case 'DAFTAR_WAFAT_ORANG_TIDAK_ADA': return t('hitung.daftar_wafat_berisi_orang_tidak_ada');
    case 'PEWARIS_DI_DAFTAR_WAFAT': return t('hitung.pewaris_tidak_boleh_di_daftar_wafat');
    case 'PEWARIS_TIDAK_ADA': return t('hitung.pewaris_tidak_ada_di_file');
    case 'DATA_PERNIKAHAN_RUSAK': return t('hitung.data_pernikahan_rusak');
    case 'DATA_ORANG_RUSAK': return t('hitung.data_orang_rusak', { id: param.id! });
    case 'ORANG_TUA_TIDAK_ADA': return t('hitung.berkas_orang_tua_tidak_ada', { id: param.id! });
    case 'BAGIAN_RUSAK': return t('hitung.berkas_bagian_rusak', { nama: param.nama! });
    case 'NILAI_BUKAN_BULAT': return t('hitung.berkas_nilai_bukan_bulat', { nama: param.nama! });
    case 'JENIS_HARTA_TIDAK_DIKENAL': return t('hitung.berkas_jenis_harta_tidak_dikenal', { kategori: param.kategori! });
    // Pesan mentah parser (Inggris, teknis) tidak ditampilkan ke pengguna [LAB-014].
    default: return t('hitung.berkas_bukan_kasus');
  }
}

export function simpanLokal(kasus: Kasus | null): void {
  try {
    if (kasus) localStorage.setItem(KUNCI_PENYIMPANAN, keJson(kasus));
    else localStorage.removeItem(KUNCI_PENYIMPANAN);
  } catch {
    // Mode privat / penyimpanan penuh: aplikasi tetap jalan tanpa autosave, tapi pengguna diberi tahu.
    if (kasus) laporPenyimpananPenuh();
  }
}

export function muatLokal(): Kasus | null {
  try {
    const teks = localStorage.getItem(KUNCI_PENYIMPANAN);
    if (!teks) return null;
    const hasil = dariJson(teks);
    return hasil.berhasil ? hasil.kasus : null;
  } catch {
    return null;
  }
}
