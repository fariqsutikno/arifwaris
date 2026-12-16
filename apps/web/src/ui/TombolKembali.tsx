// Satu tautan Kembali untuk semua halaman turunan (GAY-017). Dua rupa ditentukan CSS dari induknya:
// di dalam hero (.hero-materi) berupa pil kaca; di halaman biasa berupa tautan teks berpanah.

import { Ikon } from './Ikon';
import { t } from '../terjemah';

export function TombolKembali({ href }: { href: string }) {
  return <a className="tombol-kembali" href={href}><Ikon nama="kembali" ukuran={18} />{t('umum.kembali_2')}</a>;
}
