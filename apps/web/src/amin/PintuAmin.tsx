// Ikon pojok yang membuka panel AMIN. Tidak dirender di layar soal (pemanggil memeriksa aminTersedia).

import { Ikon } from '../ui/Ikon';
import { t } from '../terjemah';

export function PintuAmin({ saatBuka }: { saatBuka: () => void }) {
  return <button type="button" className="amin-pintu" aria-label={t('amin.buka')} onClick={saatBuka}><Ikon nama="tanya" ukuran={24} /></button>;
}
