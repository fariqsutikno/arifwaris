// Syarat lanjut tiap langkah wizard. Menerima Kasus (null = jenis kelamin belum dipilih);
// menyerahkan alasan dalam bahasa pengguna, dipakai bar bawah dan untuk membatasi lompatan stepper.

import type { KunciAhliWaris } from '@waris/engine';
import { kerabatDari, namaSingkat } from '../../keadaanOrang';
import { labelMayit, mayitTanpaAhliWaris } from '../../latihan';
import { TANDA_BELUM_LENGKAP, TANDA_DARI_LUAR, TANDA_KAKEK_NENEK_DIJAWAB, type Kasus } from '../../kasus';
import { posisiPerluDitanya } from '../../ujiHipotetis';
import { daftarKartu, ringkasKelengkapan, type Pertanyaan } from '../../isian/pertanyaan';
import { t } from '../../terjemah';

export const LANGKAH_HASIL = 5;

export function alasanBelumLengkap(kasus: Kasus | null, langkah: number): string | null {
  if (!kasus) return t('hitung.pewaris_kelamin_belum_dipilih');
  // Kasus nyata: jawaban pintu tanpa bawaan, karena menentukan apakah munasakhat perlu ditanyakan (spec kanvas 4).
  if (langkah === 1 && kasus.jenisKasus === 'nyata' && !kasus.pintu) return t('hitung.kanvas.pintu_kurang', { nama: namaSingkat(kasus, kasus.graf.idPewaris) });
  if (langkah === 2 && kasus.tirkah.kotor <= 0n && !kasus.hartaDilewati) return t('hitung.harta.total_belum_diisi');
  if (langkah === 3 && kasus.jenisKasus === 'nyata') return alasanKeluargaBelumLengkap(kasus);
  if (langkah === 3) {
    if (!adaAhliWaris(kasus)) return t('hitung.pintu_cepat_tanpa_ahli_waris');
    const kartuKurang = mayitTanpaAhliWaris(kasus);
    if (kartuKurang) return t('hitung.latihan.kartu_tanpa_ahli_waris', { nama: labelMayit(kasus, kartuKurang) });
  }
  return null;
}

/** Kasus nyata: lengkap bila semua pertanyaan terjawab; tanpa kerabat yang hidup pun boleh lanjut (A6). */
function alasanKeluargaBelumLengkap(kasus: Kasus): string | null {
  const { sisa } = ringkasKelengkapan(kasus);
  return sisa ? t('hitung.isian.bar.tertahan', { n: sisa }) : null;
}

/** Kasus nyata yang diisi lewat pertanyaan harus lengkap; yang datang dari luar isian cukup punya ahli waris. */
export const wajibLengkap = (kasus: Kasus): boolean => kasus.jenisKasus === 'nyata' && !kasus.jawaban?.[TANDA_DARI_LUAR];

/**
 * Pertanyaan yang menahan kasus di luar langkah Keluarga (riwayat, tautan, stepper, Periksa). Kasus dari luar isian tidak
 * ditagih pertanyaan baru, kecuali ada orang yang belum rampung atau isian lamanya berhenti di tengah; susunan cepat masih
 * ditanya Ayah dan Ibunya.
 */
export function penahanKeluarga(kasus: Kasus): Pertanyaan | null {
  const { pertama } = ringkasKelengkapan(kasus);
  if (wajibLengkap(kasus) || !adaAhliWaris(kasus) || kasus.belumDiisi?.length || terhentiDiTengah(kasus)) return pertama;
  if (kasus.jawaban?.[TANDA_DARI_LUAR] !== 'susunan') return null;
  return daftarKartu(kasus)[0]!.daftar.find(p => p.bentuk === 'tetap' && p.kurang !== null) ?? null;
}

/** Kelompok isian versi 4 yang hanya ditanya bila orang di salah satu posisinya akan menerima. */
const KELOMPOK_BERSYARAT: Record<string, KunciAhliWaris[]> = {
  kakekNenek: ['KAKEK', 'NENEK_DARI_AYAH', 'NENEK_DARI_IBU'],
  saudara: ['SAUDARA_KANDUNG', 'SAUDARI_KANDUNG', 'SAUDARA_SEBAPAK', 'SAUDARI_SEBAPAK', 'SAUDARA_SEIBU', 'SAUDARI_SEIBU'],
  jauh: ['PAMAN_KANDUNG'],
};

/** Berkas versi 4 yang pertanyaan wajibnya belum habis dijawab. */
function terhentiDiTengah(kasus: Kasus): boolean {
  if (kasus.jawaban?.[TANDA_DARI_LUAR] !== 'ya') return false;
  if (kasus.jawaban[TANDA_BELUM_LENGKAP]) return true;
  const { idPewaris } = kasus.graf;
  const dijawab = (kelompok: string) => !!kasus.jawaban![kelompok === 'kakekNenek' ? TANDA_KAKEK_NENEK_DIJAWAB : `${kelompok}:${idPewaris}`];
  return Object.entries(KELOMPOK_BERSYARAT).some(([kelompok, daftarKunci]) =>
    !dijawab(kelompok) && daftarKunci.some(kunci => posisiPerluDitanya(kasus, idPewaris, kunci)));
}

/** Langkah terjauh yang boleh dibuka: langkah pertama yang belum lengkap, atau hasil bila semua lengkap. */
export function langkahTerjauh(kasus: Kasus | null): number {
  for (let langkah = 1; langkah < LANGKAH_HASIL; langkah++) {
    const kurang = langkah === 3 && kasus?.jenisKasus === 'nyata' ? penahanKeluarga(kasus) : alasanBelumLengkap(kasus, langkah);
    if (kurang) return langkah;
  }
  return LANGKAH_HASIL;
}

/**
 * Hasil boleh dibuka bila jenis kasus/pintu sudah dijawab. Yang diisi lewat pertanyaan harus selesai dulu (angkanya bisa
 * salah), termasuk keluarga tanpa kerabat hidup. Selain itu cukup ada ahli waris: harta (langkah 2) boleh 0 dan susunan
 * cepat (mulaiDari) sengaja langsung ke Hasil, jadi muat ulang di URL Hasil tidak boleh melemparnya ke wizard.
 */
export const bolehDiHasil = (kasus: Kasus | null): boolean =>
  !!kasus && !alasanBelumLengkap(kasus, 1) && (wajibLengkap(kasus) ? !ringkasKelengkapan(kasus).pertama : adaAhliWaris(kasus));

// Berdasar pohon, bukan daftar jenis checklist: kerabat jauh (khalah, 'ammah, cicit) hanya ada di pohon dan mewarisi lewat dzawil arham.
export const adaAhliWaris = (kasus: Kasus): boolean =>
  kerabatDari(kasus, kasus.graf.idPewaris).some(id => kasus.graf.orang[id]!.statusHidup !== 'wafat');
