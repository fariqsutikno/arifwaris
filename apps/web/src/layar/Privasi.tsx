// Kebijakan privasi (UU PDP Pasal 21 ayat 1): data, tujuan, retensi, lokasi, prosesor, hak, kontak.
// Teks lewat diksi (bagian bertanda [DIISI PEMILIK] menunggu keputusan pemilik); versi = VERSI_KEBIJAKAN_PRIVASI.

import { SISIPAN_KEBIJAKAN } from '../akun/persetujuan';
import { t } from '../terjemah';
import { HalamanHukum } from '../ui/HalamanHukum';


export function Privasi() {
  return <HalamanHukum awalan="privasi" judul={t('privasi.judul', SISIPAN_KEBIJAKAN)} versi={t('privasi.versi', SISIPAN_KEBIJAKAN)} bagian={bagian()} intinya={intinya()} />;
}

// Kunci ditulis literal (bukan disusun dari teks) supaya uji cakupan diksi bisa memeriksanya.
const bagian = () => [
  { id: 'data', judul: t('privasi.data_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.data_isi', SISIPAN_KEBIJAKAN) },
  { id: 'tujuan', judul: t('privasi.tujuan_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.tujuan_isi', SISIPAN_KEBIJAKAN) },
  { id: 'amin', judul: t('privasi.amin_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.amin_isi', SISIPAN_KEBIJAKAN) },
  { id: 'pakai', judul: t('privasi.pakai_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.pakai_isi', SISIPAN_KEBIJAKAN) },
  { id: 'retensi', judul: t('privasi.retensi_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.retensi_isi', SISIPAN_KEBIJAKAN) },
  { id: 'lokasi', judul: t('privasi.lokasi_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.lokasi_isi', SISIPAN_KEBIJAKAN) },
  { id: 'prosesor', judul: t('privasi.prosesor_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.prosesor_isi', SISIPAN_KEBIJAKAN) },
  { id: 'hak', judul: t('privasi.hak_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.hak_isi', SISIPAN_KEBIJAKAN) },
  { id: 'keamanan', judul: t('privasi.keamanan_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.keamanan_isi', SISIPAN_KEBIJAKAN) },
  { id: 'anak', judul: t('privasi.anak_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.anak_isi', SISIPAN_KEBIJAKAN) },
  { id: 'perubahan', judul: t('privasi.perubahan_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.perubahan_isi', SISIPAN_KEBIJAKAN) },
  { id: 'kontak', judul: t('privasi.kontak_judul', SISIPAN_KEBIJAKAN), isi: t('privasi.kontak_isi', SISIPAN_KEBIJAKAN) },
];

// Ringkasan lapisan awam (GAY-027): hanya merangkum bagian di bawah, tanpa janji baru.
const intinya = () => ({
  judul: t('privasi.inti_judul'),
  butir: [t('privasi.inti_1'), t('privasi.inti_2'), t('privasi.inti_3'), t('privasi.inti_4'), t('privasi.inti_5')],
});
