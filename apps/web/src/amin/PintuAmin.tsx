// Ikon pojok yang membuka panel AMIN. Tidak dirender di layar soal (pemanggil memeriksa aminTersedia).
// `ref` dipegang <Amin/> untuk mengembalikan fokus ke sini saat panel ditutup.

import { forwardRef } from 'react';
import { Ikon } from '../ui/Ikon';
import { t } from '../terjemah';

export const PintuAmin = forwardRef<HTMLButtonElement, { saatBuka: () => void }>(function PintuAmin({ saatBuka }, ref) {
  return <button ref={ref} type="button" className="amin-pintu" aria-label={t('amin.buka')} onClick={saatBuka}><Ikon nama="tanya" ukuran={24} /></button>;
});
