// Catatan satu baris: kasus yang tak punya tempat di kalkulator. Mesin tidak mengenal inputnya (bukan perbaikan, fitur baru),
// jadi pengguna diberi tahu terang-terangan daripada hasilnya tampak berlaku. Dipakai di "Hal lain" dan "Kerabat jauh".
// [R02-2] riqq · [R13-13] murtad (butuh putusan resmi) · [R13-11][R13-12] li'an/zina · [R05-7] wala'

import { tautanBelajar } from '../../rute';
import { t } from '../../terjemah';

const SLUG_PENGHALANG_WARIS = '2-2-penghalang-waris';

export function CatatanBelumDidukung() {
  return (
    <p className="petunjuk-daftar">
      {t('hitung.kanvas.belum_didukung')} <a href={tautanBelajar(SLUG_PENGHALANG_WARIS)}>{t('hitung.kanvas.belum_didukung_tautan')}</a>.
    </p>
  );
}
