// Spanduk "penyimpanan penuh": muncul setelah penulisan ke localStorage gagal (LAB-094), supaya kasus yang
// tidak tersimpan tidak hilang diam-diam saat halaman dimuat ulang. Dipasang lewat PembaruanKonten (satu pintu spanduk).
import { useEffect, useState } from 'react';
import { PERISTIWA_PENYIMPANAN_PENUH } from '../penyimpanan';
import { t } from '../terjemah';
import { Ikon } from './Ikon';

// Sekali ditutup, tidak muncul lagi sampai halaman dimuat ulang: tiap ketikan yang gagal menulis memancarkan peristiwa yang sama [LAB-094, T274].
let sudahDitutup = false;

export function PeringatanPenyimpanan() {
  const [ada, setAda] = useState(false);
  useEffect(() => {
    const tandai = () => { if (!sudahDitutup) setAda(true); };
    window.addEventListener(PERISTIWA_PENYIMPANAN_PENUH, tandai);
    return () => window.removeEventListener(PERISTIWA_PENYIMPANAN_PENUH, tandai);
  }, []);
  if (!ada) return null;
  return (
    <div className="pembaruan-konten spanduk-penyimpanan" role="alert">
      <Ikon nama="unduh" />
      <p>{t('umum.penyimpanan_penuh')}</p>
      <button type="button" className="pembaruan-tutup" aria-label={t('umum.tutup')} onClick={() => { sudahDitutup = true; setAda(false); }}><Ikon nama="salah" ukuran={16} /></button>
    </div>
  );
}
