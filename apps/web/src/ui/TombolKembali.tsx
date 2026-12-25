// Satu tautan Kembali untuk semua halaman turunan (GAY-017). Dua rupa ditentukan CSS dari induknya:
// di dalam hero (.hero-materi) berupa pil kaca; di halaman biasa berupa tautan teks berpanah.

import type { MouseEvent } from 'react';
import { Ikon } from './Ikon';
import { t } from '../terjemah';

/** `keAsal`: halaman bacaan yang bisa dibuka dari mana saja (FAQ, Glosarium, Tentang) kembali ke halaman sebelumnya;
 *  `href` dipakai bila halaman ini dibuka langsung dari alamatnya atau peramban belum mengenal Navigation API. */
export function TombolKembali({ href, keAsal = false }: { href: string; keAsal?: boolean }) {
  const kembaliKeAsal = (peristiwa: MouseEvent) => {
    const bukaTabBaru = peristiwa.ctrlKey || peristiwa.metaKey || peristiwa.shiftKey;
    if (!keAsal || bukaTabBaru || !punyaHalamanSebelumnya()) return;
    peristiwa.preventDefault();
    window.history.back();
  };
  return <a className="tombol-kembali" href={href} onClick={kembaliKeAsal}><Ikon nama="kembali" ukuran={18} />{t('umum.kembali_2')}</a>;
}

// canGoBack hanya benar untuk halaman aplikasi ini sendiri, jadi Kembali tidak pernah melempar pengguna ke situs lain.
const punyaHalamanSebelumnya = (): boolean =>
  (window as { navigation?: { canGoBack?: boolean } }).navigation?.canGoBack === true;
