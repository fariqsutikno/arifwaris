// Teks lencana lewat diksi. Kunci ditulis literal (tes diksi menolak kunci dinamis), jadi tiap lencana membawa pembuat teksnya sendiri.

import type { KunciLencana } from '@waris/latihan';
import { t } from '../../terjemah';

export const TEKS_LENCANA: Record<KunciLencana, { nama: () => string; misi: (n: number) => string }> = {
  'pembuka': { nama: () => t('lencana.pembuka.nama'), misi: n => t('lencana.pembuka.misi', { n }) },
  'tak-putus': { nama: () => t('lencana.tak_putus.nama'), misi: n => t('lencana.tak_putus.misi', { n }) },
  'pengembara': { nama: () => t('lencana.pengembara.nama'), misi: n => t('lencana.pengembara.misi', { n }) },
  'penguasa-bab': { nama: () => t('lencana.penguasa_bab.nama'), misi: n => t('lencana.penguasa_bab.misi', { n }) },
  'pulang-kampung': { nama: () => t('lencana.pulang_kampung.nama'), misi: n => t('lencana.pulang_kampung.misi', { n }) },
  'berdikari': { nama: () => t('lencana.berdikari.nama'), misi: n => t('lencana.berdikari.misi', { n }) },
  'tangan-dingin': { nama: () => t('lencana.tangan_dingin.nama'), misi: n => t('lencana.tangan_dingin.misi', { n }) },
  'penembak-jitu': { nama: () => t('lencana.penembak_jitu.nama'), misi: n => t('lencana.penembak_jitu.misi', { n }) },
  'pantang-menyerah': { nama: () => t('lencana.pantang_menyerah.nama'), misi: n => t('lencana.pantang_menyerah.misi', { n }) },
  'kilat': { nama: () => t('lencana.kilat.nama'), misi: n => t('lencana.kilat.misi', { n }) },
  'perfeksionis': { nama: () => t('lencana.perfeksionis.nama'), misi: n => t('lencana.perfeksionis.misi', { n }) },
  'penjinak-aul': { nama: () => t('lencana.penjinak_aul.nama'), misi: n => t('lencana.penjinak_aul.misi', { n }) },
  'ahli-radd': { nama: () => t('lencana.ahli_radd.nama'), misi: n => t('lencana.ahli_radd.misi', { n }) },
  'lintas-generasi': { nama: () => t('lencana.lintas_generasi.nama'), misi: n => t('lencana.lintas_generasi.misi', { n }) },
  'kolektor-kasus': { nama: () => t('lencana.kolektor_kasus.nama'), misi: n => t('lencana.kolektor_kasus.misi', { n }) },
  'burung-hantu': { nama: () => t('lencana.burung_hantu.nama'), misi: n => t('lencana.burung_hantu.misi', { n }) },
  'ayam-jago': { nama: () => t('lencana.ayam_jago.nama'), misi: n => t('lencana.ayam_jago.misi', { n }) },
  'pelari-maraton': { nama: () => t('lencana.pelari_maraton.nama'), misi: n => t('lencana.pelari_maraton.misi', { n }) },
  'pejuang-akhir-pekan': { nama: () => t('lencana.pejuang_akhir_pekan.nama'), misi: n => t('lencana.pejuang_akhir_pekan.misi', { n }) },
};

export const namaKelompokLencana = {
  perjalanan: () => t('lencana.kelompok_perjalanan'), kecermatan: () => t('lencana.kelompok_kecermatan'),
  misiKasus: () => t('lencana.kelompok_misi_kasus'), momenLangka: () => t('lencana.kelompok_momen_langka'),
} as const;

export const namaTingkatLencana = [() => t('lencana.tingkat_1'), () => t('lencana.tingkat_2'), () => t('lencana.tingkat_3')] as const;
export const ROMAWI_TINGKAT = [() => t('lencana.romawi_1'), () => t('lencana.romawi_2'), () => t('lencana.romawi_3')] as const;
