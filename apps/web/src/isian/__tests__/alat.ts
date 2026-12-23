// Keluarga kecil untuk uji isian, dibangun lewat checklist seperti isian pengguna.
import type { IdOrang } from '@waris/engine';
import { buatSebutSimpul, ubahNama } from '../../checklist';
import { kasusBaru, type Kasus } from '../../kasus';
import { tambah } from '../../__tests__/fixtures/kanvas';

export { tambah };

export const beriNama = (kasus: Kasus, id: IdOrang, nama: string): Kasus =>
  ({ ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, [id]: { ...ubahNama(kasus.graf, id, nama).orang[id]!, nama } } } });

export const labelKotak = (kasus: Kasus, id: IdOrang): string => buatSebutSimpul(kasus.graf)(id);

export function satuIstri() {
  const { kasus, id: istri } = tambah(kasusBaru('L'), 'PEWARIS', 'ISTRI');
  return { kasus, istri };
}

export function duaIstri() {
  const satu = satuIstri();
  const { kasus, id: istri2 } = tambah(satu.kasus, 'PEWARIS', 'ISTRI');
  return { kasus, istri1: satu.istri, istri2 };
}
