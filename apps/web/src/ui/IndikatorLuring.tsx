// Spanduk "sedang luring": muncul selama peramban melaporkan tak ada sambungan, hilang sendiri saat tersambung lagi (PWA-002).
// Dipasang lewat PembaruanKonten (satu pintu spanduk).
import { useEffect, useState } from 'react';
import { t } from '../terjemah';
import { Ikon } from './Ikon';

export function IndikatorLuring() {
  const [luring, setLuring] = useState(() => !navigator.onLine);
  useEffect(() => {
    const ubah = () => setLuring(!navigator.onLine);
    window.addEventListener('online', ubah);
    window.addEventListener('offline', ubah);
    return () => { window.removeEventListener('online', ubah); window.removeEventListener('offline', ubah); };
  }, []);
  if (!luring) return null;
  return (
    <div className="pembaruan-konten spanduk-luring" role="status">
      <Ikon nama="info" />
      <p>{t('umum.sedang_luring')}</p>
    </div>
  );
}
