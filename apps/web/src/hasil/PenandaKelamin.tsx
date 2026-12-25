// Penanda L/P kecil di depan nama pada tabel faraidh dan daftar bagian (T338). Hiasan: sebutannya ("Istri", "Anak laki-laki")
// sudah menyebut jenis kelamin, jadi disembunyikan dari pembaca layar. Khuntsa tidak diberi penanda.

import { t } from '../terjemah';

export type JenisKelamin = 'L' | 'P';

export function PenandaKelamin({ jenis }: { jenis: JenisKelamin | undefined }) {
  if (!jenis) return <span className="penanda-kelamin kosong" aria-hidden="true" />;
  return <span className={`penanda-kelamin ${jenis === 'L' ? 'laki' : 'perempuan'}`} aria-hidden="true">{jenis === 'L' ? t('hasil.penanda_laki') : t('hasil.penanda_perempuan')}</span>;
}
